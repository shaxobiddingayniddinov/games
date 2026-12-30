# run.sh '{"up":{}}' "0,1" "2,3" : roads by stand-ins in parallel
E1=$1; shift; i=0; bash mk.sh; for k in "$@"; do i=$((i+3)); LQ=$(python3 -c "import json,sys;d=json.loads(sys.argv[1]);d['legs']=[int(x) for x in sys.argv[2].split(',')];print(json.dumps(d))" "$E1" "$k") timeout 115 node sim.js legs.js $i 2>&1 | grep -v deprecated | cut -c1-${W:-800} & done; wait
