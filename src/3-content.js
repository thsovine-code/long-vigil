/* ---------- spells: tune the game here ----------
   Order never matters: Ember + Frost is Frost + Ember. Any chain without a page of its own casts the spells inside it.
   Each spell gets q = {x, y, p, k}: where, how strong, and every rune in the chain. land:1 means it only touches foes that walk. */
const SPELLS={
  /* one rune */
  E:['Spark','A small burst that burns.',q=>blast(q,q.x,q.y,50,9,{burn:4})],
  F:['Rime','A small burst of cold. Slows.',q=>blast(q,q.x,q.y,54,8,{chill:.8})],
  S:['Boulder','A heavy knock to one foe.',q=>drop(q,q.x,q.y,.12,26,20,{kb:26})],
  G:['Gust','Throws back a wide row of flyers. Walkers stand firm.',q=>band(q,q.y,76,160,5,{kb:120})],
  Z:['Bolt','Strikes, then jumps to two more.',q=>arc(q,q.x,q.y,9,2,130)],
  M:['Dusk','Draws foes in. They take half again as much harm for a while.',q=>{pull(q.x,q.y,130,60);blast(q,q.x,q.y,80,5,{hush:4})}],
  O:['Ray','A beam from your lantern. Dazzles.',q=>beam(q,0,14,10,{daze:6})],
  /* two runes */
  EE:['Blaze','A wide burst with a long burn.',q=>blast(q,q.x,q.y,86,22,{burn:14})],
  EF:['Steam','A scalding cloud that hangs and slows.',q=>zone(q,'steam',q.x,q.y,80,4,6,{chill:.35})],
  ES:['Magma','A pool that burns whatever walks through it. Flyers pass over.',q=>zone(q,'lava',q.x,q.y,66,6,11,{burn:4,land:1})],
  EG:['Wildfire','A line of fire sweeps up from the wall.',q=>wave(q,'fire',15,{burn:9,kb:16})],
  EZ:['Flare','A burst that throws lightning outward.',q=>{blast(q,q.x,q.y,56,14,{burn:3});arc(q,q.x,q.y,10,4,170)}],
  EM:['Witchfire','Six flames that find their own way.',q=>darts(q,6,9,{burn:3})],
  EO:['Sunfire','A broad beam that burns and dazzles.',q=>beam(q,0,26,20,{burn:9,daze:6})],
  FF:['Freeze','Stops everything near it cold.',q=>blast(q,q.x,q.y,94,14,{stun:2.200,chill:1})],
  FS:['Glacier','A wall of ice holds back foes that walk.',q=>wall(q,'ice',q.y,5,5,{chill:.5})],
  FG:['Blizzard','Snow across the whole field. Slows and stings.',q=>zone(q,'snow',W/2,q.y,0,5,4,{chill:.4,h:86})],
  FZ:['Shatter','Jumps to five. Chilled foes take double.',q=>arc(q,q.x,q.y,13,5,150,{crack:2,chill:.5})],
  FM:['Stillness','Every foe slows for 4 seconds.',q=>{G.still=Math.max(G.still,4);blast(q,q.x,q.y,90,14,{chill:.6});ring(q.x,q.y,20,W,.9,RUNES.F.c)}],
  FO:['Prism','Light splits into five beams. Slows and dazzles.',q=>{for(let i=-2;i<=2;i++)beam(q,i*.24,9,12,{chill:.3,daze:6})}],
  SS:['Crag','A great stone falls.',q=>drop(q,q.x,q.y,.35,54,46,{kb:34,stun:.5})],
  SG:['Rockfall','Seven stones rain around the spot.',q=>{for(let i=0;i<7;i++){const a=i*2.4,d=Math.sqrt(i)*34;drop(q,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,.12+i*.1,34,13)}}],
  SZ:['Quake','Shakes every foe that walks.',q=>{shake=1;for(const f of[...G.foes])hit(f,17,q,{stun:.9,land:1});ring(W/2,G.y,30,W,.7,RUNES.S.c)}],
  SM:['Tomb','Crushes one foe. Takes a fifth of what is left.',q=>{const f=closest(q.x,q.y,130);if(f){drop(q,f.x,f.y,.25,30,34,{share:.2,stun:1,on:f})}else drop(q,q.x,q.y,.25,30,34)}],
  SO:['Ward','A shell that takes one hit for you.',q=>{ward(1);blast(q,q.x,q.y,52,12)}],
  GG:['Squall','Throws every flyer back. Walkers stand firm.',q=>band(q,H*.5,H,W,9,{kb:130})],
  GZ:['Tempest','A cloud that keeps striking.',q=>zone(q,'cloud',q.x,q.y,88,4.500,0,{bolt:13})],
  GM:['Whirl','A spinning wind that carries foes away.',q=>zone(q,'whirl',q.x,q.y,84,2.800,7,{pull:90,vy:-46,kb:13})],
  GO:['Zephyr','A bright wind clears the space before the wall, and dazzles.',q=>band(q,G.y-100,170,W,14,{kb:150,daze:8})],
  ZZ:['Thunder','Jumps to seven foes.',q=>arc(q,q.x,q.y,17,7,190,{stun:.25})],
  ZM:['Hex','Links foes. Harm to one spreads to all.',q=>{blast(q,q.x,q.y,115,10,{hex:6})}],
  ZO:['Smite','Light falls on the strongest foe near.',q=>{const f=[...G.foes].filter(f=>hyp(f.x-q.x,f.y-q.y)<170).sort((a,b)=>b.hp-a.hp)[0];smite(q,f?.x??q.x,f?.y??q.y,58,f)}],
  MM:['Well','Pulls hard, and grinds what it holds.',q=>zone(q,'well',q.x,q.y,100,3,8,{pull:120})],
  MO:['Halo','A ring of light opens from your lantern. Foes take more harm, and do less.',q=>wave(q,'halo',22,{hush:4,daze:8})],
  OO:['Dawnlight','Strikes and dazzles all that is close to the wall.',q=>blast(q,W/2,G.y-80,185,34,{daze:10})],
  /* three runes */
  EEE:['Inferno','A burst as wide as the field.',q=>{blast(q,q.x,q.y,150,52,{burn:30});shake=.6}],
  EES:['Volcano','A pool for those that walk, and thrown fire for the rest.',q=>{zone(q,'lava',q.x,q.y,60,5,12,{burn:4,land:1});for(let i=0;i<10;i++){const a=R()*TAU,d=50+R()*100;drop(q,q.x+Math.cos(a)*d,q.y+Math.sin(a)*d*.8,.4+i*.35,42,20,{burn:4,fire:1})}}],
  EEF:['Geyser','A column of steam throws foes far back.',q=>{blast(q,q.x,q.y,92,44,{kb:210,burn:8,chill:.5});zone(q,'steam',q.x,q.y,70,3,6)}],
  EFF:['Rimefire','Cold flame. Freezes and burns at once.',q=>blast(q,q.x,q.y,118,40,{burn:22,stun:1.800,chill:1})],
  EFS:['Obsidian','Glass bursts out in every direction.',q=>{blast(q,q.x,q.y,50,24);shards(q,16,19)}],
  ESS:['Meteor','Slow to land. Very little is left.',q=>{drop(q,q.x,q.y,.9,112,96,{burn:14,stun:.6,fire:1,big:1})}],
  FFS:['Avalanche','Snow rolls up the field and buries all that walk.',q=>wave(q,'snow',56,{chill:1,kb:80,stun:.8,land:1})],
  FSS:['Menhir','Standing stones. Nothing walks past for 8 seconds.',q=>wall(q,'stone',q.y,8,9,{chill:.4})],
  FFF:['Winter','The whole field freezes.',q=>{for(const f of[...G.foes])hit(f,28,q,{stun:2.600,chill:1});ring(q.x,q.y,20,W*1.200,1,RUNES.F.c)}],
  SSS:['Mountain','It lands on everything.',q=>{drop(q,q.x,q.y,.6,135,82,{stun:1.400,kb:40,big:1})}],
  EGZ:['Firestorm','A burning whirlwind that throws lightning.',q=>zone(q,'fire',q.x,q.y,92,5,13,{pull:50,bolt:15,burn:4})],
  EGO:['Phoenix','It rises from the wall and burns its way up the field.',q=>wave(q,'phoenix',56,{burn:22,daze:6})],
  ESG:['Ashfall','Hot ash over the whole field.',q=>{zone(q,'ash',W/2,H*.42,0,6,8,{h:H,burn:3})}],
  FGZ:['Thundersnow','A blizzard with lightning in it.',q=>zone(q,'snow',W/2,q.y,0,6,7,{chill:.5,h:110,bolt:17})],
  FMO:['Aurora','A curtain of light. Slows, harms and dazzles.',q=>zone(q,'aurora',W/2,q.y,0,7,12,{chill:.45,h:70,daze:6})],
  FSM:['Deep Ice','Seals foes in ice. Takes a quarter of what is left.',q=>{for(const f of[...G.foes])if(hyp(f.x-q.x,f.y-q.y)<150)hit(f,24,q,{share:.25,stun:3,chill:1});disc2(q.x,q.y,150,.6,RUNES.F.c)}],
  SZM:['Rift','The ground opens under all that walk, and swallows the weak.',q=>zone(q,'rift',q.x,q.y,112,3.5,17,{pull:120,cull:.35,land:1})],
  SOO:['Bastion','Two wards, and a wall of light even flyers cannot cross.',q=>{ward(2);wall(q,'light',q.y,7,11,{daze:8})}],
  GGZ:['Cyclone','Moves up the field, pulling and striking.',q=>zone(q,'cloud',q.x,q.y,104,5,8,{pull:70,vy:-24,bolt:20})],
  GGG:['Hurricane','Throws flyers to the far edge, and staggers those that walk.',q=>band(q,H*.5,H,W,28,{kb:280,stun:.6})],
  ZZZ:['Stormcall','Sixteen strikes, wherever foes stand.',q=>{for(let i=0;i<16;i++)G.later.push({t:.1+i*.13,f:()=>{const f=pick(G.foes);if(f)smite(q,f.x,f.y,21,f,1)}})}],
  ZOO:['Judgment','Three pillars of light fall on the three strongest.',q=>{[...G.foes].sort((a,b)=>b.hp-a.hp).slice(0,3).forEach((f,i)=>G.later.push({t:.1+i*.18,f:()=>smite(q,f.x,f.y,84,f)}))}],
  EMM:['Balefire','Fourteen flames that never miss.',q=>darts(q,14,15,{burn:6})],
  EOO:['Noon','A beam as wide as a road. Dazzles.',q=>beam(q,0,58,70,{burn:14,daze:8})],
  EMO:['Corona','A ring of fire goes out, and comes back.',q=>{ringWave(q,q.x,q.y,26,{burn:6})}],
  MMM:['Abyss','A deep dark that drags foes in and grinds them.',q=>{zone(q,'well',q.x,q.y,122,3.5,16,{pull:150,hush:2});stain(q)}],
  OOO:['Sunrise','Strikes and dazzles the whole field.',q=>{for(const f of[...G.foes])hit(f,50,q,{daze:14});ring(W/2,G.y,30,H,1,RUNES.O.c)}],
  /* four runes */
  EFGS:['Four Winds','Fire, ice, stone and air, all at once.',q=>{wave(q,'fire',34,{burn:12});G.later.push({t:.5,f:()=>wave(q,'snow',34,{chill:1,kb:50})});shards(q,12,26);for(let i=0;i<6;i++)drop(q,W*(i+.5)/6,q.y+(i%2)*50,.5+i*.1,46,34)}],
  EESS:['Cataclysm','Four meteors.',q=>{for(let i=0;i<4;i++)drop(q,clamp(q.x+[0,-90,90,0][i],30,W-30),q.y+[0,-40,-40,-110][i],.7+i*.35,104,78,{burn:12,fire:1,big:1})}],
  EEFF:['Equinox','Half fire, half ice. Nothing between.',q=>{blast(q,q.x,q.y,190,120,{burn:34,stun:2.200,chill:1});shake=.8}],
  FFMM:['Long Night','Every foe sleeps for 5 seconds.',q=>{for(const f of[...G.foes])hit(f,36,q,{stun:5,hush:7,chill:1});ring(q.x,q.y,20,H,1.200,RUNES.M.c)}],
  GGZZ:['Worldstorm','A storm over all of it.',q=>{band(q,H*.5,H,W,24,{kb:150});zone(q,'cloud',W/2,H*.4,W,7,9,{bolt:34})}],
  OOSS:['Sanctuary','Three wards, and a wall of light that stands for 14 seconds.',q=>{ward(3);wall(q,'light',Math.min(q.y,G.y-90),14,20,{daze:10})}],
  EEOO:['Sun Wyrm','A dragon of light crosses the field.',q=>wave(q,'wyrm',112,{burn:44,stun:.5,daze:8})],
  ZMMO:['Unmaking','Links every foe, then pulls the thread.',q=>{for(const f of[...G.foes])hit(f,30,q,{hex:8,hush:8});G.later.push({t:.6,f:()=>arc(q,q.x,q.y,60,12,400)})}],
  /* five runes */
  EFSGZ:['Worldsong','Everything you know, in one breath.',q=>{shake=1;for(const f of[...G.foes])hit(f,170,q,{burn:50,chill:1,stun:2.500,kb:120});for(const[i,k]of[...'EFSGZ'].entries())ring(q.x,q.y,20+i*20,H,1+i*.12,RUNES[k].c)}],
  FFFGM:['Last Winter','It covers the field, and it stays.',q=>{for(const f of[...G.foes])hit(f,110,q,{stun:5,chill:1,hush:8});zone(q,'snow',W/2,H*.4,0,9,18,{chill:.7,h:H})}],
  EEOOO:['Daybreak','The night ends early. Foes without a name are gone.',q=>{shake=.8;for(const f of[...G.foes])hit(f,f.boss||f.type==='elder'?320:9999,q,{});ring(W/2,G.y,30,H*1.200,1.200,RUNES.O.c)}]};
{for(const k of Object.keys(SPELLS)){const n=keyOf(k);if(n!==k){SPELLS[n]=SPELLS[k];delete SPELLS[k]}}}
/* spells whose point is to throw foes back, or carry them off */
const THROWS=new Set(['G','GG','GM','GO','EEF','FFS','GGZ','GGG','EFGS','GGZZ','EFSGZ'].map(k=>keyOf(k)));
const SPELL_KEYS=Object.keys(SPELLS).sort((a,b)=>a.length-b.length);
/* how a chain without its own page comes apart: the largest spell inside it, then the rest */
const holds=(big,small)=>{let b=big;for(const c of small){const i=b.indexOf(c);if(i<0)return null;b=b.slice(0,i)+b.slice(i+1)}return b};
const splits={};
function resolve(k){
  if(!k)return[];if(SPELLS[k])return[k];if(splits[k])return splits[k];
  for(let n=k.length-1;n>0;n--)for(const s of SPELL_KEYS)if(s.length===n){const rest=holds(k,s);if(rest!==null)return splits[k]=[s,...resolve(rest)]}
  return[];
}
const nameOf=k=>resolve(k).map(s=>SPELLS[s][0]).join(' + ');

