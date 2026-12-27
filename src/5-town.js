/* ---------- the town, drawn once and used three ways: on the map, on the title hill, and behind the keeper ----------
   A building is a list of [part, path]. It stands on y = 0, about 26 wide, and grows in three stages as it is raised.
   Parts: w wall, s wall in shade, r roof, q roof in shade, n window, o door, t trim, f fire, g the heart of a fire */
const pg=(...a)=>'M'+a.map(p=>p.map(v=>Math.round(v*10)/10).join(' ')).join('L')+'z', box=(x,y,w,h)=>pg([x,y],[x+w,y],[x+w,y+h],[x,y+h]);
const orb=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`, arched=(x,y,w,h)=>`M${x-w/2} ${y}v${-(h-w/2)}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z`;
const blaze=(x,y,s)=>`M${x-6*s} ${y}C${x-8*s} ${y-8*s} ${x-1*s} ${y-9*s} ${x+1*s} ${y-19*s}C${x+3*s} ${y-12*s} ${x+9*s} ${y-9*s} ${x+6*s} ${y}z`;
/* a gabled house: middle, width, wall height, roof height, windows across, storeys */
function gable(o,x,w,h,rh,n=2,fl=1,ov=2){
  o.push(['w',box(x-w/2,-h,w,h)],['s',box(x+w*.14,-h,w*.36,h)],['r',pg([x-w/2-ov,-h],[x,-h-rh],[x+w/2+ov,-h])],['q',pg([x,-h-rh],[x+w/2+ov,-h],[x+w*.14,-h])]);
  for(let f=0;f<fl;f++)for(let i=0;i<n;i++)o.push(['n',box(x-w/2+w*(i+.5)/n-1.2,-h+2+f*(h-2)/fl,2.4,3.4)]);
}
const door=(o,x,w=3.4,h=5)=>o.push(['o',arched(x,0,w,h)]);
/* a round tower with a pointed roof */
function spire(o,x,w,h,rh,n=2){
  o.push(['w',pg([x-w/2,0],[x-w*.42,-h],[x+w*.42,-h],[x+w/2,0])],['s',pg([x+w*.12,0],[x+w*.12,-h],[x+w*.42,-h],[x+w/2,0])],['r',pg([x-w*.62,-h],[x,-h-rh],[x+w*.62,-h])],['q',pg([x,-h-rh],[x+w*.62,-h],[x+w*.12,-h])]);
  for(let i=0;i<n;i++)o.push(['n',arched(x-w*.12,-h+7+i*(h-6)/n,2.4,4)]);
}
const flag=(o,x,y,d=1)=>o.push(['s',box(x-.5,y-8,1,8)],['t',pg([x+.5*d,y-8],[x+7*d,y-6],[x+.5*d,y-3.8])]), stack=(o,x,y,h=7)=>o.push(['s',box(x-1.6,y-h,3.2,h)],['q',box(x-2.2,y-h-1.4,4.4,1.8)]);
const stripes=(o,x,y,w,h,n)=>{for(let i=0;i<n;i++)o.push([i%2?'t':'r',pg([x-w/2+w*i/n,y],[x-w*.4+w*.8*i/n,y-h],[x-w*.4+w*.8*(i+1)/n,y-h],[x-w/2+w*(i+1)/n,y])])};
const PLACE={
  0(o,s){if(s>1){gable(o,-14,12,8,7,1);gable(o,14,12,8,7,1)}gable(o,0,21,13,11,3);door(o,0,4,6);if(s>2){o.push(['w',box(-3,-28,6,7)],['n',box(-1.2,-26.5,2.4,3.6)],['r',pg([-4.6,-28],[0,-35],[4.6,-28])]);flag(o,0,-34)}},
  1(o,s,v){if(s>2)gable(o,v?-12:12,11,7,7,1);if(s>1){gable(o,v?10:-10,11,8,8,1);stack(o,v?3:-3,-13)}gable(o,0,14,9,9,2);door(o,0)},
  2(o,s,v){const h=s>1?17:10;if(s>2)gable(o,v?13:-13,12,9,8,1);gable(o,0,16,h,8,2,s>1?2:1);stripes(o,0,-4.5,17,3,6);if(s>2)o.push(['t',orb(v?-10:10,-11,2.2)])},
  3(o,s,v){const d=v?1:-1;if(s>2)gable(o,-14*d,10,7,6,1);o.push(['w',box(-10,-10,20,10)],['s',box(3,-10,7,10)],['r',pg([-12,-10],[-6*d,-19],[12,-12],[12,-10])],['q',pg([2,-14.5],[12,-12],[12,-10],[2,-10])],['n',box(-7,-7.5,3,3.6)],['n',box(-2.5,-7.5,3,3.6)]);door(o,6,4,6);if(s>1){stack(o,-7*d,-15,10);o.push(['t',orb(-6*d,-29,1.8)],['t',orb(-4*d,-33,2.6)])}if(s>2)o.push(['q',orb(13*d,-5,5)],['t',orb(13*d,-5,3)],['o',orb(13*d,-5,1.2)])},
  6(o,s,v){if(s>1)gable(o,v?10:-10,13,8,8,1);spire(o,0,11,[17,24,31][s-1],11,s+1);door(o,-1,3.2,5);if(s>2)flag(o,0,-41,v?1:-1)},
  kit(o){o.push(['w',box(-12,-10,24,10)],['s',box(4,-10,8,10)],['r',pg([-14,-10],[-9.5,-18],[0,-22],[9.5,-18],[14,-10])],['q',pg([0,-22],[9.5,-18],[14,-10],[4,-10])],['o',box(-5,-9,9,9)],['t',pg([-5,-9],[-3.8,-9],[4,0],[2.8,0])],['t',pg([4,-9],[2.8,-9],[-5,0],[-3.8,0])],['n',orb(-.5,-15,1.9)])}};
/* the twelve landmarks */
const flank=(o,s,x=20)=>{if(s>1){gable(o,-x,11,8,7,1);gable(o,x,11,8,7,1)}};
const MARK={
  callig(o,s){flank(o,s,21);gable(o,0,31,17,16,4);o.push(['t',orb(0,-22,4.6)],['n',orb(0,-22,3.4)],['t',pg([-.8,-32],[6,-50],[7,-43],[1.6,-32])]);door(o,0,5,8);for(const x of[-15.5,14])o.push(['t',box(x,-17,1.6,17)])},
  auto(o,s){if(s>1)o.push(['q',orb(-15,-6,6.5)],['t',orb(-15,-6,4)],['q',orb(15,-5,5.5)],['t',orb(15,-5,3.2)]);o.push(['w',box(-9,-37,18,37)],['s',box(3,-37,6,37)],['r',pg([-12,-37],[0,-51],[12,-37])],['q',pg([0,-51],[12,-37],[3,-37])],['t',orb(0,-28,7)],['n',orb(0,-28,5.6)],['o',box(-.7,-32.4,1.4,5)],['o',box(-.7,-28.7,4.4,1.4)],['n',box(-5,-15,3,4)],['n',box(1,-15,3,4)]);door(o,0,5,8);if(s>2)flag(o,0,-50)},
  voice(o,s){flank(o,s,21);o.push(['w','M-17 0C-17-28-9-38 0-38S17-28 17 0z'],['s','M5 0C7-14 6-30 3-37.800C11-36 17-26 17 0z'],['r','M-15.800-13C-15.400-15-15-17-14.500-19H14.500C15-17 15.400-15 15.800-13z'],['q',box(-5,-46,10,9)],['f',arched(0,0,13,14)],['n',orb(0,-26,2.4)]);if(s>2)o.push(['t',orb(1,-51,2.6)],['t',orb(5,-56,3.6)])},
  tongue(o,s){for(let i=0;i<4;i++){const w=26-i*5.5,y=-i*11;o.push(['w',box(-w/2,y-11,w,11)],['s',box(w*.12,y-11,w*.38,11)],[i%2?'t':'r',box(-w/2-1,y-12,w+2,2.4)]);for(let j=0;j<4-i;j++)o.push(['n',arched(-w/2+w*(j+.5)/(4-i),y-2.5,2.4,5)])}o.push(['r',pg([-6.5,-45],[0,-57],[6.5,-45])],['q',pg([0,-57],[6.5,-45],[1.5,-45])]);if(s>1){flag(o,-12,-11,-1);flag(o,12,-11)}if(s>2){flag(o,-7,-33,-1);flag(o,7,-33)}},
  breath(o,s){o.push(['w',box(-25,-12,50,12)],['s',box(8,-12,17,12)],['r',pg([-28,-12],[-21,-27],[21,-27],[28,-12])],['q',pg([8,-27],[21,-27],[28,-12],[8,-12])]);for(let i=0;i<7;i++)if(i!==3)o.push(['n',arched(-21.500+i*7.200,-3.500,2.600,5.400)]);door(o,0,5,8);if(s>1){stack(o,-13,-26);stack(o,13,-26)}if(s>2)for(const d of[-1,1])o.push(['t',pg([d*20,-27],[d*27,-34],[d*24,-27])])},
  chorus(o,s){if(s>1)gable(o,21,12,9,8,1);gable(o,5,24,17,15,0);for(const x of[-2,5,12])o.push(['n',arched(x,-3,3.4,9)]);o.push(['t',orb(5,-20,4)],['n',orb(5,-20,3)]);spire(o,-14,11,29,20,2);door(o,-14,3.6,6);if(s>2)o.push(['t',orb(-14,-50.5,2.2)],['t',orb(-14,-54.5,1.2)])},
  cresc(o,s){flank(o,s,20);for(const x of[-13,9])o.push(['w',box(x,-42,4,42)]);o.push(['s',box(11,-42,2,42)]);for(const y of[-16,-29,-42])o.push(['r',box(-15,y,30,2.6)]);for(const[y,k]of[[-13,1],[-26,.85]])for(const x of k===1?[0]:[-4,4])o.push(['t',`M${x-5*k} ${y+9*k}C${x-3*k} ${y+6*k} ${x-3.5*k} ${y} ${x} ${y}S${x+3*k} ${y+6*k} ${x+5*k} ${y+9*k}z`]);o.push(['r',pg([-17,-42],[0,-57],[17,-42])],['q',pg([0,-57],[17,-42],[5,-42])]);if(s>2)o.push(['n',orb(0,-47,2.4)])},
  round(o,s){o.push(['s',box(-20,-3,40,3)],['w',box(-18,-5,36,2.4)]);for(const x of[-15,-5,5,15])o.push(['t',box(x-.7,-20,1.4,16)]);for(const[x,y]of[[-10,-9],[0,-12],[10,-9]])o.push(['w',`M${x-4} ${y}q4-3 6 0l1-4 2 1-1 5h-8z`]);for(let i=0;i<8;i++)o.push([i%2?'t':i>4?'q':'r',pg([-22+i*5.5,-19],[0,-37],[-22+(i+1)*5.5,-19])]);if(s>1)for(let i=0;i<7;i++)o.push(['n',orb(-18+i*6,-18,1.300)]);flag(o,0,-36);if(s>2)flank(o,2,27)},
  ember(o,s){flank(o,s,17);o.push(['s',box(-10,-4,20,4)],['w',box(-7,-8,14,4)],['w',pg([-3.6,-8],[-2.6,-35],[2.6,-35],[3.6,-8])],['s',pg([.6,-8],[.6,-35],[2.6,-35],[3.6,-8])],['q',box(-8.500,-37,17,2.600)],['n',box(-7,-50,14,13)],['f',blaze(0,-38,.56)],['r',pg([-10,-50],[0,-58],[10,-50])]);for(const x of[-7.500,-.6,6.300])o.push(['q',box(x,-50,1.200,13)]);if(s>2)for(const x of[-15,15])o.push(['q',box(x-.5,-12,1,12)],['n',orb(x,-13.500,2.200)])},
  bonfire(o,s){for(const[w,y]of[[42,0],[32,-8],[22,-16]])o.push(['w',box(-w/2,y-8,w,8)],['s',box(w*.14,y-8,w*.36,8)]);o.push(['o',arched(0,0,6,7)],['q',pg([-11,-29],[11,-29],[7,-24],[-7,-24])],['f',blaze(0,-28,1.300)],['g',blaze(.5,-28,.72)]);if(s>1)for(const x of[-17,17])o.push(['f',blaze(x,-8,.36)]);if(s>2)for(const x of[-13,13])o.push(['f',blaze(x,-16,.36)])},
  tinker(o,s){if(s>1){stripes(o,-22,-7,14,7,5);stripes(o,22,-7,14,7,5);o.push(['w',box(-28,-7,12,7)],['w',box(16,-7,12,7)])}o.push(['w',box(-13,-17,26,17)],['s',box(4,-17,9,17)],['r','M-13-17A13 14 0 0 1 13-17z'],['q','M3-30.600A13 14 0 0 1 13-17H4z'],['t',box(-15,-18.500,30,2.400)],['t',orb(0,-33.500,2.200)],['o',arched(0,0,7,11)]);for(const x of[-9,9])o.push(['n',arched(x,-5,3.200,7)]);if(s>2){flag(o,-13,-18,-1);flag(o,13,-18)}},
  keyer(o,s){if(s>1)flank(o,s,24);o.push(['s',box(-19,-3,38,3)],['w',box(-16,-5.500,32,2.600)],['s',box(-14,-20,28,15)]);for(const x of[-13,-6.500,3.500,10])o.push(['w',box(x,-20,3.200,15)]);o.push(['r',pg([-18,-20],[0,-30],[18,-20])],['q',pg([0,-30],[18,-20],[4,-20])],['w','M-9-27A9 11 0 0 1 9-27z'],['t',orb(0,-25,2.200)],['o',orb(0,-13.500,2.400)],['o',pg([-1.200,-13],[1.200,-13],[2,-6],[-2,-6])]);if(s>2)o.push(['t',orb(0,-39,1.800)],['n',orb(-5,-31,1.300)],['n',orb(5,-31,1.300)])}};
const stageOf=(id,lv)=>NODE[id]?Math.max(1,Math.ceil(lv/NODE[id].max*3)):1, artS={};
function art(id,lv=1){
  const s=stageOf(id,lv),key=id+s;if(artS[key])return artS[key];
  const o=[],n=NODE[id],v=[...id].reduce((t,ch)=>t+ch.charCodeAt(0),0)%2;
  if(MARK[id])MARK[id](o,s);else PLACE[n?(n.kit!==undefined?'kit':n.tier):1]?.(o,s,v);
  return artS[key]=o;
}
const artSvg=(id,lv)=>art(id,lv).map(([k,d])=>`<path class="b${k}" d="${d}"/>`).join('');

/* what stands in the town, grandest first. An empty plan still has a few huts to protect */
const HUTS=['hut a','hut b','hut c'];
const townOf=m=>{const w=id=>[3,1,1.5,1.7,6,0,4][NODE[id].tier]+m[id]/NODE[id].max;const l=idsOf(m).filter(id=>NODE[id]&&id!=='twin').sort((a,b)=>w(b)-w(a));return l.length<3?[...l,...HUTS.slice(l.length)]:l};
/* one building on a canvas, tinted into the land around it. Windows are kept apart, so they can go dark */
function raise(g,id,lv,x,y,s,p,ground,wins){
  const tint=NODE[id]?NODE[id].c:'#e6c79a',col={w:blend(ground,p.foe,.42),s:blend(ground,p.foe,.24),r:blend(tint,ground,.45),q:blend(tint,ground,.68),n:p.deep,o:p.deep,t:blend(tint,p.foe,.35),f:'#ff9670',g:'#ffd08a'};
  g.save();g.translate(x,y);g.scale(s,s);
  for(const[k,d]of art(id,lv)){const q=new Path2D(d);if(k==='n'){if(wins)wins.push({q,x,y,s});else col.n=p.moon}g.fillStyle=col[k];g.fill(q)}
  g.restore();
}
/* the town behind the keeper: two rows on each side, always below the line you defend */
function townField(g,p){
  const m=G.nodes||{},l=townOf(m),wins=[],half=VW/2,slots=[];
  for(let k=0;k<12;k++)for(const d of[-1,1])if(104+k*41<half-6)slots.push([W/2+d*(104+k*41),H-84,1.15,1]);
  for(let k=0;k<12;k++)for(const d of[1,-1])if(88+k*39<half+4)slots.push([W/2+d*(88+k*39),H-62,1.05,0]);
  const put=l.slice(0,slots.length).map((id,i)=>[id,...slots[i]]).sort((a,b)=>a[2]-b[2]);
  for(const[id,x,y,s,back]of put)raise(g,id,m[id]||1,x,y,s,p,back?p.near:p.front,wins);
  land.wins=wins.map((w,i)=>({...w,o:(i*7919)%101})).sort((a,b)=>a.o-b.o);
}
/* its windows burn while your flame does */
function townLights(){
  if(!land.wins?.length||land.f<.6)return;const n=Math.ceil(land.wins.length*clamp(G.flame/G.max,0,1));
  c.fillStyle=land.p.moon;for(let i=0;i<n;i++){const w=land.wins[i];c.globalAlpha=.8+.2*Math.sin(T*2.1+w.o);c.save();c.translate(w.x,w.y);c.scale(w.s,w.s);c.fill(w.q);c.restore()}c.globalAlpha=1;
}
/* the same town on the title hill, all lit */
function townTitle(g,p,i,ground,cols){
  const m=build()?.r||{},l=townOf(m),near=[];
  for(let k=0;k<3;k++)for(const d of[-1,1])near.push([W/2+d*(84+k*40),0]);const far=[];for(const d of[1,-1])far.push([W/2+d*180,1]); /* clear of the words between them */
  const slots=[...near.slice(0,2),far[0],far[1],...near.slice(2)];
  l.slice(0,slots.length).forEach((id,j)=>{const[x,row]=slots[j];if(row===(i===2?1:0))raise(g,id,m[id]||1,x,ground(x)+9,row?1.5:1.18,p,cols[row?2:1])});
}
/* little trees between the plots of the map */
const GROVE=(()=>{const r=seedR(77),a=[],b=[],l=Object.values(NODE);let n=0;for(let i=0;i<1500&&n<95;i++){const t=r()*TAU,d=60+Math.sqrt(r())*430,x=Math.cos(t)*d,y=Math.sin(t)*d;if(l.some(q=>hyp(q.x-x,q.y-y)<33))continue;let near=false;for(const q of l){for(const id of q.to){const z=NODE[id],u=clamp(((x-q.x)*(z.x-q.x)+(y-q.y)*(z.y-q.y))/((z.x-q.x)**2+(z.y-q.y)**2),0,1);if(hyp(q.x+(z.x-q.x)*u-x,q.y+(z.y-q.y)*u-y)<13){near=true;break}}if(near)break}if(near)continue;
    const h=9+r()*9;n++;a.push(pg([x-h*.36,y],[x,y-h],[x+h*.36,y]));b.push(pg([x+h*.05,y],[x,y-h],[x+h*.36,y]))}return`<path class="tr" d="${a.join('')}"/><path class="ts" d="${b.join('')}"/>`})();
