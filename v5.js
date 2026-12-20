'use strict';
const v4Normalize=normalize,v4Gear=gear,v4Equip=equip,v4ItemStats=itemStats,v4ItemRow=itemRow,v4Journey=journey,v4Town=town,v4ReturnTown=returnTown,v4Victory=victory,v4Scene=scene,v4StoryChoice=storyChoice,v4Req=req,v4NewRun=newRun,v4DungeonUI=dungeonUI,v4DungeonChoice=dungeonChoice,v4AdvanceDungeon=advanceDungeon,v4DungeonLoot=dungeonLoot,v4PetDisplay=petDisplay,v4Inn=inn,v4BattleUI=battleUI,v4StatsPage=statsPage,v4AllyAdd=allyAdd;
let mapSelection='';
function townData(id=s?.townId){return TOWNS.find(t=>t.id===id)||TOWNS[0]}
function dungeonRank(i){return DUNGEONS[i]?.rank??clamp(Number(i)||0,0,8)}
function partyHasClass(cls){return partyActive().some(a=>a.class===cls)}
function rareHireRank(t){
 t=clamp(t,0,8);let p=rnd(1,10000);
 // Independent, genuinely rare tails; even endgame shops are usually S or below.
 if(t>=7&&p<=2)return 8;
 if(t>=6&&p<=17)return 7;
 if(p<=400&&t>=4)return Math.min(6,t+1);
 if(p<=1800)return clamp(t,0,6);
 if(p<=5000)return clamp(t-rnd(0,2),0,6);
 return clamp(t-rnd(2,4),0,5)
}
function classCanEquip(i,cls=s.class){let allowed=GEAR[i.key]?.allowed,excluded=WEAPON_CLASS_EXCLUSIONS[i.key];return (!allowed||allowed.includes(cls))&&(!excluded||!excluded.includes(cls))}
function equipmentRestriction(i){let a=GEAR[i.key]?.allowed,b=WEAPON_CLASS_EXCLUSIONS[i.key];return a?'Classes: '+a.join(', '):b?'Excluded: '+b.join(', '):'All classes'}
gear=function(k,r=0,random=true){
 const q=GEAR[k],i=v4Gear(k,r,random),scale=Math.round(2+Math.pow(r+1,1.7)*2);
 if(q.type==='Headwear')i.base=Math.max(1,Math.round(scale*.28));
 if(q.type==='Footwear')i.base=Math.max(1,Math.round(scale*.23));
 if(q.type==='Body Armour')i.base=Math.max(1,Math.round(scale*.7*(q.defMult||1)));
 if(q.type==='Accessory')i.base=r+1;
 if(q.trait&&random)i.aff=ATTR.indexOf(q.trait);
 return i
};
equip=function(id){let i=s.inv.find(x=>x.id===id);if(i&&!i.equipped&&!classCanEquip(i)){toast('Your '+s.class+' cannot equip this item. '+equipmentRestriction(i));return}v4Equip(id)};
itemStats=function(i){let h=v4ItemStats(i);if(i.kind==='gear'&&i.type!=='Backpack'){h+='<br><small class="'+(classCanEquip(i)?'green':'red')+'">'+esc(i.type)+' · '+esc(equipmentRestriction(i))+'</small>';let q=GEAR[i.key];if(q?.extraMana)h+='<br><small>+'+(q.extraMana*(i.rank+1))+' maximum mana</small>'}else if(i.type==='Backpack')h+='<br><small>Separate storage utility, not one of the five combat equipment slots.</small>';return h};
itemRow=function(i,where){let h=v4ItemRow(i,where);if(where==='Carried'&&i.kind==='gear'&&!i.equipped&&!classCanEquip(i))h=h.replace(/<button([^>]*onclick="equip\([^>]*>)(?:Equip|Requirements unmet)<\/button>/,'<button disabled$1Class restricted</button>');return h};
function migrateItem(i){if(i?.kind!=='gear')return;i.type=GEAR[i.key]?.type||(i.type==='Armour'?'Body Armour':i.type==='Charm'?'Accessory':i.type)}
function migrateAlly(a){a.class??=ROLE_CLASSES[a.role]?.[0]||'Warrior';a.gear??={};if(a.gear.Armour){a.gear['Body Armour']=a.gear.Armour;delete a.gear.Armour}if(a.gear.Charm){a.gear.Accessory=a.gear.Charm;delete a.gear.Charm}Object.values(a.gear).forEach(migrateItem)}
allyAdd=function(name,role,rank){let ok=v4AllyAdd(name,role,rank);if(ok)migrateAlly(s.allies[s.allies.length-1]);return ok};
function mountReduction(p=s.pet){return p&&MOUNT_SPECIES.has(petSpecies(p).key)?Math.max(1,p.rank):0}
petDisplay=function(p,active){let h=v4PetDisplay(p,active);return h+(mountReduction(p)?'<div class="section"><span class="tag">Mount · −'+mountReduction(p)+' travel step'+(mountReduction(p)===1?'':'s')+'</span></div>':'')};

marketMake=function(){
 let town=townData(),t=clamp(marketTier(),...REGION_GRADES[town.id]),goods=[],keys=Object.keys(GEAR),pref=CLASSES[s.class].weapon;
 let fixed=[pref,'armour','helm','boots','charm','pack',...town.stock.slice(0,4)];
 for(let i=0;i<14;i++){let key=fixed[i]||choose(keys.filter(k=>!V4_WEAPONS[k]?.rare||rnd(1,100)<=8));if(i>=10&&rnd(1,100)<=65)key=choose(town.stock);let r=stockRank(t,i===5);if(i===0)r=clamp(t+rnd(-1,1),0,8);r=clamp(r,REGION_GRADES[town.id][0],Math.min(8,REGION_GRADES[town.id][1]+1));let it=gear(key,r,true);if(rnd(1,100)<=13)it.enh=rnd(1,3);goods.push({id:uid(),item:it,cost:Math.round((r+1)**2*37+it.enh*18),sold:false})}
 goods.push({id:uid(),item:potion(3),cost:24,sold:false},{id:uid(),item:mat(Math.min(8,t),rnd(2,5)),cost:15*(t+1)**2,sold:false});
 let species=[...new Set([...town.pets,...PET_SPECIES.filter(p=>!p.guildOnly).map(p=>p.key)])],petStock=[],picked=new Set();
 for(let i=0;i<5;i++){let pool=(i<3?town.pets:species).filter(k=>!picked.has(k));if(!pool.length)pool=species.filter(k=>!picked.has(k));let key=choose(pool);picked.add(key);let q=PET_SPECIES.find(p=>p.key===key),rank=rareHireRank(t);if(i===0)rank=Math.min(rank,2);let pet=createPet(key,rank);petStock.push({id:uid(),pet,cost:Math.round(65*(rank+1)**2+q.damage*7+q.carry*2),sold:false})}
 s.marketStock={generation:(s.marketStock?.generation||0)+1,at:milestoneCount(),day:s.day,items:goods,pets:petStock,town:town.id};return s.marketStock
};
innMake=function(){
 let town=townData(),t=clamp(marketTier(),...REGION_GRADES[town.id]),usedNames=new Set([...s.allies.map(a=>a.name),...s.dismissedAllies.map(a=>a.name)]),recruits=[];
 for(let i=0;i<6;i++){let name,tries=0;do{name=choose(INN_FIRST)+' '+choose(INN_LAST);tries++}while(usedNames.has(name)&&tries<100);if(usedNames.has(name))continue;usedNames.add(name);let cls=choose(i<4?town.classes:Object.keys(CLASSES)),role=CLASS_ROLES[cls],rank=rareHireRank(t);if(i===0)rank=Math.min(rank,2);let level=Math.max(1,Math.min(s.level+town.tier,1+rank+rnd(0,Math.max(1,Math.floor(s.level/5)))));recruits.push({id:uid(),name,class:cls,role,rank,level,cost:Math.round(45*(rank+1)**2+10*(level-1)),sold:false})}
 s.innStock={generation:(s.innStock?.generation||0)+1,day:s.day,at:milestoneCount(),recruits,town:town.id}
};
normalize=function(){
 if(!s)return;s.townId=townData(s.townId).id;s.regionalMarkets??={};s.regionalInns??={};s.visitedTowns??=[s.townId];s.travel??=null;
 for(const list of [s.inv,s.homeItems,s.vaultItems,s.pending])list?.forEach(migrateItem);
 for(const a of s.allies||[])migrateAlly(a);
 if(s.travel&&!s.battle&&s.location==='town'){log('Journey interrupted. Returned to '+townData().name+'.');s.travel=null}
 const initializing=!s.v5Migration;
 if(initializing){s.v5Migration=true;for(const i of s.inv||[])if(i.equipped&&!classCanEquip(i)){i.equipped=false;log(i.name+' was unequipped under the new class restrictions.')}for(const a of s.allies||[])for(const [slot,i] of Object.entries(a.gear||{}))if(i&&!classCanEquip(i,a.class)){s.pending.push(i);delete a.gear[slot];log(a.name+' returned incompatible gear to overflow: '+i.name+'.')}s.marketStock=null;s.innStock=null;}
 v4Normalize();
 if(s.marketStock?.town!==s.townId)marketMake();
 if(s.innStock?.town!==s.townId)innMake();
 s.regionalMarkets[s.townId]=s.marketStock;s.regionalInns[s.townId]=s.innStock
};
function switchTown(id){
 const to=townData(id);s.regionalMarkets[s.townId]=s.marketStock;s.regionalInns[s.townId]=s.innStock;s.townId=to.id;if(!s.visitedTowns.includes(id))s.visitedTowns.push(id);s.marketStock=s.regionalMarkets[id]||null;s.innStock=s.regionalInns[id]||null;syncMarket();syncInn()
}
inn=function(){return v4Inn().replace('Ember Lantern Inn',townData().inn).replace('Guest list ',esc(townData().inn)+' · Guest list ')};
town=function(){
 let t=townData();return v4Town().replace(/Ashenhold/g,esc(t.name)).replace('Town · Safe zone',esc(t.name)+' · Safe zone')
};
function classGearSummary(){let t=stats();return '<h3 class="section">Equipped gear</h3><div class="grid">'+EQUIP_SLOTS.map(slot=>{let i=s.inv.find(g=>g.equipped&&g.type===slot);return '<div class="tile"><small>'+slot+'</small><p><b>'+(i?rtag(i.rank)+' '+esc(i.name):'Empty')+'</b></p></div>'}).join('')+'</div><small>Backpacks remain a separate storage utility.</small>'}
statsPage=function(){return v4StatsPage().replace('<h3 class="section">Attack breakdown</h3>',classGearSummary()+'<h3 class="section">Attack breakdown</h3>')};
function routeBetween(from,to){return ROUTES.find(r=>(r[0]===from&&r[1]===to)||(r[1]===from&&r[0]===to))}
function routesFrom(id){return ROUTES.filter(r=>r[0]===id||r[1]===id).map(r=>({to:r[0]===id?r[1]:r[0],steps:r[2],rank:r[3],name:r[4]}))}
function travelTime(steps){return Math.ceil(steps/4)}
function selectMapTown(id){mapSelection=id;render()}
function mapMarkup(){
 let chosen=mapSelection||s.townId;return '<div class="realm-map"><svg viewBox="0 0 1000 620" preserveAspectRatio="none" class="map-routes" aria-hidden="true">'+ROUTES.map(r=>{let a=townData(r[0]),b=townData(r[1]);return '<line x1="'+a.x*10+'" y1="'+a.y*6.2+'" x2="'+b.x*10+'" y2="'+b.y*6.2+'" stroke="'+(r.includes(s.townId)?'#d6b475':'#728d80')+'" stroke-width="6" stroke-dasharray="9 9"/>'}).join('')+'</svg>'+TOWNS.map(t=>'<button class="map-node '+(t.id===s.townId?'map-current':'')+' '+(t.id===chosen?'map-chosen':'')+'" style="left:'+t.x+'%;top:'+t.y+'%" onclick="selectMapTown(\''+t.id+'\')"><span>⌂</span>'+esc(t.name)+'</button>').join('')+'</div>'
}
world=function(){
 let t=townData(),chosen=townData(mapSelection||s.townId),route=routeBetween(s.townId,chosen.id),busy=s.location!=='town'||!!s.battle||!!s.dungeon||!!s.travel,reduce=mountReduction();
 let routes=routesFrom(t.id).map(r=>{let n=Math.max(1,r.steps-reduce);return '<div class="tile"><div class="flex"><b>'+townData(r.to).name+'</b>'+rtag(r.rank)+'</div><small>'+r.name+' · '+r.steps+' normal steps'+(reduce?' − '+reduce+' mount':'')+'</small><p>'+n+' encounter steps · '+durationText(n*360)+' base journey'+'</p>'+button('Travel','startTravel(\''+r.to+'\')',busy,'small primary')+'</div>'}).join('');
 let dungeons=DUNGEONS.map((d,i)=>({...d,i})).filter(d=>d.town===chosen.id).map(d=>'<div class="tile"><b>'+rtag(d.rank)+' '+esc(d.name)+'</b><small class="block">Recommended level '+dungeonLevel(d.i)+' · '+rewardLabel(rewardModifiers(dungeonLevel(d.i)))+'</small><p>'+esc(d.focus)+'</p><small>'+esc(d.theme)+' · '+(s.dungeonHistory[d.i]||0)+' clears</small><div class="section">'+button('Enter expedition','hunt('+d.i+')',busy||t.id!==chosen.id,'small')+'</div></div>').join('');
 return panel('The realm of six towns','<div class="notice">Current town: <b>'+esc(t.name)+'</b>'+(s.travel?' · Journey to '+esc(townData(s.travel.to).name)+' in progress.':'')+'<br><small>Select a settlement on the map to see its dungeons. Travel between adjacent towns.</small></div>'+mapMarkup()+'<div class="tile section"><h3>'+esc(chosen.name)+' · '+esc(chosen.title)+'</h3><p>'+esc(chosen.desc)+'</p><p class="gold">Dungeon grades '+RANKS[REGION_GRADES[chosen.id][0]]+'–'+RANKS[REGION_GRADES[chosen.id][1]]+'</p><small>Inn: '+esc(chosen.inn)+' · '+(s.visitedTowns.includes(chosen.id)?'Visited':'Unvisited')+'</small>'+(route?'<div class="section">'+button('Travel to '+chosen.name,'startTravel(\''+chosen.id+'\')',busy,'primary small')+'</div>':'')+'</div><h3 class="section">Roads from '+esc(t.name)+'</h3><div class="grid">'+routes+'</div>'+(s.travel?button('Resume road journey','go(\'Journey\')',false,'primary'):s.dungeon?button('Resume dungeon','go(\'Journey\')',false,'primary'):'')+'<h3 class="section">'+esc(chosen.name)+' expeditions</h3><div class="grid">'+dungeons+'</div>','forest','Regional map & travel')
};
hunt=function(i){if(!DUNGEONS[i]||DUNGEONS[i].town!==s.townId||s.dead||s.battle||s.dungeon||s.travel||s.location!=='town')return;s.dungeon=newRun(i);s.location='dungeon';page='Journey';log('Entered '+DUNGEONS[i].name+'. Eight stages await.');commit()};
function targetedGear(d,rank){let keys=Object.keys(GEAR).filter(k=>GEAR[k].type===d.lootType);if(!keys.length)return dropGear(rank);let suitable=keys.filter(k=>classCanEquip({key:k}));if(suitable.length&&rnd(1,100)<=65)keys=suitable;return gear(choose(keys),clamp(rank,0,8))}
dungeonLoot=function(r){let z=DUNGEONS[s.dungeon.zone],k=dungeonRank(s.dungeon.zone);if(z.lootType&&rnd(1,100)<=70){let i=targetedGear(z,clamp(k+(rnd(1,100)<=15?1:0),0,8));i.enh=rnd(0,2);loot([i,mat(k,rnd(2,4))]);coin(15*(k+1));return}v4DungeonLoot(r)};
newRun=function(i){
 let d=v4NewRun(i),z=DUNGEONS[i],slot=choose([1,3,4,6].filter(j=>d.rooms[j].kind!=='rumour'));let cls=z.classes?.length?choose(z.classes):choose(Object.keys(CLASSES)),q=CLASS_EVENTS.find(e=>e.cls===cls);
 d.rooms[slot]={kind:'classTrial',name:q.title,text:q.text,stat:q.stat,cls,dc:10+dungeonRank(i)*2+Math.floor(slot/2),enemy:choose(z.foes),rewardRoll:rnd(0,100),variant:1};
 return d
};
dungeonUI=function(){
 let d=s.dungeon,r=d?.rooms[d.stage];if(!d||r.kind!=='classTrial')return v4DungeonUI();
 let z=DUNGEONS[d.zone],has=partyHasClass(r.cls);return panel(r.name,'<div class="flex"><b>'+rtag(dungeonRank(d.zone))+' '+esc(z.name)+'</b><span class="gold">Stage '+(d.stage+1)+' / 8</span></div>'+dungeonProgress()+'<p class="storytext">'+esc(r.text)+'</p><div class="notice">Companion opportunity: <b>'+r.cls+'</b> '+(has?'· active ally available':'· no active ally of that class')+'</div>'+chooseBtn('Ask your '+r.cls+' companion','Automatic success, treasure and companion XP.','dungeonChoice(\'classHelp\')',!has)+chooseBtn('Try it yourself',r.stat+' check'+(s.settings.hints?' · DC '+Math.max(3,Math.round(r.dc*s.settings.checks/100)):'')+'.','dungeonChoice(\'classCheck\')')+chooseBtn('Challenge the guardian','Fight in the usual way.','dungeonChoice(\'fight\')')+chooseBtn('Take a detour','Leave safely without a reward.','dungeonChoice(\'skip\')')+'<h3 class="section">Expedition history</h3><div class="log">'+d.history.slice(-4).reverse().map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>',z.art,'Class opportunity')
};
dungeonChoice=function(c){
 let d=s.dungeon,r=d?.rooms[d.stage];if(!d||!r||s.battle||s.dead||s.location!=='dungeon')return;
 if(r.kind!=='classTrial'||!['classHelp','classCheck'].includes(c))return v4DungeonChoice(c);
 let k=dungeonRank(d.zone);if(c==='classHelp'){if(!partyHasClass(r.cls))return;loot([mat(k,3),targetedGear(DUNGEONS[d.zone],k)]);allyXP(35+k*8);return advanceDungeon('Your '+r.cls+' companion solved the trial. Treasure secured.')}
 if(check(r.stat,r.dc)){dungeonLoot(r);return advanceDungeon('You passed the class trial.')}
 return dungeonFight()
};
for(let i=9;i<DUNGEONS.length;i++){let d=DUNGEONS[i];QUESTS.push({town:d.town,name:d.name+' · first clear',desc:'Complete the eight-stage expedition in '+townData(d.town).name+'.',rank:d.rank,reward:65*(d.rank+1),xp:45*(d.rank+1),flag:'regionalClear'+i})}
advanceDungeon=function(outcome,combat=false){
 let d=s.dungeon;if(d?.stage===7){let z=DUNGEONS[d.zone],k=dungeonRank(d.zone);if(d.zone>=9){s.flags['regionalClear'+d.zone]=true;
 if(z.training&&rewardModifiers(dungeonLevel(d.zone)).xp>=.3){let a=z.training==='native'?nativeTrait():z.training,idx=ATTR.indexOf(a);let gain=rewardModifiers(dungeonLevel(d.zone)).xp<.8?.1:.3;s.attrs[idx]=round1(s.attrs[idx]+gain);log('Training reward: permanent +'+gain+' '+a+'.')}
 if(z.classes?.includes(s.class)&&rewardModifiers(dungeonLevel(d.zone)).xp>=.8){s.sp++;log('Class mastery reward: +1 skill point.')}
 if(z.classes?.some(partyHasClass)){allyXP(50+k*12);log('Matching class companions gained extra expedition XP and bonds.')}
 if(z.lootType){loot([targetedGear(z,k)]);log('Specialist dungeon reward: '+z.lootType+'.')}
 if(z.pets){if(s.pet){s.pet.xp=(s.pet.xp||0)+5;log('Active pet gained 5 extra bonds.')}if(rnd(1,100)<=45){let p=createPet(choose(z.pets),rareHireRank(k));addPet(p);log(p.name+' joined your pets after the sanctuary trial.')}}}}
 v4AdvanceDungeon(outcome,combat)
};
guild=function(){let qs=QUESTS.map((q,i)=>({...q,i})).filter(q=>!q.town||q.town===s.townId);return '<p>Regional contracts and main chronicle rewards. Regional bounties are claimed in their home town.</p>'+qs.map(q=>{let done=s.flags[q.flag],claimed=s.quests[q.i]==='claimed';return '<div class="tile section"><div class="flex"><b>'+rtag(q.rank)+' '+esc(q.name)+'</b><span class="tag">'+(claimed?'Claimed':done?'Complete':s.quests[q.i]?'Active':'Available')+'</span></div><p>'+esc(q.desc)+'</p><small>Reward: '+money(q.reward)+' · '+q.xp+' XP</small><div class="actionsbar">'+button(claimed?'Claimed':done?'Claim reward':s.quests[q.i]?'Accepted':'Accept quest','quest('+q.i+')',claimed||!!s.quests[q.i]&&!done,'small')+'</div></div>'}).join('')};
const v4Quest=quest;quest=function(i){if(QUESTS[i]?.town&&QUESTS[i].town!==s.townId)return;v4Quest(i)};
const ROAD_NAMES=['Roadside ambush','Wandering merchant','Ruined milestone','Traveller in need','Quiet campsite','Weathered cache','Broken bridge','Patrolling sentries'];
function startTravel(to){
 if(s.location!=='town'||s.battle||s.dungeon||s.travel||s.dead)return;let r=routeBetween(s.townId,to);if(!r)return;let total=Math.max(1,r[2]-mountReduction()),events=[];
 for(let i=0;i<total;i++){let kind=choose(['fight','check','camp','cache','class','merchant','check','fight']);let ce=choose(CLASS_EVENTS);
 events.push({kind,title:kind==='class'?ce.title:kind==='fight'?choose(['Roadside ambush','Wandering marauder','Road guardian']):kind==='check'?choose(['Broken bridge','Flooded track','Ruined milestone']):kind==='cache'?'Weathered cache':kind==='merchant'?'Wandering merchant':'Quiet campsite',stat:kind==='class'?ce.stat:choose(ATTR),cls:ce.cls,dc:9+r[3]*2+rnd(0,3),enemy:choose(['Road Marauder','Wayward Sentinel','Roving Beast','Bandit Scout'])})}
 s.travel={from:s.townId,to,name:r[4],rank:r[3],base:r[2],reduction:mountReduction(),total,step:0,events,startDay:s.day,history:[]};s.location='travel';page='Journey';log('Set out along '+r[4]+' toward '+townData(to).name+' · '+total+' steps.');commit()
}
function travelUI(){
 let t=s.travel,e=t.events[t.step],has=partyHasClass(e.cls),hint=s.settings.hints?' · DC '+Math.max(3,Math.round(e.dc*s.settings.checks/100)):'',choices='';
 const btn=(a,b,c,disabled=false)=>chooseBtn(a,b,'roadChoice(\''+c+'\')',disabled);
 if(e.kind==='fight')choices=btn('Engage','Fight '+e.enemy+'.','fight')+btn('Avoid the encounter','Dexterity check; failure triggers combat.','avoid');
 if(e.kind==='check')choices=btn('Cross carefully',e.stat+' check'+hint+'.','check')+btn('Take a safer route','Continue with no loot.','skip');
 if(e.kind==='camp')choices=btn('Rest at camp','Recover 25% HP and mana, reduce fatigue by 65 · adds 8h.','rest')+btn('Continue','Move onward.','skip');
 if(e.kind==='cache')choices=btn('Search the cache','Luck check'+hint+' for loot.','cache')+btn('Leave it','Proceed safely.','skip');
 if(e.kind==='merchant')choices=btn('Buy supplies','Two healing draughts for '+money(price(18)),'buy',s.gold<price(18))+btn('Continue','Save your gold.','skip');
 if(e.kind==='class')choices=btn('Ask your '+e.cls,e.cls+' companion solves the obstacle and earns XP.','class',!has)+btn('Try yourself',e.stat+' check'+hint+'.','check')+btn('Take a detour','Pass without reward.','skip');
 return panel(t.name+' · '+e.title,'<div class="flex"><b>'+esc(townData(t.from).name)+' → '+esc(townData(t.to).name)+'</b><span class="gold">Step '+(t.step+1)+' / '+t.total+'</span></div>'+bar(t.step,t.total,'xp')+'<div class="notice">Remaining: '+durationText((t.total-t.step)*360)+' + rests/combat · ETA Day '+projectedTime((t.total-t.step)*360).day+' '+projectedTime((t.total-t.step)*360).time+' · '+(t.reduction?'Mount saved '+t.reduction+' steps':'Travelling on foot')+'</div><p class="storytext">'+(e.kind==='class'?esc(CLASS_EVENTS.find(q=>q.cls===e.cls).text):'The road changes as you approach '+esc(e.title.toLowerCase())+'. Decide how your party will proceed.')+'</p><div class="stack">'+choices+'</div><h3 class="section">Road journal</h3><div class="log">'+t.history.slice(-4).reverse().map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>'+button('Abandon journey','returnTown()',false,'ghost small'),'forest','Travel · Day '+s.day)
}
function advanceTravel(outcome){
 let t=s.travel;if(!t)return;t.history.push(outcome);log(outcome);advanceClock(360,'travel');t.step++;
 if(t.step>=t.total){switchTown(t.to);s.travel=null;s.location='town';mapSelection=s.townId;page='Journey';log('Arrived at '+townData().name+'.');commit('Welcome to '+townData().name+'.');return}
 s.location='travel';commit()
}
function roadFight(){let t=s.travel,e=t.events[t.step],r=t.rank;beginBattle({name:e.enemy,rank:r,hp:32+r*20,atk:7+r*5,def:2+r*3,zone:r},'travel');s.location='travel';save()}
function roadChoice(c){
 let t=s.travel;if(!t||s.battle||s.location!=='travel'||s.dead)return;let e=t.events[t.step],done=advanceTravel;
 if(c==='skip')return done('Passed safely.');
 if(c==='fight')return roadFight();
 if(c==='avoid'){if(check('Dexterity',e.dc))return done('Avoided the ambush.');return roadFight()}
 if(c==='rest'){restClock(480,65);eventHeal(.25);return done('Rested along the road.')}
 if(c==='buy'){if(!pay(price(18)))return;loot([potion(2)]);return done('Purchased supplies.')}
 if(c==='class'){if(!partyHasClass(e.cls))return;loot([mat(t.rank,2)]);allyXP(25);return done('Your '+e.cls+' companion led the party safely.')}
 if(c==='cache'){if(check('Luck',e.dc)){loot([mat(t.rank,2),potion(1)]);return done('Found a roadside cache.')}return done('The cache was empty.')}
 if(c==='check'){if(check(e.stat,e.dc)){xp(10+t.rank*5);return done('Overcame the obstacle.')}let hit=eventHurt(t.rank);return done('The obstacle cost '+hit+' HP.')}
}
victory=function(e){if(e.kind!=='travel')return v4Victory(e);s.battle=null;s.kills++;let r=battleRewards(e);if(s.settings.heal){s.hp=stats().hp;s.mp=stats().mp}else{s.mp=Math.min(stats().mp,s.mp+2);s.hp=Math.min(stats().hp,s.hp+partyActive().filter(a=>a.role==='Healer').reduce((n,a)=>n+3+a.level,0))}advanceTravel('Defeated '+e.name+(r.drops.length?' · loot collected':' · no item drops')+'.')};
returnTown=function(){if(s.travel){if(!confirm('Abandon this road journey and return to '+townData(s.travel.from).name+'? Collected loot is kept.'))return;s.travel=null;s.battle=null;s.location='town';advanceClock(120,'travel');page='Journey';commit('Returned to '+townData().name+'.');return}v4ReturnTown()};
battleUI=function(){let h=v4BattleUI();if(s.travel&&s.battle?.kind==='travel')h=h.replace('<div class="content">','<div class="content"><div class="notice">'+esc(s.travel.name)+' · Travel step '+(s.travel.step+1)+' / '+s.travel.total+'</div>');return h};
const SECOND_ENDS=['ending_peace','ending_freedom','ending_keeper','ending_empire','ending_knowledge'];
function storyTown(id){let sc=SCENES[id];if(!sc||sc.chapter<5)return null;if(sc.chapter===5)return 'flint';if(sc.chapter===6)return 'verdant';if(sc.chapter===7)return ['v5tidalsummons','v5harbourguard','v5boarding'].includes(id)?'merrow':'vhalor';return 'solmere'}
function beginSecondAge(){if(!SECOND_ENDS.includes(s.ending)||s.flags.v5secondAge||s.battle||s.dungeon||s.travel)return;s.flags.v5secondAge=true;s.firstChronicle=s.ending;s.ending='';s.scene='v5deepsummons';s.location='town';log('The Second Age begins. Travel to Flintdeep to answer the copper-sealed letter.');commit()}
req=function(k){if(k?.startsWith('party:'))return partyHasClass(k.slice(6));if(k==='v5accord')return ['v5deepalliance','v5wildalliance','v5glassalliance','v5seaalliance'].filter(f=>s.flags[f]).length>=3;if(k==='v5proof')return !!(s.flags.v5witness||s.flags.v5ledger||s.flags.v5golemproof||s.flags.v5beastproof);if(k==='v5proof_or_surrender')return req('v5proof')||s.flags.v5maelsurrender;return v4Req(k)};
const v4Effect=effect;effect=function(e){if(e.startsWith('v5')){s.flags[e]=true;return}v4Effect(e)};
scene=function(id){let prev=SCENES[s.scene]?.chapter??0,next=SCENES[id]?.chapter??0;if(prev>=5&&next>prev)s.flags['v5ch'+(prev+1)]=true;if(id.startsWith('v5end'))s.flags.v5ch9=true;v4Scene(id)};
storyChoice=function(i){if(s.battle||s.dead)return;if(storyTown(s.scene)&&storyTown(s.scene)!==s.townId){toast('Travel to '+townData(storyTown(s.scene)).name+' to continue this chapter.');return}let c=SCENES[s.scene]?.choices?.[i];if(c?.[2]==='require'&&c[3]?.startsWith('party:')&&partyHasClass(c[3].slice(6))){allyXP(35);log('Your '+c[3].slice(6)+' companion supplied their expertise.')}v4StoryChoice(i)};
journey=function(){
 if(s.dead||s.battle)return v4Journey();
 if(s.travel&&s.location==='travel')return travelUI();
 if(s.location==='story'&&!s.ending&&storyTown(s.scene)&&storyTown(s.scene)!==s.townId){let t=townData(storyTown(s.scene));return panel('Travel to '+t.name,'<p>The next chapter takes place in '+t.name+'. Plan your route on the world map, then resume the main story after arriving.</p>'+button('Open world map','s.location=\'town\';go(\'World\');save()',false,'primary')+button('Prepare in town','returnTown()',false,'small'),'forest','Main campaign · Chapter '+(chapterIndex()+1))}
 let h=v4Journey();if(s.location==='town')h=h.replace('Ashenhold · City of Embers',esc(townData().name)+' · '+esc(townData().title)).replace('Explore ranked dungeons','Explore the realm').replace('Eight stages per run; independent of the main campaign.','Regional map, roads and specialist expeditions.');
 h=h.replace('Return to Ashenhold to prepare','Return to '+esc(townData().name)+' to prepare');
 if(SECOND_ENDS.includes(s.ending)&&!s.flags.v5secondAge){let addition='<div class="tile section"><h3>The Second Age</h3><p>Your first chronicle has ended, but the political consequences of the Heart are only beginning. Four more chapters await.</p>'+button('Begin the Second Age','beginSecondAge()',false,'primary')+'</div>';h=h.replace('<div class="content">','<div class="content">'+addition)}
 return h
};
const v4Beasts=beasts;beasts=function(){return '<div class="notice">'+esc(townData().name)+' stable · SS and SSS pets are exceptionally rare. Active mounts reduce travel steps by grade.</div>'+v4Beasts()};
const v4Character=character;character=function(){let h=v4Character();for(let a of s.allies){h=h.replace('<p>'+a.role+' · Level '+a.level,'<p>'+esc(a.class)+' · '+a.role+' · Level '+a.level)}return h};