/* ---------- foes ---------- */
const FOES={
  wisp:{name:'Wisp',air:1,body:'spirit',hp:16,r:18,v:29,leak:6,light:4,from:1,w:9,text:'Drifts toward the town. They come in rows.'},
  root:{name:'Rootling',body:'wood',hp:20,r:19,v:24,leak:7,light:5,from:1,w:8,text:'A stump that learned to walk. They come in rows.'},
  moth:{name:'Dust moth',air:1,body:'beast',hp:10,r:17,v:50,leak:5,light:5,from:1,w:4,text:'Quick, and flutters side to side.'},
  husk:{name:'Husk',body:'armor',hp:30,r:23,v:21,leak:10,light:9,from:2,w:5,seal:2,text:'Old armor, sealed. Break the seal to hurt it.'},
  puff:{name:'Puffcap',body:'wood',hp:24,r:21,v:26,leak:8,light:6,from:3,w:4,text:'Bursts into three spores, and those fly.'},
  hexer:{name:'Hedge witch',hp:28,r:21,v:24,leak:9,light:9,from:4,w:3,text:'Stops halfway and sends motes at you.'},
  owl:{name:'Hollow owl',air:1,body:'beast',hp:24,r:21,v:26,leak:9,light:8,from:4,w:3,text:'Glides in wide arcs, then dives.'},
  hound:{name:'Hound',body:'beast',hp:20,r:20,v:34,leak:8,light:7,from:5,w:4,text:'Waits, then runs.'},
  wraith:{name:'Wraith',air:1,body:'spirit',hp:26,r:21,v:30,leak:8,light:8,from:6,w:3.500,text:'While it fades, only Sun can touch it.'},
  garg:{name:'Gargoyle',air:1,body:'armor',hp:46,r:25,v:21,leak:12,light:12,from:6,w:3,text:'Stone that flies. Lightning finds it.'},
  spore:{name:'Spore',air:1,body:'wood',hp:6,r:9,v:40,leak:2,light:1,w:0},
  mote:{name:'Mote',air:1,hp:3,r:8,v:66,leak:3,light:1,w:0,text:'Small, dark and quick. Any spell breaks one.'},
  moonless:{name:'Moonless',body:'void',hp:72,r:24,v:30,leak:14,light:10,w:0,text:'Woken by too much dark in one place. No Moon rune can hurt or hold it.'},
  elder:{name:'Grove elder',body:'wood',hp:150,r:32,v:13,leak:26,light:40,seal:3,w:0,text:'Seals itself again. Fell one for an extra gift.'},
  stag:{name:'Hollow Stag',body:'beast',hp:620,r:42,v:6,leak:45,light:160,w:0,boss:1,hint:'Match its seals, then strike while it is open'},
  bell:{name:'Drowned Bell',body:'armor',hp:700,r:42,v:6,leak:45,light:160,w:0,boss:1,hint:'Its toll shakes loose a rune. Cast before it rings'},
  wyrm:{name:'Moon-Eater',air:1,body:'beast',hp:500,r:27,v:6,leak:45,light:160,w:0,boss:1,hint:'Break every coil to reach the head'},
  coil:{name:'Coil',air:1,body:'beast',hp:70,r:18,v:0,leak:0,light:12,w:0,boss:2},
  mask:{name:'The Two Faces',air:1,body:'spirit',hp:400,r:33,v:6,leak:35,light:90,w:0,boss:1,hint:'Each wears its own seal. One spell can hold both'}};
