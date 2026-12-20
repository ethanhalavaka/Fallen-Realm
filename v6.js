'use strict';
const v5Normalize=normalize,v5Character=character,v5ItemStats=itemStats,v5ItemRow=itemRow,v5SellValue=sellValue,v5ActiveEffect=activeEffect,v5ClassCanEquip=classCanEquip,v5ScaleTerms=weaponScaleTerms,v5PartyHasClass=partyHasClass,v5AllyAttack=allyAttack,v5PartyDefense=partyDefense,v5BattleRewards=battleRewards,v5BeginBattle=beginBattle,v5Journey=journey,v5BattleUI=battleUI,v5Guild=guild,v5Quest=quest,v5Loot=loot,v5Coin=coin,v5Drop=rollDrop,v5DropGear=dropGear,v5Profile=profile,v5MobileProfile=mobileProfile,v5PetDisplay=petDisplay,v5DungeonUI=dungeonUI;
let rewardBattleContext=null;
function levelCap(a=s){return a===s?9+earnedPlayerTier9(a)*10:Math.max(9+clamp(a.rank,0,8)*10,a.legacyCap||0)}
function atCap(a=s){return a.level>=levelCap(a)}
const previousRestriction=equipmentRestriction;equipmentRestriction=function(i){if(!GEAR[i.key]?.allowed&&!WEAPON_CLASS_EXCLUSIONS[i.key])return previousRestriction(i);return 'Eligible: '+Object.keys(CLASSES).filter(c=>classCanEquip(i,c)).join(', ')};
function classCount(){return Object.keys(CLASSES).length}
classCanEquip=function(i,cls=s.class){
 if(cls==='Weaponsmaster'&&i.type==='Weapon')return true;
 let p=HYBRID_PARENTS[cls];return p?p.some(c=>v5ClassCanEquip(i,c)):v5ClassCanEquip(i,cls)
};
weaponScaleTerms=function(i){if(s.class==='Magic Swordsman'&&['blade','spellblade','greatsword','rapier'].includes(i?.key))return [['Strength',.24],['Intelligence',.32]];if(s.class==='Fencer'&&['blade','rapier','dagger'].includes(i?.key))return [['Charisma',.32],['Dexterity',.24]];return v5ScaleTerms(i)};
partyHasClass=function(cls){return v5PartyHasClass(cls)||partyActive().some(a=>HYBRID_PARENTS[a.class]?.includes(cls))};
function bookSpecs(cls,guild=false){let all=BOOK_FAMILIES[cls]||BOOK_FAMILIES.Warrior;return guild?all:all.filter(b=>b[0]!==GUILD_BRANCHES[cls]?.[0])}
function classBook(cls,spec,rank){
 let meta=bookSpecs(cls,true).find(x=>x[0]===spec);if(!meta||rank<1||rank>8)return null;
 return {id:uid(),kind:'book',bookClass:cls,spec,rank,qty:1,weight:.35,icon:'▤',name:RANKS[rank]+' '+cls+' · '+spec+' Class Book',guildOnly:spec===GUILD_BRANCHES[cls]?.[0]}
}
function bookSkill(b){return BOOK_SIGNATURES[b.bookClass+'|'+b.spec+'|'+b.rank]}
function randomBook(cls,rank,guild=false){let pool=bookSpecs(cls,guild),spec=choose(pool)[0];return classBook(cls,spec,rank)}
function applicableBook(b,a=s){return b?.kind==='book'&&b.bookClass===a.class&&b.rank===a.rank+1&&!!bookSkill(b)&&atCap(a)&&a.rank<8}
function allBooks(){return [...s.inv,...s.homeItems,...s.vaultItems,...s.pending].filter(i=>i.kind==='book')}
function consumeBook(id,n=1){let i=s.inv.find(x=>x.id===id&&x.kind==='book');if(!i||i.qty<n)return false;i.qty-=n;if(i.qty===0)s.inv.splice(s.inv.indexOf(i),1);return true}
function applyBook(id,who='self'){
 if(s.battle||s.dead)return;let b=s.inv.find(i=>i.id===id&&i.kind==='book'),a=who==='self'?s:s.allies[Number(who)];
 if(!a||!applicableBook(b,a)){toast('Needs the next grade book matching that character, at their current level cap.');return}
 let n=bookSkill(b),copyBook={grade:b.rank,spec:b.spec,skill:n,effect:SKILL_INFO[n].bookEffect,source:b.guildOnly?'Guild':'Class book'};
 if(!confirm('Apply '+b.name+' to '+a.name+'? This consumes the book and permanently unlocks '+n+'.'))return;
 if(!consumeBook(id))return;
 a.rank=b.rank;a.branch=b.spec;a.bookHistory??=[];a.bookHistory.push(copyBook);
 if(who==='self'){s.skills[n]={rank:b.rank,mastery:0};s.sp++;s.hp=stats().hp;s.mp=stats().mp}
 log('SYSTEM: '+a.name+' advanced to tier '+(a.rank+1)+' · '+b.spec+'. Level cap '+levelCap(a)+'; signature '+n+'.');commit('Class book applied successfully.')
}
function progressText(a=s){return '<b>Level '+a.level+' / '+levelCap(a)+'</b> · '+rtag(a.rank)+(atCap(a)?'<span class="tag">Level capped</span>':'')+(a.rank<8?'<br><small>Next: '+RANKS[a.rank+1]+' '+esc(a.class)+' class book at level '+levelCap(a)+'.</small>':'<br><small>Maximum class grade.</small>')}
function signaturesText(a){return (a.bookHistory||[]).length?'<div class="section"><small>Unlocked book signatures</small>'+a.bookHistory.map(h=>'<div class="listrow">'+rtag(h.grade)+' <b>'+esc(h.spec)+'</b><small class="block">'+esc(h.skill)+' · '+esc(BOOK_EFFECTS[h.effect]||'Legacy signature')+'</small></div>').join('')+'</div>':'<p class="muted">No class-book signatures yet.</p>'}
function allyProgressText(a){return '<div class="tile section">'+progressText(a)+signaturesText(a)+'</div>'}
function bookItemActions(i){let who=s.allies.map((a,k)=>({a,k})).filter(o=>o.a.class===i.bookClass&&o.a.rank+1===i.rank);return '<div class="actionsbar">'+(i.bookClass===s.class?button('Apply to you','applyBook(\''+i.id+'\',\'self\')',!!s.battle||!applicableBook(i),'small primary'):'')+who.map(({a,k})=>button('Apply to '+esc(a.name),'applyBook(\''+i.id+'\','+k+')',!!s.battle||!applicableBook(i,a),'small')).join('')+'</div>'}
itemStats=function(i){if(i.kind==='book')return '<span class="gold">Class: '+esc(i.bookClass)+' · '+RANKS[i.rank]+' progression</span><br>Unlocks levels '+i.rank*10+'–'+(i.rank*10+9)+' after level '+(i.rank*10-1)+'.<br>Signature: <b>'+esc(bookSkill(i)||'Unknown')+'</b><br><small>'+esc(BOOK_EFFECTS[SKILL_INFO[bookSkill(i)]?.bookEffect]||'')+'</small>'+(i.guildOnly?'<br><span class="tag">Guild-exclusive branch</span>':'')+'<br>Copies: '+(i.qty||1);return v5ItemStats(i)+(i.guildExclusive?'<br><span class="gold">Guild-exclusive equipment</span>':'')};
itemRow=function(i,where){let h=v5ItemRow(i,where);if(i.kind==='book'&&where==='Carried')h=h.replace('<div class="actions">',bookItemActions(i)+'<div class="actions">');return h};
sellValue=function(i){return i.kind==='book'?Math.round(40*(i.rank+1)**2*(i.qty||1)):v5SellValue(i)};
function bookPanel(){return '<h3 class="section">Class progression</h3><div class="tile">'+progressText()+'<p>Class books are applied manually at the current cap. Compatible classes share a native skill discipline or direct hybrid lineage. You keep your base class and gain each book’s signature. XP earned while capped is shared with eligible active allies and pets.</p>'+button('Class books in inventory','go(\'Inventory\');sub=\'Carried\';filter=\'Class Books\';render()',false,'primary small')+' '+button('Guild shop','go(\'Town\');sub=\'Guild\';render()',s.location!=='town','small')+signaturesText(s)+(s.rank<s.potential?'<h4>Next-grade class books</h4><p>Compatible families: '+esc(connectedBookClasses(s.class).join(', '))+'</p><small>Examples from your own family:</small>'+bookSpecs(s.class,true).map(b=>'<div class="listrow"><b>'+esc(b[0])+'</b> · '+esc(BOOK_SIGNATURES[s.class+'|'+b[0]+'|'+(s.rank+1)])+'<small class="block">'+esc(BOOK_EFFECTS[b[2]])+(b[0]===GUILD_BRANCHES[s.class][0]?' · Guild exclusive':'')+'</small></div>').join(''):'')+'</div>'}
character=function(){return v5Character().replace(/<h3 class="section">Class evolution<\/h3>[\s\S]*?(?=<h3 class="section">Party and companions<\/h3>)/,bookPanel())};
profile=function(){return v5Profile().replace('<small>Experience</small>','<small>Experience · cap '+levelCap()+'</small>').replace(/<b>\d+\/\d+<\/b>(?=<\/div><div class="bar xp")/,atCap()?'<b class="gold">'+(s.rank>=s.potential?'MAX LEVEL':'BOOK REQUIRED')+'</b>':'<b>'+s.xp+'/'+needed()+'</b>')};
mobileProfile=function(){return v5MobileProfile().replace('<div class="mobile-bars">',(atCap()?'<div class="notice compact">Level '+s.level+' capped · '+(s.rank<s.potential?RANKS[s.rank+1]+' book required':'Max grade')+' · XP shared</div>':'<small>Level cap '+levelCap()+'</small>')+'<div class="mobile-bars">')};
evolve=function(){toast('Apply the next matching class book from your inventory at your level cap.')};
ascendAlly=function(){toast('Apply a matching class book to this ally at their level cap.')};
// Effective encounter level and scaling. High level allies affect the comparison, never lower it.
function dungeonLevel(id){
 let d=DUNGEONS[id],r=d?.rank??0,same=DUNGEONS.map((z,i)=>({z,i})).filter(q=>q.z.rank===r),idx=Math.max(0,same.findIndex(q=>q.i===id));
 return r*10+Math.min(9,3+Math.round(idx*6/Math.max(1,same.length-1)))
}
function effectivePartyLevel(){let lv=partyActive().map(a=>a.level);if(s.pet)lv.push(s.pet.level||1);if(s.elemental?.active)lv.push(s.elemental.level||1);let mean=lv.length?lv.reduce((n,v)=>n+v,0)/lv.length:s.level;return Math.max(s.level,Math.round(s.level*.6+mean*.4))}
function rewardModifiers(lvl){let delta=effectivePartyLevel()-lvl;if(delta>=15)return {xp:.05,loot:.05,rare:0,delta};if(delta>=10)return {xp:.12,loot:.12,rare:0,delta};if(delta>=7)return {xp:.30,loot:.28,rare:0,delta};if(delta>=4)return {xp:.65,loot:.65,rare:0,delta};if(delta<=-15)return {xp:2.35,loot:1.90,rare:.18,delta};if(delta<=-10)return {xp:2,loot:1.7,rare:.13,delta};if(delta<=-6)return {xp:1.5,loot:1.35,rare:.08,delta};if(delta<=-4)return {xp:1.2,loot:1.15,rare:.04,delta};return {xp:1,loot:1,rare:0,delta}}
function activeRewardModifiers(){if(rewardBattleContext)return rewardBattleContext;if(s.dungeon)return rewardModifiers(dungeonLevel(s.dungeon.zone));if(s.travel)return rewardModifiers(s.travel.rank*10+5);return {xp:1,loot:1,rare:0,delta:0}}
function rewardLootMultiplier(){return activeRewardModifiers().loot}
function rewardLabel(m){return 'XP '+Math.round(m.xp*100)+'% · loot '+Math.round(m.loot*100)+'%'}
function grantAllyXP(a,n){
 let left=Math.max(0,Math.floor(n));if(atCap(a)){a.xp=0;return left}
 while(left>0&&!atCap(a)){let need=allyNeed(a)-a.xp,take=Math.min(left,Math.max(0,need));a.xp+=take;left-=take;if(a.xp>=allyNeed(a)){a.xp-=allyNeed(a);a.level++;log(a.name+' reached level '+a.level+(atCap(a)?(a.rank>=a.potential?' (growth ceiling reached)':' (class book needed)'):'')+'.')}}
 if(atCap(a))a.xp=0;return left
}
function feedPetXP(n){if(!s.pet||n<=0)return n;s.pet.trainingXP=(s.pet.trainingXP||0)+n;let bonds=Math.floor(s.pet.trainingXP/50);s.pet.trainingXP%=50;s.pet.xp=(s.pet.xp||0)+bonds;return 0}
function feedElementXP(n){if(!s.elemental?.active||!skill('Elemental Attunement')||n<=0)return n;s.elemental.trainingXP=(s.elemental.trainingXP||0)+n;let masteryGain=Math.floor(s.elemental.trainingXP/50);s.elemental.trainingXP%=50;if(masteryGain)mastery('Elemental Attunement',masteryGain);return 0}
function shareCappedXP(n){
 let left=Math.max(0,Math.floor(n));if(!left)return;
 let total=left,used=0,targets=partyActive().filter(a=>!atCap(a)).map(a=>({a,grant:n=>grantAllyXP(a,n)}));if(s.pet&&!atCap(s.pet))targets.push({a:s.pet,grant:feedPetXP});if(s.elemental?.active&&skill('Elemental Attunement')&&!atCap(s.elemental))targets.push({a:s.elemental,grant:feedElementXP});
 while(left>0&&targets.length){let remaining=left,share=Math.floor(left/targets.length),extra=left%targets.length;left=0;targets.forEach((t,i)=>{let portion=share+(i<extra?1:0),unused=t.grant(portion);left+=unused});targets=targets.filter(t=>!t.a||!atCap(t.a));if(left===remaining)break}
 used=total-left;log('SYSTEM: Level cap · '+used+' XP shared with active companions/pets'+(left?' · '+left+' XP unallocated (no eligible recipients)':'')+'.')
}
xp=function(n){
 let amount=Math.max(0,Math.round(n*s.settings.xp/100*activeRewardModifiers().xp));if(!amount)return;
 let left=amount;
 while(left>0&&!atCap()){
 let take=Math.min(left,Math.max(0,needed()-s.xp));s.xp+=take;left-=take;
 if(s.xp>=needed()){s.xp-=needed();s.level++;s.points+=3;s.sp++;s.hp=stats().hp;s.mp=stats().mp;log('SYSTEM: Level '+s.level+' reached. +3 stat points, +1 skill point, +0.2 '+nativeTrait()+(atCap()?(s.rank>=s.potential?' · MAX LEVEL':' · CLASS BOOK REQUIRED'):'')+'.')}
 }
 if(atCap()){s.xp=0;if(left)shareCappedXP(left)}
};
allyXP=function(n){let f=activeRewardModifiers().xp;for(let a of partyActive()){grantAllyXP(a,Math.max(0,Math.round(n*f*(1+skill('Leadership')*.08+(a.specialty==='Mentor'?.3:0)))));a.bond++}};
trainAlly=function(i){let a=s.allies[i];if(!a||s.location!=='town'||s.battle||!pay(price(30+a.level*20)))return;grantAllyXP(a,Math.round(45*(1+skill('Leadership')*.08+(a.specialty==='Mentor'?.3:0))));a.bond+=2;commit(a.name+(atCap(a)?' is capped; gained bonds.':' trained.'))};
petDisplay=function(p,active){return v5PetDisplay(p,active)+'<small class="block">Shared XP '+(p.trainingXP||0)+'/50 toward an extra bond</small>'};
rollDrop=function(chance){return rewardBattleContext?v5Drop(chance):v5Drop(chance*rewardLootMultiplier())};
coin=function(n){v5Coin(rewardBattleContext?n:Math.round(n*rewardLootMultiplier()))};
loot=function(items){if(rewardBattleContext)return v5Loot(items);let f=rewardLootMultiplier();if(f===1)return v5Loot(items);let scaled=[];for(let i of items){if(i.kind==='book'){scaled.push(i);continue}if(i.kind==='gear'){if(f>=1||Math.random()<f)scaled.push(i);if(f>1&&Math.random()<f-1){let extra=copy(i);extra.id=uid();scaled.push(extra)}}else{let qty=(i.qty||1)*f,whole=Math.floor(qty)+(Math.random()<qty%1?1:0);if(whole>0){i.qty=whole;scaled.push(i)}}}return v5Loot(scaled)};
normalize=function(){
 if(!s)return;let legacy=!s.v6Progression;
 if(legacy){s.v6Progression=true;s.rank=earnedPlayerTier9(s);s.guildRenown=Object.entries(s.quests||{}).filter(([,v])=>v==='claimed').reduce((n,[i])=>n+2+(QUESTS[i]?.rank||0),0);s.regionalMarkets={};s.regionalInns={};s.marketStock=null;s.innStock=null;if(atCap())s.xp=0}
 s.bookHistory??=[];s.guildRenown??=0;s.guildBookShops??={};s.fallenTarget??=null;s.innAdvice??={};s.innDrinks??={};v5Normalize();
 for(let a of s.allies){if(!a.v6Progression){a.v6Progression=true;a.rank=clamp(Math.max(a.rank,Math.floor(a.level/10)),0,8);if(a.level>89)a.legacyCap=a.level;a.bookHistory??=[];if(!legacy)for(let r=1;r<=a.rank;r++){let b=randomBook(a.class,r),n=bookSkill(b);a.bookHistory.push({grade:r,spec:b.spec,skill:n,effect:SKILL_INFO[n].bookEffect,source:'Prior training'})}if(atCap(a))a.xp=0}}
};
activeEffect=function(n,t){
 let x=v5ActiveEffect(n,t),i=SKILL_INFO[n];if(!i?.bookOnly)return x;
 let g=i.bookGrade,r=skill(n),e=s.battle;x.extra=(x.extra||0)+g*2;
 switch(i.bookEffect){
 case 'guard':x.guard=true;x.mul=.95;break;
 case 'pierce':x.pierce=.65;x.mul=1.15;break;
 case 'party':timed(e,'Party boost',2,1.25+g*.08);break;
 case 'shock':x.pierce=.35;timed(e,'Weakness',2,.75);break;
 case 'burn':timed(e,'Burn',3,5+g*3+r);break;
 case 'frost':timed(e,'Weakness',2,.6);break;
 case 'necro':x.extra+=t.b[3]*.5;s.hp=Math.min(t.hp,s.hp+4+g*4);break;
 case 'execute':x.mul=e.hp/e.max<=.35?1.9:1.05;break;
 case 'poison':timed(e,'Poison',3,5+g*3+r);break;
 case 'heal':s.hp=Math.min(t.hp,s.hp+g*8+Math.round(t.b[4]));timed(e,'Regeneration',2,3+g*3);break;
 case 'pet':timed(e,'Pet boost',2,1.35+g*.1);break;
 case 'mana':s.mp=Math.min(t.mp,s.mp+6+g*3);break;
 case 'rage':s.hp=Math.max(1,s.hp-Math.round(t.hp*.08));x.mul=1.45;break;
 }return x
};
allyAttack=function(a){return v5AllyAttack(a)+Object.values(a.gear||{}).reduce((n,i)=>n+(i.infusion?Math.round(i.infusion.value*.5):0),0)+(a.bookHistory||[]).reduce((n,h)=>n+1+Math.floor(h.grade/2),0)};
partyDefense=function(){return v5PartyDefense()+partyActive().reduce((n,a)=>n+(a.bookHistory||[]).filter(h=>h.effect==='guard').length,0)};
function allyBookCombat(e,t){for(const a of partyActive()){let h=a.bookHistory?.[(e.round||0)%(a.bookHistory?.length||1)];if(!h||((e.round||0)%3)!==0)continue;let g=h.grade;switch(h.effect){case 'burn':timed(e,'Burn',2,3+g*2);break;case 'poison':timed(e,'Poison',2,3+g*2);break;case 'party':timed(e,'Party boost',2,1.15+g*.045);break;case 'pet':timed(e,'Pet boost',2,1.2+g*.06);break;case 'guard':case 'frost':case 'shock':timed(e,'Weakness',1,.75);break;case 'heal':case 'necro':s.hp=Math.min(t.hp,s.hp+3+g*3);break;case 'mana':s.mp=Math.min(t.mp,s.mp+2+g);break;default:timed(e,'Party boost',1,1.1+g*.04)}e.log.push(a.name+' · '+h.skill)}}
function necroPower(){return Math.max(0,...[s,...partyActive()].flatMap(a=>(a.bookHistory||[]).filter(h=>h.effect==='necro').map(h=>h.grade)))}
function fallenRecord(e,boss){let n=e.name.toLowerCase(),immune=/undead|skeleton|ghost|wraith|spirit|phantom|golem|construct|elemental|sentinel|statue|automaton|machine|living armour|shade|lich|revenant|spectre|crystal guardian/.test(n),animal=/wolf|hound|bear|drake|wyvern|griffin|serpent|boar|stag|spider|beast|lion|tiger|raptor|scorpion|hydra|bat|elk|fox|horn|crawler|worm/.test(n),person=/kobold|goblin|orc|gnoll|marauder|bandit|archer|captain|knight|guard|scout|raider|pirate|assassin|mage|cultist|soldier|adventurer|warrior|chief|mercenary|hunter|champion|warden|swordsman/.test(n);
 return {id:uid(),name:e.name,rank:e.rank,boss,kind:immune||(!animal&&!person)||(boss&&!animal&&!/chief|captain|champion/.test(n))?'immune':animal?'pet':'ally',attempts:0,raised:false}
}
function necroChance(f){let p=necroPower();return clamp(Math.round(26+(p-f.rank)*7+stats().b[3]*.4-(f.boss?22:0)),5,80)}
function necroCost(f){return 6+f.rank*2}
function canRaise(f){let p=necroPower();return !!(f&&!f.raised&&f.kind!=='immune'&&f.attempts<2&&p>=f.rank+(f.boss?1:0)&&p>0&&s.mp>=necroCost(f)&&!s.battle&&!s.dead)}
function reanimate(){
 let f=s.fallenTarget;if(!canRaise(f))return;f.attempts++;s.mp-=necroCost(f);if(rnd(1,100)>necroChance(f)){log('Soul tether failed on '+f.name+' · attempt '+f.attempts+'/2.');return commit('Reanimation failed.')}
 f.raised=true;let name='Undead '+f.name;if(f.kind==='pet'){let k=/drake|wyvern/.test(f.name.toLowerCase())?'drake':/bear/.test(f.name.toLowerCase())?'bear':/griffin/.test(f.name.toLowerCase())?'griffin':'wolf',p=createPet(k,rollPotential());p.name=name;p.undead=true;addPet(p)}else{if(s.allies.some(a=>a.name===name))name+=' '+uid().slice(-4);let role=/mage|cultist/.test(f.name.toLowerCase())?'Arcanist':/archer|scout|hunter/.test(f.name.toLowerCase())?'Scout':'Guardian';allyAdd(name,role,rollPotential());s.allies.at(-1).undead=true}
 log(name+' joined your company through necromancy.');commit('Reanimation successful.')
}
function fallenUI(){let f=s.fallenTarget,p=necroPower();if(!f||!p||s.battle||s.dead)return '';let reason=f.raised?'Already raised':f.kind==='immune'?'This target is immune or has no tetherable soul':f.attempts>=2?'Both attempts used':p<f.rank+(f.boss?1:0)?'A stronger necromancy signature is required':f.kind==='pet'?'May become an undead pet':'May become an undead ally';return '<div class="tile section"><h3>Necromancy · '+esc(f.name)+'</h3><p>'+rtag(f.rank)+' '+reason+'</p><small>'+f.attempts+'/2 attempts · '+necroCost(f)+' MP · '+necroChance(f)+'% chance per eligible attempt. The opportunity ends at the next battle.</small><div class="actionsbar">'+button('Attempt reanimation','reanimate()',!canRaise(f),'small primary')+'</div></div>'}
beginBattle=function(e,kind){if(s.pending.length)return overflowBlock();if(!s.battle)s.fallenTarget=null;return v5BeginBattle(e,kind)};
battleRewards=function(e){
 let boss=e.kind==='dungeon'&&s.dungeon?.stage===7,m=rewardModifiers(e.kind==='dungeon'&&s.dungeon?dungeonLevel(s.dungeon.zone):(e.enemyLevel??e.rank*10+5)),old=s.settings.loot;rewardBattleContext=m;s.settings.loot=old*m.loot;
 try{
 let r=v5BattleRewards(e);s.fallenTarget=fallenRecord(e,boss);
 let grade=e.rank+1;if(grade<=8){
 let eligible=[s,...partyActive(),...activePets()].filter(a=>a.rank===e.rank&&a.rank<a.potential&&atCap(a)&&!allBooks().some(b=>applicableBook(b,a))),need=eligible[0],first=boss&&!s.dungeonHistory[s.dungeon.zone];
 let gate=boss&&dungeonLevel(s.dungeon.zone)%10===9&&s.rank===e.rank&&s.rank<s.potential&&!allBooks().some(b=>b.rank===grade&&bookClassCompatible(s.class,b.bookClass));
 if(first||gate||(boss&&need)||Math.random()<.035*m.loot){let cls=gate?relatedBookClass(s.class):need?(PET_BOOK_CLASSES.includes(need.class)?need.class:relatedBookClass(need.class)):(Math.random()<.75?relatedBookClass(s.class):choose([...Object.keys(CLASSES),...PET_BOOK_CLASSES])),b=randomBook(cls,grade);v5Loot([b]);r.drops.push(b);log('Class book secured: '+b.name+'.')}
 }
 if(m.rare&&Math.random()<m.rare){let i=v5DropGear(Math.min(8,e.rank+1));i.name='Champion’s '+i.name;i.enh=Math.max(i.enh,2);i.bonus+=2;v5Loot([i]);r.drops.push(i);log('Danger bonus: exceptional equipment!')}
 return r
 }finally{s.settings.loot=old;rewardBattleContext=null}
};
function guildTier(){return GUILD_TIER_POINTS.reduce((n,v,i)=>s.guildRenown>=v?i:n,0)}
function rankTier(r){return r<=1?0:r<=3?1:r<=6?2:3}
function guildStock(){
 let id=s.townId,t=townData(),shop=s.guildBookShops[id],tier=guildTier(),marker=milestoneCount()+':'+s.guildRenown;
 if(shop&&s.day-shop.day<3&&shop.marker===marker&&shop.tier===tier)return shop;
 let [lo,hi]=REGION_GRADES[id],items=[],classes=[...new Set([s.class,...partyActive().map(a=>a.class),...t.classes])];
 function entry(item,cost,minTier,renown=0){items.push({id:uid(),item,cost,minTier,renown,sold:false})}
 for(let r=Math.max(1,lo);r<=Math.min(8,hi+1);r++){
  let mt=rankTier(r),c=classes[(s.day+r)%classes.length],req=Math.max(GUILD_RENOWN[r],GUILD_TIER_POINTS[mt]);
  entry(randomBook(s.class,r),85*(r+1)**2,mt,req);entry(classBook(s.class,GUILD_BRANCHES[s.class][0],r),115*(r+1)**2,mt,req);
  if(c!==s.class)entry(randomBook(c,r),85*(r+1)**2,mt,req);
  let connected=connectedBookClasses(s.class).filter(k=>k!==s.class&&k!==c);if(connected.length)entry(randomBook(connected[(s.day+r)%connected.length],r),85*(r+1)**2,mt,req);
  for(let pc of new Set([PET_BOOK_CLASSES[(s.day+r)%PET_BOOK_CLASSES.length],...ownedPets().map(p=>p.class)]))entry(randomBook(pc,r),75*(r+1)**2,mt,req);
  let allyClasses=[...new Set(partyActive().map(a=>a.class))].filter(x=>x!==s.class&&x!==c);if(allyClasses.length)entry(randomBook(choose(allyClasses),r),85*(r+1)**2,mt,req);
 }
 for(let j=0;j<4;j++){let r=clamp(lo+(j%Math.max(1,hi-lo+1)),0,8),it=gear(choose(t.stock),r);let mt=rankTier(r);it.name=GUILD_TIERS[mt]+' Guild '+it.name;it.guildExclusive=true;it.bonus+=2;it.enh=rnd(1,3);entry(it,65*(r+1)**2+it.enh*20,mt,GUILD_TIER_POINTS[mt])}
 for(let p of GUILD_PETS.filter(p=>p.towns.includes(id))){let rank=rareHireRank(hi),pet=createPet(p.key,rank);entry({kind:'guildPet',name:pet.name,rank:pet.rank,pet},120*(pet.rank+1)**2+100+3*pet.level,p.tier,GUILD_TIER_POINTS[p.tier])}
 let fresh=s.guildBookShops[id]={day:s.day,marker,tier,items,generation:(shop?.generation||0)+1};save();return fresh
}
function guildEligible(e){return !e.sold&&guildTier()>=e.minTier&&s.guildRenown>=e.renown}
function guildBuy(id){if(s.location!=='town'||s.battle||s.dead||s.pending.length)return;let e=guildStock().items.find(x=>x.id===id);if(!e||!guildEligible(e)||!pay(price(e.cost)))return;if(e.item.kind==='guildPet')addPet(copy(e.item.pet));else v5Loot([copy(e.item)]);e.sold=true;commit('Guild purchase complete.')}
function tradeCandidates(e){return s.inv.filter(x=>x.kind==='book'&&x.rank===e.item.rank&&!x.locked&&!(x.bookClass===e.item.bookClass&&x.spec===e.item.spec))}
function guildExchange(id){if(s.battle||s.location!=='town'||s.pending.length)return;let e=guildStock().items.find(x=>x.id===id);if(!e||e.item.kind!=='book'||!guildEligible(e))return;let candidates=tradeCandidates(e);if(candidates.reduce((n,x)=>n+x.qty,0)<2)return;if(!confirm('Trade two other '+RANKS[e.item.rank]+' class books for '+e.item.name+'?'))return;let left=2;for(let b of candidates){let n=Math.min(left,b.qty);consumeBook(b.id,n);left-=n;if(!left)break}v5Loot([copy(e.item)]);e.sold=true;commit('Class books exchanged.')}
guild=function(){
 let tier=guildTier(),shop=guildStock(),next=GUILD_TIER_POINTS[tier+1];return '<div class="tile"><div class="flex"><h3>'+GUILD_TIERS[tier]+' guild member</h3><b class="gold">'+s.guildRenown+' CP</b></div><p>Contribution points are earned when you claim completed guild missions. Membership is shared across towns.</p>'+ (next?bar(s.guildRenown,next,'xp')+'<small>'+ (next-s.guildRenown)+' CP to '+GUILD_TIERS[tier+1]+'</small>':'<small>Highest membership tier unlocked.</small>')+'<div class="grid section">'+GUILD_TIERS.map((n,i)=>'<div class="tile"><b>'+n+'</b><small class="block">'+GUILD_TIER_POINTS[i]+' CP · '+(tier>=i?'Unlocked':'Locked')+'</small></div>').join('')+'</div></div><h3 class="section">'+esc(townData().name)+' guild shop</h3><p class="muted">Stock rotates every 3 game days or after missions, dungeon clears and tier changes. Contribution points unlock access; purchases cost gold. Exchange two same-grade books for one.</p><small>Rotation '+shop.generation+' · Day '+shop.day+' · Regional stock</small><div class="grid section">'+shop.items.map(e=>{let i=e.item,c=price(e.cost),ok=guildEligible(e);return '<div class="tile"><div class="flex"><b>'+(i.kind==='guildPet'?potentialBadge(i.pet):rtag(i.rank))+' '+esc(i.name)+'</b><span class="tag">'+GUILD_TIERS[e.minTier]+'</span></div><p>'+ (i.kind==='guildPet'?esc(petSpecies(i.pet).desc)+' · '+progressText(i.pet):itemStats(i))+'</p><small>'+e.renown+' CP required · '+money(c)+'</small><div class="actionsbar">'+button(e.sold?'Sold':ok?'Purchase':'Membership locked','guildBuy(\''+e.id+'\')',!ok||s.gold<c||!!s.pending.length,'small primary')+(i.kind==='book'?button('Exchange 2 books','guildExchange(\''+e.id+'\')',!ok||tradeCandidates(e).reduce((n,x)=>n+x.qty,0)<2||!!s.pending.length,'small'):'')+'</div></div>'}).join('')+'</div><h3 class="section">Guild missions</h3>'+v5Guild()
};
quest=function(i){if(s.pending.length)return overflowBlock();let before=s.quests[i];v5Quest(i);if(before!=='claimed'&&s.quests[i]==='claimed'){let n=2+QUESTS[i].rank;s.guildRenown+=n;log('Guild contribution +'+n+' CP · '+GUILD_TIERS[guildTier()]+' member.');commit('Mission claimed · +'+n+' contribution points.')}}
const priorInn=inn,priorForge=forge,priorDungeonChoice=dungeonChoice,priorStoryChoice=storyChoice,priorHunt=hunt,priorStartTravel=startTravel,priorTravelChoice=roadChoice,priorReturnTown=returnTown,priorNewRun=newRun,priorRest=rest;
function localAdvice(i){
 let z=DUNGEONS[i],key=s.townId+':'+i,old=s.innAdvice[key];if(old&&old.day===s.day)return old;
 let cls=choose(z.classes?.length?z.classes:Object.keys(CLASSES));return s.innAdvice[key]={day:s.day,cls}
}
function drinksToday(){let d=s.innDrinks[s.townId];if(!d||d.day!==s.day)d=s.innDrinks[s.townId]={day:s.day,used:0};return d}
function paidAdvice(i){let a=s.innAdvice[s.townId+':'+i];return !!(a&&a.day===s.day&&a.paid)}
function askInnkeeper(i){
 if(s.location!=='town'||s.battle||DUNGEONS[i]?.town!==s.townId)return;
 if(!paidAdvice(i)){let d=drinksToday();if(d.used>=3){toast('The innkeeper has shared all three rumours for today.');return}if(!pay(price(6)))return;d.used++;localAdvice(i).paid=true}
 s.adviceZone=i;commit()
}
function innRumour(i){
 let z=DUNGEONS[i],a=localAdvice(i),rare=RARE_RECRUITS[i],state=s.rareInn[i],m=rewardModifiers(dungeonLevel(i));
 return '<div class="tile section"><h3>'+rtag(z.rank)+' '+esc(z.name)+'</h3><p>“The next expedition may call for a <b>'+esc(a.cls)+'</b>. Recruit one before entering; their expertise can secure a class-trial reward without a fight.”</p><p>“Prepare for '+esc(z.stat||'varied')+' checks. '+esc(z.focus||z.theme)+'”</p><small>Recommended level '+dungeonLevel(i)+' · '+rewardLabel(m)+'</small>'+(z.lootType?'<p>Look here for '+esc(z.lootType.toLowerCase())+' drops.</p>':'')+(z.training?'<p>Successful expeditions can improve '+esc(z.training==='native'?nativeTrait():z.training)+'.</p>':'')+(rare?'<p>'+ (state?.recruited?'The exceptional guest has already joined you.':state?'The special guest is currently waiting at this inn.':'Word of '+esc(rare.name)+' circulates here. A rare introduction in the dungeon, followed by a full clear, may bring them to this inn.')+'</p>':'')+'<small>Rumours refresh each game day. Class advice is valid for the next expedition begun today.</small></div>'
}
inn=function(){
 let local=DUNGEONS.map((z,i)=>({z,i})).filter(x=>x.z.town===s.townId),chosen=local.find(x=>x.i===s.adviceZone&&paidAdvice(x.i)),drinks=drinksToday(),fee=price(6);
 return '<h3 class="section">Ask the innkeeper</h3><div class="tile"><p>“What brings you to '+esc(townData().name)+'? I hear things from the travellers who pass through.”</p><div class="grid">'+local.map(({z,i})=>button((paidAdvice(i)?'Review: ':'Buy drink · '+money(fee)+' · ')+z.name,'askInnkeeper('+i+')',!paidAdvice(i)&&(drinks.used>=3||s.gold<fee),'small')).join('')+'</div><p><b>'+drinks.used+'/3 paid rumours today</b> · '+money(fee)+' per new rumour. Review purchased advice for free.</p><p class="muted">The guild rotates every three days or on mission progress. Class books for the next grade are often available after defeating the local dungeon bosses.</p></div>'+(chosen?innRumour(chosen.i):'')+priorInn()
};
newRun=function(i){
 let d=priorNewRun(i),a=s.innAdvice?.[s.townId+':'+i];if(a?.day===s.day&&a.paid){let r=d.rooms.find(r=>r.kind==='classTrial'),q=CLASS_EVENTS.find(e=>e.cls===a.cls);if(r&&q)Object.assign(r,{cls:q.cls,name:q.title,text:q.text,stat:q.stat})}return d
};
// Mixed-material smithing. Infusions are real stat bonuses, separate from the ordinary rolled affix.
const INFUSIONS=[
 {id:'force',name:'Titan engraving',stat:0,types:['Weapon','Body Armour'],desc:'Strength'},
 {id:'precision',name:'Wind engraving',stat:1,types:['Weapon','Footwear'],desc:'Dexterity'},
 {id:'ward',name:'Bastion engraving',stat:2,types:['Body Armour','Headwear'],desc:'Constitution'},
 {id:'arcane',name:'Aether engraving',stat:3,types:['Weapon','Headwear','Accessory'],desc:'Intelligence'},
 {id:'wild',name:'Wild engraving',stat:4,types:['Headwear','Accessory','Footwear'],desc:'Wisdom'},
 {id:'presence',name:'Sovereign engraving',stat:5,types:['Weapon','Accessory'],desc:'Charisma'},
 {id:'fortune',name:'Fortune engraving',stat:6,types:['Accessory','Footwear'],desc:'Luck'}
];
function combineCosts(rank,kind,variant=0){let c={};function plus(r,n){c[r]=(c[r]||0)+n}plus(rank,kind==='accessory'?4:3);plus(Math.max(0,rank-1),kind==='reroll'?1:2);
 // Each engraving / specialist accessory has its own catalyst and quantity.
 if(kind!=='reroll'){let catalyst=rank>1?Math.max(0,rank-1-(variant%Math.min(rank,3))):rank===0&&[3,6].includes(variant)?1:0;plus(catalyst,1+variant%3)}return c}
