// Drops: how strong a piece is, what it is called, and what it sells for (design doc, Gear and loot). The
// numbers are Realmwalker's. The rarities and slots themselves are in data/items.js, with the looks.

// A piece's power before the zone's tier: a range for each rarity (Common to Mythic), as in Realmwalker. A drop's
// power is a roll in its range, times 1 + a quarter for each zone tier above the first.
export const POWER_RANGES = [[3, 5], [6, 10], [11, 17], [18, 28], [32, 48], [52, 72]];
export const TIER_STEP = 0.25;

// The odds of each rarity at a zone tier `t`, Realmwalker's weights: Epic cannot drop in the first tier and
// Legendary not below the fourth. Mythic never drops from questing; it comes only from the Forgotten Beyond.
export const RARITY_WEIGHTS = (t) => [
  Math.max(32, 100 - 9 * (t - 1)),
  Math.max(0, 46 - 4 * (t - 1)),
  6 + 3 * (t - 1),
  t <= 1 ? 0 : 0.42 * Math.pow(t - 1, 1.5),
  t <= 3 ? 0 : 0.65 * Math.pow(t - 3, 1.15),
  0,
];

// What a piece fetches when sold, by rarity, as in Realmwalker (no gold bonus applies to sales).
export const SELL_VALUE = [1, 3, 10, 30, 100, 300];

// ----- dust and the enchanter (Phase 5, step 2; Realmwalker's numbers) -----
// Salvaging a piece pays enchanter's dust by its rarity (a quarter more for each smith upgrade, from step 3).
export const SALVAGE_DUST = [2, 5, 14, 40, 100, 250];
// Auto-salvage: finds that do not beat what is worn, up to this rarity, are salvaged as they are found (-1: off).
export const AUTO_SALVAGE = [
  { id: -1, name: 'Off' }, { id: 0, name: 'Common' }, { id: 1, name: 'Up to Uncommon' }, { id: 2, name: 'Up to Rare' }, { id: 3, name: 'Up to Epic' },
];
export const AUTO_SALVAGE_START = 1;
// One Treasure room in three also holds a pouch of dust.
export const TREASURE_DUST = { chance: 1 / 3, min: 20, max: 40 };

// The five properties a relic drops with, and a weapon takes only from the enchanter. A piece holds one; its size is set
// by the piece's slot and rarity (Common to Mythic), so a piece reforged a rarity up (step 3) holds a stronger one. None
// touches power, so no run's odds move; the reductions stop at half with everything else (js/runs.js FLOOR).
export const PROP_IDS = ['xp', 'gold', 'drop', 'injury', 'rest'];
export const PROP_SIZES = {
  relic: { boost: [2, 4, 6, 9, 12, 15], reduce: [2, 4, 7, 10, 12, 15] },
  weapon: { boost: [1, 2, 4, 5, 7, 9], reduce: [1, 2, 4, 6, 7, 9] },
};
export const PROP_SLOTS = Object.keys(PROP_SIZES);
const REDUCES = ['injury', 'rest'];
// A property's size in percent on a piece of `slot` and `rarity`.
export const propSize = (key, slot, rarity) => PROP_SIZES[slot]?.[REDUCES.includes(key) ? 'reduce' : 'boost'][rarity] ?? 0;
// In words: "+6% XP", "7% fewer injuries".
const PROP_WORDS = { xp: (n) => `+${n}% XP`, gold: (n) => `+${n}% gold`, drop: (n) => `+${n}% finds`, injury: (n) => `${n}% fewer injuries`, rest: (n) => `rests ${n}% shorter` };
export const propText = (key, n) => PROP_WORDS[key](n);
export const PROP_NAMES = { xp: 'XP', gold: 'Gold', drop: 'Finds', injury: 'Fewer injuries', rest: 'Shorter rests' };

// The enchanter's prices in dust, by the piece's rarity: Inscribe (a first property, at random), Reroll (another at random,
// 0.6 times) and Choose (the one picked, 1.5 times).
export const ENCHANT_COST = [25, 50, 110, 240, 500, 900];
export const ENCHANT_WAYS = { inscribe: 1, reroll: 0.6, choose: 1.5 };

