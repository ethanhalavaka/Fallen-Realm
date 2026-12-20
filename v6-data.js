// Grade bands, hybrid classes, and class-book signature families.
const REGION_GRADES={ashen:[0,0],flint:[1,2],verdant:[1,2],vhalor:[3,4],merrow:[5,6],solmere:[7,8]};
const DUNGEON_GRADES=[0,1,0,3,2,7,6,7,8,1,2,1,2,0,0,1,1,2,3,3,4,5,5,6,7,7,8];
for(let i=0;i<DUNGEONS.length;i++)DUNGEONS[i].rank=DUNGEON_GRADES[i];
// Update regional bounty rewards to the revised difficulty grades.
for(const q of QUESTS){if(q.flag?.startsWith('regionalClear')){let i=Number(q.flag.slice('regionalClear'.length)),r=DUNGEONS[i].rank;q.rank=r;q.reward=65*(r+1);q.xp=45*(r+1)}}
const HYBRID_PARENTS={
 'Magic Swordsman':['Warrior','Mage'],Hunter:['Ranger','Beastmaster'],Weaponsmaster:['Warrior','Ranger'],Fencer:['Rogue','Bard'],Berserker:['Warrior','Rogue'],Druid:['Mage','Beastmaster']
};
const HYBRIDS={
 'Magic Swordsman':{icon:'⚔',base:30,stats:[3,1,1,4,0,0,0],weapon:'blade',attr:'Intelligence',trees:['Might','Arcana'],atk:2,mana:8,desc:'Sword mastery fused with mana and arcane strikes.',innate:'Arcane Burst',role:'Arcanist'},
 Hunter:{icon:'🏹',base:34,stats:[1,4,1,0,3,0,0],weapon:'bow',attr:'Dexterity',trees:['Finesse','Presence'],crit:1,pet:3,check:2,desc:'Archer and beastmaster: precision, tracking and strong animal partners.',innate:'Quickshot',role:'Scout'},
 Weaponsmaster:{icon:'⚒',base:40,stats:[3,3,2,0,0,0,1],weapon:'spear',attr:'Strength',trees:['Might','Finesse','Craft'],atk:3,desc:'Trained in every weapon family, regardless of class restrictions.',innate:'Power Strike',role:'Guardian'},
 Fencer:{icon:'🗡',base:26,stats:[0,4,1,0,0,4,0],weapon:'rapier',attr:'Charisma',trees:['Finesse','Presence'],crit:2,evade:1,check:2,desc:'Charismatic duelist with precision swordplay and party leadership.',innate:'Quickshot',role:'Diplomat'},
 Berserker:{icon:'🪓',base:42,stats:[5,1,3,0,0,0,0],weapon:'axe',attr:'Strength',trees:['Might','Finesse'],atk:5,hp:8,desc:'Rage, high health and punishing attacks with heavy weapons.',innate:'Power Strike',role:'Guardian'},
 Druid:{icon:'❧',base:28,stats:[0,1,1,2,5,0,0],weapon:'staff',attr:'Wisdom',trees:['Arcana','Presence'],mana:8,pet:2,check:2,desc:'Nature magic, animal bonds and restorative spells.',innate:'Arcane Burst',role:'Healer'}
};
for(const [c,h] of Object.entries(HYBRIDS)){
 CLASSES[c]={icon:h.icon,base:h.base,stats:h.stats,weapon:h.weapon,desc:h.desc,tree:[]};CLASS_BONUSES[c]={...h};CLASS_ROLES[c]=h.role;ROLE_CLASSES[h.role].push(c);
}
TOWNS[0].classes.push('Weaponsmaster','Fencer');TOWNS[1].classes.push('Berserker','Weaponsmaster');TOWNS[2].classes.push('Hunter','Druid');TOWNS[3].classes.push('Magic Swordsman','Fencer');TOWNS[4].classes.push('Hunter','Fencer');TOWNS[5].classes.push('Magic Swordsman','Berserker','Druid');
CLASS_EVENTS.push(
 {cls:'Magic Swordsman',title:'Twin rune blades',text:'An enchanted barrier must be cut physically and magically at the same instant.',stat:'Intelligence'},
 {cls:'Hunter',title:'The doubled trail',text:'The tracks divide into animal and humanoid routes; a hunter can decode both.',stat:'Dexterity'},
 {cls:'Weaponsmaster',title:'Ancient weapons rack',text:'A weaponsmaster recognises the counterweight mechanism hidden among unfamiliar weapons.',stat:'Strength'},
 {cls:'Fencer',title:'The duelist’s crossing',text:'A guardian demands the formal salute of an old fencing school.',stat:'Charisma'},
 {cls:'Berserker',title:'Siege rubble',text:'A berserker can use controlled rage to move the collapsed stone.',stat:'Strength'},
 {cls:'Druid',title:'The wounded grove',text:'A druid recognises the living roots and can calm the ancient wood.',stat:'Wisdom'}
);
let crucible=DUNGEONS.find(d=>d.name==='Sevenfold Crucible');if(crucible)crucible.classes=Object.keys(CLASSES);
// A book family provides a new technique at every grade. All earlier techniques persist.
const BOOK_FAMILIES={
 Warrior:[['Vanguard','Shieldbreaker','guard'],['Blade Knight','Steel Tempest','pierce'],['Warlord','Battle Command','party']],
 Ranger:[['Sharpshooter','Hawkshot','pierce'],['Pathfinder','Windstep','guard'],['Storm Archer','Storm Arrow','shock']],
 Mage:[['Fire Mage','Inferno','burn'],['Earth Mage','Stone Aegis','guard'],['Frost Mage','Glacial Bind','frost'],['Necromancer','Soul Tether','necro']],
 Rogue:[['Shadowblade','Nightstrike','execute'],['Venomblade','Venom Spiral','poison'],['Trickster','Mirror Feint','guard']],
 Paladin:[['Templar','Judgment Light','pierce'],['Lightwarden','Sacred Renewal','heal'],['Dawnbringer','Radiant Banner','party']],
 Beastmaster:[['Packlord','Alpha Command','pet'],['Spirit Caller','Spirit Surge','shock'],['Beast Warden','Wild Renewal','heal']],
 Bard:[['War Singer','March of Valor','party'],['Lorekeeper','Ancient Chorus','mana'],['Diplomat','Restoring Verse','heal']],
 Artificer:[['Runesmith','Rune Discharge','pierce'],['Alchemist','Caustic Formula','poison'],['Inventor','Clockwork Shock','shock']],
 'Magic Swordsman':[['Flame Blademage','Flame Edge','burn'],['Runeblade','Runic Slice','pierce'],['Spellguard','Arcane Aegis','guard'],['Soulblade','Soul Sever','necro']],
 Hunter:[['Beast Archer','Packshot','pet'],['Feral Stalker','Predator Arrow','execute'],['Spirit Hunter','Spirit Volley','shock']],
 Weaponsmaster:[['Arsenal Lord','Arsenal Sweep','pierce'],['Guardian Master','Aegis Counter','guard'],['Tactician','Weapon Formation','party']],
 Fencer:[['Duelist','Perfect Riposte','guard'],['Singing Blade','Duelling Anthem','party'],['Royal Fencer','Final Flourish','execute']],
 Berserker:[['Bloodrager','Rage Cleave','rage'],['Dread Reaver','Reaver Strike','execute'],['Iron Frenzy','Iron Rage','guard']],
 Druid:[['Wildspeaker','Wild Surge','pet'],['Grove Keeper','Living Renewal','heal'],['Storm Druid','Tempest Seed','shock'],['Earth Shaper','Root Bastion','guard']]
};
const BOOK_EFFECTS={
 guard:'Powerful protective strike; reduces the next retaliation.',
 pierce:'Attack with high armour penetration.',
 party:'Strengthen active allies for two attacking turns.',
 shock:'Lightning strike with armour penetration and weakened enemy attacks.',
 burn:'Fire attack with damage over time.',
 frost:'Ice strike that weakens the next two enemy attacks.',
 necro:'Soul damage and life recovery; unlocks the ability to reanimate eligible defeated targets.',
 execute:'Devastating attack against enemies below 35% health.',
 poison:'Poison damage over three turns.',
 heal:'Restore health and regenerate additional health.',
 pet:'Empower active pets for two attacking turns.',
 mana:'Inflict damage and recover mana.',
 rage:'Sacrifice some health for a greatly empowered strike.'
};
const GUILD_BRANCHES={
 Warrior:['Guild Marshal','Guild Marshal Strike','party'],Ranger:['Guild Warden','Guild Warden Shot','pierce'],Mage:['Guild Arcanist','Guild Star Seal','shock'],Rogue:['Guild Agent','Guild Agent Riposte','guard'],Paladin:['Guild Justiciar','Guild Oath Seal','heal'],Beastmaster:['Guild Beastkeeper','Guild Pack Seal','pet'],Bard:['Guild Herald','Guild Herald Chorus','party'],Artificer:['Guild Engineer','Guild Engine Rune','shock'],'Magic Swordsman':['Guild Spellsword','Guild Arcane Edge','pierce'],Hunter:['Guild Tracker','Guild Tracker Volley','pet'],Weaponsmaster:['Guild Armsmaster','Guild Arsenal Seal','pierce'],Fencer:['Guild Duelist','Guild Duelling Seal','guard'],Berserker:['Guild Breaker','Guild Breaker Rage','rage'],Druid:['Guild Grovekeeper','Guild Grove Seal','heal']};
