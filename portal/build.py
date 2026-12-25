#!/usr/bin/env python3
"""Portal build of a Play Rush game (CrazyGames): python3 portal/build.py <slug> <out dir> [--test]
Makes <out>/<slug>/ and <out>/<slug>.zip from the live game page: no Telegram, no bot, no links, no requests to other
servers, video ads only through the portal's SDK. --test keeps the ?debug hook. Every change is checked: when the game
page has changed so much that a piece is not found, the build stops."""
import re, shutil, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'

# slug -> (title, changes of the page, changes of the script, files that go along)
RIFT = [
    # menu: no way back to the hub, no rooms with friends, the coin counter offers a video (only where there are ads)
    ("""<button class="ib" id="mH">${t==='main'?ico('door'):'‹'}</button>""", """<button class="ib" id="mH" ${t==='main'?'style="visibility:hidden"':''}>‹</button>"""),
    ("if(t==='main'){goHub();return}", "if(t==='main')return;"),
    ("const goHub=()=>{try{location.href='../?v='+Date.now().toString(36)}catch(e){}};", ""),
    ("""<button class="tb cut" id="mF">${ico('friends')}${L('Friends')}<em>2-4</em></button>""", ""),
    ("$('mF').onclick=()=>{SFX('click');onlinePage()};", ""),
    ("SFX('click');P.shop&&P.shop()", "SFX('click');coinPage()"),
    ("function dayPage(){", """function coinPage(){const t=today();if(save.adD!==t){save.adD=t;save.adN=0}const left=3-save.adN,n=100+50*save.ch;if(!PORTAL.can()||left<1){P.toast('🪙 '+num(P.coins),L('Play a run to earn more'));return}page(`<div class="box pan cut"><h2>${L('Coins')}</h2><p>${L('Watch a short video and get')} ${coin(n)}</p><p>${L('Left today')}: ${left}</p><button class="big go" id="d1">▶ ${L('WATCH')}</button><button class="big gy sm" id="d0">${L('BACK')}</button></div>`);$('d1').onclick=()=>PORTAL.reward(()=>{save.adN++;P.add(n);sv();SFX('coins');closeP();menu(mTab)},()=>{closeP();P.toast(L('No video right now'))});$('d0').onclick=()=>{SFX('click');closeP()}}
function dayPage(){"""),
    # fallen: once a run the hero can stand up, for coins or for a video
    ("can=P.coins>=cost&&!G.revd;if(online)", "can=P.coins>=cost&&!G.revd,vid=!G.revd&&PORTAL.can();if(online)"),
    ("if(!can&&!G.revd||G.revd){", "if(!can&&!vid){"),
    ("""<button class="big go" id="rvY">${L('STAND UP')} ${coin(cost)}</button>""", """${vid?`<button class="big go" id="rvV">▶ ${L('STAND UP')} · ${L('VIDEO')}</button>`:''}${can?`<button class="big ${vid?'':'go'}" id="rvY">${L('STAND UP')} ${coin(cost)}</button>`:''}"""),
    ("$('rvY').onclick=()=>{if(!P.spend(cost)){SFX('err');return}closeP();reviveAll();muMood()};", "const up=()=>{closeP();reviveAll();muMood()};if(vid)$('rvV').onclick=()=>PORTAL.reward(up,()=>P.toast(L('No video right now')));if(can)$('rvY').onclick=()=>{if(!P.spend(cost)){SFX('err');return}up()};"),
    # the end of a run: twice the coins for a video, a break for an ad on the way out
    ("""<button class="big gy sm" id="rM">""", """${!online&&loot+bonus>=20&&PORTAL.can()?`<button class="big sm" id="r2">▶ ${L('COINS')} ×2 · ${L('VIDEO')}</button>`:''}<button class="big gy sm" id="rM">"""),
    ("const a=$('rA');if(a)a.onclick=()=>{SFX('click');", "if(win)PORTAL.happy();const brk=f=>save.runs>1?PORTAL.mid(f):f();if($('r2'))$('r2').onclick=()=>PORTAL.reward(()=>{P.add(T);SFX('coins');const c=$('rC');if(c)c.textContent='+'+num(T*2);if($('r2'))$('r2').remove()},()=>P.toast(L('No video right now')));const a=$('rA');if(a)a.onclick=()=>{SFX('click');brk(()=>{"),
    ("startRun(g.mode==='run'?runOpts('run'):runOpts(g.mode))};if(online)net.bindRes(nx);", "startRun(g.mode==='run'?runOpts('run'):runOpts(g.mode))})};"),
    ("if(online)net.leave();else toMenu()}}", "brk(()=>toMenu())}}"),
    # the frame: stands still under an ad, tells the portal when the player is playing
    ("if(glOff||window.DBG_MAN)return;tick(dt);", "if(PORTAL.hold)return;PR_battery.busy=true;if(glOff||window.DBG_MAN)return;tick(dt);PORTAL.play(mode==='play'&&!paused&&!pageOn()&&!!G&&!G.ended);"),
    ("async function boot(){langInit();", "async function boot(){PORTAL.zoom(['menu','hud','page','pick'],1080,600);langInit();"),
    ("$('ldg').style.opacity=0;", "PORTAL.loaded();$('ldg').style.opacity=0;"),
    # always starts in English (wish of the owner); Uzbek and Russian are in the settings
    ("c=(c||navigator.language||'').slice(0,2);", "c='en';"),
    # no servers and no links
    ("'wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev/gota',BOT_LINK='https://t.me/PlayRushGames_bot?start=rf_'", "'',BOT_LINK=''"),
    ("'https://t.me/share/url?url='", "''"),
    (""" let c=(QS.get('room')||'').toUpperCase();if(!c)try{const q=/^rf_([A-Za-z0-9]{5})$/.exec(TG.initDataUnsafe.start_param||'');if(q)c=q[1].toUpperCase()}catch(e){}if(/^[A-Z0-9]{5}$/.test(c))setTimeout(()=>net.open('join',c),500)}""", "}"),
    ('const TR={', 'const TR={"WATCH":["KO‘RISH","СМОТРЕТЬ"],"VIDEO":["VIDEO","ВИДЕО"],"COINS":["TANGA","МОНЕТЫ"],"Left today":["Bugun qoldi","Осталось сегодня"],"Watch a short video and get":["Qisqa video ko‘ring va oling:","Посмотрите короткое видео и получите"],"No video right now":["Hozir video yo‘q","Сейчас видео нет"],'),
]
# the page itself (styles, buttons): the keys are written on the two fight buttons of a computer
RIFT_PAGE = [
    ('<button class="act" id="bSup"></button><button class="act" id="bDsh"></button>', '<button class="act" id="bSup" data-k="E"></button><button class="act" id="bDsh" data-k="SPACE"></button>'),
    ('</style></head>', 'body.pc .act::after{content:attr(data-k);position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);font:700 10px/16px system-ui,sans-serif;letter-spacing:.04em;padding:0 7px;border-radius:5px;background:#0b1219;color:#d8f7f4;box-shadow:0 0 0 1px #4ff0e288}</style></head>'),
]
GAMES = {
    'riftbow': ('Riftbow', RIFT_PAGE, RIFT, ['fnt', 'm', 'p', 't', 'music.mp3', 'sfx.mp3', 'SFX-LICENSE.txt']),
}


