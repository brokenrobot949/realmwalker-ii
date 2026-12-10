// The skill trees (design doc, Skills; Phase 4, step 4, Rob's choices 16 to 21; the list Rob read: tools/skill-list.md).
// Every class has a tree: the three starting classes, the six level-20 classes and the twelve level-40 classes, 21 trees
// and 96 skills. The rules (points, ranks, forks, what each effect does in a run) are in js/skills.js.
//
// A tree has three branches. A branch is one skill of five ranks: ranks 1 and 2 give `base` each; at rank 3 the player
// picks version `a` or `b`, and ranks 3 to 5 give that version's `fx` each. A tree's signature move (`move`) opens at 5
// points in the tree and a level-40 tree's capstone at 10; each costs a point and works once taken.
// The numbers are placeholders until Phase 4, step 5 sets them with the simulator.
//
// Passive effects, each a rank (they add up; a negative injury or rest number means fewer or shorter):
//   power          power in runs                        fight, trap, boss   power in that kind of room
//   vs             power in rooms of a trait            injury              injuries (every kind)
//   trapWound      a failed Trap's injury chance        bossWound           a lost boss fight's injury chance
//   rest           rest length                           speed               run length
//   reward         XP and gold from runs                 renown              renown from runs
//   blessing       how much better a shrine's blessing works
//   luckyFind      the chance a Treasure room gives one more find
//   lockpick       the chance a Treasure room's find comes a rarity better
// Moves and capstones (`fx`), each its class's own:
//   reroll         once a run, the first failed roll that fits (`kind`, `trait`, or any) is rolled again at `frac` of
//                  its chance (`wound`: if it fails again the hero is always hurt)
//   first, boss    the run's first room, or the boss, fought with this much more power (`fast`: the first room takes no time)
//   raise          once a run, the room after the first Fight room won is fought with this much more power
//   trapSafe       a failed Trap never wounds         mending      the run starts blessed with mending
//   grab           the first failed roll still banks a Fight room's share
//   halfRest       a rest a run forces is cut to half its length (never below half)
//   answers        the class answers this trait too   boldSafe     Bold brings no extra injuries
//   raid           in raids, this much more power and pay
//   treasure       every Treasure room gives this many more finds
//   killShot       the boss fails no more often than a room
//   cache          every dungeon and raid hides one more find, found before the boss
//   trapTwice      a Trap room is rolled twice and passes if either roll does
//   surplus        power beyond a run's needs counts this many times
//   contract       a run that fails still pays this share of what the boss would have paid
//   allBlessings   a shrine gives all three of its blessings

const B = (id, name, base, a, b) => ({ id, name, base, a, b });
const V = (id, name, fx) => ({ id, name, fx });
const M = (id, name, text, fx) => ({ id, name, text, fx });

