'use strict';
const v2Normalize=normalize,v2Save=save,v2StartScreen=renderStart,v2Effect=effect,v2ItemStats=itemStats,v2ItemRow=itemRow,v2Price=price,v2Forge=forgeCosts,v2Critical=criticalBonus,v2Evade=evadeBonus,v2CheckMod=checkMod,v2ActiveEffect=activeEffect,v2BattleUI=battleUI,v2SelectSlot=selectSlot,v2Skills=skills;
const round1=n=>Math.round((Number(n)||0)*10)/10;
const fmt=n=>Number.isInteger(round1(n))?String(round1(n)):round1(n).toFixed(1);
const nativeTrait=()=>CLASS_BONUSES[s.class].attr;
const nativeGrowth=()=>round1(Math.max(0,s.level-1)*.2);
function rerollIdentity(){if(s)return;let d=origin();draft.class=d.class;draft.race=d.race;draft.rank=d.rank;renderStart(true)}
function rerollAttribute(i){if(s||!Number.isInteger(i)||i<0||i>=ATTR.length)return;draft.rolled[i]=rnd(4,8);renderStart(true)}
renderStart=function(creating=false){
 if(!creating&&Object.keys(saves).length){v2StartScreen(false);return}
 const c=CLASSES[draft.class],b=CLASS_BONUSES[draft.class];
 $('app').innerHTML='<div class="start"><div class="panel"><div class="hero city"><div class="eyebrow">Volume IV · The Ways of the Wanderer</div><h1>Chronicles of the Fallen Realm</h1><p>Forge the awakening that begins your story.</p></div><div class="content"><h2>Random awakening</h2><p class="muted">Reroll your identity or any individual baseline attribute until you are ready. Rerolls are available only before accepting your awakening.</p><div class="tile awakening"><div class="flex"><div><h2>'+c.icon+' '+esc(draft.class)+'</h2><p>'+esc(draft.race)+' · '+b.desc+'</p></div><span class="big-rank" style="color:'+COLORS[draft.rank]+'">'+RANKS[draft.rank]+'</span></div><small>Native trait: '+b.attr+' (+0.2 each level) · Affinity: '+b.trees.join(' / ')+'</small><div class="section">'+button('↻ Reroll class, race &amp; grade','rerollIdentity()',false,'primary')+'</div><small>Identity reroll preserves the individual stat rolls below.</small></div><label class="field">Character name<input maxlength="32" placeholder="Your name" value="'+esc(draft.name)+'" oninput="draft.name=this.value"></label><h3 class="section">Rolled attributes</h3><div class="grid">'+ATTR.map((a,i)=>'<div class="tile"><div class="flex"><small>'+a+(a===b.attr?' <span class="tag">Native</span>':'')+'</small><b>'+fmt(draft.rolled[i]+c.stats[i]+RACES[draft.race][i]+Math.floor(draft.rank/2))+'</b></div><small>Roll '+draft.rolled[i]+' · class +'+c.stats[i]+' · ancestry +'+RACES[draft.race][i]+(draft.rank>=2?' · grade +'+Math.floor(draft.rank/2):'')+'</small><div class="section">'+button('↻ Reroll '+a,'rerollAttribute('+i+')',false,'small ghost')+'</div></div>').join('')+'</div><div class="notice section">4 unspent attribute points · 1 unspent skill point · 1 innate class skill</div><p>Allocate your points after awakening from the Stats and Skills screens.</p><label class="field">Difficulty<select onchange="draftSet(\'preset\',this.value)">'+Object.keys(PRESETS).map(x=>'<option '+(draft.preset===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label><button class="primary" style="width:100%" onclick="start()">Accept awakening</button></div></div></div>'
};
navs.splice(0,navs.length,['Journey','⌖'],['Stats','◆'],['Skills','✦'],['Inventory','▣'],['Pets','🐾'],['Character','♙'],['Town','⌂'],['World','◈'],['Journal','☷'],['Settings','⚙']);
nav=function(mobile=false){return '<div class="'+(mobile?'bottomnav':'nav')+'">'+navs.map(([p,i])=>'<button class="'+(page===p?'active':'')+'" onclick="go(\''+p+'\')"><span>'+i+'</span> '+p+'</button>').join('')+'</div>'};
function petSpecies(p){return PET_SPECIES.find(x=>x.key===p?.species)||PET_SPECIES.find(x=>x.name===p?.name)||PET_SPECIES[0]}
function createPet(species,rank){const q=PET_SPECIES.find(x=>x.key===species)||PET_SPECIES[0];return {id:uid(),species:q.key,name:q.name,rank,carry:q.carry+rank*4,xp:0}}
function petBaseDamage(p){if(!p)return 0;const q=petSpecies(p);return Math.round((q.damage+2+p.rank*2+skill('Animal Kinship')+(CLASS_BONUSES[s.class].pet||0)+skill('Spirit Pact')*3+skill('Wild Bond')*3+skill('Beast Chorus')*3+skill('Companion Bond')*5)*(1+skill('Beast Chorus')*.03))}
function petBaseDef(p){return p?petSpecies(p).def+Math.floor(p.rank/2):0}
function elementalStats(){let r=skill('Elemental Attunement');if(!r||s.elemental?.active===false)return {rank:Math.max(0,r-1),damage:0,def:0,carry:0,crit:0};let e=ELEMENTALS[s.elemental?.type]||ELEMENTALS.Ember;return {rank:r-1,damage:e.damage+r*3+skill('Living Element')*4,def:e.def*r+skill('Living Element')*2,carry:e.carry*r,crit:e.crit*r}}
function petCapacity(p){return p?.carry||0}
function weaponScaleTerms(i){if(!i||i.type!=='Weapon')return [];if(i.key==='lute')return [['Charisma',.35]];if(i.key==='harp')return [['Charisma',.30],['Wisdom',.15]];if(i.key==='horn')return [['Charisma',.30],['Constitution',.15]];return [[WEAPON_TRAITS[i.key]||nativeTrait(),.25]]}
function weaponScaling(i,b){return weaponScaleTerms(i).reduce((x,[a,m])=>x+b[ATTR.indexOf(a)]*m,0)}
function weaponScaleText(i){return weaponScaleTerms(i).map(([a,m])=>a+' × '+m).join(' + ')}
stats=function(){
 const b=s.attrs.slice().map(Number),cb=CLASS_BONUSES[s.class];b[ATTR.indexOf(cb.attr)]+=nativeGrowth();
 let wp=0,arm=0,pack=0,carry=0,w=null;
 for(const i of s.inv.filter(i=>i.equipped&&i.kind==='gear')){b[i.aff]+=i.bonus||0;let v=equipValue(i);if(i.type==='Weapon'){w=i;wp+=v}if(i.type==='Armour')arm+=v;if(i.type==='Charm')b[6]+=v;if(i.type==='Backpack'){pack+=[10,20,35,50,80,120,250,500,2000][i.rank]+i.enh*3;carry+=[5,10,20,30,50,100,250,1000,10000][i.rank]+i.enh*2}}
 b[1]+=skill('Fleetfoot')*2+skill('Perfect Focus')*2;b[0]+=skill('Titan Heart')*2;b[6]+=skill('Perfect Focus')*2;
 const native=b[ATTR.indexOf(cb.attr)],element=elementalStats(),personalPet=petBaseDamage(s.pet),
 passAtk=(cb.atk||0)+skill('Weapon Mastery')*3+skill('Elemental Attunement')*4+skill('Master Enchanter')*2+skill('Battle Temper')*4+skill('Arcane Attunement')*5+skill('Runic Sharpening')*3+skill('Rune Etching')*2+skill('Virtuoso')*4,
 passDef=(cb.def||0)+skill('Bulwark')*3+skill('Command Aura')*2+skill('Master Enchanter')*2+skill('Unbroken Guard')*3+skill('Radiant Ward')*4+skill('Runic Sharpening')*2+skill('Last Bastion')*4+skill('Echo of Courage'),
 hp=Math.round(36+b[2]*4+s.level*5+skill('Resolve')*8+(cb.hp||0)+skill('Titan Heart')*15+skill('Spirit Pact')*10+skill('Sacred Oath')*12+skill('Oathkeeper')*12),
 mp=Math.round(15+b[3]*3+skill('Mana Well')*7+s.level*2+(cb.mana||0)+skill('Spell Ward')*12+skill('Inspiring Chorus')*4+skill('Arcane Reservoir')*10),
 nativeAtk=native*.85,weaponBonus=weaponScaling(w,b),
 atk=round1(3+wp+nativeAtk+weaponBonus+s.rank*2+passAtk),
 def=2+arm+Math.floor(b[2]/3)+skill('Iron Guard')*2+s.rank+passDef+partyDefense()+petBaseDef(s.pet)+element.def+weaponDefense(w),
 slots=10+pack+skill('Efficient Packing')*5+skill('Spatial Weave')*8+petCapacity(s.pet)+skill('Pathfinder')*6+skill('Pocket Realm')*18+element.carry,
 cap=Math.round((CLASSES[s.class].base+b[0]*1.5+carry+skill('Efficient Packing')*5+petCapacity(s.pet)*2+skill('Pathfinder')*8+skill('Pocket Realm')*25+element.carry*2)*s.settings.weight/100);
 return {b:b.map(round1),hp,mp,attack:atk,defense:Math.round(def),pet:personalPet+element.damage,animal:personalPet,element,slots,cap,weapon:wp,weaponItem:w,nativeAtk:round1(nativeAtk),weaponBonus:round1(weaponBonus),passAtk,rankAtk:s.rank*2}
};
function statsPage(){let t=stats(),native=nativeTrait(),grow=nativeGrowth();return panel('Attributes & combat','<div class="notice"><b>'+s.points+' unspent stat points</b><br>'+native+' is your class’s native trait. Every level gives +0.2 automatically, separately from the three allocated points.</div><div class="grid">'+ATTR.map((a,i)=>{let g=a===native?grow:0,bonus=round1(t.b[i]-s.attrs[i]-g);return '<div class="tile"><div class="flex"><div><small>'+a+(a===native?' <span class="tag">Native</span>':'')+'</small><h2>'+fmt(t.b[i])+'</h2></div>'+button('+1','allocate('+i+')',s.points<1||!!s.battle,'small primary')+'</div><small>Base '+fmt(s.attrs[i])+(g?' · growth +'+fmt(g):'')+(bonus?' · bonuses +'+fmt(bonus):'')+'</small></div>'}).join('')+'</div><h3 class="section">Calculated combat</h3><div class="grid">'+[['Attack',fmt(t.attack)],['Defence',t.defense],['Health',t.hp],['Mana',t.mp],['Pet damage',t.pet],['Ally support',partyAttack()],['Capacity',t.cap+' kg'],['Inventory slots',t.slots]].map(([n,v])=>'<div class="tile"><small>'+n+'</small><h2>'+v+'</h2></div>').join('')+'</div><h3 class="section">Attack breakdown</h3><div class="tile"><div class="flex"><b>Base attack</b><span>3</span></div><div class="flex"><span>Equipped weapon ('+esc(t.weaponItem?.name||'Unarmed')+')</span><b>'+t.weapon+'</b></div><div class="flex"><span>'+native+' × 0.85</span><b>'+fmt(t.nativeAtk)+'</b></div><div class="flex"><span>'+esc(weaponScaleText(t.weaponItem)||'No weapon affinity')+'</span><b>'+fmt(t.weaponBonus)+'</b></div><div class="flex"><span>Class grade</span><b>'+t.rankAtk+'</b></div><div class="flex"><span>Class and skill bonuses</span><b>'+fmt(t.passAtk)+'</b></div><hr><div class="flex"><b>Attack rating</b><h2>'+fmt(t.attack)+'</h2></div><p class="muted">Actual combat damage also uses the d20 roll, skill multiplier, pets, companions, enemy defence and difficulty.</p></div><h3 class="section">Stat checks</h3><div class="tile">'+ATTR.map(a=>'<div class="flex listrow"><span>'+a+'</span><b>+'+checkMod(a)+'</b></div>').join('')+'</div>','city','Character progression')};
character=function(){const t=stats(),b=CLASS_BONUSES[s.class];return panel(esc(s.name),'<div class="flex"><span>'+rtag(s.rank)+' '+esc(s.race)+' · '+esc(s.branch||s.class)+'</span><b>Level '+s.level+'</b></div><div class="tile section"><h3>Class affinity</h3><p>'+b.desc+'</p><small>Native trait: '+b.attr+' · Grade at awakening '+RANKS[s.originRank]+' · Affinity '+b.trees.join(' / ')+'</small><div class="actionsbar">'+button('Stats ('+s.points+' points)','go(\'Stats\')',false,'primary small')+button('Skills ('+s.sp+' points)','go(\'Skills\')',false,'small')+'</div></div><h3 class="section">Class evolution</h3><p class="muted">Advance at level '+(s.rank<8?3+s.rank*3:'MAX')+' and '+(s.rank<8?2+s.rank*2:'MAX')+' victories.</p><div class="grid">'+CLASSES[s.class].tree.map(n=>'<div class="tile"><b>'+esc(n)+'</b><p>'+rtag(Math.min(8,s.rank+1))+' Next rank</p>'+button(s.branch===n?'Evolve '+n:'Choose '+n,'evolve(\''+n+'\')',s.rank>=8||s.level<3+s.rank*3||s.kills<2+s.rank*2||!!s.battle,'small')+'</div>').join('')+'</div><h3 class="section">Party and companions</h3><p>Active party support: +'+partyAttack()+' attack · +'+partyDefense()+' defence.</p>'+button('Manage allies','go(\'Town\');sub=\'Companions\';render()',false,'primary')+s.allies.map(a=>'<div class="tile section">'+rtag(a.rank)+' <b>'+esc(a.name)+'</b><p>'+a.role+' · Level '+a.level+' · '+(a.active?'Active · +'+allyAttack(a)+' damage':'Reserve')+'</p></div>').join('')+'<h3 class="section">Pets & familiar</h3><p>'+fmt(t.pet)+' total pet damage · '+(s.pet?esc(s.pet.name):'No animal active')+(skill('Elemental Attunement')?' · '+(s.elemental?.active===false?'Elemental dismissed':'Elemental familiar'):'')+'</p>'+button('Open Pets','go(\'Pets\')',false,'small'),'city','Character sheet')};
itemStats=function(i){let text=v2ItemStats(i);if(i.kind==='gear'&&i.type==='Weapon')text+=' · Native trait × 0.85 + '+weaponScaleText(i);if(i.kind==='potion')text+=' · Restores '+Math.min(100,50+skill('Elixir Lore')*5)+'% max health';return text};
itemRow=function(i,where){let h=v2ItemRow(i,where);if(where==='Carried'&&i.type==='Weapon'&&!i.equipped){const curr=s.inv.find(x=>x.equipped&&x.type==='Weapon');let before=stats().attack;if(curr)curr.equipped=false;i.equipped=true;let delta=round1(stats().attack-before);i.equipped=false;if(curr)curr.equipped=true;let msg='<div class="'+(delta>=0?'green':'red')+' muted">'+(delta>=0?'+':'')+fmt(delta)+' calculated attack if equipped</div>';h=h.replace(/<div class="(?:green|red) muted">[^<]*<\/div>/,msg);if(!curr)h=h.replace('<div class="actions">',msg+'<div class="actions">')}return h};
function milestoneCount(){return QUESTS.filter(q=>!!s.flags?.[q.flag]).length+Object.values(s.dungeonHistory||{}).reduce((a,b)=>a+Number(b||0),0)}
function marketTier(){return clamp(Math.max(s.rank,Math.floor((s.level-1)/5)),0,8)}
function stockRank(t,first=false){let p=rnd(1,100);if(first)return rnd(0,Math.min(2,t+1));if(p<=22)return clamp(t-rnd(1,2),0,8);if(p<=66)return clamp(t+rnd(0,1),0,8);if(p<=94)return clamp(t+2,0,8);return clamp(t+rnd(3,4),0,8)}
function marketMake(){let t=marketTier(),keys=Object.keys(GEAR),goods=[];let pref=s.class==='Bard'?choose(['lute','harp','horn']):CLASSES[s.class].weapon;let fixed=[pref,'armour','pack','charm',s.class==='Bard'?choose(['lute','harp','horn'].filter(k=>k!==pref)):pref];for(let i=0;i<10;i++){let key=fixed[i]||choose(keys.filter(k=>!V4_WEAPONS[k]?.rare||rnd(1,100)<=12)),r=stockRank(t,i===2);if(i===4)r=clamp(t+rnd(0,2),0,8);if(i===1&&r===goods[0]?.item.rank)r=clamp(r+(r===8?-1:1),0,8);let item=gear(key,r,true);if(['lute','harp','horn'].includes(key)&&rnd(1,100)<=65)item.aff=5;if(rnd(1,100)<=14)item.enh=rnd(1,3);goods.push({id:uid(),item,cost:Math.round((r+1)**2*37+(key==='pack'?15:0)+item.enh*18),sold:false})}
 goods.push({id:uid(),item:potion(3),cost:24,sold:false},{id:uid(),item:mat(Math.min(8,t),rnd(2,5)),cost:15*(t+1)**2,sold:false});
 let petStock=[],pool=[...PET_SPECIES];for(let i=0;i<5;i++){let ix=rnd(0,pool.length-1),q=pool.splice(ix,1)[0],r=stockRank(t,i===0),pet=createPet(q.key,r);petStock.push({id:uid(),pet,cost:Math.round(65*(r+1)**2+q.damage*7+q.carry*2),sold:false})}
 s.marketStock={generation:(s.marketStock?.generation||0)+1,at:milestoneCount(),day:s.day,items:goods,pets:petStock};return s.marketStock
}
function syncMarket(){if(!s.marketStock||!Array.isArray(s.marketStock.items)||!Array.isArray(s.marketStock.pets)){marketMake();return}let n=milestoneCount();if(n>s.marketStock.at){marketMake();log('SYSTEM: Quest or dungeon completed · market and beast tamer stock refreshed.')}else if(n<s.marketStock.at)s.marketStock.at=n}
normalize=function(){if(!s)return;v2Normalize();s.petReserve??=[];s.dismissedAllies??=[];if(s.pet){s.pet.id??=uid();s.pet.species??=petSpecies(s.pet).key;s.pet.xp??=0;s.pet.carry??=petSpecies(s.pet).carry+s.pet.rank*4;}for(const p of s.petReserve){p.id??=uid();p.species??=petSpecies(p).key;p.xp??=0}if(skill('Elemental Attunement')>0&&!s.elemental)s.elemental={type:'Ember',active:true};syncMarket()};
save=function(){if(s)normalize();v2Save()};
selectSlot=function(n){v2SelectSlot(n);if(s)save()};
function shopHeader(){return '<div class="notice"><b>Stock rotation '+s.marketStock.generation+'</b> · delivered Day '+s.marketStock.day+'<br><small>New items and pets arrive after each completed quest or dungeon. Sold goods stay sold until the next delivery.</small></div>'}
market=function(){normalize();let items=s.marketStock.items;return shopHeader()+'<div class="grid">'+items.map(o=>{let i=o.item,p=price(o.cost),label=i.kind==='gear'?i.name:i.name+' ×'+(i.qty||1);return '<div class="tile merchant-card'+(o.sold?' sold':'')+'"><div class="flex"><b>'+rtag(i.rank)+' '+esc(label)+'</b>'+(o.sold?'<span class="tag">Sold</span>':'')+'</div><p>'+itemStats(i)+'</p>'+button(o.sold?'Sold':'Buy · '+money(p),'purchaseMarket(\''+o.id+'\')',o.sold||s.gold<p,'small')+'</div>'}).join('')+'</div>'};
function purchaseMarket(id){if(s.location!=='town'||s.battle)return;let o=s.marketStock.items.find(x=>x.id===id);if(!o||o.sold)return;let p=price(o.cost);if(s.gold<p){toast('Not enough gold.');return}let i=copy(o.item);if(!add(i)){toast('Not enough carrying capacity.');return}s.gold-=p;o.sold=true;commit('Purchased '+i.name+'.')}
function petDisplay(p,active){let q=petSpecies(p);return '<div class="flex"><b>'+q.icon+' '+rtag(p.rank)+' '+esc(p.name)+(p.path?' · '+PET_PATHS[p.path].name:'')+'</b><span class="tag">'+(active?'Active':'Reserve')+'</span></div><p>'+q.desc+'</p><small>Attack support '+petBaseDamage(p)+' · Defence '+petBaseDef(p)+' · +'+petCapacity(p)+' slots · +'+petCapacity(p)*2+' kg · '+(p.xp||0)+' bonds</small>'}
function addPet(p){if(!s.pet)s.pet=p;else s.petReserve.push(p)}
function purchasePet(id){if(s.location!=='town'||s.battle)return;let o=s.marketStock.pets.find(x=>x.id===id);if(!o||o.sold)return;let p=price(o.cost);if(!pay(p))return;addPet(copy(o.pet));o.sold=true;s.flags.pet=true;commit(o.pet.name+' joined your collection.')}
function beastInventory(){normalize();return shopHeader()+'<div class="grid">'+s.marketStock.pets.map(o=>{const p=o.pet,q=petSpecies(p);return '<div class="tile merchant-card'+(o.sold?' sold':'')+'"><div class="flex"><b>'+q.icon+' '+rtag(p.rank)+' '+esc(p.name)+'</b>'+(o.sold?'<span class="tag">Adopted</span>':'')+'</div><p>'+q.desc+'</p><small>Attack '+petBaseDamage(p)+' · Defence '+petBaseDef(p)+' · '+p.carry+' slots</small><div class="section">'+button(o.sold?'Adopted':'Recruit · '+money(price(o.cost)),'purchasePet(\''+o.id+'\')',o.sold||s.gold<price(o.cost),'small')+'</div></div>'}).join('')+'</div><div class="section">'+button('Manage your pets','go(\'Pets\')',false,'primary')+'</div>'}
beasts=function(){return '<p>Adopt animals and constructs with different ranks, combat roles and storage capacity. A newly purchased pet is placed in reserve if you already have an active animal.</p>'+beastInventory()};
function petsPage(){normalize();const e=elementalStats(),el=s.elemental;return panel('Pets & familiars','<div class="notice">One active animal and one independent elemental familiar may accompany you. Reserve pets retain their grade and bonds. Active animals earn bonds after battle.</div><h3>Active companion</h3>'+(s.pet?'<div class="tile section">'+petDisplay(s.pet,true)+petEvolutionButtons(s.pet)+'<div class="actionsbar">'+button('Send to reserve','reserveActivePet()',!!s.battle,'small')+'</div></div>':'<p>No animal active. Recruit or activate a reserve pet.</p>')+'<h3 class="section">Elemental familiar</h3>'+(el&&skill('Elemental Attunement')?'<div class="tile"><div class="flex"><b>'+ELEMENTALS[el.type].icon+' '+rtag(e.rank)+' '+el.type+' Elemental</b><span class="tag">'+(el.active?'Summoned':'Dismissed')+'</span></div><p>'+ELEMENTALS[el.type].desc+' · '+e.damage+' damage · '+e.def+' defence · '+e.carry+' slots</p><small>Automatically unlocked and ranked with Elemental Attunement. Does not consume the animal slot.</small><div class="actionsbar">'+Object.keys(ELEMENTALS).map(k=>button(ELEMENTALS[k].icon+' '+k,'setElemental(\''+k+'\')',!!s.battle||el.type===k,'small')).join('')+'</div>'+button(el.active?'Dismiss familiar':'Summon familiar','toggleElemental()',!!s.battle,'small')+'</div>':'<div class="tile"><p>Learn Elemental Attunement in Arcana to summon this familiar.</p>'+button('Open Arcana skills','go(\'Skills\');sub=\'Arcana\';render()',false,'small')+'</div>')+'<h3 class="section">Animal reserve ('+s.petReserve.length+')</h3>'+s.petReserve.map((p,i)=>'<div class="tile section">'+petDisplay(p,false)+'<div class="actionsbar">'+button('Activate','activatePet('+i+')',!!s.battle,'small primary')+button('Release','releasePet('+i+')',!!s.battle,'small danger')+'</div></div>').join('')+(!s.petReserve.length?'<p class="muted">No reserve animals.</p>':'')+'<h3 class="section">Beast tamer</h3>'+(s.location==='town'&&!s.battle?beastInventory():button('Return to town to browse','returnTown()',!!s.battle,'small')),'forest','Companion collection')};
function petSwapCheck(old,pet){s.pet=pet;if(used()>stats().slots||loadWeight()>stats().cap){s.pet=old;toast('Too much carried equipment to change companions. Store or sell items first.');return false}return true}
function activatePet(i){if(s.battle||!s.petReserve[i])return;let old=s.pet,pet=s.petReserve[i];if(!petSwapCheck(old,pet))return;s.petReserve.splice(i,1);if(old)s.petReserve.push(old);commit(pet.name+' activated.')}
function reserveActivePet(){if(!s.pet||s.battle)return;let old=s.pet;if(!petSwapCheck(old,null))return;s.petReserve.push(old);commit(old.name+' sent to reserve.')}
function releasePet(i){let p=s.petReserve[i];if(!p||s.battle||!confirm('Release '+p.name+' permanently?'))return;s.petReserve.splice(i,1);commit(p.name+' released.')}
function setElemental(k){if(!s.elemental||!ELEMENTALS[k]||s.battle)return;let prev=s.elemental.type;s.elemental.type=k;if(used()>stats().slots||loadWeight()>stats().cap){s.elemental.type=prev;toast('Free carrying space before changing your elemental.');return}commit(k+' elemental selected.')}
function toggleElemental(){if(!s.elemental||s.battle)return;let a=s.elemental.active;s.elemental.active=!a;if(used()>stats().slots||loadWeight()>stats().cap){s.elemental.active=a;toast('Free carrying space before dismissing this familiar.');return}commit(s.elemental.active?'Elemental summoned.':'Elemental dismissed.')}
effect=function(e){if(e==='wolf'){if(!s.flags.petWolf&&!s.pet?.name?.includes('Briar Wolf')&&!s.petReserve?.some(p=>p.name==='Briar Wolf')){s.petReserve??=[];addPet(createPet('wolf',0));mark('petWolf');mark('pet');log('SYSTEM: Briar Wolf bonded to you.')}return}v2Effect(e)};
function dismissAlly(i){if(s.battle)return;let a=s.allies[i];if(!a||!confirm('Dismiss '+a.name+' from your party? Their gifted equipment will be returned to you.'))return;for(const item of Object.values(a.gear||{})){if(!item)continue;item.equipped=false;if(!add(item))s.pending.push(item)}s.allies.splice(i,1);s.dismissedAllies.push({name:a.name,day:s.day});commit(a.name+' has left the company. Their equipment was returned.')}
price=function(n){return Math.round(v2Price(n)*Math.max(.6,1-skill('Artisan Pact')*.02))};
forgeCosts=function(i,asc=false){let c=v2Forge(i,asc);c.chance=clamp(c.chance+skill('Rune Etching')*3+skill('Reinforced Runes')*4,0,100);return c};
const v2PartyAttack=partyAttack;partyAttack=function(){return v2PartyAttack()+partyActive().length*(skill('Echo of Courage')*2+skill('Virtuoso')*2)};
criticalBonus=function(){return v2Critical()+elementalStats().crit};
evadeBonus=function(){return v2Evade()+skill('Smoke Veil')};
checkMod=function(a){return v2CheckMod(a)+(['Dexterity','Wisdom','Luck'].includes(a)?skill('Treasure Trail'):0)+(['Dexterity','Wisdom'].includes(a)?skill('Wild Trail'):0)};
function skillMana(n){return SKILL_INFO[n]?.mana||5}
const v2EvolvePet=evolvePet;evolvePet=function(){if(!s.battle)v2EvolvePet()};

function timed(e,k,turns,power){e.effects??={};let old=e.effects[k];e.effects[k]={turns:Math.max(turns,old?.turns||0),power:Math.max(power,old?.power||0)}}
activeEffect=function(n,t){
 const x=v2ActiveEffect(n,t),e=s.battle,r=skill(n),a=t.b;
 x.extra=0;
 const set=(k,turns,power)=>timed(e,k,turns,power);
 switch(n){
 case 'Shield Bash':x.guard=true;x.mul=.85;x.extra=a[2]*.55+r*2;break;
 case 'Executioner':x.mul=e.hp/e.max<=.35?1.8:1.05;break;
 case 'Spellblade':x.pierce=.55;x.extra=a[3]*.6+r*3;break;
 case 'Blood Price':s.hp=Math.max(1,s.hp-Math.round(t.hp*.1));x.mul=1.5;e.log.push('Blood Price consumes health.');break;
 case 'Venom Edge':x.mul=.88;set('Poison',3,3+r*3);break;
 case 'Feint':x.pierce=.45;x.guard=true;x.mul=.85;break;
 case 'Shadow Hex':x.mul=.9;set('Poison',3,5+r*3);set('Weakness',2,.7);break;
 case 'Fire Lance':x.mul=1;set('Burn',3,3+r*4);break;
 case 'Frost Bind':x.mul=.95;set('Weakness',2,.6);break;
 case 'Lifeweave':x.mul=.7;s.hp=Math.min(t.hp,s.hp+Math.round(a[4]+r*10));s.mp=Math.min(t.mp,s.mp+8+r*2);break;
 case 'Storm Conduit':x.mul=1.45;x.pierce=.5;break;
 case 'Dissonant Note':x.mul=.95;x.extra=a[5]*.7+r*2;set('Weakness',1,.7);break;
 case 'Battle Hymn':x.mul=.85;set('Party boost',2,1.3+r*.1);break;
 case 'Healing Refrain':x.mul=.7;s.hp=Math.min(t.hp,s.hp+Math.round(a[5]*.7+r*6));set('Regeneration',2,Math.round(a[5]*.35+r*4));break;
 case 'War Cry':x.mul=1.1;set('Party boost',2,1.35+r*.1);break;
 case 'Piercing Arrow':x.mul=1.2;x.pierce=.7;x.extra=a[1]*.3;break;
 case 'Meteor Shard':x.mul=1.2;set('Burn',3,6+r*5);break;
 case 'Backstab':x.mul=e.hp/e.max<=.5?1.75:1.15;break;
 case 'Holy Lance':x.extra=a[2]*.6;s.hp=Math.min(t.hp,s.hp+Math.round(a[2]*.6+r*6));break;
 case 'Pack Rush':x.mul=1.1;set('Pet boost',2,1.5+r*.15);break;
 case 'Sonic Crescendo':x.extra=a[5]*.8+r*3;set('Party boost',2,1.35+r*.1);break;
 case 'Construct Burst':x.extra=a[3]*.45+r*2;set('Weakness',2,.65);break;
 }
 return x
};
function effectPower(e,k,fallback=0){return e.effects?.[k]?.power??fallback}
function potionHeal(t){return Math.round(t.hp*Math.min(1,.5+skill('Elixir Lore')*.05))}
act=function(action){
 const e=s.battle;if(!e||s.dead)return;const t=stats(),roll=rnd(1,20);let guard=false;
 if(action==='Flee'){if(check('Dexterity',10)){returnTown();return}e.log.push('Escape failed.')}
 else if(action==='Potion'){const p=s.inv.find(i=>i.kind==='potion'&&i.qty>0);if(!p)return;p.qty--;if(!p.qty)s.inv.splice(s.inv.indexOf(p),1);let old=s.hp;s.hp=Math.min(t.hp,s.hp+potionHeal(t));e.log.push('Healing draught restores '+(s.hp-old)+' HP.');mastery('Elixir Lore',1)}
 else if(action==='Guard'){guard=true;s.mp=Math.min(t.mp,s.mp+4);e.log.push('You brace and recover 4 mana.');mastery('Iron Guard',1)}
 else{
 let mul=1,pierce=0,extra=0;
 if(action!=='Attack'){if(!s.skills[action]||!Object.values(TREES).flat().some(a=>a[0]===action&&a[1]==='Active')||s.mp<skillMana(action))return;s.mp-=skillMana(action);mul=1.5+skill(action)*.18+classAffinity(action)*.25;mastery(action,2);const a=activeEffect(action,t);mul*=a.mul;pierce=a.pierce;guard=a.guard;extra=a.extra||0}
 const wfx=weaponCombat(t.weaponItem,e,roll);mul*=wfx.mult;pierce=1-(1-pierce)*(1-wfx.pierce);const crit=roll>=Math.max(9,20-Math.floor(t.b[6]/5)-(action==='Quickshot'?2:0)-criticalBonus()-wfx.crit);e.attackGuard=wfx.guard;
 let dmg=Math.max(1,Math.round(((t.attack*mul+extra)*(.8+roll/40)*(crit?1.7:1)+t.pet*effectPower(e,'Pet boost',1)*wfx.pet+partyAttack()*effectPower(e,'Party boost',1)*wfx.party-e.def*(1-pierce))*s.settings.damage/100));
 if(roll===1)dmg=Math.max(1,Math.round(dmg*.25));let dealt=Math.min(dmg,e.hp);e.hp=Math.max(0,e.hp-dmg);e.log.push(action+' · d20 '+roll+' · '+dmg+' damage'+(crit?' (critical)':'')+(wfx.notes.length?' · '+wfx.notes.join(', '):''));if(wfx.mana)s.mp=Math.min(t.mp,s.mp+wfx.mana);if(wfx.heal||wfx.lifesteal)s.hp=Math.min(t.hp,s.hp+wfx.heal+Math.round(dealt*wfx.lifesteal));
 if(action==='Attack')mastery(Object.keys(s.skills).find(n=>['Power Strike','Quickshot','Arcane Burst','Rally'].includes(n)),1)
 }
 for(const k of ['Poison','Burn'])if(e.hp>0&&effectPower(e,k)){let d=Math.max(1,Math.round(effectPower(e,k)*s.settings.damage/100));e.hp=Math.max(0,e.hp-d);e.log.push(k+' · '+d+' damage.')}
 if(effectPower(e,'Regeneration')){let old=s.hp;s.hp=Math.min(t.hp,s.hp+effectPower(e,'Regeneration'));if(s.hp>old)e.log.push('Regeneration · '+(s.hp-old)+' HP.')}
 if(e.hp<=0){victory(e);return}
 const er=rnd(1,20),hit=er<=1+evadeBonus()+(weaponProfile(t.weaponItem).evade||0)?0:Math.max(1,Math.round((e.atk*(.75+er/40)*effectPower(e,'Weakness',1)-t.defense*.65)*(guard?.35:1)*(1-(e.attackGuard||0))));e.attackGuard=0;
 s.hp=Math.max(0,s.hp-hit);e.log.push(e.name+' · d20 '+er+' · '+hit+' damage');e.round++;
 for(const k of Object.keys(e.effects||{}))if(--e.effects[k].turns<=0)delete e.effects[k];
 if(s.hp<=0){s.battle=null;if(s.dungeon){log('Dungeon expedition failed at stage '+(s.dungeon.stage+1)+'.');s.dungeon=null;}if(s.settings.death){s.dead=true;log('Your Ironman chronicle has ended.')}else{s.gold=Math.max(0,s.gold-Math.floor(s.gold*.1));s.location='town';s.hp=Math.round(t.hp*.5);s.mp=Math.round(t.mp*.5);log('Defeated. Rescued by travellers; lost 10% of carried gold.')}commit();return}
 commit()
};
drink=function(id){if(s.battle)return;const i=s.inv.find(x=>x.id===id&&x.kind==='potion');if(i){let t=stats();s.hp=Math.min(t.hp,s.hp+potionHeal(t));if(!--i.qty)s.inv.splice(s.inv.indexOf(i),1);mastery('Elixir Lore',1);commit('Health restored.')}};
battleUI=function(){let h=v2BattleUI(),fx=Object.entries(s.battle?.effects||{});if(fx.length)h=h.replace('<h3 class="section">Your turn</h3>','<div class="effects section">'+fx.map(([k,v])=>'<span class="tag">'+k+' · '+v.turns+' turn'+(v.turns!==1?'s':'')+'</span>').join('')+'</div><h3 class="section">Your turn</h3>');return h};

