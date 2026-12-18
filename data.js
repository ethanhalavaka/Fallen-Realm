const RANKS=['F','E','D','C','B','A','S','SS','SSS'], COLORS=['#adb4b5','#c4c8c7','#89c794','#76bafb','#ba92f0','#efaa61','#f4d16f','#f28c91','#f5a8eb'];
const ATTR=['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma','Luck'];
const CLASSES={
 Warrior:{icon:'⚔',base:40,stats:[4,1,3,0,0,0,0],weapon:'blade',desc:'Heavy weapons, endurance and defence',tree:['Vanguard','Berserker','Runeblade']},
 Ranger:{icon:'🏹',base:30,stats:[1,4,1,0,2,0,0],weapon:'bow',desc:'Critical attacks, tracking and evasion',tree:['Pathfinder','Beastwarden','Storm Archer']},
 Mage:{icon:'✦',base:20,stats:[0,0,1,5,2,0,0],weapon:'staff',desc:'Elemental spells and arcane knowledge',tree:['Arcanist','Flamecaller','Void Sage']},
 Rogue:{icon:'🗡',base:25,stats:[1,5,0,0,0,1,1],weapon:'dagger',desc:'Stealth, luck and precise strikes',tree:['Shadowhand','Duelist','Nightblade']},
 Paladin:{icon:'🛡',base:39,stats:[2,0,3,0,2,1,0],weapon:'blade',desc:'Protection, healing and resolve',tree:['Lightwarden','Templar','Dawnbringer']},
 Beastmaster:{icon:'🐺',base:33,stats:[1,1,2,0,3,1,0],weapon:'bow',desc:'Animal bonds and wilderness survival',tree:['Wildspeaker','Packlord','Spirit Caller']},
 Bard:{icon:'♫',base:25,stats:[0,1,1,1,0,4,1],weapon:'dagger',desc:'Persuasion, luck and inspiration',tree:['Lorekeeper','Diplomat','Spell Singer']},
 Artificer:{icon:'⚒',base:35,stats:[2,0,1,3,1,0,1],weapon:'staff',desc:'Crafting, ingenuity and material gathering',tree:['Forgemaster','Runesmith','Inventor']}
};
const RACES={Human:[1,1,1,1,1,1,1],Dwarf:[3,0,3,0,0,0,1],Elf:[0,3,0,2,2,0,0],Orc:[4,0,3,0,0,0,0],Halfling:[0,3,0,0,0,1,3]};
const TREES={
 Might:[['Power Strike','Active','A heavy attack dealing extra physical damage.'],['Iron Guard','Passive','Increases Defence.'],['Resolve','Passive','Raises maximum health.']],
 Finesse:[['Quickshot','Active','A precise strike with a better critical chance.'],['Fleetfoot','Passive','Improves evasion and skill checks.'],['Efficient Packing','Passive','Increases carrying capacity and storage.']],
 Arcana:[['Arcane Burst','Active','A mana-powered magical strike.'],['Mana Well','Passive','Increases maximum mana.'],['Spatial Weave','Passive','Adds storage slots and reduces weight.']],
 Presence:[['Rally','Active','Restore health and inspire allies.'],['Silver Tongue','Passive','Improves social checks and merchant prices.'],['Animal Kinship','Passive','Strengthens pets and bonds.']],
 Craft:[['Smithcraft','Passive','Improves forge success.'],['Salvager','Passive','Increases crafting material rewards.'],['Appraisal','Passive','Improves discovered equipment quality.']]
};
const MATERIALS=['Iron Ore','Tempered Hide','Runic Dust','Moonsteel','Ember Crystal','Star Shard','Sunstone','Void Crystal','Origin Fragment'];
const GEAR={
 blade:{type:'Weapon',icon:'⚔',names:['Notched Blade','Iron Longsword','Steel Sabre','Moonsteel Blade','Emberbrand','Starfall Sword','Dawncleaver','Voidbreaker','First Light'],stat:'attack',weight:4.2},
 bow:{type:'Weapon',icon:'🏹',names:['Hunting Bow','Yew Bow','Composite Bow','Moonwood Bow','Ashfire Bow','Starsong','Sunpiercer','Voidstring','Worldroot'],stat:'attack',weight:2.5},
 staff:{type:'Weapon',icon:'✦',names:['Ash Wand','Oak Staff','Crystal Rod','Runic Staff','Ember Sceptre','Starweaver','Solar Crook','Abyssal Spire','Origin Sceptre'],stat:'attack',weight:2.7},
 dagger:{type:'Weapon',icon:'🗡',names:['Rusted Dirk','Iron Dagger','Steel Fang','Moonfang','Ember Talon','Star Needle','Sunshard','Void Talon','Silent Dawn'],stat:'attack',weight:1.2},
 armour:{type:'Armour',icon:'🛡',names:['Patched Jerkin','Leather Coat','Steel Vest','Moonsteel Coat','Emberplate','Starweave','Dawn Aegis','Void Mantle','Eternal Ward'],stat:'defence',weight:5},
 charm:{type:'Charm',icon:'💍',names:['Copper Band','Silver Charm','Runic Ring','Moon Amulet','Ember Talisman','Star Seal','Sun Sigil','Void Crown','Origin Halo'],stat:'luck',weight:.2},
 pack:{type:'Backpack',icon:'🎒',names:['Worn Satchel','Leather Pack','Expedition Pack','Enchanted Rucksack','Bag of Holding','Spatial Pouch','Dimensional Ring','Void Treasury','Infinite Archive'],stat:'slots',weight:1.5}
};
const QUESTS=[
 {name:'Whispers in the Briar',desc:'Investigate the disappearances along the old road.',rank:0,reward:65,xp:50,flag:'road'},
 {name:'The Lantern Below',desc:'Discover what lies beneath the ruined abbey.',rank:1,reward:120,xp:90,flag:'abbey'},
 {name:'Shields of Ashenhold',desc:'Resolve the threat to the city’s eastern gate.',rank:2,reward:220,xp:130,flag:'gate'},
 {name:'Embers of the Fallen King',desc:'Resolve the fate of the Crown of Ash.',rank:3,reward:400,xp:220,flag:'crown'},
 {name:'The Wild Bond',desc:'Earn the trust of an animal companion.',rank:1,reward:80,xp:60,flag:'pet'},
 {name:'Hands of Iron',desc:'Enhance equipment at the Emberforge.',rank:1,reward:75,xp:60,flag:'forged'}
];
const ZONES=[
 {name:'Briarwood Trail',desc:'Wolves, outlaws and lost travellers.',rank:0,art:'forest',enemy:'Briar Wolf'},
 {name:'Abandoned Quarry',desc:'Ore veins and marauding kobolds.',rank:1,art:'forest',enemy:'Quarry Marauder'},
 {name:'Hollow Abbey',desc:'Undead knights guard ancient chambers.',rank:2,art:'crypt',enemy:'Hollow Sentinel'},
 {name:'The Moonvault',desc:'Runic guardians of a buried kingdom.',rank:3,art:'crypt',enemy:'Moonvault Guardian'},
 {name:'Ember Caverns',desc:'Fireborn beasts and molten treasure.',rank:4,art:'forge',enemy:'Ember Drake'},
 {name:'Astral Citadel',desc:'A fortress between constellations.',rank:5,art:'crypt',enemy:'Astral Knight'},
 {name:'Sunken Sun Temple',desc:'The trials of the ancient solar order.',rank:6,art:'crypt',enemy:'Sunbound Colossus'},
 {name:'The Hollow Sky',desc:'Creatures that dwell outside time.',rank:7,art:'crypt',enemy:'Void Devourer'},
 {name:'The Origin Gate',desc:'A final challenge beyond mortal rank.',rank:8,art:'crypt',enemy:'Bearer of the Last Dawn'}
];
const HOMES=[{name:'Modest Cottage',cost:300,slots:24,rank:0},{name:'City Townhouse',cost:1100,slots:65,rank:2},{name:'Noble Estate',cost:4200,slots:160,rank:4},{name:'Personal Stronghold',cost:14000,slots:500,rank:6},{name:'Celestial Sanctuary',cost:50000,slots:1500,rank:8}];
const VAULTS=[{name:'Deposit Box',cost:125,slots:25,rank:0},{name:'Iron Vault',cost:550,slots:75,rank:2},{name:'Runic Vault',cost:2400,slots:200,rank:4},{name:'Royal Treasury',cost:9000,slots:500,rank:6},{name:'Dimensional Vault',cost:35000,slots:2000,rank:8}];
const PRESETS={Storyteller:{enemy:45,damage:170,xp:160,loot:170,price:65,forge:100,checks:65,weight:150,death:false,heal:true,penalty:false,hints:true},Casual:{enemy:70,damage:130,xp:125,loot:145,price:85,forge:90,checks:80,weight:125,death:false,heal:true,penalty:false,hints:true},Adventurer:{enemy:100,damage:100,xp:100,loot:100,price:100,forge:75,checks:100,weight:100,death:false,heal:false,penalty:false,hints:false},Veteran:{enemy:145,damage:85,xp:120,loot:125,price:115,forge:65,checks:120,weight:100,death:false,heal:false,penalty:true,hints:false},Nightmare:{enemy:195,damage:75,xp:135,loot:135,price:140,forge:50,checks:145,weight:80,death:false,heal:false,penalty:true,hints:false},Ironman:{enemy:195,damage:75,xp:135,loot:135,price:140,forge:50,checks:145,weight:80,death:true,heal:false,penalty:true,hints:false}};
const SCENES={
 road:{title:'A cry in the Briarwood',art:'forest',text:'The bells of Ashenhold fade behind you. On a bridge over a black stream, an injured courier is cornered by three outlaws. A leather dispatch case hangs from her shoulder. The leader says the city is already condemned.',choices:[
 ['Draw your weapon','Fight the outlaws to protect the courier.','fight','outlaw'],
 ['Negotiate','Charisma check — talk the leader down.','check','Charisma',11,'rescue','robbed'],
 ['Slip behind them','Dexterity check — free the courier unseen.','check','Dexterity',12,'rescue','robbed'],
 ['Accept their offer','Join the outlaws and learn who pays them.','goto','outlaws'],
 ['Walk away','The courier’s fate will not wait for you.','goto','abandoned']]},
 rescue:{title:'A debt repaid',art:'forest',text:'The courier, Mara Vale, presses a silver badge into your palm. The dispatch warns that the Crown of Ash is awakening beneath an old abbey. She offers to accompany you.',choices:[['Welcome Mara','Recruit a scout and receive her gift.','effect','mara','crossroads'],['Take the dispatch','Keep the information; travel alone.','effect','dispatch','crossroads']]},
 robbed:{title:'The bridge exacts a toll',art:'forest',text:'Your attempt fails. You escape bruised while the courier is taken. A scrap of the dispatch mentions the Hollow Abbey.',choices:[['Find the abbey','Follow the clue despite the setback.','effect','wound','crossroads']]},
 outlaws:{title:'A bargain in shadow',art:'forest',text:'The outlaws work for Regent Veyr, who seeks the Crown of Ash. They grant you a purse and a token with which to enter the buried abbey.',choices:[['Take Veyr’s token','Gain gold and a shadow allegiance.','effect','shadow','crossroads'],['Turn on them','Fight for the courier after all.','fight','outlaw']]},
 abandoned:{title:'A silence behind you',art:'forest',text:'You hear the courier’s cry fall silent. At the next crossroads, a broken milestone points toward the abbey.',choices:[['Continue alone','Your decision will be remembered.','effect','abandoned','crossroads']]},
 crossroads:{title:'The forked road',art:'forest',text:'A wounded wolf pup lies tangled in a hunter’s snare. Beyond the trees, the Hollow Abbey rises over the valley.',choices:[['Release the pup','Earn its trust and gain a loyal pet.','effect','wolf','abbey'],['Search the ruined watchtower','Wisdom check — uncover an old cache.','check','Wisdom',12,'cache','abbey'],['Head to the abbey','Follow the trail.','goto','abbey'],['Return to Ashenhold','Prepare at the city before continuing.','town']]},
 cache:{title:'The watchtower cache',art:'crypt',text:'Inside a collapsed wall is a sealed chest containing an old expedition pack, coin and rune fragments.',choices:[['Collect the cache','A gift from a forgotten traveller.','effect','cache','abbey']]},
 abbey:{title:'The Hollow Abbey',art:'crypt',text:'The crypt doors yawn open. A carved stone guardian blocks the stairway. Three symbols glow: a lantern, a crown, and a broken chain.',choices:[['Speak the lantern rune','Intelligence check — attempt to open the way.','check','Intelligence',13,'altar','guardian'],['Climb the broken stair','Dexterity check — evade the guardian.','check','Dexterity',14,'altar','guardian'],['Challenge the guardian','A dangerous but rewarding battle.','fight','guardian'],['Retreat to town','You can return when better equipped.','town']]},
 guardian:{title:'The guardian wakes',art:'crypt',text:'The runes flare. The sentinel raises a chipped blade and turns toward you.',choices:[['Stand your ground','Defeat the sentinel.','fight','guardian'],['Retreat to town','Prepare and try another approach.','town']]},
 altar:{title:'The Lantern Below',art:'crypt',text:'In the buried chamber, a pale flame hangs above a stone basin. A blind archivist named Ilyra tells you the Crown feeds on surrendered memories.',choices:[['Accept Ilyra’s guidance','Recruit an arcane ally, learn the seal.','effect','ilyra','gate'],['Bind the flame to yourself','Gain power at a cost to your humanity.','effect','flame','gate'],['Destroy the basin','Break the relic and gain the city’s trust.','effect','break','gate']]},
 gate:{title:'The siege of Ashenhold',art:'city',text:'Smoke rises from the eastern gate. Regent Veyr’s soldiers demand entry while a frightened captain begs for help. The city’s defenders are outnumbered.',choices:[['Defend the gate','Battle Veyr’s champion.','fight','champion'],['Rally the defenders','Charisma check — persuade the guard to stand.','check','Charisma',15,'defended','breached'],['Negotiate with Veyr','Use his ambition to your advantage.','check','Charisma',13,'bargain','breached'],['Abandon the city','Preserve your own strength.','goto','breached']]},
 defended:{title:'The gates hold',art:'city',text:'The defenders drive back the siege. The captain gives you a royal seal and reveals the Crown’s resting place in the Moonvault.',choices:[['Accept the seal','Earn a royal alliance.','effect','royal','moonvault']]},
 bargain:{title:'The regent’s promise',art:'city',text:'Veyr agrees to spare the city if you carry the Crown to him. He provides gold and an enchanted charm as earnest payment.',choices:[['Accept his terms','Gain a powerful patron, but risk betrayal.','effect','pact','moonvault'],['Refuse the price','Reject the agreement.','goto','breached']]},
 breached:{title:'A city in flames',art:'city',text:'The gate falls. Refugees flee the streets, while Veyr’s troops occupy the palace. You still have time to reach the Moonvault before him.',choices:[['Follow the refugees’ passage','The city will remember the loss.','effect','breach','moonvault']]},
 moonvault:{title:'The Crown of Ash',art:'crypt',text:'The last king’s crown rests on a black marble pedestal. Its guardian rises from a lake of pale flame. Ilyra’s warning echoes: the crown will take what you give it.',choices:[['Defeat the guardian','Win the right to choose the Crown’s fate.','fight','crown'],['Use the ancient seal','Requires Ilyra’s guidance.','require','ilyra','crownchoice'],['Offer Veyr’s token','Requires shadow allegiance or pact.','require','pact','crownchoice'],['Touch the Crown unprepared','A dangerous shortcut.','goto','ruin']]},
 crownchoice:{title:'The price of power',art:'crypt',text:'The guardian bows. The world seems to hold its breath. The Crown offers the throne, great wealth, or a chance to end the ancient curse.',choices:[['Seal away the Crown','Requires Ilyra or a royal alliance.','require','seal','restored'],['Claim its power','Wisdom check — resist the Crown’s hunger.','check','Wisdom',17,'sovereign','ruin'],['Sell it to the collectors','Leave politics behind and build a fortune.','goto','merchant'],['Deliver it to Veyr','Requires a pact or shadow allegiance.','require','pact','shadowend'],['Shatter it','Strength check — destroy the cursed relic.','check','Strength',16,'free','ruin']]},
 restored:{title:'The Dawn Restored',art:'city',ending:true,win:true,text:'The seal holds. Ashenhold rebuilds, and songs of your quiet courage spread across the realm. The next age begins without the Crown’s curse.'},
 sovereign:{title:'The Ash Sovereign',art:'city',ending:true,win:true,text:'You bind the Crown to your will. The nobles kneel, and the realm watches a new ruler rise from the ruins of the old kingdom.'},
 merchant:{title:'A Fortune Forged',art:'city',ending:true,win:true,text:'You trade the Crown to the sealed archives and establish a prosperous guild. You chose freedom and fortune over a throne.'},
 shadowend:{title:'The Regent’s Hand',art:'city',ending:true,win:true,text:'Veyr takes the throne and honours your bargain. You become the kingdom’s most feared and influential agent, though the old curse remains.'},
 free:{title:'The Uncrowned Age',art:'city',ending:true,win:true,text:'The Crown fractures. With its power gone, the realm must choose its own destiny. Your name becomes a symbol of freedom.'},
 ruin:{title:'The Crown Consumes',art:'crypt',ending:true,win:false,text:'The Crown drinks your memories and twists the old kingdom into a land of hollow shadows. Your choices have brought the realm to ruin.'}
};
const STORY_ENEMIES={outlaw:{name:'Outlaw Captain',rank:0,hp:30,atk:8,def:1,next:'rescue'},guardian:{name:'Abbey Sentinel',rank:1,hp:48,atk:10,def:3,next:'altar'},champion:{name:'Veyr’s Champion',rank:2,hp:75,atk:14,def:5,next:'defended'},crown:{name:'The Crown Guardian',rank:3,hp:110,atk:19,def:8,next:'crownchoice'}};