// Every new hero starts with the same humble kit: a weapon and armour in the class's family and style, Common, at
// a fixed power (Realmwalker's starting kit). The other five slots start empty and fill as drops come in.
export const STARTING_POWER = 5;
export const STARTING_NAMES = {
  weapon: { sword: 'Threadbare Sword', bow: 'Threadbare Bow', staff: 'Threadbare Staff', dagger: 'Threadbare Dagger', axe: 'Threadbare Axe' },
  armour: { mail: 'Threadbare Mail', leather: 'Threadbare Leathers', cloth: 'Threadbare Robes', plate: 'Threadbare Plate' },
};

// The Mythic weapons' names (Rob, after the Sigils): one for each class, given to every Mythic weapon a hero of that class
// brings back from the Forgotten Beyond. A Mythic weapon's name stands alone, as a relic's does ("Dawnbreaker", not
// "Mythic Longsword"). It keeps its name when its hero evolves, unless the weapon is refitted to another family: then it takes
// the new class's.
export const MYTHIC_NAMES = {
  squire: 'Firstvow', knight: 'Dawnbreaker', paladin: 'Mercy\'s Edge', dragoon: 'Wyrmfall',
  berserker: 'Splitwinter', warlord: 'The Iron Mandate', raider: 'Saltreaver',
  scout: 'Northwind', ranger: 'Farwhisper', beastmaster: 'Packsong', sharpshooter: 'The Long Silence',
  thief: 'Lightfinger', assassin: 'The Quiet Hour', shadowdancer: 'Duskwaltz',
  apprentice: 'First Spark', mage: 'Starwright', archmage: 'Prism of the Unmade', warlock: 'The Ninth Clause',
  acolyte: 'Hearthward', cleric: 'The Last Benediction', necromancer: 'Gravesong',
};

