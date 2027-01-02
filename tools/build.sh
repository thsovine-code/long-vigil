#!/bin/sh
# Joins the parts in src/ into index.html, the page people play.
# test.html is the same page with its insides exposed as window.V, for tools/simulate.js. It is not kept in git.
set -e
cd "$(dirname "$0")/.."
cat src/0-head.html src/1-base.js src/2-runes.js src/3-content.js src/3-tree.js src/4-state.js src/4-share.js src/5-sound.js src/5-paint.js src/5-town.js src/5-wall.js src/6-spells.js src/6-light.js src/6-outfit.js src/6-draw.js src/6-events.js src/6-foes.js src/6-fly.js src/7-screens.js src/7-install.js src/7-practice.js src/8-input.js src/9-end.html > index.html
python3 - <<'P'
s=open('index.html').read()
open('test.html','w').write(s.replace('/*TEST*/','''window.V={OPENS,opened,inPlay,seenOf,construct,hurt,endNight,levelOf,raised,takeRelic,versions,get learns(){return learns},set learned(v){learned=v},makeTeach,pluckFruit,openRunes,packOf,nowKeys,tagOf,takeRoot,hit,closest,snareHarm,STAYS,VARIANTS,spellOf,madeOf,nameFrom,openMade,RELICS,relic,openRelics,ORDERED,throwAt,leadGate,gateWaiting,unflip,ribbons,PIECES,goalRibbon,OUTFIT,looksOf,wornBy,keeperDraw,openLooks,record,HOSTS,hostOf,isOf,TAGS,REACTIONS,THEMES,actsAs,tagOf,meeting,mark,sparkAt,sparkGather,sparkMight,tapRune,ownRunes,nightRunes,sealOf,tie,NICHE,nicheOf,buildOf,ASKS,askLevel,askAt,askNeed,openAsks,askText,MORE,aids,powerOfAid,aided,fitsAt,bells,BELLS,maxOf,costNext,costOf,moved,purse,fell,victory,dread,deepen,retown,settle,TUNE,writeCode,readCode,bringIn,sift,sendMarks,set BOARD_URL(v){BOARD_URL=v},dropRune,digs,holds,lockOdds,pureOdds,gust,foresee,planNight,overused,slips,GOALS,makeGoal,dayKit,FLY,flyDraw,lookout,paintTown,NODE,art,paints,TOWN,MAP,wallLine,RAMP,KITS,cleanBuilds,points,pointAt,priceOf,pathTo,rankCost,wearOf,bodyMul,markFor,get pk(){return pk},tidy,resolve,get G(){return G},set G(v){G=v},get phase(){return phase},set phase(v){phase=v},save,SPELLS,SPELL_KEYS,RUNES,FOES,GIFTS,PATHS,EVENTS,eventOf,TUNE,KEEPERS,keyOf,opens,lacks,addRune,JOINS,joinOf,readStroke,castAt,step,tick,draw,begin,startNight,spawn,spawnBoss,openHearth,take,makeOffers,makeWays,fresh,home,finish,hud,setLand,loose,powerOf,readRune,hearth,get offers(){return offers},get picks(){return picks},set chosen(v){chosen=v},get W(){return W},get H(){return H},chainKey,bossNight,bossAt,openBook,openHow,openKeepers,show,lesson,horizon,say,hush,set noLoop(v){this._n=v},hpAt,socket,get land(){return land},get T(){return T}};'''))
P
# the live page reads version.txt to tell an open tab when it is old
sed -n 's/^const EDITION = \([0-9]*\);.*/\1/p' src/1-base.js > version.txt
wc -c index.html