function recipeGold(r,kind){return price((kind==='accessory'?55:kind==='reroll'?20:40)*(r+1)**2)}
function hasRecipe(c){return Object.keys(c).every(r=>materialCount(+r)>=c[r])}
function recipeCost(c,g){return Object.entries(c).map(([r,n])=>n+' '+MATERIALS[r]+' ('+materialCount(+r)+'/'+n+')').join(' + ')+' · '+money(g)}
function recipePay(c,g){if(!hasRecipe(c)||!pay(g))return false;for(let [r,n] of Object.entries(c))consume(+r,n);return true}
function forgeInfuse(id,k){
 if(s.location!=='town'||s.battle||s.pending.length)return;let i=s.inv.find(i=>i.id===id&&i.kind==='gear'),q=INFUSIONS.find(q=>q.id===k);if(!i||isBroken9(i)||!q||!q.types.includes(i.type)||i.infusion?.id===q.id)return;
 if(i.infusion&&!confirm('Replace the current engraving?'))return;
 if(!recipePay(combineCosts(i.rank,'infuse',q.stat),recipeGold(i.rank,'infuse')))return;i.infusion={id:q.id,stat:q.stat,value:2+i.rank,name:q.name};s.flags.forged=true;s.forgeCount++;mastery('Smithcraft',2);commit(q.name+' applied · +'+i.infusion.value+' '+ATTR[q.stat]+'.')
}
function forgeReroll(id){
 if(s.location!=='town'||s.battle||s.pending.length)return;let i=s.inv.find(x=>x.id===id&&x.kind==='gear');if(!i||isBroken9(i))return;
 if(!confirm('Reroll the equipment’s bonus attribute and bonus amount? The enhancement, grade, evolution path and engraving stay.'))return;
 if(!recipePay(combineCosts(i.rank,'reroll'),recipeGold(i.rank,'reroll')))return;
 let old=i.aff;i.aff=choose(ATTR.map((_,i)=>i).filter(n=>n!==old));i.bonus=rnd(1,Math.max(2,Math.round((i.rank+1)*1.2)+2));commit('New equipment affix: '+ATTR[i.aff]+' +'+i.bonus+'.')
}
const ACCESSORY_RECIPES=[
 {name:'Heartstone Amulet',key:'pendant',stat:2},{name:'Seer’s Ring',key:'ring',stat:4},{name:'Ember Sigil',key:'charm',stat:3},{name:'Silver Tongue Pendant',key:'pendant',stat:5},{name:'Fortune Knot',key:'charm',stat:6}
];
function forgeAccessory(j,r){
 if(s.location!=='town'||s.battle||s.pending.length||r<0||r>Math.min(8,s.rank)||!ACCESSORY_RECIPES[j])return;let q=ACCESSORY_RECIPES[j];if(!recipePay(combineCosts(r,'accessory',q.stat),recipeGold(r,'accessory')))return;
 let i=gear(q.key,r);i.name=q.name+' · '+RANKS[r];i.aff=q.stat;i.bonus=2+r;i.infusion={id:'crafted',stat:q.stat,value:1+Math.floor(r/2),name:'Specialist craft'};v5Loot([i]);s.flags.forged=true;s.forgeCount++;mastery('Smithcraft',2);commit('Specialist accessory forged.')
}
const beforeInfusionStats=itemStats;
itemStats=function(i){return beforeInfusionStats(i)+(i.infusion?'<br><span class="green">'+esc(i.infusion.name)+' · +'+i.infusion.value+' '+ATTR[i.infusion.stat]+'</span>':'')};
forge=function(){
 let r=Math.min(8,s.rank);return '<h3 class="section">Smith’s workshop</h3><p>Combine material grades from your carried inventory, home and vault. Engravings add an extra permanent equipment attribute. Rerolls change the ordinary attribute bonus, not its grade or enhancement.</p><h3 class="section">Specialist accessories</h3><div class="grid">'+ACCESSORY_RECIPES.map((q,j)=>{let c=combineCosts(r,'accessory',q.stat),g=recipeGold(r,'accessory');return '<div class="tile"><b>'+rtag(r)+' '+q.name+'</b><p>+'+(2+r+1+Math.floor(r/2))+' '+ATTR[q.stat]+' in affixes, plus base accessory stats.</p><small>'+recipeCost(c,g)+'</small><div class="section">'+button('Craft accessory','forgeAccessory('+j+','+r+')',!hasRecipe(c)||s.gold<g||!!s.pending.length,'small')+'</div></div>'}).join('')+'</div><h3 class="section">Engravings and rerolls</h3><div class="inventory">'+s.inv.filter(i=>i.kind==='gear'&&i.type!=='Backpack').map(i=>{let g=recipeGold(i.rank,'infuse'),rc=combineCosts(i.rank,'reroll'),rg=recipeGold(i.rank,'reroll');return '<div class="tile"><b>'+rtag(i.rank)+' '+esc(i.name)+'</b><p>'+itemStats(i)+'</p><small>Engraving recipes</small><div class="grid">'+INFUSIONS.filter(q=>q.types.includes(i.type)).map(q=>{let c=combineCosts(i.rank,'infuse',q.stat);return '<div class="tile"><b>'+q.name+' (+'+(2+i.rank)+' '+q.desc+')</b><small class="block">'+recipeCost(c,g)+'</small>'+button('Engrave',`forgeInfuse('${i.id}','${q.id}')`,!hasRecipe(c)||s.gold<g||i.infusion?.id===q.id||!!s.pending.length,'small')+'</div>'}).join('')+'</div><small>Reroll: '+recipeCost(rc,rg)+'</small><div class="actionsbar">'+button('Reroll attribute','forgeReroll(\''+i.id+'\')',!hasRecipe(rc)||s.gold<rg||!!s.pending.length,'small')+'</div></div>'}).join('')+'</div>'+priorForge()
};
// Overflow must be resolved before any further expedition, story, travel or mission.
function overflowBlock(){toast('Resolve all overflow loot before continuing.');page='Inventory';sub='Overflow';filter='All';render();return false}
function overflowNotice(){return '<div class="notice"><b>Inventory overflow · '+s.pending.length+' item stack'+(s.pending.length===1?'':'s')+'</b><p>Discard unwanted overflow or free carrying space and collect it. You cannot continue your adventure until the overflow is empty.</p>'+button('Resolve overflow','go(\'Inventory\');sub=\'Overflow\';filter=\'All\';render()',false,'primary')+' '+button('Manage carried items','go(\'Inventory\');sub=\'Carried\';filter=\'All\';render()',false,'small')+'</div>'}
function guarded(fn){return function(...args){if(s.pending.length&&!s.battle)return overflowBlock();return fn(...args)}}
dungeonChoice=guarded(priorDungeonChoice);storyChoice=guarded(priorStoryChoice);hunt=guarded(priorHunt);startTravel=guarded(priorStartTravel);roadChoice=guarded(priorTravelChoice);returnTown=guarded(priorReturnTown);rest=guarded(priorRest);
const oldInventory=inventory;inventory=function(){let h=oldInventory();return s.pending.length?h.replace('<div class="content">','<div class="content">'+overflowNotice()):h};
const oldWorld6=world;world=function(){let h=oldWorld6();return s.pending.length?h.replace('<div class="content">','<div class="content">'+overflowNotice()):h};
journey=function(){if(s.pending.length&&!s.battle&&!s.dead)return panel('Resolve your loot',overflowNotice()+fallenUI(),'city','Inventory management');return v5Journey().replace('<div class="content">','<div class="content">'+fallenUI())};
battleUI=function(){let e=s.battle,m=rewardModifiers(e.kind==='dungeon'&&s.dungeon?dungeonLevel(s.dungeon.zone):(e.enemyLevel??e.rank*10+5));return v5BattleUI().replace('<div class="content">','<div class="content"><div class="notice compact">Effective party level '+effectivePartyLevel()+' · '+rewardLabel(m)+(m.rare?' · +'+Math.round(m.rare*100)+'% exceptional gear chance':'')+'</div>')};
dungeonUI=function(){let n=dungeonLevel(s.dungeon.zone),m=rewardModifiers(n);return v5DungeonUI().replace('<div class="content">','<div class="content"><div class="notice compact">Recommended level '+n+' · '+rewardLabel(m)+(m.rare?' · special drop bonus':'')+'</div>')};
// Resolve large stacks a unit at a time if only a small amount fits.
function discardUnit(id,where){if(s.battle)return;let list=listFor(where),i=list.find(x=>x.id===id);if(!i||i.equipped||i.locked||!(i.qty>1)||!confirm('Discard one '+i.name+'?'))return;i.qty--;commit('One item discarded.')}
function collectUnit(id){if(s.battle)return;let i=s.pending.find(x=>x.id===id);if(!i||!(i.qty>1))return;let j=copy(i);j.id=uid();j.qty=1;if(!add(j)){toast('Not enough carrying capacity.');return}i.qty--;commit('One item collected.')}
const stackItemRow=itemRow;
itemRow=function(i,where){let h=stackItemRow(i,where);if(i.qty>1&&(where==='Overflow'||where==='Carried')&&!i.locked&&!i.equipped)h=h.replace('<div class="actions">','<div class="actions">'+(where==='Overflow'?button('Collect one',`collectUnit('${i.id}')`,!!s.battle,'small'):'')+button('Discard one',`discardUnit('${i.id}','${where}')`,!!s.battle,'small danger'));return h};
// The bank guarantees a second chance only against collateral reserved at a safe checkpoint.
function checkpointSnapshot(){
 let {resurrectionCheckpoint,deathRecord,deferredCheckpoint,...rest}=s;let snap=copy(rest);snap.battle=null;snap.dead=false;snap.fallenTarget=null;return snap
}
function setCheckpoint(label,fallback=false){
 if(!s||s.dead||s.battle)return;if(s.pending.length){s.deferredCheckpoint=label;return;}delete s.deferredCheckpoint;
 let snap=checkpointSnapshot();if(fallback){snap.location='town';snap.dungeon=null;snap.travel=null;snap.hp=stats().hp;snap.mp=stats().mp;snap.pending=[]}
 s.resurrectionCheckpoint={label,day:s.day,state:snap}
}
function resurrectionCost(){let difficulty=clamp(s.settings.price/100,.5,2),classFee=Math.round(CLASSES[s.class].base*.9+(CLASS_BONUSES[s.class].mana||0)*2);return Math.round((55+s.level*19+s.rank*55+classFee)*difficulty*(s.settings.death?1.65:1))}
function collateralValue(state=s){return (state.bank||0)+(state.vaultItems||[]).reduce((n,i)=>n+sellValue(i),0)}
function collateralPlan(state,cost){
 let bank=Math.min(state.bank||0,cost),left=cost-bank,items=[];
 for(let i of [...(state.vaultItems||[])].sort((a,b)=>sellValue(a)-sellValue(b))){if(left<=0)break;let val=sellValue(i);items.push({id:i.id,name:i.name,value:val});left-=val}
 return {bank,items,enough:left<=0,total:bank+items.reduce((n,x)=>n+x.value,0)}
}
function handleDefeat(e){
 s.battle=null;s.hp=0;s.dead=true;s.deathRecord={name:e.name,cost:resurrectionCost(),level:s.level};s.location='fallen';log('You fell to '+e.name+'. Your bank covenant may restore your last checkpoint.');page='Journey';commit('Your character has fallen.')
}
function resurrect(){
 if(!s.dead||!s.deathRecord||!s.resurrectionCheckpoint)return;
 let cp=s.resurrectionCheckpoint,d=s.deathRecord,plan=collateralPlan(cp.state,d.cost);if(!plan.enough)return;
 if(!confirm('Resurrect at '+cp.label+'? You will lose all progress since that checkpoint and pay '+money(plan.total)+' from bank and vault collateral.'))return;
 let restored=copy(cp.state);restored.bank-=plan.bank;let seized=new Set(plan.items.map(x=>x.id));restored.vaultItems=restored.vaultItems.filter(i=>!seized.has(i.id));restored.battle=null;restored.dead=false;restored.fallenTarget=null;restored.resurrections=(restored.resurrections||0)+1;s=restored;s.hp=stats().hp;s.mp=stats().mp;s.resurrectionCheckpoint={label:cp.label,day:cp.day,state:checkpointSnapshot()};page='Journey';log('BANK COVENANT: Paid '+money(plan.total)+' in collateral. Returned to '+cp.label+'.');commit('Resurrection successful.')
}
function deathPage(){
 let cp=s.resurrectionCheckpoint,d=s.deathRecord;if(!cp||!d)return panel('Your chronicle ends','<p>This fallen campaign has no eligible bank covenant checkpoint.</p>'+button('Return to campaigns','closeCampaign()',false,'primary'),'crypt','Fallen');
 let plan=collateralPlan(cp.state,d.cost);return panel('The price of a second chance','<div class="tile"><h3>Fallen to '+esc(d.name)+'</h3><p>Level '+d.level+' · Resurrection fee <b class="gold">'+money(d.cost)+'</b></p><p>Checkpoint: <b>'+esc(cp.label)+'</b> · Day '+cp.day+'. All progress since that checkpoint will be undone.</p><div class="flex"><span>Bank and vault collateral at checkpoint</span><b>'+money(collateralValue(cp.state))+'</b></div><p>Bank gold pledged: '+money(plan.bank)+'</p>'+(plan.items.length?'<h4>Vault items to be forfeited</h4>'+plan.items.map(i=>'<div class="flex listrow"><span>'+esc(i.name)+'</span><b>'+money(i.value)+'</b></div>').join(''):'')+'<p><b>'+(plan.enough?'Total collateral forfeited: '+money(plan.total):'Insufficient collateral. You cannot resurrect this campaign.')+'</b></p><small>Bank gold is taken first, then whole vault item stacks. Collateral is not refunded.</small><div class="actionsbar">'+button('Resurrect at checkpoint','resurrect()',!plan.enough,'primary')+button('Return to campaigns','closeCampaign()',false,'small')+'</div></div>','crypt','Bank covenant')
}
const v6NormalBeforeCheckpoint=normalize;
normalize=function(){v6NormalBeforeCheckpoint();if(!s||s.dead)return;if(s.deferredCheckpoint&&!s.battle&&!s.pending.length){setCheckpoint(s.deferredCheckpoint);save()}if(s.resurrectionCheckpoint)return;if(s.battle){let e=s.battle;s.battle=null;setCheckpoint('Migrated safe town checkpoint',true);s.battle=e}else setCheckpoint(s.location==='town'?townData().name+' safe checkpoint':'Migrated chapter checkpoint',s.location!=='town')};
const oldBank6=bank;
bank=function(){let cp=s.resurrectionCheckpoint;return '<div class="tile"><h3>Resurrection covenant</h3><p>Deposit gold or store valuables in the vault before setting out. Your bank and vault at departure back your next resurrection.</p><div class="flex"><span>Current collateral value</span><b>'+money(collateralValue())+'</b></div><div class="flex"><span>Estimated resurrection fee</span><b>'+money(resurrectionCost())+'</b></div><small>Fee rises with level, grade, class and difficulty. '+(collateralValue()>=resurrectionCost()?'Your current holdings cover the estimated fee.':'Your current holdings do not cover the estimated fee.')+' Bank first, then whole vault items at their sale value. The next safe departure or chapter start records the collateral.</small></div>'+oldBank6()};
const oldJourney6=journey;
journey=function(){if(s.dead)return deathPage();return oldJourney6().replaceAll("s.location='story';commit()","departStory()")};
function departStory(){if(s.dead||s.pending.length)return overflowBlock();s.location='story';setCheckpoint('Chapter '+(chapterIndex()+1)+' · '+(SCENES[s.scene]?.title||'Main chronicle'));commit()}
const hunt6=hunt,travel6=startTravel,quest6=quest,scene6=scene,legacy6=continueLegacy,second6=beginSecondAge;
hunt=function(i){let fresh=!s.dead&&!s.pending.length&&!s.battle&&s.location==='town'&&DUNGEONS[i]?.town===s.townId;let r=hunt6(i);if(fresh&&s.dungeon?.zone===i){setCheckpoint('Expedition · '+DUNGEONS[i].name);save()}return r};
startTravel=function(to){let fresh=!s.dead&&!s.pending.length&&!s.battle&&s.location==='town'&&routeBetween(s.townId,to);let r=travel6(to);if(fresh&&s.travel?.to===to){setCheckpoint('Road to '+townData(to).name);save()}return r};
quest=function(i){if(!s.dead&&!s.pending.length&&!s.battle&&s.location==='town'&&QUESTS[i]&&!s.quests[i]&&!s.flags[QUESTS[i].flag]&&(!QUESTS[i].town||QUESTS[i].town===s.townId))setCheckpoint('Guild mission · '+QUESTS[i].name);return quest6(i)};
scene=function(id){let before=chapterIndex();scene6(id);if(chapterIndex()>before&&!s.ending)setCheckpoint('Chapter '+(chapterIndex()+1)+' · '+(SCENES[id]?.title||'Main chronicle'))};
continueLegacy=function(){if(s.pending.length)return overflowBlock();legacy6();if(!s.ending){setCheckpoint('Chapter '+(chapterIndex()+1)+' · '+(SCENES[s.scene]?.title||'Main chronicle'));save()}};
beginSecondAge=function(){if(s.pending.length)return overflowBlock();second6();if(!s.ending){setCheckpoint('The Second Age · '+(SCENES[s.scene]?.title||'Main chronicle'));save()}};
const oldSettings6=settings;settings=function(){return oldSettings6().replace('Permanent death (Ironman)','Ironman: higher resurrection fee').replace('All ranks, loot and story outcomes remain accessible on every difficulty.','All ranks, loot and story outcomes remain accessible on every difficulty. Defeat requires bank-backed resurrection; Ironman increases the fee.')};
const oldGo6=go;go=function(p){return oldGo6(s?.dead&&!['Journey','Settings','Journal'].includes(p)?'Journey':p)};
// Necromancers may also discover the fallen members of another guild company.
const beforeFallenRun=newRun,beforeFallenRoom=dungeonUI,beforeFallenChoice=dungeonChoice;
newRun=function(i){let d=beforeFallenRun(i);if(necroPower()>0&&rnd(1,100)<=18){let candidates=[2,3,4,6].filter(j=>!['classTrial','rumour','boss'].includes(d.rooms[j].kind));if(candidates.length){let j=choose(candidates);d.rooms[j]={kind:'fallenCompany',name:'The fallen company',text:'A broken guild banner marks a company of adventurers lost in this expedition. One fallen comrade still has a faint soul tether.',stat:'Wisdom',dc:10+dungeonRank(i)*2,enemy:'Fallen Guild '+choose(['Scout','Knight','Mage','Hunter']),rewardRoll:rnd(0,100)}}}return d};
dungeonUI=function(){let d=s.dungeon,r=d?.rooms[d.stage];if(r?.kind!=='fallenCompany')return beforeFallenRoom();return panel(r.name,'<div class="flex"><b>'+rtag(dungeonRank(d.zone))+' '+esc(DUNGEONS[d.zone].name)+'</b><span>Stage '+(d.stage+1)+' / 8</span></div>'+dungeonProgress()+'<p class="storytext">'+esc(r.text)+'</p><div class="stack">'+chooseBtn('Examine the fallen adventurer','Open a reanimation opportunity for a new party member.',"dungeonChoice('inspectFallen')",!!r.examined)+chooseBtn('Leave the fallen in peace','Continue the expedition.',"dungeonChoice('leaveFallen')")+'</div>',DUNGEONS[d.zone].art,'Necromancy opportunity')};
dungeonChoice=function(c){let d=s.dungeon,r=d?.rooms[d.stage];if(r?.kind!=='fallenCompany')return beforeFallenChoice(c);if(s.pending.length)return overflowBlock();if(s.battle||s.dead)return;if(c==='inspectFallen'&&!r.examined){r.examined=true;s.fallenTarget=fallenRecord({name:r.enemy,rank:dungeonRank(d.zone)},false);return commit('A faint soul tether remains.')}if(c==='leaveFallen')return advanceDungeon('Paid respects to the fallen company.')};

