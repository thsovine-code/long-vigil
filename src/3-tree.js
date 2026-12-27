/* ---------- skill tree: six branches around the keeper. Points come from all the light ever kept, and every build may spend all of them ---------- */
const tg=k=>GIFTS[k].d, ti={
  one:'M10 3h4v13h3l-5 5.500L7 16h3z',ring:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z',dia:'M12 2l7 10-7 10-7-10z',bolt:'M13 2 5 13h5.500L9 22l10-12h-6z',spark:'M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z',
  wing:'M2 6c5 0 8 2 10 6 2-4 5-6 10-6-1 6-4 10-8 11l-2 4-2-4C6 16 3 12 2 6z',foot:'M7 3c2.500 0 4 2 4 5 0 2-1 3-1 5H5c0-2-1-3-1-5 0-3 1-5 3-5zM5 14.500h5V17a2.500 2.500 0 0 1-5 0zM17 6c2 0 3 2 3 5 0 2-1 3-1 5h-5c0-2-1-3-1-5 0-3 2-5 4-5zM14 17.500h5V20a2.500 2.500 0 0 1-5 0z',
  wall:'M3 5h8v6H3zM13 5h8v6h-8zM3 13h4v6H3zM9 13h7v6H9zM18 13h3v6h-3z',up:'M12 3l8 8h-5v4H9v-4H4zM9 17h6v4H9z',x:'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',plate:'M12 3l8 4v6c0 4-4 7-8 8-4-1-8-4-8-8V7z',crown:'M3 7l5 4 4-7 4 7 5-4-2 12H5z',
  book:'M4 4h7v16H4zM13 4h7v16h-7zM5.500 7h4v1.500h-4zM14.500 7h4v1.500h-4z',dots:'M5 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',roll:'M12 5a7 7 0 0 1 6.300 4H15v2.500h7V4.500h-2.500v2.700A9.500 9.500 0 1 0 21.500 13H19a7 7 0 1 1-7-8z',bag:'M8 8V6a4 4 0 0 1 8 0v2h4v12H4V8zM10 8h4V6a2 2 0 0 0-4 0z',
  moon:'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',peak:'M12 3l10 18h-5L12 11 7 21H2z',four:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM15.200 13h2.600v2.700h2.700v2.600h-2.700V21h-2.600v-2.700h-2.700v-2.600h2.700z',wake:'M4 6l8 5 8-5v4l-8 5-8-5zM4 13l8 5 8-5v3l-8 5-8-5z',fan:'M10.500 21h3V8h-3zM3 6l2.700-1.200L10 14l-2.700 1.200zM18.300 4.800 21 6l-4.300 9.200L14 14z'};
/* {a} grows by a each rank; {a/b/c} gives each rank its own value */
const BRANCH=[
  {name:'Hand',c:'#ffe08a',n:[
    ['r1','Steady hand',5,'Every spell hits {4}% harder',tg('chisel')],
    ['clean','Fine lines',4,'Clean runes add {7}% more power',ti.spark],['quick','Long moment',4,'Time slows {6}% more while you draw',tg('slow')],
    ['easy','Forgiving ink',3,'A rune can be {5}% rougher and still count as clean',ti.ring],['first','First stroke',3,'The first spell of each night hits {40}% harder',tg('opener')],['warm','Warm fingers',3,'Each clean rune mends {0.2} flame',tg('rush')],
    ['hold','Held breath',3,'Each second you hold a full chain adds {5}%, up to 4 seconds',ti.wake],['flick','Flick',3,'Spells of one rune hit {25}% harder',ti.one],['stay','Afterimage',3,'After a cast, the last rune has a {9}% chance to stay',tg('linger')],['calmH','Quiet yard',3,'While no foe is close to your hearth, spells hit {8}% harder',ti.moon],
    ['twice','Double stroke',3,'A chain of only clean runes has a {12}% chance to cast twice',tg('echo')],['wide','Broad brush',3,'Spells reach {6}% farther',ti.fan],['deft','Quick wrist',3,'Spells cast within 2 seconds of the last hit {9}% harder',ti.bolt],
    ['callig','Calligrapher',3,'Only clean runes join the chain. Every spell hits {1.6/1.75/1.9} times as hard',tg('chisel')],['auto','Quickhand',3,'A full chain casts itself at the nearest foe, and hits {1.4/1.5/1.6} times as hard',ti.bolt]]},
  {name:'Elements',c:'#ff9a80',n:[
    ['e1','True marks',5,'Matching a foe’s mark hurts it {5}% more',tg('weak')],
    ['burn','Slow burn',4,'Burns do {16}% more',tg('wick')],['cold','Brittle',4,'Chilled and frozen foes take {6}% more from everything',tg('cold')],
    ['bolt','Long arcs',3,'Lightning jumps to {1} more foes',ti.bolt],['air','Skyward',3,'Flying foes take {9}% more damage',ti.wing],['land','Earthbound',3,'Walking foes take {8}% more damage',ti.foot],
    ['kind','Old lore',3,'What a body is weak to hurts it {12}% more',ti.up],['pass','Wildfire',3,'A burning foe that falls passes {25}% of its burn to the nearest',tg('spread')],['froze','Black ice',3,'Freezes and stuns last {12}% longer',tg('cold')],['dusk','Long dusk',3,'Foes under Moon take {6}% more on top, for {1} seconds longer',ti.moon],
    ['react','Fire and ice',3,'Foes both burning and chilled take {12}% more damage',ti.dia],['shock','Static',3,'Each hit from a Storm spell has a {6}% chance to stun for a second',ti.bolt],['thru','No shelter',3,'Bodies shrug off {18}% less',ti.x],
    ['voice','One voice',3,'Spells of a single kind of rune hit {1.8/2/2.2} times as hard, and wear out half as fast. Mixed spells hit 40% softer',ti.crown],['tongue','Every tongue',3,'Any spell matches any mark, for {75/85/95}% of the usual harm. Seals still need their runes',tg('key')]]},
  {name:'Chains',c:'#cdb2fa',n:[
    ['c1','Linked runes',5,'Spells of two or more runes hit {4}% harder',tg('linger')],
    ['vary','Patchwork',4,'Each different rune after the first adds {3}% more',tg('motley')],['long','Long words',4,'Spells of three or more runes hit {5}% harder',ti.dots],
    ['fade','Fresh ink',3,'A repeated spell wears out {15}% slower',ti.roll],['pair','Couplets',3,'Spells of exactly two runes hit {10}% harder',ti.wake],['dup','Doubled runes',3,'Spells with a repeated rune hit {8}% harder',tg('kindred')],
    ['open','Open door',3,'After you break a seal, your next spell hits {16}% harder',tg('key')],['inside','Loose pages',3,'Chains with no page of their own hit {12}% harder',ti.book],['lore','Well read',3,'Every ten spells in your grimoire add {1}% damage',ti.book],['new','Tonight’s song',3,'A spell you have not cast yet tonight hits {10}% harder',tg('harmony')],
    ['quad','Old names',3,'Spells of four or more runes hit {12}% harder',ti.four],['third','Third verse',3,'Every third different spell in a row hits {22}% harder',ti.crown],['left','Unfinished word',3,'Spells of three or more runes have a {12}% chance to leave one behind',tg('linger')],
    ['breath','Long breath',3,'Your chain holds one more rune from the start. Spells of one or two runes hit {45/35/25}% softer',ti.four],['chorus','Chorus',3,'Every spell of two or more also casts each different rune in it alone, at {60/75/90}% strength',ti.fan]]},
  {name:'Harmony',c:'#a5e8c2',n:[
    ['h1','Clear song',5,'Harmony builds {8}% faster',tg('harmony')],
    ['song','In tune',4,'Each whole step of harmony adds {1}% damage',ti.up],['far','Bright flame',4,'You keep {4}% more light',ti.spark],
    ['keep','Hold the note',3,'Losing flame breaks {14}% less harmony',ti.plate],['start','Opening bars',3,'Vigils begin with {0.2} more harmony',tg('opener')],['many','Full choir',3,'A spell that fells three foes adds {0.04} harmony',ti.dots],
    ['top','High notes',3,'Harmony can climb {0.4} higher',ti.peak],['sealL','Bright seals',3,'Broken seals give {40}% more light',tg('burst')],['lull','Lullaby',3,'At harmony 3 or more, time slows {8}% more while you draw',tg('slow')],['mendH','Chorus of coals',3,'Every sixth different spell in a row mends {2}',tg('mending')],
    ['high','Full voice',3,'At harmony 4 or more, every spell hits {11}% harder',ti.crown],['bigL','Great names',3,'Elders and bosses give {30}% more light',ti.crown],['wayL','Far roads',3,'Every way but the glade gives {8}% more light',ti.up],
    ['cresc','Crescendo',3,'Harmony builds twice as fast and can reach 9, and each step adds {3/4/5}% damage. Any flame lost breaks all of it',ti.peak],['round','Round',3,'Five different spells in a row, and the fifth brings back the four before it at {30/38/46}% strength',ti.roll]]},
  {name:'Hearth',c:'#a9d8f0',n:[
    ['f1','Longer wick',5,'{6} more flame',tg('wick')],
    ['mendT','Good kindling',4,'Everything that mends, mends {10}% more',tg('mending')],['brace','Stone ring',4,'Foes that reach you cost {5}% less flame',ti.plate],
    ['wards','Warded door',2,'Wards at the start of every boss night: {1/2}',ti.plate],['wind','Second wind',3,'Once a night, falling below 30% flame mends {9}',tg('rush')],['walls','Mason',3,'Walls stand {1} seconds longer and hurt {20}% more',ti.wall],
    ['back','Backdraft',3,'When a foe reaches you, the rest are thrown back {35} paces',tg('echo')],['dawn','Morning tea',3,'Each night kept mends {4} more',tg('opener')],['coal','Banked coals',3,'Your flame mends {0.1} each second',tg('mending')],['low','Low embers',3,'Below 40% flame, spells hit {13}% harder',tg('rush')],
    ['fullF','Bright hearth',3,'While your flame is full, spells hit {8}% harder',tg('wick')],['wardB','Broken ward',3,'When a ward breaks, every foe is stunned for {0.7} seconds',ti.spark],['near','Warm ground',3,'Foes close to your hearth move {10}% slower',ti.foot],
    ['ember','Last ember',3,'Your flame is 1, but you carry three wards, and each comes back after {6/5/4} seconds. Spells hit {25/35/45}% harder',tg('save')],['bonfire','Bonfire',3,'{40/50/60}% more flame, and a foe that reaches you sets every other alight. Harmony stops at 3',tg('spread')]]},
  {name:'Wayfaring',c:'#e6c79a',n:[
    ['w1','Giant killer',5,'Elders and bosses take {5}% more damage',ti.crown],
    ['roll','Second look',3,'Redraws at the start of a vigil: {1} more',ti.roll],['bare','Bare skin',4,'A foe whose seal is broken takes {7}% more damage',ti.x],
    ['lucky','Lucky find',3,'Each night has a {14}% chance to offer a rare gift',ti.spark],['raise','Deep study',3,'Each step you raise a rune counts {12}% more',ti.up],['elderN','Old enemies',3,'Elders come {15}% more often',tg('spread')],
    ['known','Head start',1,'Begin with one more rune',ti.four],['etchM','Deep etching',3,'Etched spells are {12}% stronger',tg('chisel')],['burstS','Loud seals',3,'A broken seal hurts everything near it, at {70/85/100}% strength',tg('burst')],['shop','Traveler',3,'Each night after the first adds {0.7}% damage',ti.foot],
    ['fourth','Wide table',1,'Four gifts to choose from',ti.bag],['agape','Hold it open',3,'Seals on elders and bosses stay broken {0.8} seconds longer',tg('key')],['cull','Finisher',3,'Foes below {5}% of their health fall at once. Elders and bosses do not',ti.x],
    ['tinker','Two hands',3,'Choose one more gift after every night. Everything hits {20/14/8}% softer',ti.bag],['keyer','Key-bearer',3,'Seals open with one rune missing, and pay {2/3/4} times the light. Many more foes wear them',tg('key')]]}];
/* a loadout sits between two branches and joins them. One at a time */
const KITS=[
  ['k0','Kindled','Begin with your keeper’s first rune raised twice',()=>{const k=keeper().runes[0];G.lv[k]=(G.lv[k]||0)+2}],
  ['k1','Bottled storm','Begin knowing Storm, or with it raised twice',()=>{if(G.runes.includes('Z'))G.lv.Z=(G.lv.Z||0)+2;else G.runes.push('Z')}],
  ['k2','Old songbook','Begin with the pair and the triple you have cast most, etched',()=>{for(const n of[2,3]){const s=SPELL_KEYS.filter(k=>k.length===n&&[...k].every(c=>G.runes.includes(c))).sort((a,b)=>(save.book[b]||0)-(save.book[a]||0))[0];if(s)G.etch[s]=1}}],
  ['k3','Full larder','Begin with Longer wick and Banked coals',()=>{G.gifts.wick=has('wick')+1;G.gifts.mending=has('mending')+1}],
  ['k4','Warded cloak','Begin with two wards and Loud seals',()=>{G.ward=Math.min(3,G.ward+2);G.gifts.burst=has('burst')+1}],
  ['k5','Heirloom','Begin with a random rare gift',()=>{const g=pick(['key','save']);G.gifts[g]=1}]];
const NODE={},TIERS=[1,1,2,2,6,18,3],TWIN={at:120};
const rankCost=(id,k)=>{const n=NODE[id];return n.kit!==undefined?4:id==='known'||id==='fourth'?4:n.tier===4&&k>1?5:TIERS[n.tier]};
{const put=(a,d)=>({x:Math.cos(a*Math.PI/180)*d*1.42,y:Math.sin(a*Math.PI/180)*d*1.42}),join=(a,b)=>{NODE[a].to.push(b);NODE[b].to.push(a)};
  /* angle from the branch's middle, distance out, tier */
  const spot=[[0,54,0],[-15,96,1],[15,96,1],[-20,140,2],[0,140,2],[20,140,2],[-21.5,187,3],[-7.2,187,3],[7.2,187,3],[21.5,187,3],[-14.5,236,6],[0,236,6],[14.5,236,6],[-8.5,287,4],[8.5,287,4]];
  const nums=(t,m)=>[...t.matchAll(/\{([^}]+)\}/g)].map(q=>q[1].includes('/')?q[1].split('/').map(Number):Array.from({length:m},(_,i)=>Math.round(+q[1]*(i+1)*100)/100));
  BRANCH.forEach((b,i)=>b.n.forEach(([id,name,max,text,d],k)=>{const[a,q,t]=spot[k];NODE[id]={id,name,max,text,vals:nums(text,max),d,b:i,tier:t,c:b.c,to:[],...put(-90+i*60+a,q)}}));
  KITS.forEach(([id,name,text],i)=>NODE[id]={id,name,max:1,text,vals:[],d:ti.bag,b:i,kit:i,tier:2,c:'#f5bfa8',to:[],...put(-60+i*60,232)});
  BRANCH.forEach((b,i)=>{const n=b.n.map(q=>q[0]);for(const[p,q]of[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[3,7],[4,7],[4,8],[5,8],[5,9],[6,10],[7,10],[7,11],[8,11],[8,12],[9,12],[10,13],[11,13],[11,14],[12,14]])join(n[p],n[q]);join(n[9],'k'+i);join('k'+i,BRANCH[(i+1)%6].n[6][0])});
  NODE.twin={id:'twin',name:'Twin star',max:1,text:'Hold two end caps at once, from different branches',vals:[],d:ti.crown,b:-1,tier:5,c:'#ffe08a',to:[],x:0,y:0}}