/* what a foe is made of: one rune bites deeper, one barely bites. Flyers add their own: Gale and Storm bite, Stone does not */
const BODIES={spirit:{name:'Spirit',up:'O',down:'S'},wood:{name:'Wood',up:'E',down:'Z'},armor:{name:'Armor',up:'Z',down:'E'},beast:{name:'Beast',up:'F',down:'M'},void:{name:'Void',up:'O',none:'M'}};
const runeOn=(t,r)=>{const d=FOES[t],b=BODIES[d.body]||{};if(b.none===r)return 0;const up=TUNE.bite*(1+pp('kind')),dn=1-TUNE.dull*(1-pp('thru'));return(b.up===r?up:b.down===r?dn:1)*(d.air?(r==='G'||r==='Z'?up:r==='S'?dn:1):1)};
/* a spell counts as the average of its runes, so a mix softens both the good and the bad */
const bodyMul=(t,k)=>{let s=0;for(const r of k)s+=runeOn(t,r);return s/k.length};
/* marks never ask for a rune the body shrugs off, and lean toward one that bites */
const markFor=t=>{const l=G.runes.filter(r=>runeOn(t,r)>=1);if(!l.length)return pick(G.runes);const best=l.filter(r=>runeOn(t,r)>1);return pick(best.length&&R()<.45?best:l)};
const BOSSES={stag:FOES.stag,bell:FOES.bell,wyrm:FOES.wyrm,mask:FOES.mask};