// Names, from Realmwalker: weapons by family, armour by style and slot, relics on their own. A shown name is the
// rarity and the name ("Rare Riveted Coif"), except relics and Mythic weapons, whose names stand alone. Cloaks are new in II.
export const NAMES = {
  weapon: {
    sword: ['Longsword', 'Broadsword', 'Falchion', 'Cutlass', 'Bastard Sword', 'Executioner\'s Blade', 'Duellist\'s Rapier', 'Zweihander', 'Hookfang Sabre', 'Widow-Edge'],
    bow: ['Hunting Bow', 'Recurve Bow', 'Longbow', 'Warbow', 'Bone Bow', 'Ashwood Bow', 'Hornbow', 'Deadfall Bow', 'Ravenwing Bow', 'Widowmaker Bow'],
    staff: ['Oak Staff', 'Bonestaff', 'Warden\'s Staff', 'Ashen Staff', 'Runed Staff', 'Grave Staff', 'Starlight Staff', 'Hollow Staff', 'Thornstaff', 'Deathwhisper Staff'],
    dagger: ['Curved Dagger', 'Stiletto', 'Twin Fangs', 'Cutpurse\'s Blade', 'Blackened Dagger', 'Shadow-woven Kris', 'Garrotte Knife', 'Widow\'s Needle'],
    axe: ['Hand Axe', 'War Axe', 'Battleaxe', 'Greataxe', 'Bearded Axe', 'Skullsplitter', 'Bloodletter Axe', 'Cleaver of the Fallen'],
  },
  helm: {
    plate: ['Great Helm', 'Barbute', 'Iron Helm', 'Sable Visor', 'Warden\'s Helm', 'Horned Helm', 'Kingsguard Helm', 'Stormward Helm'],
    mail: ['Coif', 'Iron Skullcap', 'Banded Helm', 'Riveted Coif', 'Warhelm', 'Chain Hood', 'Padded Helm', 'Sentinel\'s Cap'],
    leather: ['Leather Cap', 'Hunter\'s Hood', 'Traveller\'s Cowl', 'Ashwood Circlet', 'Silent Hood', 'Rangehide Cap', 'Widow\'s Hood', 'Nightstalker Hood'],
    cloth: ['Woollen Hood', 'Circlet', 'Veil of Whispers', 'Grave Shroud Hood', 'Hollow Crown', 'Death Mask', 'Starlight Circlet', 'Warden\'s Cowl'],
  },
  armour: {
    plate: ['Plate Cuirass', 'Warden\'s Plate', 'Kingsguard Plate', 'Wyvernplate', 'Sacred Aegis Plate', 'Blackened Cuirass', 'Sable Plate', 'Ironclad Cuirass'],
    mail: ['Chainmail', 'Scale Hauberk', 'Riveted Mail', 'Battle Hauberk', 'Ashen Mail', 'Warcoat of Rings', 'Bonecage Mail', 'Ironweave Hauberk'],
    leather: ['Padded Jerkin', 'Leather Cuirass', 'Rangehide Vest', 'Hunter\'s Jerkin', 'Shadow-stitched Vest', 'Silent Leathers', 'Widow\'s Wrap', 'Nightleather Coat'],
    cloth: ['Woven Robes', 'Warstaff Vestments', 'Ashen Robes', 'Bonecage Robes', 'Grave Shroud', 'Pact-marked Vestments', 'Starlight Robes', 'Hollow Vestments'],
  },
  gloves: {
    plate: ['Iron Gauntlets', 'Warden\'s Gauntlets', 'Kingsblood Gauntlets', 'Sacred Aegis Gauntlets', 'Ironclad Gauntlets', 'Talon Gauntlets', 'Sable Gauntlets', 'Stormward Gauntlets'],
    mail: ['Riveted Grips', 'Chainweave Gloves', 'Battle Gauntlets', 'Ironweave Grips', 'Banded Grips', 'Sentinel\'s Gauntlets', 'Bonewoven Gloves', 'Warcoat Gloves'],
    leather: ['Leather Gloves', 'Cutpurse\'s Grips', 'Rangehide Grips', 'Silent Gloves', 'Shadow-stitched Grips', 'Hunter\'s Grips', 'Widow\'s Grips', 'Nightstalker Grips'],
    cloth: ['Padded Grips', 'Woven Handwraps', 'Grave Wraps', 'Ashen Handwraps', 'Prayer-bound Wraps', 'Starlight Grips', 'Hollow Handguards', 'Pact-marked Wraps'],
  },
  boots: {
    plate: ['Iron Greaves', 'Warden\'s Greaves', 'Kingsroad Boots', 'Sacred Aegis Greaves', 'Ironclad Greaves', 'Sable Greaves', 'Bonecage Greaves', 'Stormward Greaves'],
    mail: ['Riveted Boots', 'Chainweave Boots', 'Battle Treads', 'Ironweave Boots', 'Banded Greaves', 'Sentinel\'s Boots', 'Warcoat Boots', 'Bonelinked Boots'],
    leather: ['Worn Boots', 'Traveller\'s Boots', 'Silent Treads', 'Rangehide Boots', 'Hunter\'s Striders', 'Shadow-stitched Boots', 'Widow\'s Treads', 'Nightstalker Boots'],
    cloth: ['Woven Slippers', 'Ashwalker Boots', 'Gravehopper Boots', 'Hollow Striders', 'Starlight Treads', 'Pact-marked Sandals', 'Prayer Sandals', 'Vestment Slippers'],
  },
  relic: ['Ember of the First Fire', 'Shard of a Broken Vow', 'The Widow\'s Coin', 'Locket of the Unremembered', 'Splinter of the Shattered Peaks', 'The Last Watchman\'s Bell', 'Coil of the Hollow Choir', 'Tooth of the Sleeping King', 'Ash from an Unlit Pyre', 'The Beggar-Saint\'s Ring'],
  cloak: ['Travelling Cloak', 'Wool Mantle', 'Oilskin Cape', 'Warden\'s Cloak', 'Hooded Cape', 'Pilgrim\'s Mantle', 'Ashen Cloak', 'Thornward Cape', 'Mourning Cloak', 'Ferryman\'s Cloak'],
};
