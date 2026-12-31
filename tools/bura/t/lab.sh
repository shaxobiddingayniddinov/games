#!/bin/bash
# lab.html in bura/: only the cards and the heroes, for pictures (removed after use)
cd "$(dirname "$0")/../src" && { cat 00_head.html 10*.js 12*.js 14*.js 20*.js 24*.js 30*.js; echo 'QUAL=0;layout();Promise.all([document.fonts.load("900 40px BC","10AKQJ")]).then(loadImgs).then(()=>buildSheet(()=>{window.LAB={Person,RD,SHEET,HERO,HKEY,BKN,T3,SMX,SOFT};}));})();</script></body></html>'; } > ../../../bura/lab.html