/* ---------- gifts between nights ---------- */
const GIFTS={
  wick:{name:'Higher wall',text:'The wall holds 20 more, and mends 20 now',max:4,d:'M3 6h3v2.500h3V6h6v2.500h3V6h3v5H3zM3 12.500h5v3H3zM9.500 12.500h5v3h-5zM16 12.500h5v3h-5zM3 17h8v3.500H3zM12.500 17H21v3.500h-8.500z'},
  mending:{name:'Night masons',text:'Each night kept mends the wall 8 more',max:3,d:'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z'},
  chisel:{name:'Fine chisel',text:'Clean runes add twice as much power',max:2,d:'M15 2l7 7-3 3-7-7zM11 7l6 6-9 8-5 1 1-5z'},
  echo:{name:'Echoing stones',text:'One cast in five happens twice',max:3,d:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5a9 9 0 0 1 9 9h-2.500A6.500 6.500 0 0 0 12 5.500zM3 12h2.500A6.500 6.500 0 0 0 12 18.500V21a9 9 0 0 1-9-9z'},
  linger:{name:'Clinging rune',text:'One cast in three keeps a rune in the chain',max:2,d:'M7 8a4 4 0 0 0 0 8h4v-2.500H7.500a1.500 1.500 0 0 1 0-3H11V8zm6 0v2.500h3.500a1.500 1.500 0 0 1 0 3H13V16h4a4 4 0 0 0 0-8zM9 11h6v2H9z'},
  kindred:{name:'Kindred runes',text:'Spells with a repeated rune are 35% stronger',max:3,d:'M12 3l5 6-5 6-5-6zM12 11l5 6-5 6-5-6z'},
  motley:{name:'Motley runes',text:'Spells where every rune differs are 25% stronger',max:3,d:'M7 3l4 7H3zM17 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 14h7v7H4zM17 13l5 4.500-5 4.500-5-4.500z'},
  weak:{name:'Owl’s eye',text:'Matching a foe’s rune hurts it 30% more',max:3,d:'M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z'},
  burst:{name:'Loud seals',text:'A broken seal bursts and hurts what is near',max:3,d:'M12 2l2.500 6.500L21 6l-4 6 4 6-6.500-2.500L12 22l-2.500-6.500L3 18l4-6-4-6 6.500 2.500z'},
  spread:{name:'Dry grass',text:'Burning foes set others alight when they fall',max:2,d:'M5 21c0-7-3-9-3-14 3 2 5 5 6 9 0-6 1-9 4-13 2 4 3 7 3 13 1-4 3-7 6-9 0 5-3 7-3 14z'},
  cold:{name:'Deep cold',text:'Chills and freezes last 40% longer',max:2,d:'M10.700 2h2.600v7.700l6.700-3.900 1.300 2.300-6.700 3.900 6.700 3.900-1.300 2.300-6.700-3.900V22h-2.600v-7.700L4 18.200l-1.300-2.300 6.700-3.900-6.700-3.900L4 5.800l6.700 3.900z'},
  opener:{name:'First light',text:'The first two spells each night are twice as strong',max:2,d:'M4 17a8 8 0 0 1 16 0zM11 3h2v4h-2zM3.500 7l1.700-1.200 2.500 3L6 10zM20.500 7l-1.700-1.200-2.500 3L18 10zM2 19h20v2H2z'},
  slow:{name:'Slow hands',text:'Time slows more, and for longer, while you draw',max:2,d:'M6 2h12v4l-4.500 6 4.500 6v4H6v-4l4.500-6L6 6z'},
  harmony:{name:'Clear song',text:'Harmony builds 40% faster',max:2,d:'M9 4l11-2v13a3.500 3 0 1 1-2.500-2.900V6.500L11.500 7.700V17A3.500 3 0 1 1 9 14.100z'},
  rush:{name:'Backs to the wall',text:'While the wall is below 40%, spells are 40% stronger',max:2,d:'M12 21C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 21z'},
  key:{name:'Skeleton key',text:'Seals of three or more open with one rune missing',max:1,rare:1,d:'M8 6a5 5 0 1 0 4.700 6.700H16V16h3v-3.300h2V10h-8.300A5 5 0 0 0 8 6zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'},
  save:{name:'Inner wall',text:'Once, when the wall would fall, it holds at 1 and you gain three wards',max:1,rare:1,d:'M9 21h6v2H9zM8 18h8v2H8zM12 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-4 4-6 6-11z'},
  weight:{name:'Old names',text:'Spells of four runes or more are 40% stronger',max:2,rare:1,ok:()=>G.cap>3,d:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'}};

/* ---------- the way on: chosen each night except before a boss ---------- */
const PATHS={
  moor:{name:'Open moor',text:'The night as usual.',scene:'moor',d:'M2 17c4-6 7-6 10-2 3-5 6-6 10-1v6H2z'},
  glade:{name:'Quiet glade',text:'Mends the wall in full. Fewer foes, but 40% less light.',scene:'birch',d:'M12 2l6 9h-3l4 6h-5.500v5h-3v-5H5l4-6H6z'},
  road:{name:'Crowded road',text:'Many more foes. Choose two gifts after it.',scene:'road',d:'M10 3h4l6 18h-6.500l-.7-5h-1.600l-.7 5H4z'},
  ruins:{name:'Sealed ruins',text:'Most foes wear seals. 60% more light.',scene:'ruins',d:'M3 21V9a4 4 0 0 1 8 0v12H8.500v-7h-3v7zM13 21V6h3v3h2V6h3v15z'},
  fog:{name:'Low fog',text:'Foes stay hidden until they are close. A rare gift after it.',scene:'fen',d:'M3 6h13v2.500H3zM8 10.700h13v2.500H8zM3 15.500h13V18H3z'},
  gale:{name:'Windy pass',text:'Foes come a quarter faster. Light counts double.',scene:'pass',d:'M2 8h12a3 3 0 1 0-3-3H8.500a5.500 5.500 0 1 1 5.500 5.500H2zM2 13h15a4 4 0 1 1-4 4h2.500a1.500 1.500 0 1 0 1.500-1.500H2z'}};

/* ---------- winters: each keeps every rule before it ---------- */
const WINTERS=[
  ['First watch','The vigil as you know it.'],
  ['Thicker dark','One foe in six brings another.'],
  ['Quick feet','Foes come 12% faster. Three Abysses in one place wake the Moonless, and no Moon rune can touch them.'],
  ['Strange seals','Many more foes wear seals.'],
  ['Cold mortar','The wall mends half as much between nights.'],
  ['Shifting marks','Some foes keep changing the rune that hurts them.'],
  ['Last breath','Falling foes sometimes leave a mote behind.'],
  ['Kept company','Bosses are 50% tougher, and never alone.'],
  ['Old stones','The wall holds 30 less.'],
  ['The longest night','Foes toughen much faster.']];
const WI=n=>(G?.winter||1)>=n;

/* ---------- keepers: each knows different runes at the start ---------- */
const KEEPERS={
  hazel:{name:'Hazel',need:0,runes:'EFS',text:'Knows Ember, Frost and Stone. Steady in every weather.',a:'#fbf1de',b:'#dcc7a4',trim:'#ff9670'},
  rook:{name:'Rook',need:1,runes:'GZE',flame:80,slow:1,text:'Knows Gale, Storm and Ember. Time slows more while drawing, but the wall holds only 80.',a:'#9fb4d8',b:'#6d82ab',trim:'#ffd659'},
  sorrel:{name:'Sorrel',need:3,runes:'MFO',start:['harmony'],text:'Knows Moon, Frost and Sun. Harmony builds 40% faster.',a:'#dcc6f5',b:'#ab90cf',trim:'#8fd8f7'},
  bram:{name:'Bram',need:5,runes:'SO',flame:140,cap:4,text:'Knows only Stone and Sun, with a wall that holds 140. The chain holds four from the start.',a:'#c9d8b0',b:'#92a678',trim:'#fff0b4'},
  yarrow:{name:'Yarrow',need:7,runes:'EFSGZMO',cap:2,text:'Knows every rune. The chain holds two until the first boss falls.',a:'#f3b9a4',b:'#c98370',trim:'#a5e8c2'}};

/* ---------- one goal a night, for a little more light. Never needed, and most of them ask for a mix ----------
   need: how many times. w: how often it comes up. ok: whether it makes sense tonight. see = what is known to be coming */
const GOALS={
  spell:{w:3,need:()=>2,text:g=>`Cast ${SPELLS[g.k][0]} twice`,ok:()=>goalSpells().length},
  mixes:{w:2,need:n=>Math.min(9,(bossNight(n)?3:5)+(n/4|0)),text:g=>`Cast ${g.need} different spells`},
  three:{w:2,need:n=>bossNight(n)?1:Math.min(5,2+(n/4|0)),text:g=>`Cast ${g.need>1?g.need+' spells':'a spell'} with three different runes`,ok:()=>G.cap>2&&G.runes.length>2},
  row:{w:2,need:n=>bossNight(n)?4:Math.min(9,5+(n/5|0)),text:g=>`Cast ${g.need} spells in a row with no repeats`},
  seals:{w:1,need:(n,see)=>Math.min(5,Math.floor(see.sealed*.5)),text:g=>`Break ${g.need} seals`,ok:see=>see.sealed>3},
  flock:{w:1,need:()=>2,text:()=>'Twice, fell three foes with one spell',ok:(see,n)=>!bossNight(n)&&n>1},
  air:{w:2,need:(n,see)=>Math.min(10,Math.floor(see.fly*.35)),text:g=>`Fell ${g.need} flyers with Gale or Storm in the spell`,ok:see=>see.fly>8&&(G.runes.includes('G')||G.runes.includes('Z'))},
  clean:{w:1,need:n=>bossNight(n)?6:12,text:g=>`Draw ${g.need} clean runes`},
  hold:{w:1,need:()=>1,text:()=>'Let nothing touch the wall',ok:(see,n)=>n>1&&!bossNight(n)}};
/* spells of two or three runes that mix, least cast first. A daily goes by this vigil alone, so it stays the same for everyone */
const goalSpells=()=>{const cast=G.daily?G.used:save.book;return SPELL_KEYS.filter(k=>k.length>1&&k.length<=Math.min(3,G.cap)&&new Set(k).size>1&&[...k].every(r=>G.runes.includes(r))).sort((a,b)=>(cast[a]||0)-(cast[b]||0))};

/* ---------- numbers to tune ---------- */
const TUNE={hp:1.17,hpAdd:.10,late:1.17,speed:.022,gap:[3.9,.2,2],gather:.24,mend:12,
  power:[0,1,1.15,1.25,1.35,1.5], /* by runes in the chain, on top of what the spells do themselves */
  variety:[0,1,1.1,1.22,1.35,1.5], /* by how many different runes the spell holds */
  wear:.15,rest:8, /* each repeat costs a spell this much, down to 40%. Any other cast gives one step back, and so do this many seconds */
  /* spells that throw foes back share one wear: a second in a row throws half as far, a third not at all. Any other spell gives one step back,
     and so does a rest of this many seconds. Each foe can also only be thrown this far in all before it digs in */
  pushRest:7,give:240,
  bite:1.4,dull:.35,
  match:2,miss:.6,clean:.25,rune:.16,learn:.08,etch:.5,
  tough:[1,1.1,1.22,1.36,1.52,1.7,1.92,2.2,2.55,3] /* by winter */};
const hpAt=n=>Math.pow(TUNE.hp,Math.min(n,8)-1)*(1+TUNE.hpAdd*(n-1))*Math.pow(TUNE.late,Math.max(0,n-8))*(WI(10)?1+.12*(n-1):1)*TUNE.tough[(G?.winter||1)-1];
