'use strict';
const v3Normalize=normalize,v3MarketMake=marketMake,v3ScaleTerms=weaponScaleTerms,v3ItemStats=itemStats,v3ItemRow=itemRow,v3Equip=equip,v3ForgeItem=forgeItem,v3PetDamage=petBaseDamage,v3PetDef=petBaseDef,v3PetCapacity=petCapacity,v3EvolvePet=evolvePet,v3Inn=inn,v3AllyAttack=allyAttack,v3PartyDefense=partyDefense,v3CheckMod=checkMod,v3BattleRewards=battleRewards,v3DungeonUI=dungeonUI,v3DungeonChoice=dungeonChoice,v3AdvanceDungeon=advanceDungeon,v3BattleUI=battleUI,v3StatsPage=statsPage;
function weaponRequirements(i){let q=V4_WEAPONS[i?.key];return (q?.req||[]).map(([a,n])=>[a,n+(i.rank||0)*2])}
function permanentAttribute(a){return round1(s.attrs[ATTR.indexOf(a)]+(a===nativeTrait()?nativeGrowth():0))}
function weaponCanEquip(i){return weaponRequirements(i).every(([a,n])=>permanentAttribute(a)>=n)}
function weaponReqText(i){let req=weaponRequirements(i);if(!req.length)return '';return req.map(([a,n])=>a+' '+n+' ('+fmt(permanentAttribute(a))+'/'+n+')').join(' · ')}
function weaponProfile(i){return WEAPON_PROFILES[i?.key]||{}}
function weaponPath(i){return WEAPON_PATHS[i?.path]||{}}
function weaponDefense(i){let p=weaponPath(i);return p.def?(p.def+(i?.rank||0)):0}
weaponScaleTerms=function(i){return V4_WEAPONS[i?.key]?.scale||v3ScaleTerms(i)};
function weaponCombat(i,e,roll){
 const q=weaponProfile(i),p=weaponPath(i),r={mult:(q.mult||1)*(p.mult||1),pierce:(q.pierce||0)+(p.pierce||0),crit:(q.crit||0)+(p.crit||0),mana:(q.mana||0)+(p.mana||0),heal:q.heal||0,party:(q.party||1)*(p.party||1),pet:p.pet||1,guard:1-(1-(q.guard||0))*(1-(p.guard||0)),lifesteal:(q.lifesteal||0)+(p.lifesteal||0),evade:q.evade||0,notes:[]};
 e.weaponShots=(e.weaponShots||0)+1;
 if(e.weaponShots===1&&q.opening){r.mult*=1+q.opening;r.notes.push('opening strike')}
 if(q.reload&&e.weaponShots%2===0){r.mult*=q.reload;r.notes.push('reloading')}
 if(q.execute&&e.hp/e.max<=.35){r.mult*=1+q.execute;r.notes.push('finishing strike')}
 if(q.clumsy&&roll<=5){r.mult*=.7;r.notes.push('heavy miss')}
 if(q.stagger&&roll>=14){r.guard=1-(1-r.guard)*.65;r.notes.push('stagger')}
 r.pierce=clamp(r.pierce,0,.85);
 return r
}
itemStats=function(i){let h=v3ItemStats(i);if(i.type==='Weapon'){let q=weaponProfile(i),p=weaponPath(i),req=weaponReqText(i);h+='<br><span class="gold">'+esc(q.label||'Weapon')+'</span> · '+esc(q.desc||'');if(i.path&&p.name)h+='<br><span class="green">'+esc(p.name)+' evolution:</span> '+esc(p.desc);if(req)h+='<br><span class="'+(weaponCanEquip(i)?'green':'red')+'">Requires permanent '+esc(req)+'</span> · Player only'}return h};
itemRow=function(i,where){let h=v3ItemRow(i,where);if(i.type==='Weapon'&&!i.equipped&&!weaponCanEquip(i)&&where==='Carried'){h=h.replace(/<button([^>]*onclick="equip\([^>]*>)(?:Equip)<\/button>/, '<button disabled$1Requirements unmet</button>')}return h};
equip=function(id){let i=s.inv.find(x=>x.id===id);if(i?.type==='Weapon'&&!i.equipped&&!weaponCanEquip(i)){toast('Requires '+weaponReqText(i)+'. Permanent attributes include allocation and class growth.');return}v3Equip(id)};
statsPage=function(){let h=v3StatsPage(),i=stats().weaponItem;if(!i)return h;return h.replace('<h3 class="section">Stat checks</h3>','<h3 class="section">Weapon technique</h3><div class="tile"><b>'+esc(i.name)+'</b><p>'+esc(weaponProfile(i).desc||'')+'</p>'+(i.path?'<small>'+esc(weaponPath(i).name)+' · '+esc(weaponPath(i).desc)+'</small>':'<small>Choose an evolution path at the forge when ascending.</small>')+'</div><h3 class="section">Stat checks</h3>')};
function forgeAscensionButtons(i,a){
 if(!a)return '';
 let blocked=i.enh<3||s.gold<a.g||materialCount(a.rank)<a.n;
 if(i.type!=='Weapon'||i.path)return button('Ascend to '+RANKS[i.rank+1],'forgeItem(\''+i.id+'\',true)',blocked,'small');
 return weaponPathChoices(i.key).map(k=>button('Ascend · '+WEAPON_PATHS[k].name,'ascendWeaponPath(\''+i.id+'\',\''+k+'\')',blocked,'small')).join('')
}
function forgePathDetails(i){return i.type==='Weapon'&&!i.path?'<div class="tile section"><small>Choose a permanent evolution path on ascension:</small>'+weaponPathChoices(i.key).map(k=>'<div class="listrow"><b>'+WEAPON_PATHS[k].name+'</b><small class="block">'+WEAPON_PATHS[k].desc+'</small></div>').join('')+(i.rank===8?weaponPathChoices(i.key).map(k=>button('Attune · '+WEAPON_PATHS[k].name,'ascendWeaponPath(\''+i.id+'\',\''+k+'\')',s.gold<price(1500)||materialCount(8)<3,'small')).join('')+'<small>Max-grade attunement: 3 Origin Fragment and '+money(price(1500))+'</small>':'')+'</div>':''}
function checkAscendEquip(i){if(i.equipped&&!weaponCanEquip({...i,rank:i.rank+1})){toast('Unequip this weapon before ascending, or meet the next grade’s requirements.');return false}return true}
forgeItem=function(id,asc){let i=s.inv.find(x=>x.id===id);if(asc&&i?.type==='Weapon'){if(!i.path){toast('Choose a weapon evolution path first.');return}if(!checkAscendEquip(i))return}v3ForgeItem(id,asc)};
function ascendWeaponPath(id,k){
 if(s.location!=='town'||s.battle)return;
 let i=s.inv.find(x=>x.id===id&&x.type==='Weapon');if(!i||i.path||!weaponPathChoices(i.key).includes(k))return;
 if(i.rank===8){let p=price(1500);if(materialCount(8)<3||s.gold<p)return;if(!confirm('Permanently attune '+i.name+' to '+WEAPON_PATHS[k].name+'?'))return;s.gold-=p;consume(8,3);i.path=k;commit('Weapon attuned to '+WEAPON_PATHS[k].name+'.');return}
 let c=forgeCosts(i,true);if(i.enh<3||s.gold<c.g||materialCount(c.rank)<c.n||!checkAscendEquip(i))return;
 if(!confirm('Ascend '+i.name+' on the permanent '+WEAPON_PATHS[k].name+' path?'))return;i.path=k;v3ForgeItem(id,true)
}
petBaseDamage=function(p){return v3PetDamage(p)+(PET_PATHS[p?.path]?.damage(p.rank)||0)};
petBaseDef=function(p){return v3PetDef(p)+(PET_PATHS[p?.path]?.def(p.rank)||0)};
petCapacity=function(p){return v3PetCapacity(p)+(PET_PATHS[p?.path]?.carry(p.rank)||0)};
function petEvolutionButtons(p){
 if(!p)return '';let cost=(p.rank+1)*5;
 if(p.path)return button(p.rank>=8?'Max grade':'Evolve '+PET_PATHS[p.path].name+' · '+cost+' bonds','evolvePet()',p.rank>=8||(p.xp||0)<cost||!!s.battle,'small');
 return '<div class="tile section"><b>Choose an evolution path</b><small class="block">'+(p.rank>=8?'Attune for 45 bonds.':'Evolve to '+RANKS[p.rank+1]+' for '+cost+' bonds.')+' Permanent choice.</small>'+Object.entries(PET_PATHS).map(([k,q])=>'<div class="listrow"><b>'+q.name+'</b><small class="block">'+q.desc+'</small>'+button('Evolve · '+q.name,'evolvePetPath(\''+k+'\')',!!s.battle||(p.xp||0)<cost,'small')+'</div>').join('')+'</div>'
}
evolvePet=function(){if(!s.pet||s.battle)return;if(!s.pet.path){toast('Choose an evolution path in Pets.');return}v3EvolvePet()};
function evolvePetPath(k){let p=s.pet;if(!p||p.path||!PET_PATHS[k]||s.battle)return;let cost=(p.rank+1)*5;if((p.xp||0)<cost)return;if(!confirm('Choose '+PET_PATHS[k].name+' as '+p.name+'’s permanent evolution path?'))return;p.path=k;if(p.rank===8){p.xp-=cost;commit(p.name+' attuned as '+PET_PATHS[k].name+'.')}else v3EvolvePet()}
function rareData(a){return Number.isInteger(a?.rareZone)?RARE_RECRUITS[a.rareZone]:null}
allyAttack=function(a){return v3AllyAttack(a)+(rareData(a)?.attack||0)};
partyDefense=function(){return v3PartyDefense()+partyActive().reduce((n,a)=>n+(rareData(a)?.def||0),0)};
checkMod=function(attr){return v3CheckMod(attr)+partyActive().reduce((n,a)=>{let q=rareData(a);return n+(q?.check===attr?q.checkBonus||0:0)},0)};
battleRewards=function(e){let r=v3BattleRewards(e);let heal=partyActive().reduce((n,a)=>n+(rareData(a)?.heal||0),0);if(heal){s.hp=Math.min(stats().hp,s.hp+heal);log('Special ally support restored '+heal+' HP.')}return r};
function innMake(){
 let t=marketTier(),roles=Object.keys(ALLY_ROLES),usedNames=new Set([...s.allies.map(a=>a.name),...s.dismissedAllies.map(a=>a.name)]),recruits=[];
 for(let i=0;i<6;i++){let name,tries=0;do{name=choose(INN_FIRST)+' '+choose(INN_LAST);tries++}while(usedNames.has(name)&&tries<100);if(usedNames.has(name))continue;usedNames.add(name);
 let role=roles[i%roles.length],rank=i===0?rnd(0,Math.min(2,t)):stockRank(t),level=Math.max(1,Math.min(s.level,1+rank+rnd(0,Math.max(1,Math.floor(s.level/5)))));recruits.push({id:uid(),name,role,rank,level,cost:Math.round(45*(rank+1)**2+10*(level-1)),sold:false})}
 s.innStock={generation:(s.innStock?.generation||0)+1,day:s.day,at:milestoneCount(),recruits}
}
function syncInn(){if(!s.innStock||!Array.isArray(s.innStock.recruits))innMake();else if(s.day-s.innStock.day>=2||milestoneCount()>s.innStock.at)innMake()}
normalize=function(){
 if(!s)return;let hadMarket=!!s.marketStock;v3Normalize();s.rareInn??={};s.innStock??=null;
 if(!s.v4Market){if(hadMarket)marketMake();s.v4Market=true}
 syncInn()
};
function innCard(a,rare=false){
 let q=rare?RARE_RECRUITS[a.zone]:a,rank=q.rank,lv=q.level,cost=rare?Math.round(60*(rank+1)**2+12*lv):a.cost;
 let sold=rare?!!s.rareInn[a.zone]?.recruited:a.sold;
 return '<div class="tile merchant-card'+(sold?' sold':'')+'"><div class="flex"><b>'+rtag(rank)+' '+esc(q.name)+'</b><span class="tag">'+(sold?'Recruited':rare?'Special':'Available')+'</span></div><p>'+esc(q.class||ROLE_CLASSES[q.role][0])+' · '+esc(q.role)+' · Level '+lv+'</p><small>'+esc(rare?q.trait+' — '+q.desc:INN_ROLE_FLAVOUR[q.role])+'</small><div class="section">'+button(sold?'Recruited':'Recruit · '+money(price(cost)),rare?'recruitInnRare('+a.zone+')':'recruitInn(\''+a.id+'\')',sold||s.gold<price(cost),'small primary')+'</div></div>'
}
inn=function(){
 syncInn();let rare=Object.keys(s.rareInn).map(Number).filter(i=>RARE_RECRUITS[i]&&!s.rareInn[i].recruited&&DUNGEONS[i].town===s.townId);
 return v3Inn()+'<h3 class="section">Adventurers at the inn</h3><div class="notice">Guest list '+s.innStock.generation+' · Day '+s.innStock.day+'. Ordinary visitors rotate every two in-game days or when a quest or dungeon is completed. Special guests stay until recruited. Up to four active allies; others join your reserve.</div>'+(rare.length?'<h3 class="section gold">Special guests from expedition leads</h3><div class="grid">'+rare.map(zone=>innCard({zone},true)).join('')+'</div>':'<p class="muted">Listen for rumours inside dungeons to meet exceptional adventurers.</p>')+'<h3 class="section">Travellers for hire</h3><div class="grid">'+s.innStock.recruits.map(a=>innCard(a)).join('')+'</div>'+button('Manage companions','go(\'Town\');sub=\'Companions\';render()',false,'small')};
function hireInn(a,rareZone=null){
 if(s.location!=='town'||s.battle||s.dead||s.allies.some(x=>x.name===a.name))return false;
 let cost=rareZone!==null?Math.round(60*(a.rank+1)**2+12*a.level):a.cost;
 if(!pay(price(cost)))return false;
 if(!allyAdd(a.name,a.role,a.rank)){s.gold+=price(cost);return false}
 let ally=s.allies[s.allies.length-1];ally.level=a.level;ally.class=a.class||ROLE_CLASSES[a.role][0];if(rareZone!==null)ally.rareZone=rareZone;return true
}
function recruitInn(id){let a=s.innStock?.recruits.find(x=>x.id===id);if(!a||a.sold||!hireInn(a))return;a.sold=true;commit(a.name+' joined your company.')}
function recruitInnRare(zone){let a=RARE_RECRUITS[zone],u=s.rareInn[zone];if(!a||!u||u.recruited||DUNGEONS[zone].town!==s.townId||!hireInn(a,zone))return;u.recruited=true;commit(a.name+' joined your company.')}
const OLD_ROOM_KINDS=['gate','combat','cache','puzzle','rescue','merchant','trap','rest','elite','boss'];
function newRunV4(i){
 const z=DUNGEONS[i],specialAvailable=!!RARE_RECRUITS[i]&&!s.rareInn?.[i],leadStage=specialAvailable&&rnd(1,100)<=(i>=7?10:i===6?30:65)?rnd(2,5):-1;
 let seen=new Set(),events=Object.keys(EXTRA_EVENTS).filter(k=>k!=='rumour'),pool=[...events,'cache','puzzle','rescue','merchant','trap','rest','combat','elite'];
 const stages=Array.from({length:8},(_,j)=>{
 let kind=j===7?'boss':j===leadStage?'rumour':j===0?choose(['gate','combat','crossroads','ambush']):j===5&&leadStage!==5?choose(['elite','combat','challenge','ambush']):choose(pool.filter(k=>!seen.has(k)));
 if(seen.has(kind)&&j!==7&&j!==leadStage)kind=choose(pool.filter(k=>!seen.has(k)));seen.add(kind);
 let v=EXTRA_EVENTS[kind],stat=v?.stat||(kind==='gate'?choose(['Strength','Intelligence','Dexterity']):kind==='cache'?choose(['Dexterity','Luck','Wisdom']):kind==='puzzle'?choose(['Intelligence','Wisdom','Luck']):kind==='rescue'?choose(['Charisma','Wisdom','Strength']):kind==='trap'?choose(['Dexterity','Constitution','Wisdom']):z.stat);
 return {kind,text:choose(v?.text||DUNGEON_VARIANTS[kind]),stat,dc:10+dungeonRank(i)*2+Math.floor(j/2)+rnd(-1,2),enemy:kind==='boss'?choose(z.bosses):choose(z.foes),rewardRoll:rnd(0,100),variant:rnd(1,3),name:v?v.name:z.rooms[j]}
 });
 return {id:uid(),zone:i,stage:0,rooms:stages,history:[],rescued:false,innLead:false}
}
newRun=newRunV4;
function eventHeal(f){let t=stats();s.hp=Math.min(t.hp,s.hp+Math.round(t.hp*f));s.mp=Math.min(t.mp,s.mp+Math.round(t.mp*f))}
function eventHurt(zone){let hit=Math.round((6+dungeonRank(zone)*4)*s.settings.enemy/100);s.hp=Math.max(1,s.hp-hit);return hit}
function eventFee(zone){return price(20*(dungeonRank(zone)+1))}
function eventPotion(){let p=s.inv.find(x=>x.kind==='potion'&&x.qty>0);if(!p)return false;if(--p.qty===0)s.inv.splice(s.inv.indexOf(p),1);return true}
function extraEventChoices(r,d){
 let e=EXTRA_EVENTS[r.kind];
 return e.choices.map(([label,desc,action])=>{let hint=s.settings.hints?' · DC '+Math.max(3,Math.round(r.dc*s.settings.checks/100))+' · modifier +'+checkMod(action==='directions'?'Charisma':r.stat):'';let cost=['wager','toll','introduction'].includes(action)?' · '+money(eventFee(dungeonRank(d.zone))):'';let unable=cost&&s.gold<eventFee(dungeonRank(d.zone))||action==='offering'&&!s.inv.some(x=>x.kind==='potion'&&x.qty>0)||action==='temper'&&(!stats().weaponItem||stats().weaponItem.enh>=20||!s.inv.some(x=>x.kind==='mat'&&x.rank===dungeonRank(d.zone)&&x.qty>0));return chooseBtn(label,desc+cost+(desc.includes('check')?hint:''),'dungeonChoice(\''+action+'\')',!!unable)}).join('')+chooseBtn('Continue without engaging','Pass the chamber safely.','dungeonChoice(\'skip\')')
}
dungeonUI=function(){
 let d=s.dungeon,r=d?.rooms[d.stage],e=EXTRA_EVENTS[r?.kind];if(!e)return v3DungeonUI();
 let z=DUNGEONS[d.zone],lead=r.kind==='rumour'?'<div class="tile section"><b>Rumour: '+esc(RARE_RECRUITS[d.zone].name)+'</b><p>'+esc(RARE_RECRUITS[d.zone].role)+' · '+rtag(RARE_RECRUITS[d.zone].rank)+' · '+esc(RARE_RECRUITS[d.zone].trait)+'</p><small>Obtain the introduction and survive all eight stages; the guest will wait at the local inn.</small></div>':'';
 return panel(r.name,'<div class="flex"><b>'+rtag(dungeonRank(d.zone))+' '+esc(z.name)+'</b><span class="gold">Stage '+(d.stage+1)+' / 8</span></div>'+dungeonProgress()+'<p class="storytext">'+esc(r.text)+'</p>'+lead+(d.innLead?'<div class="notice">Introduction secured. Finish this expedition to unlock '+esc(RARE_RECRUITS[d.zone].name)+'.</div>':'')+'<div class="stack">'+extraEventChoices(r,d)+'</div><h3 class="section">Expedition history</h3><div class="log">'+d.history.slice(-4).reverse().map(x=>'<div>'+esc(x)+'</div>').join('')+'</div>'+button('Abandon expedition','returnTown()',false,'ghost small'),z.art,'Expedition · '+r.name)
};
dungeonChoice=function(c){
 let d=s.dungeon,r=d?.rooms[d.stage];if(!d||!r||s.battle||s.dead||s.location!=='dungeon')return;
 if(!EXTRA_EVENTS[r.kind]||c==='skip'||c==='fight')return v3DungeonChoice(c);
 if(!EXTRA_EVENTS[r.kind].choices.some(x=>x[2]===c))return;
 let k=dungeonRank(d.zone),done=advanceDungeon,roll=(a=r.stat)=>check(a,r.dc),hurt=()=>eventHurt(k),weapon=stats().weaponItem;
 switch(c){
 case 'offering':if(!eventPotion())return;eventHeal(.6);return done('The offering restored health and mana.');
 case 'bless':if(roll()){eventHeal(.4);return done('Blessing received.')}return done('The shrine remained silent.');
 case 'mine':if(roll()){loot([mat(k,rnd(3,6))]);return done('Rich seam harvested.')}return done('The seam collapsed; lost '+hurt()+' HP.');
 case 'gather':loot([mat(k,1)]);return done('Collected loose fragments.');
 case 'drink':if(roll()){eventHeal(.6);return done('The fountain revived you.')}return done('The fountain burned; lost '+hurt()+' HP.');
 case 'bottle':loot([potion(1)]);return done('Collected supplies.');
 case 'wager':{let fee=eventFee(k);if(!pay(fee))return;if(roll()){coin(fee*3);return done('Won the wager: '+money(fee*3)+'.')}return done('Lost the wager.')}
 case 'directions':if(roll('Charisma')){coin(10*(k+1));loot([potion(1)]);return done('The traveller shared supplies.')}return done('The traveller shared no supplies.');
 case 'temper':{let m=s.inv.find(x=>x.kind==='mat'&&x.rank===k&&x.qty>0);if(!weapon||weapon.enh>=20||!m)return;if(--m.qty===0)s.inv.splice(s.inv.indexOf(m),1);if(roll()){weapon.enh++;s.flags.forged=true;s.forgeCount++;mastery('Smithcraft',2);return done('Weapon tempered to +'+weapon.enh+'.')}return done('The furnace failed; material consumed.');}
 case 'salvage':loot([mat(k,2)]);if(r.kind==='vault')coin(10*(k+1));return done('Recovered materials.');
 case 'listen':if(roll()){xp(35+k*8);loot([potion(1)]);return done('Learned from the echo.')}return done('The echo faded.');
 case 'farewell':xp(10+k*3);return done('Collected a quiet lesson.');
 case 'bond':if(roll()){let p=createPet(choose(PET_SPECIES.filter(p=>!p.guildOnly)).key,rareHireRank(k));addPet(p);s.flags.pet=true;return done(p.name+' joined your pets.')}return dungeonFight();
 case 'feed':if(s.pet)s.pet.xp=(s.pet.xp||0)+2;return done('The creature accepted your kindness.');
 case 'trial':if(roll()){dungeonLoot(r);return done('Trial completed; treasure claimed.')}return done('Trial failed; lost '+hurt()+' HP.');
 case 'decode':if(roll()){coin(25*(k+1));loot([mat(k,2)]);return done('Decoded the delivery contract.')}return done('The contract remained sealed.');
 case 'party':if(roll()){allyXP(40+k*10);return done('The party learned new techniques and gained bonds.')}return done('The camp was pleasant, but no new techniques were shared.');
 case 'camp':eventHeal(.25);return done('Rested with the travellers.');
 case 'relic':if(roll()){let pool=Object.keys(V4_WEAPONS).filter(x=>V4_WEAPONS[x].rare),all=Object.keys(WEAPON_PROFILES),key=choose(rnd(1,100)<=65?pool:all);let i=gear(key,clamp(k+(rnd(1,100)<=25?1:0),0,8));i.bonus+=2;i.enh=rnd(1,3);loot([i,mat(k,2)]);return done('Opened the relic vault; '+i.name+' recovered.')}return done('The ancient seal held.');
 case 'secret':if(roll()){dungeonLoot(r);return done('Discovered a hidden cache.')}return done('The secret passage collapsed; lost '+hurt()+' HP.');
 case 'negotiate':if(roll())return done('Negotiated safe passage.');return dungeonFight();
 case 'toll':if(!pay(eventFee(k)))return;return done('Paid the toll.');
 case 'study':if(roll()){s.sp++;return done('Learned a forgotten technique: +1 skill point.')}return done('The scrolls proved indecipherable.');
 case 'rumour':if(roll()){d.innLead=true;return done('Secured an introduction to '+RARE_RECRUITS[d.zone].name+'. Finish the dungeon.')}return done('The contact declined to share an introduction.');
 case 'introduction':if(!pay(eventFee(k)))return;d.innLead=true;return done('Paid for an introduction to '+RARE_RECRUITS[d.zone].name+'. Finish the dungeon.');
 }
};
advanceDungeon=function(outcome,combat=false){let d=s.dungeon;if(d?.stage===7&&d.innLead&&!s.rareInn[d.zone]){s.rareInn[d.zone]={unlockedDay:s.day,recruited:false};log('SYSTEM: '+RARE_RECRUITS[d.zone].name+' is now waiting at the local inn!')}v3AdvanceDungeon(outcome,combat)};
battleUI=function(){let h=v3BattleUI(),i=stats().weaponItem;if(i){let q=weaponProfile(i);h=h.replace('<h3 class="section">Your turn</h3>','<div class="tile section"><small>'+esc(q.label||'Weapon')+' · '+esc(q.desc||'')+(i.path?' · '+esc(weaponPath(i).name):'')+'</small></div><h3 class="section">Your turn</h3>')}return h};

