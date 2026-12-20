'use strict';
// Volume VII: turn-based realm calendar, energy, sleep and town schedules.
const FATIGUE_PRESETS={Storyteller:35,Casual:65,Adventurer:100,Veteran:120,Nightmare:145,Ironman:145};
for(const [name,preset] of Object.entries(PRESETS)){preset.fatigue=FATIGUE_PRESETS[name];preset.openingHours=name!=='Storyteller'}
const SERVICE_HOURS={Market:[7,20],Forge:[7,20],Guild:[6,22],Bank:[8,18],'Beast Tamer':[7,19]};
function initClock(state=s){
 if(!state)return;
 if(!Number.isFinite(state.day)||state.day<1)state.day=1;
 if(!Number.isFinite(state.clockMinute))state.clockMinute=480;
 state.clockMinute=clamp(Math.floor(state.clockMinute),0,1439);
 if(!Number.isFinite(state.fatigue))state.fatigue=0;
 state.fatigue=clamp(state.fatigue,0,100);
 if(!Number.isFinite(state.lastCampAt))state.lastCampAt=-100000;
 if(state.settings){if(!Number.isFinite(state.settings.fatigue))state.settings.fatigue=FATIGUE_PRESETS[state.mode]??100;if(typeof state.settings.openingHours!=='boolean')state.settings.openingHours=state.mode!=='Storyteller'}
}
function clockStamp(state=s){initClock(state);return (state.day-1)*1440+state.clockMinute}
function clockTime(minute=s.clockMinute){let h=Math.floor(minute/60),m=minute%60;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')}
function phaseAt(minute=s.clockMinute){return minute<300||minute>=1260?'Night':minute<480?'Dawn':minute<1080?'Daylight':'Dusk'}
function projectedTime(minutes){let n=clockStamp()+Math.max(0,Math.round(minutes));return {day:Math.floor(n/1440)+1,time:clockTime(n%1440)}}
function durationText(minutes){let n=Math.max(0,Math.round(minutes)),d=Math.floor(n/1440),h=Math.floor(n%1440/60),m=n%60;return [d?d+'d':'',h?h+'h':'',m?m+'m':''].filter(Boolean).join(' ')||'0m'}
function fatigueRate(){return clamp(s.settings.fatigue??100,0,200)/100}
function energyNow(){return fatigueRate()===0?100:Math.round(100-s.fatigue)}
function fatigueState(){
 let f=fatigueRate()===0?0:s.fatigue;
 if(f>=90)return {name:'Exhausted',power:.60,checks:4,cls:'critical'};
 if(f>=70)return {name:'Weary',power:.75,checks:2,cls:'weary'};
 if(f>=40)return {name:'Tired',power:.90,checks:1,cls:'tired'};
 return {name:'Rested',power:1,checks:0,cls:'fresh'}
}
function advanceClock(minutes,activity='town',extra=0){
 if(!s)return;initClock();minutes=Math.max(0,Math.round(minutes));let n=s.clockMinute+minutes,before=fatigueState().name;
 let rate={town:1.5,waiting:.65,explore:3.7,travel:3.35,combat:5,rest:0}[activity]??1.5;
 let nightExtra=0;
 if(activity==='travel'){let left=minutes,pos=s.clockMinute;while(left>0){let night=pos<300||pos>=1260,next=pos<300?300:pos<1260?1260:1440,part=Math.min(left,next-pos);if(night)nightExtra+=part;left-=part;pos=(pos+part)%1440}}
 s.day+=Math.floor(n/1440);s.clockMinute=n%1440;
 if(fatigueRate()===0)s.fatigue=0;
 else if(activity!=='rest')s.fatigue=clamp(round1(s.fatigue+(minutes/60*rate+nightExtra/60*.75+extra)*fatigueRate()),0,100);
 let after=fatigueState().name;if(before!==after&&activity!=='rest')log('SYSTEM: '+after+' · '+energyNow()+'% energy · Day '+s.day+' '+clockTime()+'.');
}
function restClock(minutes,recover){advanceClock(minutes,'rest');s.fatigue=Math.max(0,round1(s.fatigue-recover))}
function nightRoadPenalty(){return fatigueRate()>0&&(s.travel||s.outskirts)&&phaseAt()==='Night'?1:0}
const v6StatsForTime=stats,v6CheckForTime=checkMod,v6PartyAttackForTime=partyAttack;
stats=function(){initClock();let t=v6StatsForTime(),f=fatigueState();t.attack=round1(t.attack*f.power);t.defense=Math.round(t.defense*f.power);t.pet=Math.round(t.pet*f.power);return t};
partyAttack=function(){initClock();return Math.round(v6PartyAttackForTime()*fatigueState().power)};
checkMod=function(attr){initClock();return v6CheckForTime(attr)-fatigueState().checks-nightRoadPenalty()};
const v6ClockNormalize=normalize;
normalize=function(){if(!s)return;initClock();if(s.resurrectionCheckpoint?.state)initClock(s.resurrectionCheckpoint.state);v6ClockNormalize()};
function serviceIsOpen(name){initClock();let h=SERVICE_HOURS[name];return !h||!s.settings.openingHours||s.clockMinute>=h[0]*60&&s.clockMinute<h[1]*60}
function serviceSchedule(name){let h=SERVICE_HOURS[name];return !h||!s.settings.openingHours?'Always open':clockTime(h[0]*60)+'–'+clockTime(h[1]*60)}
function minutesUntilOpen(name){let h=SERVICE_HOURS[name];if(!h||serviceIsOpen(name))return 0;let start=h[0]*60;return s.clockMinute<start?start-s.clockMinute:1440-s.clockMinute+start}
function canCamp(){return !s.dead&&!s.battle&&!s.pending.length&&['story','travel','dungeon','outskirts'].includes(s.location)&&clockStamp()-s.lastCampAt>=360}
let showCampOptions=false;
function openSleep(){if(s.dead||s.battle)return;if(s.location==='town'){go('Town');sub=s.home>=0?'Housing':'Inn';render()}else if(['story','travel','dungeon','outskirts'].includes(s.location)){showCampOptions=true;go('Journey');document.getElementById('restOptions')?.scrollIntoView?.({behavior:'smooth',block:'center'})}}
function clockStrip(){
 initClock();let phase=phaseAt(),f=fatigueState(),e=energyNow(),icon=phase==='Night'?'☾':phase==='Dawn'?'☀':phase==='Dusk'?'◐':'☀';
 let status=fatigueRate()===0?'Fatigue disabled':f.name+(f.power<1?' · −'+Math.round((1-f.power)*100)+'% combat':'');
 let canRest=!s.dead&&!s.battle&&['town','story','travel','dungeon','outskirts'].includes(s.location);
 return '<section class="clock-hud clock-'+phase.toLowerCase()+'" aria-label="Realm day, time and energy"><div class="clock-ident"><span class="clock-symbol" aria-hidden="true">'+icon+'</span><div><div class="clock-day">Day '+s.day+' <span>· '+phase+'</span></div><div class="clock-time">'+clockTime()+'</div></div></div><div class="clock-energy '+f.cls+'"><div class="clock-energy-label"><b>Energy</b><strong>'+e+'%</strong></div>'+bar(e,100,'energy')+'<div class="clock-status">'+status+(nightRoadPenalty()?' · night outdoors −1 check':'')+'</div></div>'+(canRest?button(s.location==='town'?'Rest / sleep':'Camp','openSleep()',false,'clock-rest'):'')+'</section>'
}
function sleepPreview(minutes){let t=projectedTime(minutes);return 'Day '+t.day+' · '+t.time}
function restingDetails(){return '<div class="time-rest-info"><b>8-hour sleep</b><p>Wake at '+sleepPreview(480)+'. Full HP, mana and energy. Time passes while resting, and daily stock may rotate.</p></div>'}
const v6InnTime=inn,v6HousingTime=housing;
inn=function(){return restingDetails()+v6InnTime()+townWaitControls()};
housing=function(){return (s.home>=0?restingDetails():'')+v6HousingTime()+townWaitControls()};
rest=function(home){
 if(s.dead||s.location!=='town'||s.battle||home&&s.home<0||!home&&!pay(price(12)))return;
 restClock(480,100);s.hp=stats().hp;s.mp=stats().mp;log('Slept '+(home?'at home':'at the inn')+' · woke Day '+s.day+' '+clockTime()+'.');commit('Fully rested · '+clockTime()+' · 100% energy.')
};
function campDetails(){
 if(!['story','travel','dungeon','outskirts'].includes(s.location)||s.battle||s.dead||!showCampOptions&&s.fatigue<40)return '';
 let dungeon=!!s.dungeon,minutes=dungeon?240:480,recover=dungeon?42:75,cooldown=Math.max(0,360-(clockStamp()-s.lastCampAt));
 return '<div class="tile section time-camp" id="restOptions"><div class="flex"><h3>'+ (dungeon?'Sheltered pause':'Make camp')+'</h3><span class="tag">'+durationText(minutes)+'</span></div><p>'+(dungeon?'Rest in a quiet chamber. Recover 25% of HP and mana, reduce fatigue by '+recover+'.':'Recover 40% of HP and mana, reduce fatigue by '+recover+'. Camps add time to the journey.')+'</p><small>Finish at '+sleepPreview(minutes)+'. '+(cooldown?'Camp available after '+durationText(cooldown)+' more game time.':'Field camps can be used once every six hours after finishing a camp.')+'</small><div class="actionsbar">'+button(dungeon?'Pause for 4 hours':'Sleep at camp for 8 hours','fieldRest()',!canCamp(),'small primary')+'</div></div>'
}
function fieldRest(){
 if(!canCamp()){if(s.pending.length)return overflowBlock();return toast('Rest is unavailable right now.')}
 let dungeon=!!s.dungeon,w=dungeon?240:480,rec=dungeon?42:75,p=dungeon ? .25 : .40;
 if(!confirm('Rest for '+durationText(w)+'? Finish Day '+projectedTime(w).day+' at '+projectedTime(w).time+'.'))return;
 restClock(w,rec);let t=stats();s.hp=Math.min(t.hp,s.hp+Math.round(t.hp*p));s.mp=Math.min(t.mp,s.mp+Math.round(t.mp*p));s.lastCampAt=clockStamp();showCampOptions=false;log('Field camp completed · '+energyNow()+'% energy.');commit('Rested · '+energyNow()+'% energy.')
}
function townWaitControls(){return '<div class="tile section"><h3>Wait in town</h3><p>Pass time without sleeping. No health, mana or energy is restored.</p><div class="actionsbar">'+button('Wait 1 hour','waitTown(60)',false,'small')+button('Wait 4 hours','waitTown(240)',false,'small')+'</div></div>'}
function waitTown(minutes){if(s.dead||s.location!=='town'||s.battle||![60,240].includes(minutes))return;advanceClock(minutes,'waiting');commit('Time passed · Day '+s.day+' '+clockTime())}
function waitForService(name){if(s.dead||s.battle||s.location!=='town'||!SERVICE_HOURS[name])return;let mins=minutesUntilOpen(name);if(!mins)return render();advanceClock(mins,'waiting');commit(name+' is now open.')}
const v6TownForTime=town,v6TimeServiceMenu=serviceMenu;
serviceMenu=function(){return '<div class="grid">'+services.map(([n,d,i])=>'<button class="tile maptile" onclick="setSub(\''+n+'\')"><strong>'+i+' '+esc(n)+'</strong><small>'+esc(d)+'</small><small class="'+(serviceIsOpen(n)?'green':'red')+'">'+(serviceIsOpen(n)?'Open':'Closed')+' · '+serviceSchedule(n)+'</small></button>').join('')+'</div>'+townWaitControls()};
town=function(){
 if(s.location==='town'&&!s.battle&&SERVICE_HOURS[sub]&&!serviceIsOpen(sub)){let m=minutesUntilOpen(sub);return panel(esc(sub),tabs(['Services',...services.map(x=>x[0])],'setSub')+'<div class="tile"><span class="tag">Closed</span><h2>'+esc(sub)+' is closed</h2><p>Hours: '+serviceSchedule(sub)+'. Reopens '+sleepPreview(m)+'.</p><div class="actionsbar">'+button('Wait until opening · '+durationText(m),'waitForService(\''+sub+'\')',false,'primary')+button('Find a bed','openSleep()',false,'small')+'</div></div>','city',townData().name+' · '+phaseAt())}
 return v6TownForTime()
};
const v6JourneyForTime=journey;
journey=function(){let h=v6JourneyForTime();if(s.dead||s.battle)return h;let c=campDetails();return c?h.replace('<div class="content">','<div class="content">'+c):h};
const v6StatsPageForTime=statsPage;
statsPage=function(){let f=fatigueState(),h=v6StatsPageForTime();return h.replace('<div class="content">','<div class="content"><div class="notice">Energy '+energyNow()+'% · '+f.name+(f.power<1?' · Effective attack, defence and party/pet support × '+f.power+'; stat checks −'+f.checks: ' · No fatigue penalties')+(nightRoadPenalty()?' · Night-outdoors check penalty −1':'')+'. Base attributes and equipment requirements are not reduced.</div>')};
// Time is charged only when a service successfully commits an action, not for browsing or rejected purchases.
let activeTownAction=null;
const v6CommitTime=commit;
commit=function(t){let a=activeTownAction;if(a&&!a.applied){a.applied=true;advanceClock(a.minutes,'town')}return v6CommitTime(t)};
function timedService(fn,minutes,service=null){
 return function(...args){if(s.dead)return;if(service&&s.location==='town'&&!serviceIsOpen(service)){toast(service+' is closed · '+serviceSchedule(service));render();return}if(s.location!=='town'||activeTownAction)return fn(...args);let prev=activeTownAction;activeTownAction={minutes,applied:false};try{return fn(...args)}finally{activeTownAction=prev}}
}
purchaseMarket=timedService(purchaseMarket,15,'Market');
purchasePet=timedService(purchasePet,30,'Beast Tamer');
sell=timedService(sell,15,'Market');dismantle=timedService(dismantle,30,'Forge');
forgeItem=timedService(forgeItem,60,'Forge');craft=timedService(craft,90,'Forge');
ascendWeaponPath=timedService(ascendWeaponPath,120,'Forge');
forgeInfuse=timedService(forgeInfuse,60,'Forge');forgeReroll=timedService(forgeReroll,45,'Forge');forgeAccessory=timedService(forgeAccessory,90,'Forge');
guildBuy=timedService(guildBuy,15,'Guild');guildExchange=timedService(guildExchange,30,'Guild');quest=timedService(quest,30,'Guild');
bankMove=timedService(bankMove,15,'Bank');
const v6PropertyTime=buyProperty;
buyProperty=function(k,i){return timedService(v6PropertyTime,30,k==='vault'?'Bank':null)(k,i)};
recruitInn=timedService(recruitInn,30);recruitInnRare=timedService(recruitInnRare,30);
trainAlly=timedService(trainAlly,120);
// Inn and market stocks use actual calendar days. Market also receives a fresh rotation after two dates.
const v6MarketSyncTime=syncMarket;
syncMarket=function(){if(s.marketStock&&s.marketStock.town===s.townId&&s.day-s.marketStock.day>=2){marketMake();log('SYSTEM: Market and beast tamer rotated after two calendar days.');return}return v6MarketSyncTime()};
// Independent, open-ended hunting grounds. No dungeon stage, clear or boss flag.
const OUTSKIRTS_DATA={
 ashen:{name:'Briarwood outskirts',day:['Road Bandit','Scrub Goblin','Briar Wolf','Wild Boar','Goblin Scout','Hill Troll Whelp'],night:['Goblin Night Raider','Bandit Cutthroat','Moonfang Wolf','Cave Troll','Forest Spider','Roving Beast'],elite:['Goblin War Captain','Briarwolf Alpha','Mossback Troll']},
 flint:{name:'Flintdeep foothills',day:['Kobold Skirmisher','Mine Goblin','Ore Road Bandit','Rock Lizard','Mountain Ram','Cave Troll'],night:['Kobold Night Stalker','Tunnel Goblin','Blackstone Troll','Cave Spider','Dire Wolf','Bandit Axeman'],elite:['Kobold Scale Captain','Granite Troll','Mountain Drake']},
 verdant:{name:'Wildwood border',day:['Woodland Goblin','Poacher Bandit','Forest Wolf','Wild Stag','Gnoll Scout','Briar Boar'],night:['Moonlit Gnoll','Dire Wolf','Nightfang Spider','Forest Troll','Goblin Raider','Wildcat'],elite:['Grove Troll','Gnoll Hunt Captain','Silverfang Wolf']},
 vhalor:{name:'Glasslands frontier',day:['Relic Bandit','Renegade Mage','Glass Golem','Crystal Jackal','Road Marauder','Desert Goblin'],night:['Arcane Bandit','Glass Wraith','Nightglass Scorpion','Crystal Troll','Runic Sentinel','Desert Raider'],elite:['Rune Troll','Mirror Drake','Outlaw Arcanist']},
 merrow:{name:'Saltmarsh wilds',day:['Saltmarsh Troll','Coastal Bandit','Reef Serpent','Mire Goblin','Dune Raider','Marsh Drake'],night:['Siren Raider','Drowned Shade','Fen Troll','Night Serpent','Pirate Captain','Marsh Wolf'],elite:['Leviathan Whelp','Blackreef Drake','Tidebound Troll']},
 solmere:{name:'Celestial marches',day:['Starborn Raider','Solar Golem','Dawn Gryphon','Crown Outlaw','Celestial Serpent','Sunward Troll'],night:['Void Drake','Eclipse Troll','Fallen Astral Knight','Moonfang Beast','Star Wraith','Abyssal Raider'],elite:['Eclipse Drake','Celestial Troll','Void Hunt Captain']}
};
function huntingOdds(track=false){
 let p=phaseAt(),base=p==='Night'?90:p==='Dawn'||p==='Dusk'?72:55;
 return {encounter:clamp(base+(track?15:0),0,99),elite:p==='Night'?26:p==='Dawn'||p==='Dusk'?14:7,phase:p}
}
function outsideButton(){return chooseBtn('Explore outside town','Open-play hunting · search for creatures, bandits and rare enemies. No dungeon stages.','enterOutskirts()',s.location!=='town'||!!s.battle||!!s.travel||!!s.dungeon||s.dead)}
function enterOutskirts(){
 if(s.dead||s.battle||s.location!=='town'||s.dungeon||s.travel)return;
 if(s.pending.length)return overflowBlock();
 advanceClock(30,'travel');s.outskirts={town:s.townId,patrols:0,kills:0,history:[],start:clockStamp()};s.location='outskirts';page='Journey';showCampOptions=false;
 setCheckpoint('Open hunting · '+OUTSKIRTS_DATA[s.townId].name);log('Entered '+OUTSKIRTS_DATA[s.townId].name+'. Hunt freely or return to town at any time.');commit()
}
function outsidePanel(){
 let a=s.outskirts,q=OUTSKIRTS_DATA[a.town],o=huntingOdds(),r=REGION_GRADES[a.town];return panel(q.name,'<div class="outskirts-header"><div class="flex"><div><span class="eyebrow">Open hunting grounds</span><h3>'+esc(townData(a.town).name)+' frontier</h3></div>'+rtag(r[0])+(r[1]!==r[0]?rtag(r[1]):'')+'</div><p>Roam beyond the town walls without starting a quest or expedition. You can remain here indefinitely, and loot follows normal level-based reward rules.</p></div><div class="hunting-odds"><div><small>Patrol encounter</small><b>'+o.encounter+'%</b></div><div><small>Elite if encounter</small><b>'+o.elite+'%</b></div><div><small>Current phase</small><b>'+o.phase+'</b></div></div><p class="muted">Daytime 55% · dawn/dusk 72% · night 90%. Night roaming may draw tougher creatures and extra rewards; nighttime checks are harder.</p><h3 class="section">Choose your next move</h3><div class="stack">'+chooseBtn('Patrol the outskirts · 1h','Search nearby trails, clearings and roads. '+o.encounter+'% encounter chance.','patrolOutskirts(false)')+chooseBtn('Track creatures · 1h 30m','Follow tracks or signs of raiders. '+huntingOdds(true).encounter+'% encounter chance.','patrolOutskirts(true)')+chooseBtn(o.phase==='Night'?'Wait for dawn · '+durationText(nextHuntingPhase()):'Wait for nightfall · '+durationText(nextHuntingPhase()),'Pass time outside town without resting or searching.','waitOutskirts()')+chooseBtn('Return to '+esc(townData(a.town).name)+' · 30m','Return whenever you choose; keep all collected loot.','returnTown()')+'</div><h3 class="section">Recent hunting</h3><div class="tile"><div class="flex"><small>Searches '+a.patrols+'</small><small>Victories '+a.kills+'</small></div><div class="log section">'+(a.history.length?a.history.slice(-5).reverse().map(x=>'<div>'+esc(x)+'</div>').join(''):'<p>No encounters yet.</p>')+'</div></div>','forest','Free exploration · '+o.phase)
}
function nextHuntingPhase(){let target=phaseAt()==='Night'?300:1260;return (target-s.clockMinute+1440)%1440||1440}
function waitOutskirts(){if(s.dead||s.battle||!s.outskirts||s.location!=='outskirts')return;if(s.pending.length)return overflowBlock();let n=nextHuntingPhase();if(!confirm('Wait outside for '+durationText(n)+'? No energy will be restored.'))return;advanceClock(n,'waiting');commit('It is now '+phaseAt().toLowerCase()+' · '+clockTime()+'.')}
function patrolOutskirts(track=false){
 if(s.dead||s.battle||!s.outskirts||s.location!=='outskirts')return;if(s.pending.length)return overflowBlock();
 let a=s.outskirts,q=OUTSKIRTS_DATA[a.town],odds=huntingOdds(track),region=REGION_GRADES[a.town];advanceClock(track?90:60,'travel');a.patrols++;
 if(rnd(1,100)>odds.encounter){a.history.push('Day '+s.day+' '+clockTime()+' · No enemy found.');log('Your search found tracks, but no creature or raider.');return commit('No encounter. Search again or return to town.')}
 let elite=rnd(1,100)<=odds.elite,rank=elite?region[1]:rnd(region[0],region[1]),name=choose(elite?q.elite:odds.phase==='Night'?q.night:q.day),scale=Math.pow(rank+1,1.52),f=elite?1.60:1;
 a.history.push('Day '+s.day+' '+clockTime()+' · Encountered '+name+(elite?' (elite)':'')+'.');
 beginBattle({name,rank,hp:Math.round((19+scale*12)*f),atk:Math.round((5+scale*3)*(elite?1.3:1)),def:Math.round((rank*2+scale*.65)*(elite?1.15:1)),zone:rank},'outskirts');
 if(s.battle){s.battle.outsideElite=elite;s.battle.outsidePhase=odds.phase;s.location='outskirts';save();render()}
}
const beforeOutsideVictory=victory;
victory=function(e){if(e.kind!=='outskirts')return beforeOutsideVictory(e);
 let a=s.outskirts;s.battle=null;s.kills++;s.location='outskirts';let rewards=battleRewards(e);
 if(e.outsideElite){let m=rewardModifiers(e.rank*10+5);if(rollOutsideElite(m)){let i=v5DropGear(e.rank);i.name='Hunter’s '+i.name;i.enh=Math.max(1,i.enh);v5Loot([i]);rewards.drops.push(i);log('Elite hunting bonus: '+i.name+'.')}}
 if(s.settings.heal){s.hp=stats().hp;s.mp=stats().mp}else{s.hp=Math.min(stats().hp,s.hp+partyActive().filter(x=>x.role==='Healer').reduce((n,x)=>n+3+x.level,0));s.mp=Math.min(stats().mp,s.mp+2)}
 if(a){a.kills++;a.history.push('Defeated '+e.name+(rewards.drops.length?' · '+rewards.drops.length+' item drops':' · no item drops')+'.')}
 log('Outskirts victory: '+e.name+'. '+(rewards.drops.length?'Loot collected automatically.':'No items dropped.'));commit()
};
function rollOutsideElite(m){return Math.random()<Math.min(.75,.25*m.loot*s.settings.loot/100)}
const beforeOutsideReturn=returnTown;
returnTown=function(){if(!s.outskirts)return beforeOutsideReturn();if(s.dead)return;if(s.pending.length&&!s.battle)return overflowBlock();s.battle=null;s.outskirts=null;s.location='town';advanceClock(30,'travel');showCampOptions=false;page='Journey';commit('Returned to '+townData().name+'.')};
const beforeOutsideJourney=journey,beforeOutsideWorld=world,beforeOutsideMenu=serviceMenu;
journey=function(){
 if(s.outskirts&&s.location==='outskirts'&&!s.battle&&!s.dead&&!s.pending.length){let h=outsidePanel(),c=campDetails();return c?h.replace('<div class="content">','<div class="content">'+c):h}
 let h=beforeOutsideJourney();if(s.location==='town'&&!s.dead&&!s.battle&&!s.pending.length)h=h.replace('<h3 class="section">Prepare or explore</h3>','<h3 class="section">Prepare or explore</h3>'+outsideButton());return h
};
world=function(){let h=beforeOutsideWorld();if(s.location==='town'&&!s.dead&&!s.battle&&!s.pending.length)h=h.replace('<div class="content">','<div class="content">'+outsideButton());return h};
serviceMenu=function(){return outsideButton()+beforeOutsideMenu()};
const beforeOutsideBattleUI=battleUI;
battleUI=function(){let h=beforeOutsideBattleUI(),e=s.battle;if(e?.kind==='outskirts')h=h.replace('<div class="content">','<div class="content"><div class="notice">'+(e.outsideElite?'Elite hunting encounter':'Open hunting encounter')+' · '+esc(e.outsidePhase||phaseAt())+' · '+esc(OUTSKIRTS_DATA[s.outskirts?.town||s.townId].name)+'</div>');return h};
render();
