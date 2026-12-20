'use strict';
// Volume VIII: potential is an innate ceiling, never a current combat grade.
const POTENTIAL_CUTS=[3000,5900,7900,9100,9700,9900,9980,9998,10000];
function rollPotential(){let n=rnd(1,10000);return POTENTIAL_CUTS.findIndex(c=>n<=c)}
rareHireRank=function(){return rollPotential()};
function trainedLevel(potential){return Math.max(1,Math.min(29,9+potential*10,Math.max(1,(s?.level||1)+rnd(-3,3))))}
function insightRank(){return Math.max(skillRank('Eye of Perception'),...partyActive().map(a=>a.insightRank??-1))}
function potentialLabel(a){
 if(a===s)return 'SSS';
 let r=insightRank(),p=a?.potential;
 if(r<0||!Number.isInteger(p))return 'Unknown';
 let boundary=r+2;
 return boundary>=8||p<boundary?RANKS[p]:RANKS[boundary]+'+'
}
function potentialBadge(a){let label=potentialLabel(a),idx=RANKS.indexOf(label.replace('+',''));return '<span class="rank" style="color:'+(idx<0?'#9caeb4':COLORS[idx])+'" title="Potential, not current combat power">Potential '+label+'</span>'}
function tierText(a){return 'Tier '+(a.rank+1)+' · Lv '+a.level+' / '+levelCap(a)}
function knownCeiling(a){let label=potentialLabel(a);return label!=='Unknown'&&!label.endsWith('+')}
function progressTextV8(a=s){
 let ceiling=knownCeiling(a)||a===s, max=a.rank>=a.potential, capped=atCap(a);
 return '<b>'+tierText(a)+'</b>'+(capped?' <span class="tag">'+(max?'Growth ceiling reached':'Class book required')+'</span>':'')+
 '<br><small>'+(max&&(ceiling||capped)?'No further levels beyond '+levelCap(a)+'.':a.rank>=8?'Final advancement tier.':(ceiling||capped?'Next: ':'If further growth is possible: ')+RANKS[a.rank+1]+' '+(PET_BOOK_CLASSES.includes(a.class)?esc(a.class)+' book':'compatible class book')+' at level '+levelCap(a)+'.')+'</small>'
}
progressText=progressTextV8;
addSkill('Signature','Eye of Perception','Passive','Discern the hidden potential of all recruits and pets. F reveals F/E exactly and D+ as a lower bound; each upgrade extends your sight by one grade. The strongest active party user applies.', 'Wisdom',5,[],1,1);
const oldInsightReq=reqDetails;
reqDetails=function(n){if(n!=='Eye of Perception')return oldInsightReq(n);let v=s.skills[n],r=v?.rank??-1,lev=1+Math.max(0,r+1)*2,missing=[];if(s.level<lev&&(!v||v.mastery<8*(r+1)))missing.push('Level '+lev+' or '+8*(r+1)+' mastery');if(r>=8)missing.push('Max rank');return {ok:!missing.length&&s.sp>=1&&!s.battle,missing,min:0,lev,cost:1,affinity:0,reason:missing.join(' · ')}};
function insightInfo(){let r=insightRank();return r<0?'Potential is hidden. Eye of Perception is in Signature; train companions in town.':'Eye of Perception '+RANKS[r]+' · '+(r+2>=8?'All potential ceilings revealed.':'Exact through '+RANKS[r+1]+'; '+RANKS[r+2]+'+ may be higher.')}
function insightNotice(){return '<div class="notice"><b>'+esc(insightInfo())+'</b> '+button('Eye of Perception','go(\'Skills\');sub=\'Signature\';render()',false,'small')+'</div>'}
function allyInsightCost(a){return price(35*((a.insightRank??-1)+2)**2)}
function trainInsight(i){let a=s.allies[i],r=a?.insightRank??-1;if(!a||s.location!=='town'||s.battle||s.dead||s.pending.length||r>=8||a.level<1+(r+1)*2)return;if(!pay(allyInsightCost(a)))return;a.insightRank=r+1;advanceClock(60,'town');commit(a.name+' learned Eye of Perception '+RANKS[a.insightRank]+'.')}
allyProgressText=function(a){let r=a.insightRank??-1,can=r<8&&a.level>=1+(r+1)*2,c=allyInsightCost(a);return '<div class="tile section">'+progressText(a)+signaturesText(a)+'<p>Eye of Perception: '+(r<0?'Unlearned':RANKS[r])+'</p>'+button(r>=8?'Maximum insight':(r<0?'Learn':'Upgrade')+' Eye · '+money(c),'trainInsight('+s.allies.indexOf(a)+')',!can||s.location!=='town'||s.gold<c||!!s.battle,'small')+(r<8&&!can?'<small>Requires level '+(1+(r+1)*2)+'.</small>':'')+'</div>'};
const previousAllyAdd8=allyAdd;
allyAdd=function(name,role,potential=rollPotential(),level=undefined,cls=undefined){
 potential=clamp(potential,0,8);let lv=clamp(level??trainedLevel(potential),1,Math.min(29,9+potential*10)),r=Math.floor(lv/10);
 if(!previousAllyAdd8(name,role,r))return false;
 let a=s.allies.at(-1);Object.assign(a,{level:lv,rank:r,potential,v8Progression:true,v6Progression:true,insightRank:-1,bookHistory:[]});if(cls)a.class=cls;
 for(let j=1;j<=r;j++){let b=randomBook(a.class,j),n=bookSkill(b);a.bookHistory.push({grade:j,spec:b.spec,skill:n,effect:SKILL_INFO[n].bookEffect,source:'Prior training'});}
 if(skill('Eye of Perception'))mastery('Eye of Perception',1);return true
};
const PET_BOOK_CLASSES=['Beast','Mount','Construct','Elemental'],PET_SPECS=['Predator','Guardian','Porter'];
function petClass(p){return p?.type&&ELEMENTALS[p.type]?'Elemental':MOUNT_SPECIES.has(petSpecies(p).key)?'Mount':/golem|construct/i.test(petSpecies(p).key)?'Construct':'Beast'}
const previousCreatePet8=createPet;
createPet=function(species,potential=rollPotential(),level=undefined){potential=clamp(potential,0,8);let lv=clamp(level??trainedLevel(potential),1,Math.min(29,9+potential*10)),p=previousCreatePet8(species,Math.floor(lv/10));return Object.assign(p,{potential,level:lv,levelXP:0,class:petClass(p),bookHistory:[],v8Progression:true})};
function ensureElemental(){if(!s||!skill('Elemental Attunement'))return null;if(!s.elemental)s.elemental={type:'Ember',active:true};let p=s.elemental;if(!p.v8Progression)Object.assign(p,{rank:0,potential:rollPotential(),level:1,levelXP:0,class:'Elemental',bookHistory:[],v8Progression:true,name:'Elemental familiar'});return p}
// Compatibility is direct, not transitive: shared native skill discipline or hybrid lineage.
function bookClassCompatible(base,source){
 if(base===source)return true;
 if(!CLASS_BONUSES[base]||!CLASS_BONUSES[source])return false;
 return !!(HYBRID_PARENTS[base]?.includes(source)||HYBRID_PARENTS[source]?.includes(base)||CLASS_BONUSES[base].trees.some(t=>CLASS_BONUSES[source].trees.includes(t)))
}
function connectedBookClasses(base){return Object.keys(CLASSES).filter(c=>bookClassCompatible(base,c))}
function relatedBookClass(base){let pool=connectedBookClasses(base);return Math.random()<.6||pool.length===1?base:choose(pool.filter(c=>c!==base))}
function activePets(){let el=ensureElemental();return [s.pet,el?.active?el:null].filter(Boolean)}
function ownedPets(){return [s.pet,...(s.petReserve||[]),ensureElemental()].filter(Boolean)}
function petBookBonus(p,spec){return (p?.bookHistory||[]).filter(h=>h.spec===spec).reduce((n,h)=>n+h.grade+1,0)}
const previousPetDamage8=petBaseDamage,previousPetDef8=petBaseDef,previousPetCap8=petCapacity;
petBaseDamage=function(p){return p?previousPetDamage8(p)+Math.floor(((p.level||1)-1)*.65)+petBookBonus(p,'Predator')*2:0};
petBaseDef=function(p){return p?previousPetDef8(p)+Math.floor(((p.level||1)-1)/8)+petBookBonus(p,'Guardian'):0};
petCapacity=function(p){return p?previousPetCap8(p)+petBookBonus(p,'Porter')*2:0};
elementalStats=function(){let p=ensureElemental();if(!p?.active)return {rank:p?.rank||0,damage:0,def:0,carry:0,crit:0};let r=p.rank+1,e=ELEMENTALS[p.type]||ELEMENTALS.Ember;return {rank:p.rank,damage:e.damage+r*3+skill('Living Element')*4+Math.floor((p.level-1)*.65)+petBookBonus(p,'Predator')*2,def:e.def*r+skill('Living Element')*2+Math.floor((p.level-1)/8)+petBookBonus(p,'Guardian'),carry:e.carry*r+petBookBonus(p,'Porter')*2,crit:e.crit*r}};
function petNeed(p){return 45+25*p.level}
function grantPetXP(p,n){let left=Math.max(0,Math.floor(n));if(atCap(p)){p.levelXP=0;return left}while(left>0&&!atCap(p)){let take=Math.min(left,petNeed(p)-p.levelXP);left-=take;p.levelXP+=take;if(p.levelXP>=petNeed(p)){p.levelXP=0;p.level++;log(p.name+' reached level '+p.level+(atCap(p)?(p.rank>=p.potential?' · growth ceiling reached':' · class book required'):'')+'.')}}if(atCap(p))p.levelXP=0;return left}
feedPetXP=function(n){if(!s.pet)return n;return grantPetXP(s.pet,n)};
feedElementXP=function(n){let p=ensureElemental();return p?.active?grantPetXP(p,n):n};
const previousAllyXP8=allyXP;
allyXP=function(n){previousAllyXP8(n);for(let p of activePets())grantPetXP(p,Math.round(n*activeRewardModifiers().xp*s.settings.xp/100));if(skill('Eye of Perception'))mastery('Eye of Perception',1)};
const previousClassBook8=classBook,previousRandomBook8=randomBook,previousApplicable8=applicableBook,previousApplyBook8=applyBook,previousBookActions8=bookItemActions,previousItemStats8=itemStats;
classBook=function(cls,spec,rank){if(!PET_BOOK_CLASSES.includes(cls))return previousClassBook8(cls,spec,rank);if(!PET_SPECS.includes(spec)||rank<1||rank>8)return null;return {id:uid(),kind:'book',bookClass:cls,spec,rank,qty:1,weight:.35,icon:'▤',name:RANKS[rank]+' '+cls+' · '+spec+' Class Book'}};
randomBook=function(cls,rank,guild=false){return PET_BOOK_CLASSES.includes(cls)?classBook(cls,choose(PET_SPECS),rank):previousRandomBook8(cls,rank,guild)};
applicableBook=function(b,a=s){if(!a||a.rank>=a.potential)return false;if(PET_BOOK_CLASSES.includes(a.class))return b?.kind==='book'&&b.bookClass===a.class&&b.rank===a.rank+1&&PET_SPECS.includes(b.spec)&&atCap(a);return b?.kind==='book'&&bookClassCompatible(a.class,b.bookClass)&&b.rank===a.rank+1&&!!bookSkill(b)&&atCap(a)&&a.rank<8};
function petTarget(who){return who==='elemental'?ensureElemental():ownedPets().find(p=>'pet:'+p.id===who)}
applyBook=function(id,who='self'){
 if(typeof who!=='string'||!(who==='elemental'||who.startsWith('pet:')))return previousApplyBook8(id,who);
 if(s.battle||s.dead)return;let p=petTarget(who),b=s.inv.find(i=>i.id===id);
 if(!p||!applicableBook(b,p)){toast('A compatible next-tier book and current level cap are required.');return}
 if(!confirm('Apply '+b.name+' to '+p.name+'? This permanently unlocks the next level band.'))return;
 if(!consumeBook(id))return;p.rank=b.rank;p.bookHistory.push({grade:b.rank,spec:b.spec,skill:b.spec+' specialization'});if(p.class!=='Elemental')p.carry+=4;commit(p.name+' unlocked tier '+(p.rank+1)+' · level cap '+levelCap(p)+'.')
};
function petBookEffect(spec){return spec==='Predator'?'Bonus damage grows with book tier':spec==='Guardian'?'Bonus defence grows with book tier':'Extra storage slots and weight capacity'}
bookItemActions=function(i){if(!PET_BOOK_CLASSES.includes(i.bookClass)){let compatible=s.allies.map((a,k)=>({a,k})).filter(({a})=>bookClassCompatible(a.class,i.bookClass)&&a.rank+1===i.rank);return '<div class="actionsbar">'+(bookClassCompatible(s.class,i.bookClass)?button('Apply to you','applyBook(\''+i.id+'\',\'self\')',!!s.battle||!applicableBook(i),'small primary'):'')+compatible.map(({a,k})=>button('Apply to '+esc(a.name),'applyBook(\''+i.id+'\','+k+')',!!s.battle||!applicableBook(i,a),'small')).join('')+'</div>'}return '<div class="actionsbar">'+ownedPets().filter(p=>p.class===i.bookClass&&p.rank+1===i.rank).map(p=>button('Apply to '+esc(p.name),'applyBook(\''+i.id+'\',\''+(p.class==='Elemental'?'elemental':'pet:'+p.id)+'\')',!!s.battle||!applicableBook(i,p),'small')).join('')+'</div>'};
itemStats=function(i){if(i.kind==='book'&&PET_BOOK_CLASSES.includes(i.bookClass))return '<span class="gold">'+esc(i.bookClass)+' progression · '+RANKS[i.rank]+' book</span><br>Unlocks levels '+(i.rank*10)+'–'+(i.rank*10+9)+' at level '+(i.rank*10-1)+'.<br>'+esc(i.spec)+' · '+petBookEffect(i.spec)+'<br>Copies: '+(i.qty||1);if(i.kind==='book')return previousItemStats8(i)+'<br><small>Compatible classes: '+esc(connectedBookClasses(i.bookClass).join(', '))+'</small>';return previousItemStats8(i)+(i.kind==='gear'&&i.equipped?'<br><small class="green">Worn · 0 carried kg</small>':'')};
function petProgress(p){return '<div class="section">'+progressText(p)+'<br><small>'+esc(p.class)+' family · XP '+p.levelXP+'/'+petNeed(p)+'</small>'+bar(p.levelXP,petNeed(p),'xp')+(p.bookHistory.length?'<small>'+p.bookHistory.map(h=>RANKS[h.grade]+' '+esc(h.spec)).join(' · ')+'</small>':'')+'</div>'}
function elementalProgress(p){return petProgress(p)}
petDisplay=function(p,active){let q=petSpecies(p);return '<div class="flex"><b>'+q.icon+' '+esc(p.name)+' '+potentialBadge(p)+'</b><span class="tag">'+(active===null?'Available':active?'Active':'Reserve')+'</span></div><p>'+q.desc+(p.path?' · '+PET_PATHS[p.path].name:'')+'</p><small>Attack '+petBaseDamage(p)+' · Defence '+petBaseDef(p)+' · +'+petCapacity(p)+' slots · +'+petCapacity(p)*2+' kg · '+(p.xp||0)+' bonds'+(mountReduction(p)?' · Mount saves '+mountReduction(p)+' steps':'')+'</small>'+petProgress(p)};
petEvolutionButtons=function(p){let cost=(p.rank+1)*5;if(p.path)return '<p class="muted">Path: '+PET_PATHS[p.path].name+' · Further progression requires class books.</p>';return '<div class="tile section"><b>Choose a permanent pet evolution path</b><p>Costs '+cost+' bonds. Grants specialization, not a level-cap unlock.</p>'+Object.entries(PET_PATHS).map(([k,q])=>'<div class="listrow"><b>'+q.name+'</b><small class="block">'+q.desc+'</small>'+button('Choose '+q.name,'evolvePetPath(\''+k+'\')',!!s.battle||(p.xp||0)<cost,'small')+'</div>').join('')+'</div>'};
evolvePetPath=function(k){let p=s.pet,cost=(p?.rank+1)*5;if(!p||p.path||!PET_PATHS[k]||s.battle||(p.xp||0)<cost)return;if(!confirm('Choose '+PET_PATHS[k].name+' permanently?'))return;p.path=k;p.xp-=cost;commit(p.name+' specialized as '+PET_PATHS[k].name+'.')};
evolvePet=function(){toast('Choose a path for specialization; apply a matching pet class book to lift the level cap.')};
beastInventory=function(){normalize();return shopHeader()+insightNotice()+'<div class="grid">'+s.marketStock.pets.map(o=>{let p=o.pet;return '<div class="tile merchant-card'+(o.sold?' sold':'')+'">'+petDisplay(p,null)+'<div class="section">'+button(o.sold?'Adopted':'Recruit · '+money(price(o.cost)),'purchasePet(\''+o.id+'\')',o.sold||s.gold<price(o.cost),'small')+'</div></div>'}).join('')+'</div>'};
function rareOffer(zone){let q=RARE_RECRUITS[zone],state=s.rareInn[zone];if(state.potential==null)state.potential=rollPotential();let potential=state.potential,level=Math.min(29,q.level,9+potential*10),rank=Math.floor(level/10);return {...q,potential,level,rank,cost:Math.round(60*(rank+1)**2+12*level)}}
innCard=function(a,rare=false){let q=rare?rareOffer(a.zone):a,sold=rare?!!s.rareInn[a.zone]?.recruited:a.sold;return '<div class="tile merchant-card'+(sold?' sold':'')+'"><div class="flex"><b>'+esc(q.name)+' '+potentialBadge(q)+'</b><span class="tag">'+(sold?'Recruited':rare?'Special':'Available')+'</span></div><p>'+esc(q.class||ROLE_CLASSES[q.role][0])+' · '+esc(q.role)+' · '+tierText(q)+'</p><small>'+esc(rare?q.trait+' · Special talent scales with training':INN_ROLE_FLAVOUR[q.role])+'</small><div class="section">'+button(sold?'Recruited':'Recruit · '+money(price(q.cost)),rare?'recruitInnRare('+a.zone+')':'recruitInn(\''+a.id+'\')',sold||s.gold<price(q.cost),'small primary')+'</div></div>'};
hireInn=function(a,rareZone=null){if(rareZone!==null)a=rareOffer(rareZone);if(s.location!=='town'||s.battle||s.dead||s.allies.some(x=>x.name===a.name)||!pay(price(a.cost)))return false;if(!allyAdd(a.name,a.role,a.potential,a.level,a.class||ROLE_CLASSES[a.role][0])){s.gold+=price(a.cost);return false}if(rareZone!==null)s.allies.at(-1).rareZone=rareZone;return true};
const previousRareData8=rareData;rareData=function(a){let q=previousRareData8(a);if(!q)return null;let factor=Math.min(1,(a.level+5)/30);return {...q,attack:Math.round((q.attack||0)*factor),def:Math.round((q.def||0)*factor),checkBonus:Math.round((q.checkBonus||0)*factor),heal:Math.round((q.heal||0)*factor)}};
const previousInn8=inn;inn=function(){return insightNotice()+previousInn8()};
const previousAllyPanel8=allyPanel;allyPanel=function(){return insightNotice()+previousAllyPanel8()};
const previousPetsPage8=petsPage;petsPage=function(){return previousPetsPage8().replace('<div class="content">','<div class="content">'+insightNotice())};
function migratePotential8(state){
 if(!state||state.v8Progression)return;
 state.v8Progression=true;state.potential=8;let oldOrigin=state.originRank??0;
 if(state.v6Progression&&state.originRoll&&oldOrigin>=2)state.attrs=state.attrs.map(n=>n-Math.floor(oldOrigin/2));
 state.originRank=8;
 for(let entry of Object.values(state.rareInn||{})){entry.potential??=rollPotential()}
 for(let a of state.allies||[]){a.rank=clamp(Math.max(a.rank||0,Math.floor((a.level||1)/10)),0,8);a.potential=Math.max(a.rank,rollPotential());a.v8Progression=true;a.insightRank??=-1}
 for(let p of [state.pet,...(state.petReserve||[])].filter(Boolean)){p.rank=clamp(p.rank||0,0,8);p.potential=Math.max(p.rank,rollPotential());p.level??=Math.max(1,p.rank*10);p.levelXP??=0;p.class=petClass(p);p.bookHistory??=[];p.v8Progression=true}
 if(state.elemental){let p=state.elemental,r=clamp(state.skills?.['Elemental Attunement']?.rank??0,0,8);Object.assign(p,{rank:r,potential:Math.max(r,rollPotential()),level:Math.max(1,r*10),levelXP:0,class:'Elemental',bookHistory:[],v8Progression:true,name:'Elemental familiar'})}
 state.regionalMarkets={};state.regionalInns={};state.marketStock=null;state.innStock=null;state.guildBookShops={}
}
const previousNormalize8=normalize;
normalize=function(){if(!s)return;migratePotential8(s);migratePotential8(s.resurrectionCheckpoint?.state);previousNormalize8();ensureElemental();for(let a of s.allies){a.potential??=Math.max(a.rank,rollPotential());a.insightRank??=-1}};

