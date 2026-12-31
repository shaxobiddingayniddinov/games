#!/bin/bash
# q.sh: build and check the syntax
cd /home/user/games && bash tools/bura/build.sh >/dev/null && python3 -c "
s=open('bura/index.html').read();i=s.index('<script>\n(()=>{')+9;open('/tmp/bura_chk.js','w').write(s[i:s.rindex('</script>')])" && node --check /tmp/bura_chk.js 2>&1 | cut -c1-300 | head -8