for(const [c,b] of Object.entries(GUILD_BRANCHES))BOOK_FAMILIES[c].push(b);
const GUILD_PETS=[
 {key:'guildhound',name:'Guild Hound',icon:'🐕',desc:'A trained guild companion.',damage:6,carry:8,def:1,guildOnly:true,tier:0,towns:['ashen','flint','verdant']},
 {key:'guildelk',name:'Silverhart Elk',icon:'🦌',desc:'An exclusive road mount of the Silver guild.',damage:5,carry:20,def:2,guildOnly:true,tier:1,towns:['flint','verdant','vhalor']},
 {key:'guildwyvern',name:'Golden Wyvern',icon:'🐉',desc:'An elite aerial guild mount.',damage:11,carry:14,def:3,guildOnly:true,tier:2,towns:['vhalor','merrow','solmere']},
 {key:'guildsphinx',name:'Platinum Sphinx',icon:'◆',desc:'A rare intelligent guild mount.',damage:12,carry:18,def:5,guildOnly:true,tier:3,towns:['merrow','solmere']}
];
PET_SPECIES.push(...GUILD_PETS);MOUNT_SPECIES.add('guildelk');MOUNT_SPECIES.add('guildwyvern');MOUNT_SPECIES.add('guildsphinx');
const GUILD_TIERS=['Bronze','Silver','Gold','Platinum'],GUILD_TIER_POINTS=[0,10,25,50];
const BOOK_SIGNATURES={};
for(const [cls,branches] of Object.entries(BOOK_FAMILIES)){
 CLASSES[cls].tree=branches.map(x=>x[0]);
 for(const [spec,title,fx] of branches)for(let r=1;r<=8;r++){
 let n=title+' ['+RANKS[r]+']',key=cls+'|'+spec+'|'+r;
 // Distinct skill IDs; unique technique names by family, plus book grade.
 addSkill('Signature',n,'Active',BOOK_EFFECTS[fx]+' Book grade '+RANKS[r]+'.',CLASS_BONUSES[cls].attr,5,[],r*10-1,1);
 Object.assign(SKILL_INFO[n],{class:cls,bookOnly:true,bookGrade:r,bookSpec:spec,bookEffect:fx,guildOnly:spec===GUILD_BRANCHES[cls]?.[0],mana:4+Math.ceil(r/2),bookKey:key});
 BOOK_SIGNATURES[key]=n
 }
}
for(const [n,v] of Object.entries(SKILL_INFO))if(v.tree==='Signature'&&!v.bookOnly)v.legacySignature=true;
const GUILD_RENOWN=[0,2,5,9,14,20,28,38,50];
