#!/bin/bash
# joins the parts to bura/index.html
cd "$(dirname "$0")/src" && cat 00_head.html [1-9]*.js > ../../../bura/index.html && wc -c ../../../bura/index.html
