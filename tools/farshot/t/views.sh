# views.sh name WxH query "lv list" code : one picture per level, three at a time
i=0;for l in $4;do NB=1 T=80 bash $(dirname $0)/../go.sh $1$l "$2" "$3&lv=$l" "$5" 2>&1 | grep -v "Scripts\|^ready" & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
