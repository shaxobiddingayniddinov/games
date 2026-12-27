import sys,re,statistics as st
sys.path.insert(0,'..');from launch import cards
T=[('plane / pilot','airplane|plane\\b|pilot|flight|airline|\\bjet\\b|helicopter|air ambulance'),
('driving, cars, bikes','driv|racing|\\bcar\\b|\\bcars\\b|truck|\\bbike|motorcycle|moto\\b|drift|highway|overtak|taxi|\\bcab\\b|\\bbus\\b|traffic'),
('open world city / gangster / police','open.world|gangster|mafia|police|heist|\\bgta|city sandbox|bank'),
('destroy / ragdoll sandbox','destro|destruct|ragdoll|smash|demolish|wreck|tearing down|sandbox'),
('shop / business / tycoon','tycoon|shop\\b|store|business|manage|sell|resell|repair|dealership|restaurant|cafe|factory|auction'),
('clean / dig / relax job','clean|dig\\b|digging|shred|peel|asmr|satisf|relax|hoard|power.?wash|mow|sweep'),
('obby / +1 speed / steal','obby|\\+1|speed for|parkour|steal|brainrot|treadmill|rob a'),
('sport','football|soccer|basket|futsal|padel|tennis|golf|championship|goalkeeper|penalty|boxing|cricket|bowling|sport'),
('shooter','shoot|fps|gun|sniper|bullet|soldier'),
('war / army / conquest','army|troop|war\\b|conquest|battle|territor|kingdom|castle|empire|tribe'),
('survivor / roguelite','surviv(?:or|e waves)|horde|roguelite|roguelike|bullet heaven|waves of'),
('horror','horror|scary|backroom|haunt|creepy|monster hid'),
('merge / match / block puzzle','merge|match|block puzzle|sort|2048|jigsaw|mahjong|solitaire|tile'),
('word / quiz / brain','word|quiz|guess|trivia|brain|logic|sudoku|puzzle'),
('idle / clicker','idle|click|incremental'),
('io / online','\\.io|multiplayer|online|co-op|with friends'),
('dress-up / make-up','dress|makeup|fashion|salon|nail|decorat|avatar')]
for p in('crazygames','poki'):
    C=[c for c in cards(p) if c[6].strip().lower().startswith(p[:4]) and c[3]>0];m=st.median(c[3] for c in C);hi=1e5 if p[0]=='c' else 2e4
    print('=====',p,len(C),'median',m,'share of hits',round(sum(c[3]>=hi for c in C)/len(C)*100))
    R=[]
    for n,r in T:
        g=[c for c in C if re.search(r,(c[1]+' '+c[2]).lower())]
        if len(g)<4:continue
        v=[c[3] for c in g];R.append((sum(x>=hi for x in v)/len(v),n,len(g),st.median(v),sum(x>=1e6 for x in v),sum(v)/sum(c[3] for c in C)))
    for r in sorted(R,reverse=True):print(f"{r[0]*100:4.0f}% hits | n={r[2]:3} | median {r[3]:9.0f} | 1M+ {r[4]} | share of all plays {r[5]*100:4.1f}% | {r[1]}")
    nod=sum(1 for c in C if re.match(r'^(\w[\w-]* )?game by|^\w+ game\.?$|^$|^.{0,60}$',c[2]));print('short descriptions',nod)
