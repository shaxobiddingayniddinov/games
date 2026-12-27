#!/usr/bin/env python3
"""Portal build of a Play Rush game (CrazyGames or Poki): python3 portal/build.py <slug> <out dir> [--poki] [--test]
Makes <out>/<slug>/ and <out>/<slug>.zip from the live game page: no Telegram, no bot, no links, no requests to other
servers, video ads only through the portal's SDK. --test keeps the ?debug hook. Every change is checked: when the game
page has changed so much that a piece is not found, the build stops."""
import re, shutil, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'
SDK_POKI = '<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>'

# slug -> (title, changes of the page, changes of the script, files that go along, files left out, their lines in the licence)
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
# Silk Drift. The bodies that were made from models of real, named cars stay out of the portal version: those cars get
# the body made by our own code. The other bodies (models without a brand, CC BY 4.0) are named on the page "Credits".
SD_OUT = ['mitti', 'nasim', 'sardor', 'marjon']
SD_SKIP = ['tex/van.bin'] + ['tex/%s_%s.bin' % (k, i) for k in 'cl' for i in SD_OUT]
SD_LIC = ['Chevrolet Damas', 'Daewoo Matiz', 'Daewoo - Nexia', 'Daewoo Lanos', 'Volvo EX30']
SILK = [
    # menu: the big button starts the next event, no rooms with friends, the coin counter offers a video
    ("""<button class="mb hot" id="mF">${IC.fr}<span><b>${L('PLAY WITH FRIENDS')}</b><small>${L('Race, drift or just ride together')}</small></span></button>""", """<button class="mb hot" id="mF"><svg viewBox="0 0 24 24" class="ic"><path d="M7 4l13 8-13 8z"/></svg><span><b>${L('PLAY')}</b><small>${n>=TOUR.length?L('QUICK RACE'):L('Event')+' '+(n+1)+' · '+evT(n)+' · '+L(MAPS[MAPI[TOUR[n][0]]].nm)}</small></span></button>"""),
    ("$('mF').onclick=()=>{SFX.click();onlinePage()};", "$('mF').onclick=()=>{SFX.click();n>=TOUR.length?quickPage():n?eventPage(n):startTour(0)};"),
    ("$('cB').onclick=()=>{SFX.click();try{P.shop&&P.shop()}catch(e){}}}\n// ---- garage", "$('cB').onclick=()=>{SFX.click();coinPage()}}\n// ---- garage"),
    ("$('cB').onclick=()=>P.shop&&P.shop();showCar()};", "$('cB').onclick=()=>coinPage();showCar()};"),
    ("$('cB').onclick=()=>{SFX.click();try{P.shop&&P.shop()}catch(e){}};\n", "$('cB').onclick=()=>{SFX.click();coinPage()};\n"),
    ("const poor=()=>", """function coinPage(){const t=dayN();if(save.adD!==t){save.adD=t;save.adN=0}const left=3-save.adN,n=300;if(!PORTAL.can()||left<1){P.toast('🪙 '+num(P.coins),L('Win races and events to earn more'));return}page(`<div class="card"><h2>${L('COINS')}</h2><div class="goal">${L('Watch a short video and get')} <b>+${coin(n)}</b></div><div class="goal sm">${L('Left today')}: ${left}</div><button class="big shine" id="d1">▶ ${L('WATCH')}</button><button class="big gray sm" id="d0">${L('BACK')}</button></div>`);$('d1').onclick=()=>PORTAL.reward(()=>{save.adN++;P.add(n);sv();SFX.coins();closeP();menuPage(mPage)},()=>{closeP();P.toast(L('No video right now'))});$('d0').onclick=()=>{SFX.click();closeP()}}
const poor=()=>"""),
    ("CO=[7,6,0,1,2,3,4,5]", "CO=[0,6,7,1,2,3,4,5]"),
    ("<i class=\"nw\">${L('NEW')}</i> ${L('TOSHKENT')} · ${L('DRAG RACE')}", "${MAPS.length} ${L('roads')} · ${MODN.length} ${L('modes')}"),
    # the keys of a computer are shown while a race loads
    ("<span>💡 ${L(pick(c.mode===4?TIPD:TIPS))}</span></div>`}", "<span>💡 ${L(pick(c.mode===4?TIPD:TIPS))}</span></div>`;if(pcm)e.querySelector('.lt').insertAdjacentHTML('beforeend','<div class=\"kys\">'+(c.mode===4?[['W','GAS'],['SPACE','CHANGE GEAR'],['SHIFT','NITRO'],['P','PAUSE']]:[['W A S D','DRIVE'],['SPACE','DRIFT'],['SHIFT','NITRO'],['C','CAMERA'],['R','PUT BACK'],['P','PAUSE']]).map(q=>'<span><kbd>'+q[0]+'</kbd>'+L(q[1])+'</span>').join('')+'</div>')}"),
    # the names of the authors of the car models
    ("$('x0').onclick=()=>{SFX.click();closeP();menuPage(mPage)};setWire(setPage)}", """$('x0').onclick=()=>{SFX.click();closeP();menuPage(mPage)};$('s8').onclick=()=>{SFX.click();credPage()};setWire(setPage)}
const CRED=[["Kiri '10 - Low poly model",'Daniel Zhabotinsky'],["Ace '11 - Low Poly model",'Daniel Zhabotinsky'],["Urban '10 - Low poly model",'Daniel Zhabotinsky'],['Generic Electric sedan vector','Antonis_zks'],['MMC Generic Small SUV Car','MMC Works']];
function credPage(){page(`<div class="card"><div class="hd"><button class="ib" id="x0">‹</button><h2>${L('Credits')}</h2></div><div class="scr"><div class="lb">${L('Some car bodies were made from these models')}</div>${CRED.map(q=>`<div class="rr"><span>${esc(q[0])}<small>${esc(q[1])}</small></span></div>`).join('')}<div class="nt">sketchfab.com · CC BY 4.0 · ${L('changed by us')}</div><div class="lb">${L('Sounds and music')}</div><div class="nt">freesound.org · CC0 · ${L('the full list is in the file credits.txt')}</div></div></div>`);$('x0').onclick=()=>{SFX.click();setPage()}}"""),
    ("""${setBody()}<div class="keysT">""", """${setBody()}${setB('s8',L('Credits'),'›')}<div class="keysT">"""),
    # the end of a race: twice the coins for a video, a break for an ad on the way out
    ("""<div class="earn">+${coin(k)}</div><div class="bt2"><button class="big gray" id="r0">${L('MENU')}</button>""", """<div class="earn" id="rC">+${coin(k)}</div>${k>=20&&PORTAL.can()?`<button class="big gray sm" id="r3">▶ ${L('COINS')} ×2 · ${L('VIDEO')}</button>`:''}<div class="bt2"><button class="big gray" id="r0">${L('MENU')}</button>"""),
    ("$('r0').onclick=()=>{SFX.click();toMenu();if(ev)tourPage()};$('r1').onclick=()=>{SFX.click();if(ev)startTour(e.ev);else if(e.daily)startDaily();else startRace(Object.assign({},e,{seats:e.seats.map(q=>Object.assign({},q))}))};", "if(s===3||got||p===1&&!ev)PORTAL.happy();const brk=f=>save.races>1?PORTAL.mid(f):f();if($('r3'))$('r3').onclick=()=>PORTAL.reward(()=>{P.add(k);SFX.coins();const c=$('rC');if(c)c.innerHTML='+'+coin(k*2);if($('r3'))$('r3').remove()},()=>P.toast(L('No video right now')));$('r0').onclick=()=>{SFX.click();brk(()=>{toMenu();if(ev)tourPage()})};$('r1').onclick=()=>{SFX.click();brk(()=>{if(ev)startTour(e.ev);else if(e.daily)startDaily();else startRace(Object.assign({},e,{seats:e.seats.map(q=>Object.assign({},q))}))})};"),
    ("if($('r2'))$('r2').onclick=()=>{SFX.click();if(got){save.car=RIV[e.ev/5|0].w;sv()}startTour(e.ev+1)}}", "if($('r2'))$('r2').onclick=()=>{SFX.click();if(got){save.car=RIV[e.ev/5|0].w;sv()}brk(()=>startTour(e.ev+1))}}"),
    # the frame: stands still under an ad, tells the portal when the player is playing
    ("last=n;if(dt<=0)return;const real=dt;", "last=n;if(dt<=0||PORTAL.hold)return;const real=dt;"),
    ("const sk=tick(dt);if(!sk", "const sk=tick(dt);PORTAL.play(mode==='race'&&!paused&&$('res').className!=='');if(!sk"),
    ("texts();toMenu();requestAnimationFrame(", "PORTAL.zoom(['menu','hud','page','res','load','ban','camT'],1100,620);texts();toMenu().then(()=>PORTAL.loaded());requestAnimationFrame("),
    # computers with a small graphics chip start one step lower and come down faster
    ("ph?(weak&&!/iPhone|iPad/.test(navigator.userAgent)?2:1):0)}", "ph?(weak&&!/iPhone|iPad/.test(navigator.userAgent)?2:1):LOWG)}\nconst LOWG=(()=>{try{const g=RD.getContext(),x=g.getExtension('WEBGL_debug_renderer_info'),n=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';return/SwiftShader|llvmpipe|Basic Render/i.test(n)?3:/Intel(?!.*Arc)|Mali|Adreno|PowerVR/i.test(n)?1:0}catch(e){return 0}})();"),
    ("if(++slow2>=2){", "if(++slow2>=2||fps<24){"),
    # P is handled in portal.js together with Esc
    ("else if(e.code==='KeyH')horn();else if(e.code==='KeyP')pause()}", "else if(e.code==='KeyH')horn()}"),
    # tilt only where the frame of the portal lets the game read the sensor; no news for new players
    ("const TILTOK=()=>!pcm&&", "const TPOL=(()=>{try{const p=document.permissionsPolicy||document.featurePolicy;return!!p&&p.allowsFeature('gyroscope')&&p.allowsFeature('accelerometer')}catch(e){return false}})(),TILTOK=()=>TPOL&&!pcm&&"),
    ("if(!save.tln&&TILTOK()&&save.races>0){", "if(0){"),
    # no phone as a wheel: it needs our server and a page outside the portal
    ("const PWOK=1;", "const PWOK=0;"),
    # always starts in English (wish of the owner); Uzbek and Russian are in the settings
    ("let l='';try{l=TG.initDataUnsafe.user.language_code}catch(e){}l=(l||navigator.language||'en').slice(0,2);return l==='uz'?0:/ru|be|kk|ky|tg/.test(l)?1:-1})();", "return-1})();"),
    # own bodies instead of the ones made from real cars
    ("load(){return this.ld||(this.ld=fetch('tex/van.bin?v=1')", "load(){return Promise.resolve(null);return this.ld||(this.ld=fetch('tex/van.bin?v=1')"),
    ("function real(id,v,face,tr){", "function real(id,v,face,tr){if(/^(%s)$/.test(id))return;" % '|'.join(SD_OUT)),
    # no servers, no links, no name of the hub
    ("DEBUG&&QS.get('ws')||'wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev/gota',BOT_LINK='https://t.me/PlayRushGames_bot?start=sd_'", "'',BOT_LINK=''"),
    ("'https://t.me/share/url?url='", "''"),
    ("""{let c=(QS.get('room')||'').toUpperCase();if(!c)try{const s=TG.initDataUnsafe.start_param||'';const q=/^sd_([A-Za-z0-9]{5})$/.exec(s);if(q)c=q[1].toUpperCase()}catch(e){}if(/^[A-Z0-9]{5}$/.test(c))setTimeout(()=>{net.car=save.car;net.open('join',c)},300)}""", ""),
    ("'PLAY RUSH','DOʻSTLAR BILAN'", "'SILK ROAD','TOUR'"),
    ("t('PLAY RUSH',", "t('SILK DRIFT',"),
    ('const TR={', 'const TR={"PLAY":["O‘YNASH","ИГРАТЬ"],"WATCH":["KO‘RISH","СМОТРЕТЬ"],"VIDEO":["VIDEO","ВИДЕО"],"COINS":["TANGA","МОНЕТЫ"],"Left today":["Bugun qoldi","Осталось сегодня"],"Watch a short video and get":["Qisqa video ko‘ring va oling:","Посмотрите короткое видео и получите"],"No video right now":["Hozir video yo‘q","Сейчас видео нет"],"Credits":["Mualliflar","Авторы"],"roads":["yo‘l","дорог"],"modes":["rejim","режимов"],"DRIVE":["HAYDASH","ЕЗДА"],"CAMERA":["KAMERA","КАМЕРА"],"PUT BACK":["YO‘LGA QAYTARISH","НА ДОРОГУ"],"CHANGE GEAR":["UZATMA","ПЕРЕДАЧА"],"Some car bodies were made from these models":["Ba’zi mashina kuzovlari shu modellardan qilingan","Некоторые кузова сделаны из этих моделей"],"changed by us":["biz o‘zgartirganmiz","изменено нами"],"Sounds and music":["Ovozlar va musiqa","Звуки и музыка"],"the full list is in the file credits.txt":["to‘liq ro‘yxat credits.txt faylida","полный список в файле credits.txt"],'),
]
SILK_PAGE = [('</style></head>', '.nw{display:none!important}.kys{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:16px}.kys span{display:flex!important;align-items:center;gap:7px;font:700 12px/1 system-ui;letter-spacing:.03em}.kys kbd{font:800 12px/1 system-ui;background:#f3efe6;color:#14110a;border-radius:6px;padding:6px 9px;box-shadow:0 2px 0 #0007}</style></head>')]
# Rebound FC. The page itself knows about portals (PORTAL_): a new player starts in front of the goal, no hub, no friends.
RFC = [
    ("QS.get('ws')||'wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev/futsal',BOT_LINK='https://t.me/PlayRushGames_bot?start=fc_'", "'',BOT_LINK=''"),
    ("'https://t.me/share/url?url='", "''"),
    ("{let s='';try{s=TG.initDataUnsafe.start_param||''}catch(e){}const v=String(QS.get('room')||s||'').toUpperCase().replace(/^FC_/,'');if(/^[A-Z0-9]{5}$/.test(v)){if(save.ctlOk)net.go('join',v);else askCtl(()=>net.go('join',v))}}", ""),
    ("REBOUND FC|★|PLAY RUSH|⚽|", "REBOUND FC|★|STREET CUP|⚽|"),
]
GAMES = {
    'riftbow': ('Riftbow', RIFT_PAGE, RIFT, ['fnt', 'm', 'p', 't', 'music.mp3', 'sfx.mp3', 'SFX-LICENSE.txt'], [], []),
    'rebound-fc': ('Rebound FC', [], RFC, ['music.mp3', 'sfx.mp3', 'SFX-LICENSE.txt'], [], []),
    'silk-drift': ('Silk Drift', SILK_PAGE, SILK, ['env', 'img', 'tex', 'music.mp3', 'sfx.mp3', 'SFX-LICENSE.txt'], SD_SKIP, SD_LIC),
}


