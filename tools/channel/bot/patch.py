# python3 patch.py <worker.js> : channel posts without a button under them (it hides the comments), the play link stands in the text; /tuzat <file> = mend a post that is out
import sys
p=sys.argv[1];s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
r("""    const kb = { inline_keyboard: [[{ text: "▶️ O'YNASH · ИГРАТЬ", url: `https://t.me/${BOT}?start=g_${slug}` }]] };
""","""    // no button under a channel post: Telegram then hides the comments; the play link stands in the text
""")
r("tail = '\\n\\n💬 Fikringizni","tail = `\\n\\n🎮 <b><a href=\"https://t.me/${BOT}?start=g_${slug}\">O'YNASH · ИГРАТЬ</a></b>` + '\\n\\n💬 Fikringizni")
r("    const r = await send(chan(env), cap, kb, only !== 'channel');","""    if (a.edit) { // mend the post that is out already
      const e = cp ? await api(env, 'editMessageCaption', { chat_id: chan(env), message_id: cp, caption: cap, parse_mode: 'HTML' }) : { description: 'no post' };
      return { ok: !!e.ok, channel: !!e.ok, channelError: e.ok ? undefined : e.description };
    }
    const r = await send(chan(env), cap, undefined, only !== 'channel');""")
r("  if (c === '/kanal' && isAdmin","  if ((c === '/kanal' || c === '/tuzat') && isAdmin")
r("{ only: 'channel', force: 1 })","{ only: 'channel', force: 1, edit: c === '/tuzat' })")
r("`✅ Kanalga chiqdi: ${chan(env)}`","(c === '/tuzat' ? '✅ Post tuzatildi: ' : '✅ Kanalga chiqdi: ') + chan(env)")
open(p,'w').write(s)