export const TREES = {
  // ----- the starting classes (levels 1 to 19, 9 points)
  squire: {
    branches: [
      B('shield_drill', 'Shield Drill', { injury: -0.03 }, V('hold_fast', 'Hold Fast', { trapWound: -0.1 }), V('brace', 'Brace', { bossWound: -0.1 })),
      B('swordwork', 'Swordwork', { power: 0.01 }, V('drilled_cuts', 'Drilled Cuts', { fight: 0.02 }), V('against_the_many', 'Against the Many', { vs: { Swarm: 0.04 } })),
      B('camp_discipline', 'Camp Discipline', { rest: -0.03 }, V('early_riser', 'Early Riser', { rest: -0.03 }), V('pack_light', 'Pack Light', { speed: -0.02 })),
    ],
    move: M('second_wind', 'Second Wind', 'The first failed Fight roll of a run is rolled again at half its chance.', { reroll: { kind: 'fight', frac: 0.5 } }),
  },
  scout: {
    branches: [
      B('keen_eyes', 'Keen Eyes', { power: 0.01 }, V('hunters_mark', 'Hunter\'s Mark', { vs: { Beasts: 0.04 } }), V('long_shot', 'Long Shot', { boss: 0.03 })),
      B('light_feet', 'Light Feet', { speed: -0.02 }, V('pathfinder', 'Pathfinder', { speed: -0.02 }), V('trap_sense', 'Trap Sense', { trap: 0.03 })),
      B('scavenger', 'Scavenger', { reward: 0.02 }, V('deep_pockets', 'Deep Pockets', { reward: 0.02 }), V('lucky_find', 'Lucky Find', { luckyFind: 0.05 })),
    ],
    move: M('sidestep', 'Sidestep', 'The first failed Trap roll of a run is rolled again.', { reroll: { kind: 'trap', frac: 1 } }),
  },
  apprentice: {
    branches: [
      B('focus', 'Focus', { power: 0.01 }, V('wardsense', 'Wardsense', { vs: { Warded: 0.04 } }), V('steady_hands', 'Steady Hands', { boss: 0.03 })),
      B('study', 'Study', { reward: 0.02 }, V('scholar', 'Scholar', { reward: 0.02 }), V('shrine_lore', 'Shrine Lore', { blessing: 0.2 })),
      B('mend', 'Mend', { rest: -0.03 }, V('herb_lore', 'Herb Lore', { rest: -0.03 }), V('ward_self', 'Ward Self', { trapWound: -0.1 })),
    ],
    move: M('lucky_spark', 'Lucky Spark', 'The first failed roll of a run is rolled again at a quarter of its chance.', { reroll: { frac: 0.25 } }),
  },

  // ----- the level-20 classes (levels 20 to 39, 10 points)
  knight: {
    branches: [
      B('plate_drill', 'Plate Drill', { injury: -0.03 }, V('unbroken', 'Unbroken', { bossWound: -0.15 }), V('shrug_off', 'Shrug Off', { trapWound: -0.15 })),
      B('oathblade', 'Oathblade', { power: 0.015 }, V('breaker_of_steel', 'Breaker of Steel', { vs: { Armoured: 0.04 } }), V('champion', 'Champion', { boss: 0.03 })),
      B('bannerman', 'Bannerman', { renown: 0.03 }, V('wardens_pay', 'Warden\'s Pay', { reward: 0.02 }), V('field_dressing', 'Field Dressing', { rest: -0.04 })),
    ],
    move: M('unyielding', 'Unyielding', 'The first failed roll in an Armoured room is rolled again.', { reroll: { trait: 'Armoured', frac: 1 } }),
  },
  berserker: {
    branches: [
      B('fury', 'Fury', { power: 0.02 }, V('bloodrage', 'Bloodrage', { fight: 0.03 }), V('reckless', 'Reckless', { power: 0.04, injury: 0.05 })),
      B('cleave', 'Cleave', { vs: { Swarm: 0.04 } }, V('whirlwind', 'Whirlwind', { vs: { Swarm: 0.04 } }), V('headsman', 'Headsman', { boss: 0.03 })),
      B('thick_skin', 'Thick Skin', { injury: -0.03 }, V('bloodied', 'Bloodied', { rest: -0.04 }), V('iron_gut', 'Iron Gut', { trapWound: -0.15 })),
    ],
    move: M('rampage', 'Rampage', 'The boss is fought with 20% more power.', { boss: 0.2 }),
  },
  ranger: {
    branches: [
      B('trailcraft', 'Trailcraft', { speed: -0.02 }, V('swift_trails', 'Swift Trails', { speed: -0.02 }), V('known_paths', 'Known Paths', { trap: 0.03 })),
      B('beast_lore', 'Beast Lore', { vs: { Beasts: 0.04 } }, V('hunter', 'Hunter', { vs: { Beasts: 0.04 } }), V('tracker', 'Tracker', { vs: { Elusive: 0.04 } })),
      B('forager', 'Forager', { reward: 0.02 }, V('pelts_and_trophies', 'Pelts and Trophies', { reward: 0.02 }), V('living_off_the_land', 'Living Off the Land', { rest: -0.04 })),
    ],
    move: M('call_of_the_wild', 'Call of the Wild', 'The first failed roll in a Beasts room is rolled again.', { reroll: { trait: 'Beasts', frac: 1 } }),
  },
  thief: {
    branches: [
      B('light_fingers', 'Light Fingers', { reward: 0.02 }, V('cutpurse', 'Cutpurse', { reward: 0.02 }), V('lockpick', 'Lockpick', { lockpick: 0.1 })),
      B('shadowstep', 'Shadowstep', { trap: 0.03 }, V('disarm', 'Disarm', { trapWound: -0.15 }), V('slip_past', 'Slip Past', { trap: 0.03 })),
      B('backstab', 'Backstab', { vs: { Elusive: 0.04 } }, V('ambush', 'Ambush', { fight: 0.03 }), V('quick_exit', 'Quick Exit', { speed: -0.02 })),
    ],
    move: M('vanish', 'Vanish', 'A failed Trap never wounds.', { trapSafe: true }),
  },
  mage: {
    branches: [
      B('arcane_study', 'Arcane Study', { power: 0.015 }, V('channel', 'Channel', { power: 0.015 }), V('spellward', 'Spellward', { vs: { Warded: 0.04 } })),
      B('runecraft', 'Runecraft', { trap: 0.03 }, V('glyph_reader', 'Glyph Reader', { trap: 0.03 }), V('ward_of_mending', 'Ward of Mending', { trapWound: -0.15 })),
      B('meditation', 'Meditation', { rest: -0.03 }, V('clear_mind', 'Clear Mind', { reward: 0.02 }), V('calm', 'Calm', { injury: -0.03 })),
    ],
    move: M('counterspell', 'Counterspell', 'The first failed roll in a Warded room is rolled again.', { reroll: { trait: 'Warded', frac: 1 } }),
  },
  acolyte: {
    branches: [
      B('prayer', 'Prayer', { rest: -0.03 }, V('vigil', 'Vigil', { rest: -0.03 }), V('laying_on_of_hands', 'Laying On of Hands', { injury: -0.03 })),
      B('turn_undead', 'Turn Undead', { vs: { Undead: 0.04 } }, V('consecrate', 'Consecrate', { vs: { Undead: 0.04 } }), V('light_of_the_temple', 'Light of the Temple', { boss: 0.03 })),
      B('temple_ward', 'Temple Ward', { injury: -0.03 }, V('blessed_ground', 'Blessed Ground', { blessing: 0.2 }), V('sanctuary', 'Sanctuary', { bossWound: -0.15 })),
    ],
    move: M('benediction', 'Benediction', 'The hero starts every run already blessed with mending (half the injury chance); a shrine can still offer another blessing.', { mending: true }),
  },

  // ----- the level-40 classes (levels 40 on, 17 points, full at level 72)
  paladin: {
    branches: [
      B('holy_might', 'Holy Might', { power: 0.015 }, V('crusader', 'Crusader', { power: 0.015 }), V('avenger', 'Avenger', { vs: { Infernal: 0.04 } })),
      B('aegis', 'Aegis', { injury: -0.03 }, V('bulwark', 'Bulwark', { bossWound: -0.15 }), V('lay_on_hands', 'Lay On Hands', { rest: -0.04 })),
      B('consecration', 'Consecration', { vs: { Undead: 0.04 } }, V('hallowed', 'Hallowed', { vs: { Undead: 0.04 } }), V('purge', 'Purge', { fight: 0.03 })),
    ],
    move: M('smite', 'Smite', 'The first failed roll in an Undead room is rolled again.', { reroll: { trait: 'Undead', frac: 1 } }),
    capstone: M('aura_of_devotion', 'Aura of Devotion', 'The Paladin answers Armoured too, as the Knight did.', { answers: 'Armoured' }),
  },
  dragoon: {
    branches: [
      B('charge', 'Charge', { speed: -0.01 }, V('dragonflight', 'Dragonflight', { speed: -0.01 }), V('lance', 'Lance', { boss: 0.03 })),
      B('dragon_spear', 'Dragon Spear', { power: 0.015 }, V('pierce', 'Pierce', { vs: { Armoured: 0.04 } }), V('wyrmhunter', 'Wyrmhunter', { vs: { Beasts: 0.04 } })),
      B('winged_helm', 'Winged Helm', { injury: -0.03 }, V('leap_clear', 'Leap Clear', { trapWound: -0.15 }), V('quick_recovery', 'Quick Recovery', { rest: -0.04 })),
    ],
    move: M('dragons_charge', 'Dragon\'s Charge', 'The first room of a run is fought with 25% more power and takes no time.', { first: 0.25, fast: true }),
    capstone: M('wings_of_the_dragon', 'Wings of the Dragon', 'Going in Bold brings no extra injuries.', { boldSafe: true }),
  },
  warlord: {
    branches: [
      B('command', 'Command', { power: 0.015 }, V('rally', 'Rally', { power: 0.015 }), V('warcry', 'Warcry', { fight: 0.03 })),
      B('spoils', 'Spoils', { reward: 0.02 }, V('tribute', 'Tribute', { reward: 0.02 }), V('glory', 'Glory', { renown: 0.04 })),
      B('iron_ranks', 'Iron Ranks', { vs: { Swarm: 0.04 } }, V('phalanx', 'Phalanx', { vs: { Swarm: 0.04 } }), V('siege_breaker', 'Siege Breaker', { vs: { Armoured: 0.04 } })),
    ],
    move: M('take_the_field', 'Take the Field', 'The first failed Fight roll of a run is rolled again.', { reroll: { kind: 'fight', frac: 1 } }),
    capstone: M('warband', 'Warband', 'In a raid every room is fought with 10% more power, and raids pay 10% more XP and gold.', { raid: 0.1 }),
  },
  raider: {
    branches: [
      B('plunder', 'Plunder', { reward: 0.02 }, V('loot_everything', 'Loot Everything', { reward: 0.02 }), V('trophies', 'Trophies', { renown: 0.04 })),
      B('reckless_charge', 'Reckless Charge', { power: 0.02 }, V('berserk', 'Berserk', { power: 0.02 }), V('bloodied_raider', 'Bloodied', { rest: -0.04 })),
      B('raiders_hide', 'Raider\'s Hide', { injury: -0.03 }, V('scars', 'Scars', { bossWound: -0.15 }), V('shake_it_off', 'Shake It Off', { trapWound: -0.15 })),
    ],
    move: M('grab_and_run', 'Grab and Run', 'The first failed roll of a run still banks a Fight room\'s share of XP and gold.', { grab: true }),
    capstone: M('sack', 'Sack', 'Every Treasure room gives one more find, and runs pay 8% more XP and gold.', { treasure: 1, reward: 0.08 }),
  },
  beastmaster: {
    branches: [
      B('pack_bond', 'Pack Bond', { power: 0.015 }, V('alpha', 'Alpha', { power: 0.015 }), V('run_with_the_pack', 'Run With the Pack', { speed: -0.02 })),
      B('wild_tracker', 'Wild Tracker', { vs: { Beasts: 0.04 } }, V('beast_lord', 'Beast Lord', { vs: { Beasts: 0.04 } }), V('scent', 'Scent', { vs: { Elusive: 0.04 } })),
      B('den', 'Den', { rest: -0.03 }, V('pelts', 'Pelts', { reward: 0.01 }), V('lair', 'Lair', { rest: -0.04 })),
    ],
    move: M('pounce', 'Pounce', 'The wolf takes the first room: it is fought with 30% more power.', { first: 0.3 }),
    capstone: M('the_pack', 'The Pack', 'The wolf fights beside the hero: every Fight room is fought with 5% more power.', { fight: 0.05 }),
  },
  sharpshooter: {
    branches: [
      B('deadeye', 'Deadeye', { power: 0.015 }, V('steady_aim', 'Steady Aim', { power: 0.015 }), V('called_shot', 'Called Shot', { boss: 0.04 })),
      B('piercing_arrows', 'Piercing Arrows', { vs: { Armoured: 0.04 } }, V('bodkin', 'Bodkin', { vs: { Armoured: 0.04 } }), V('flush_out', 'Flush Out', { vs: { Elusive: 0.04 } })),
      B('keep_your_distance', 'Keep Your Distance', { injury: -0.03 }, V('overwatch', 'Overwatch', { bossWound: -0.15 }), V('vantage', 'Vantage', { trapWound: -0.15 })),
    ],
    move: M('second_arrow', 'Second Arrow', 'The first failed boss roll of a run is rolled again at half its chance.', { reroll: { kind: 'boss', frac: 0.5 } }),
    capstone: M('kill_shot', 'Kill Shot', 'The boss fails no more often than a room (a boss usually fails twice as often).', { killShot: true }),
  },
  assassin: {
    branches: [
      B('poisoned_blade', 'Poisoned Blade', { fight: 0.03 }, V('deadly_venom', 'Deadly Venom', { fight: 0.03 }), V('marked_prey', 'Marked Prey', { boss: 0.03 })),
      B('shadow_hunt', 'Shadow Hunt', { vs: { Elusive: 0.04 } }, V('unseen', 'Unseen', { vs: { Elusive: 0.04 } }), V('wardpiercer', 'Wardpiercer', { vs: { Warded: 0.04 } })),
      B('clean_getaway', 'Clean Getaway', { speed: -0.02 }, V('no_trace', 'No Trace', { speed: -0.02 }), V('escape_route', 'Escape Route', { injury: -0.03 })),
    ],
    move: M('strike_first', 'Strike First', 'The first failed roll in an Elusive room is rolled again.', { reroll: { trait: 'Elusive', frac: 1 } }),
    capstone: M('hidden_cache', 'Hidden Cache', 'Every dungeon and raid hides one more find, found before the boss.', { cache: true }),
  },
  shadowdancer: {
    branches: [
      B('evasion', 'Evasion', { injury: -0.03 }, V('untouchable', 'Untouchable', { injury: -0.03 }), V('tumble', 'Tumble', { trapWound: -0.15 })),
      B('blade_dance', 'Blade Dance', { power: 0.015 }, V('katana_form', 'Katana Form', { fight: 0.03 }), V('venom_sense', 'Venom Sense', { vs: { Venomous: 0.04 } })),
      B('shadow_path', 'Shadow Path', { speed: -0.02 }, V('shadow_step', 'Shadow Step', { speed: -0.02 }), V('silent_feet', 'Silent Feet', { trap: 0.03 })),
    ],
    move: M('fade', 'Fade', 'The first failed roll in a Venomous room is rolled again.', { reroll: { trait: 'Venomous', frac: 1 } }),
    capstone: M('shadowmeld', 'Shadowmeld', 'A Trap room is rolled twice and passes if either roll does.', { trapTwice: true }),
  },
  archmage: {
    branches: [
      B('arcane_mastery', 'Arcane Mastery', { power: 0.015 }, V('overflow', 'Overflow', { power: 0.015 }), V('wardbreaker', 'Wardbreaker', { vs: { Warded: 0.04 } })),
      B('chain_lightning', 'Chain Lightning', { vs: { Swarm: 0.04 } }, V('storm', 'Storm', { vs: { Swarm: 0.04 } }), V('meteor', 'Meteor', { boss: 0.04 })),
      B('mana_shield', 'Mana Shield', { injury: -0.03 }, V('blink', 'Blink', { trapWound: -0.15 }), V('restoration_arcane', 'Restoration', { rest: -0.04 })),
    ],
    move: M('arcane_surge', 'Arcane Surge', 'The first failed roll in a Swarm room is rolled again.', { reroll: { trait: 'Swarm', frac: 1 } }),
    capstone: M('celestial_power', 'Celestial Power', 'Power beyond what a run needs counts twice, so runs go faster and wound less (never past the usual limits).', { surplus: 2 }),
  },
  warlock: {
    branches: [
      B('pact', 'Pact', { reward: 0.01 }, V('greater_pact', 'Greater Pact', { reward: 0.01 }), V('blood_price', 'Blood Price', { power: 0.02, injury: 0.03 })),
      B('hellfire', 'Hellfire', { vs: { Infernal: 0.04 } }, V('brimstone', 'Brimstone', { vs: { Infernal: 0.04 } }), V('blight', 'Blight', { vs: { Venomous: 0.04 } })),
      B('dark_recovery', 'Dark Recovery', { rest: -0.04 }, V('soul_leech', 'Soul Leech', { rest: -0.04 }), V('hex_ward', 'Hex Ward', { injury: -0.03 })),
    ],
    move: M('the_pact_called_in', 'The Pact Called In', 'The first failed roll of a run is rolled again; if it fails again, the hero is always wounded.', { reroll: { frac: 1, wound: true } }),
    capstone: M('infernal_contract', 'Infernal Contract', 'A run that fails still pays a third of what the boss would have paid in XP and gold.', { contract: 1 / 3 }),
  },
  cleric: {
    branches: [
      B('healing_light', 'Healing Light', { rest: -0.04 }, V('restoration', 'Restoration', { rest: -0.04 }), V('sanctuary_cleric', 'Sanctuary', { injury: -0.03 })),
      B('holy_mace', 'Holy Mace', { power: 0.015 }, V('smite_the_dead', 'Smite the Dead', { vs: { Undead: 0.04 } }), V('purify', 'Purify', { vs: { Venomous: 0.04 } })),
      B('faith', 'Faith', { injury: -0.03 }, V('divine_shield', 'Divine Shield', { bossWound: -0.15 }), V('blessed_path', 'Blessed Path', { blessing: 0.1 })),
    ],
    move: M('healing_prayer', 'Healing Prayer', 'A rest a run forces is cut to half its length (never below half, with everything else).', { halfRest: true }),
    capstone: M('divine_favour', 'Divine Favour', 'A shrine gives all three of its blessings (mending, fortune and wisdom), not one.', { allBlessings: true }),
  },
  necromancer: {
    branches: [
      B('dark_arts', 'Dark Arts', { power: 0.015 }, V('soul_fire', 'Soul Fire', { power: 0.015 }), V('grave_chill', 'Grave Chill', { vs: { Undead: 0.04 } })),
      B('bone_ward', 'Bone Ward', { injury: -0.03 }, V('bone_armour', 'Bone Armour', { bossWound: -0.15 }), V('deaths_door', 'Death\'s Door', { rest: -0.04 })),
      B('soul_harvest', 'Soul Harvest', { reward: 0.02 }, V('reaping', 'Reaping', { reward: 0.02 }), V('dread_name', 'Dread Name', { renown: 0.04 })),
    ],
    move: M('deathgrip', 'Deathgrip', 'The first failed roll in an Infernal room is rolled again.', { reroll: { trait: 'Infernal', frac: 1 } }),
    capstone: M('raise_the_fallen', 'Raise the Fallen', 'Once a run, a foe beaten in a Fight room rises to help: the next room is fought with 30% more power.', { raise: 0.3 }),
  },
};
