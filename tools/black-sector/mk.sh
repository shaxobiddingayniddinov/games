cd /tmp/claude-0/s/174674653635/scratchpad/bs/src
{ cat head.html; for f in $(ls [1-9]*.js); do cat $f; echo; done; echo '})();</script></body></html>'; } > /home/user/games/black-sector/index.html
sed -n '/^<script>(()=>/,$p' /home/user/games/black-sector/index.html | sed 's#^<script>##;s#</script>.*##' > ../chk.js; node --check ../chk.js && wc -c /home/user/games/black-sector/index.html