def build(slug, out, test):
    title, psubs, subs, files = GAMES[slug]
    src, dst = ROOT / slug, Path(out) / slug
    if dst.exists():
        shutil.rmtree(dst)
    (dst / 'lib').mkdir(parents=True)
    page = (src / 'index.html').read_text(encoding='utf-8')
    head = ['<script src="https://telegram.org/js/telegram-web-app.js"></script>\n', '<script src="../shared/pr.js"></script>\n']
    for h in head:
        assert page.count(h) == 1, h
    page = page.replace(head[0], SDK + '\n<script src="lib/portal.js"></script>\n').replace(head[1], '')
    libs = re.findall(r'src="\.\./shared/([\w./-]+?)(?:\?v=\d+)?"', page)
    page = re.sub(r'src="\.\./shared/([\w./-]+?)(?:\?v=\d+)?"', lambda m: 'src="lib/%s"' % Path(m[1]).name, page)
    for l in libs:
        shutil.copy(ROOT / 'shared' / l, dst / 'lib' / Path(l).name)
    shutil.copy(ROOT / 'portal' / 'portal.js', dst / 'lib' / 'portal.js')
    for old, new in psubs:
        assert page.count(old) == 1, (page.count(old), old[:120])
        page = page.replace(old, new)
    a = page.rindex('<script>')
    b = page.index('</script>', a)
    game = page[a + 8:b]
    for old, new in subs:
        assert game.count(old) == 1, (game.count(old), old[:120])
        game = game.replace(old, new)
    if not test:
        assert game.count("DEBUG=QS.has('debug')") == 1
        game = game.replace("DEBUG=QS.has('debug')", 'DEBUG=false')
    left = re.findall(r'(?:https?|wss?)://[^"\'` )<]*', game)
    left = [u for u in left if 'www.w3.org' not in u]
    assert not left, left
    (dst / 'game.js').write_text(game, encoding='utf-8')
    page = page[:a] + "<script>PORTAL.boot('game.js')</script>" + page[b + 9:]
    (dst / 'index.html').write_text(page, encoding='utf-8')
    for f in files:
        p = src / f
        shutil.copytree(p, dst / f) if p.is_dir() else shutil.copy(p, dst / f)
    lic = dst / 'SFX-LICENSE.txt'
    if lic.exists():
        lic.rename(dst / 'credits.txt')
    z = Path(out) / (slug + '.zip')
    n = size = 0
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as f:
        for p in sorted(dst.rglob('*')):
            if p.is_file():
                f.write(p, p.relative_to(dst).as_posix())
                n += 1
                size += p.stat().st_size
    print(f'{title}: {n} files, {size / 1e6:.1f} MB, zip {z.stat().st_size / 1e6:.1f} MB -> {z}')


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    build(a[0], a[1], '--test' in sys.argv)
