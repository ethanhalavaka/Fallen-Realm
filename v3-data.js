// Additional definitions for Version 3.
Object.assign(GEAR,{
 lute:{type:'Weapon',icon:'♫',names:['Travel Lute','Silverstring Lute','Whisperwood Lute','Moonchord Lute','Ember Ballad','Starlit Dirge','Sovereign Lyre','Void Minstrel','Song of Creation'],stat:'attack',weight:1.7,scale:'Charisma'},
 harp:{type:'Weapon',icon:'♬',names:['Reed Harp','Copper Harp','Windlace Harp','Moon Harp','Flame Harp','Astral Harp','Sunweave Harp','Harp of Silence','Eternal Chorus'],stat:'attack',weight:2.1,scale:'Charisma'},
 horn:{type:'Weapon',icon:'♪',names:['Wooden Warhorn','Bronze Warhorn','Iron Herald','Runic Horn','Ember Herald','Star Horn','Sun Herald','Void Horn','First Thunder'],stat:'attack',weight:1.3,scale:'Charisma'}
});
CLASSES.Bard.weapon='lute';
const WEAPON_TRAITS={blade:'Strength',bow:'Dexterity',staff:'Intelligence',dagger:'Dexterity',lute:'Charisma',harp:'Charisma',horn:'Charisma'};
const V3_SKILLS=[
 ['Might','Shield Bash','Active','Strike and reduce the next retaliation; uses Constitution.', 'Constitution',9,['Iron Guard'],2,1,4],
 ['Might','Executioner','Active','Deals extra damage to enemies below 35% health.', 'Strength',13,['Weapon Mastery'],4,1,6],
 ['Might','Spellblade','Active','Combine steel and sorcery: damage increases with Intelligence and ignores armour.', 'Strength',13,['Weapon Mastery','Arcane Burst'],4,2,7],
 ['Might','Blood Price','Active','Sacrifice 10% of maximum health (never fatal) for a powerful attack.', 'Constitution',15,['Resolve','Sundering Blow'],6,2,6],
 ['Finesse','Venom Edge','Active','Poison the enemy for three turns with rank-scaled damage.', 'Dexterity',10,['Quickshot'],2,1,5],
 ['Finesse','Feint','Active','Pierce part of enemy defence and reduce retaliation.', 'Dexterity',12,['Fleetfoot'],3,1,4],
 ['Finesse','Shadow Hex','Active','Mix stealth and arcane runes to poison and weaken an enemy.', 'Intelligence',13,['Venom Edge','Rune Sight'],5,2,7],
 ['Finesse','Treasure Trail','Passive','+1 to Dexterity, Wisdom and Luck checks per grade; improves rare gear odds.', 'Wisdom',12,['Trap Sense','Appraisal'],4,2,0],
 ['Arcana','Fire Lance','Active','Scorch the enemy over three turns.', 'Intelligence',10,['Arcane Burst'],2,1,5],
 ['Arcana','Frost Bind','Active','Strike with ice, weakening the next two enemy attacks.', 'Intelligence',11,['Arcane Burst','Mana Well'],3,1,6],
 ['Arcana','Living Element','Passive','Empower your elemental familiar: +4 damage and +2 defence per rank.', 'Wisdom',13,['Elemental Attunement','Animal Kinship'],4,2,0],
 ['Arcana','Lifeweave','Active','Restore health and mana while casting a supporting attack.', 'Wisdom',14,['Mana Siphon','Field Medic'],5,2,7],
 ['Arcana','Storm Conduit','Active','High-damage spell with partial armour penetration.', 'Intelligence',16,['Fire Lance','Frost Bind'],7,2,9],
 ['Presence','Dissonant Note','Active','Charisma-powered attack; weakens enemy retaliation.', 'Charisma',9,['Rally'],2,1,4],
 ['Presence','Beast Chorus','Passive','+3 pet damage and +3% pet damage per rank.', 'Wisdom',11,['Animal Kinship','Leadership'],3,1,0],
 ['Presence','Battle Hymn','Active','Empower the entire party: allied damage increases for two rounds.', 'Charisma',13,['Rally','Weapon Mastery'],4,2,6],
 ['Presence','Healing Refrain','Active','Charisma-based heal; regenerate health for the next two rounds.', 'Charisma',14,['Rally','Mana Well'],5,2,7],
 ['Presence','Echo of Courage','Passive','+2 party damage and +1 defence per learned rank.', 'Charisma',16,['Command Aura','Resolve'],7,2,0],
 ['Craft','Runic Sharpening','Passive','+3 attack and +2 defence per rank.', 'Intelligence',10,['Smithcraft','Arcane Burst'],2,1,0],
 ['Craft','Fortune Finder','Passive','Raises equipment and material drop chance.', 'Luck',11,['Appraisal','Trap Sense'],3,1,0],
 ['Craft','Elixir Lore','Passive','Healing draughts heal an additional 5% maximum health per rank.', 'Intelligence',11,['Salvager','Mana Well'],3,1,0],
 ['Craft','Rune Etching','Passive','Improves forge success and equipment attack further.', 'Intelligence',14,['Precision Tools','Rune Sight'],5,2,0],
 ['Craft','Artisan Pact','Passive','Reduces merchant and training prices and boosts material finds.', 'Charisma',15,['Guild Negotiator','Resource Savant'],6,2,0]
];
for(const [tree,n,type,d,attr,min,pre,level,cost,mana] of V3_SKILLS){addSkill(tree,n,type,d,attr,min,pre,level,cost);SKILL_INFO[n].mana=mana;}
const NEW_SIGS={
 Warrior:['War Cry','Last Bastion'],Ranger:['Piercing Arrow','Wild Trail'],Mage:['Meteor Shard','Arcane Reservoir'],Rogue:['Backstab','Smoke Veil'],Paladin:['Holy Lance','Oathkeeper'],Beastmaster:['Pack Rush','Companion Bond'],Bard:['Sonic Crescendo','Virtuoso'],Artificer:['Construct Burst','Reinforced Runes']
};
const SIG_ACTIVE_DESC={Warrior:'Boost party damage for two rounds and strike.',Ranger:'Pierce armour with a precise attack.',Mage:'Burn the enemy with a falling star.',Rogue:'Deal devastating damage to weakened enemies.',Paladin:'Strike and heal using Constitution.',Beastmaster:'Amplify pet strikes for two rounds.',Bard:'A Charisma-powered attack that amplifies allied damage.',Artificer:'Discharge a rune burst; weaken enemy attacks.'};
const SIG_PASSIVE_DESC={Warrior:'+4 defence per rank.',Ranger:'+1 Wisdom and Dexterity checks per rank.',Mage:'+10 maximum mana per rank.',Rogue:'Increases evasion by 1 per rank.',Paladin:'+12 maximum health per rank.',Beastmaster:'+5 pet damage per rank.',Bard:'+4 attack and +2 ally support per rank.',Artificer:'+4% forge success per rank.'};
for(const [c,ns] of Object.entries(NEW_SIGS)){
 addSkill('Signature',ns[0],'Active',SIG_ACTIVE_DESC[c],CLASS_BONUSES[c].attr,12,[sigs[c][0],TREES[CLASS_BONUSES[c].trees[0]][0][0]],4,2);SKILL_INFO[ns[0]].class=c;SKILL_INFO[ns[0]].mana=6;
 addSkill('Signature',ns[1],'Passive',SIG_PASSIVE_DESC[c],CLASS_BONUSES[c].attr,15,[ns[0],sigs[c][1]],6,2);SKILL_INFO[ns[1]].class=c;
}
// Existing affinity grants its own summoned companion, without occupying the animal slot.
TREES.Arcana.find(x=>x[0]==='Elemental Attunement')[2]='Summons an elemental familiar in Pets and adds +4 attack per rank. Choose Ember, Frost, Storm or Earth.';
const PET_SPECIES=[
 {key:'mule',name:'Pack Mule',icon:'🐴',desc:'A dependable pack animal.',damage:1,carry:28,def:0},
 {key:'wolf',name:'Briar Wolf',icon:'🐺',desc:'A sharp-fanged hunting companion.',damage:5,carry:5,def:0},
 {key:'hawk',name:'Silver Hawk',icon:'🦅',desc:'A swift scout with accurate strikes.',damage:4,carry:2,def:0},
 {key:'bear',name:'Stone Bear',icon:'🐻',desc:'A hardy defender and carrier.',damage:4,carry:12,def:4},
 {key:'fox',name:'Ember Fox',icon:'🦊',desc:'A nimble magical companion.',damage:6,carry:3,def:1},
 {key:'stag',name:'Moon Stag',icon:'🦌',desc:'A noble beast built for long journeys.',damage:3,carry:17,def:2},
 {key:'drake',name:'Sky Drake',icon:'🐉',desc:'A young flying drake with powerful attacks.',damage:9,carry:8,def:2},
 {key:'owl',name:'Rune Owl',icon:'🦉',desc:'A perceptive spirit companion.',damage:5,carry:3,def:1},
 {key:'golem',name:'Crystal Golem',icon:'◆',desc:'A strong construct with excellent storage.',damage:4,carry:22,def:5},
 {key:'griffin',name:'Dawn Griffin',icon:'🦅',desc:'A fierce aerial mount.',damage:8,carry:14,def:3}
];
const ELEMENTALS={
 Ember:{icon:'🔥',desc:'High offensive damage',damage:5,def:0,carry:0,crit:0},
 Frost:{icon:'❄',desc:'Defensive familiar',damage:2,def:3,carry:0,crit:0},
 Storm:{icon:'⚡',desc:'Critical strike support',damage:3,def:0,carry:0,crit:1},
 Earth:{icon:'◆',desc:'Storage and defence',damage:2,def:2,carry:5,crit:0}
};