/* the numbers of a node at its rank in this vigil; 0 when it is not learned */
let pk={};
const pv=(id,i=0)=>pk[id]?NODE[id].vals[i][Math.min(pk[id],NODE[id].max)-1]:0, pp=(id,i=0)=>pv(id,i)/100;
const rim=id=>NODE[id].tier===4, root=id=>NODE[id].tier===0;
/* the total light at which the nth point arrives */
const pointAt=n=>Math.round(1200*n+95*n*(n-1)+.6*n*(n-1)*(n-2)), points=t=>{let n=0;while(pointAt(n+1)<=t)n++;return n};
/* a build is a map of node to rank */
const build=()=>save.builds[save.build]||save.builds[0], costAt=(id,k)=>{let n=0;for(let i=1;i<=k;i++)n+=rankCost(id,i);return n}, idsOf=m=>Object.keys(m||{}), priceOf=m=>idsOf(m).reduce((n,id)=>n+(NODE[id]?costAt(id,m[id]):0),0);
const purse=(b=build())=>points(save.total||0)-priceOf(b.r), twinOpen=()=>points(save.total||0)>=TWIN.at;
/* keep only what still hangs together from the center */
const rooted=m=>{const ok=new Set(idsOf(m).filter(root)),q=[...ok];while(q.length)for(const t of NODE[q.pop()].to)if(m[t]&&!ok.has(t)){ok.add(t);if(!rim(t))q.push(t)}if(m.twin)ok.add('twin');return Object.fromEntries(Object.entries(m).filter(([id])=>ok.has(id)))};
/* the cheapest way to reach a node from what is already learned */
function pathTo(id,m=build().r){
  if(id==='twin')return[id];
  const best={},from={},open=new Set,see=(n,c,f)=>{if(best[n]===undefined||c<best[n]){best[n]=c;from[n]=f;open.add(n)}};
  for(const n in NODE)if(n!=='twin'&&!m[n]&&(root(n)||NODE[n].to.some(t=>m[t]&&!rim(t))))see(n,rankCost(n,1),null);
  while(open.size){let n=null;for(const q of open)if(n===null||best[q]<best[n])n=q;open.delete(n);if(n===id)break;if(rim(n))continue;for(const t of NODE[n].to)if(!m[t])see(t,best[n]+rankCost(t,1),n)}
  const out=[];for(let n=id;n;n=from[n])out.unshift(n);return out;
}
const rimsOf=m=>idsOf(m).filter(id=>NODE[id]&&rim(id));
const buildName=b=>{const q=rimsOf(b.r).map(id=>NODE[id].name);if(q.length)return q.join(' + ');const l=idsOf(b.r);if(!l.length)return'Empty';const n=BRANCH.map((_,i)=>l.reduce((t,id)=>t+(NODE[id].b===i&&NODE[id].kit===undefined?costAt(id,b.r[id]):0),0));return BRANCH[n.indexOf(Math.max(...n))].name};
/* never more than the points allow: ranks come off from the last one learned */
const cleanBuilds=l=>[0,1,2].map(i=>{
  const b=Array.isArray(l)?l[i]:null,have=points(save.total||0);let m={};if(b?.r)for(const[id,k]of Object.entries(b.r))if(NODE[id]&&k>0)m[id]=Math.min(NODE[id].max,k|0);
  m=rooted(m);for(let g=0;priceOf(m)>have&&g<400;g++){const l=idsOf(m),q=[...l].reverse().find(id=>m[id]>1)||l[l.length-1];m[q]>1?m[q]--:delete m[q];m=rooted(m)}
  return{r:m,kit:m[b?.kit]?b.kit:null}});
