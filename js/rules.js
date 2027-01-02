'use strict';
// Every number that is not written in a list of its own: how the hero moves, how strong the
// monsters grow, how often something drops. All of them can be edited live from the Officina.
const RULES = {
  hero: {
    speed: 4.3, run: 1.45, runHarm: 1.35, rollSpeed: 11, rollWait: .75, rollSafe: .32,
    spread: [.85, 1.15], critChance: .05, critMult: 1.5, spellBase: 9, bareHands: 3,
    lifeRegen: .1, lifeRegenShare: 0, manaRegen: 1.35, manaRegenShare: .002, sitLife: .2, sitMana: .25,
    igniteChance: .25, igniteShare: .35, shockChance: .2, shockMore: 1.25, chillSlow: .7,
    cryTime: 6, cryDamage: 1.35, cryArmour: 60, masteryKills: 500, masteryBonus: .1, god: 10,
  },
  foes: {
    growth: 1.08, hpGrowth: .02, damage: .82, easyUntil: 7, easyHp: .7, easyDamage: .5,
    magicHp: 2, rareHp: 4.5, rareDamage: 1.3, partyHp: .6, partyDamage: .1,
    fast: 1.4, mighty: 1.4, armored: .65, regen: .025, volatile: 1.6, sight: 9, bossSight: 7.5,
  },
  boss: {
    wait: [1.4, 2.2], rage: .5, rageHaste: 1.4, closeMelee: .45, charge: 1.3,
    melee: 1.2, slam: 1.3, ring: .7, spiral: .55, pools: 1, meteor: 1.5, meteors: 1.2, cross: 1.2, volley: .7, nova: 1, leap: 1.6, blink: 1.3,
  },
  packs: { rareChance: .1, rareDeeper: .006, magicChance: .18, budget: 3, budgetDeeper: .7, budgetMax: 15, cost: { small: 1, even: 2, big: 5 }, bigFrom: 4, bigChance: .12, bigDeeper: .02,
      bigMax: .65, evenChance: .25, evenDeeper: .015, evenMax: .7, crowd: 10, evenCrowd: 6, sanctuary: .5, mimic: .5, nodes: 4, nodeHits: 3 },
  loot: {
    goldChance: .1, gold: [1, 4], goldGrowth: .02, goldRare: 3, goldBoss: 8,
    supply: { normal: .04, big: .12, magic: .12, rare: .4 }, item: { normal: .025, big: .12, magic: .1, rare: .6 },
    boost: { big: 20, magic: 20, chest: 30, rare: 80, boss: 250 }, ownWeapon: .75, active: .08, uniquePower: .65, relicChance: .05, relicFrom: 12,
  },
  shop: { weapon: [30, 12], armour: [25, 10], jewel: [30, 12], mysteryRare: .15, sellGrowth: .25, resource: 5, supply: .3, pay: .5 },
  debuff: { forge: .5, swamp: .012, void: .7, bones: .8, ice: .82, blood: .6, lava: 1.2, storm: 1.6 },
  relic: { gorranPool: .35, stormeyeBolt: 1.5, ossanHeal: .04, wormmotherBurst: .9, kargBelow: .4, kargMore: 1.35, ignarCost: .4, vaelithRoll: 1.6 },
};

// How close the hero has to be, in tiles. Anything not named here under npc takes `other`.
const REACH = {
  npc: { travel: 3.2, vendor: 2.5, craft: 2.2, captive: 2.6, station: 3.5, statue: 2.4, other: 1.8 },
  leave: 2.6, // walking this far from the merchant, the storehouse or the bench closes its panel
  door: 2.2, fire: 4, node: 1.7, gate: 1.8, drop: 2.5, gold: 1.1,
};

// The guardians, one step for each group of floors (3, 6, 9 ... 24; deeper ones keep the last): how much more
// life and damage than their own numbers, because what the hero wears grows faster than they do.
const BOSS_CURVE = { hp: [3, 2.2, 4, 4.8, 5, 6, 6, 6.5], dmg: [1.3, 1, 1.5, 2.2, 2.2, 3, 3, 3.5] };

// The same for every other creature, life only: the hero had come to fell most of them with a single blow.
const FOE_CURVE = { hp: [1.6, 1.8, 1.8, 2.5, 2.5, 2.5, 2.9, 2.9] };