def build(slug, out, test, poki=False):
    title, psubs, subs, files, skip, lic_out = GAMES[slug]
    src, dst = ROOT / slug, Path(out) / (slug + ('-poki' if poki else ''))
    if dst.exists():
        shutil.rmtree(dst)
    (dst / 'lib').mkdir(parents=True)
    page = (src / 'index.html').read_text(encoding='utf-8')
    head = ['<script src="https://telegram.org/js/telegram-web-app.js"></script>\n', '<script src="../shared/pr.js"></script>\n']
    for h in head:
        assert page.count(h) == 1, h
    page = page.replace(head[0], (SDK_POKI if poki else SDK) + '\n<script src="lib/portal.js"%s></script>\n' % (' data-site="poki"' if poki else '')).replace(head[1], '')
    libs = re.findall(r'src="\.\./((?:shared|server)/[\w./-]+?)(?:\?v=\d+)?"', page)
    page = re.sub(r'src="\.\./(?:shared|server)/([\w./-]+?)(?:\?v=\d+)?"', lambda m: 'src="lib/%s"' % Path(m[1]).name, page)
    for l in libs:
        shutil.copy(ROOT / l, dst / 'lib' / Path(l).name)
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
        t = lic.read_text(encoding='utf-8').splitlines(True)
        for k in lic_out:
            assert sum(k in x for x in t) == 1, k
        (dst / 'credits.txt').write_text(''.join(x for x in t if not any(k in x for k in lic_out)).replace('(tex/van.bin, ', '('), encoding='utf-8')
        lic.unlink()
    for f in skip:
        (dst / f).unlink()
    z = Path(out) / (dst.name + '.zip')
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
    build(a[0], a[1], '--test' in sys.argv, '--poki' in sys.argv)
