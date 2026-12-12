// cards-data.js — the CINDERPATH card pool (50 cards, three archetypes).
//
// Archetypes and their synergies:
//   ember  — raw damage, Vulnerable, multi-hit, Strength scaling.
//   frost  — big Block, Weak, Block-as-damage, patient Powers.
//   thorn  — Poison over time, Thorns reflection, regeneration.
//   neutral— draw, energy and utility that glue any deck together.
//
// A card definition is pure data. `fx` is interpreted by engine.js; `up`
// holds the upgraded version's overrides (merged over the base definition).
// Effect vocabulary: dmg, hits, aoe (damage all), block, draw, energy,
// vuln, weak, poison, aoePoison, aoeVuln, str, dex, heal, thorns, regen,
// selfDmg, exhaust (remove from combat after play), shieldSlam (damage
// equals current Block), vulnBonus (extra damage vs Vulnerable targets),
// strMult (Strength counts this many times), poisonBurst (damage equal to
// this many times the target's current Poison), power {kind, amount}.
'use strict';
const CARDS = (() => {
  const defs = {};
  function C(id, name, cost, type, arch, rarity, art, text, fx, up) {
    defs[id] = { id, name, cost, type, arch, rarity, art, text, fx, up: up || null };
  }

  // ---- Starter deck -------------------------------------------------------
  C('ember-slash', 'Ember Slash', 1, 'attack', 'ember', 'starter', 'slash',
    'Deal 6 damage.', { dmg: 6 },
    { text: 'Deal 9 damage.', fx: { dmg: 9 } });
  C('guard', 'Guard', 1, 'skill', 'neutral', 'starter', 'shield',
    'Gain 5 Block.', { block: 5 },
    { text: 'Gain 8 Block.', fx: { block: 8 } });
  C('kindle-jab', 'Kindle Jab', 0, 'attack', 'ember', 'starter', 'jab',
    'Deal 3 damage. Draw 1 card.', { dmg: 3, draw: 1 },
    { text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 } });

  // ---- Ember: damage, Vulnerable, Strength --------------------------------
  C('cinder-flurry', 'Cinder Flurry', 1, 'attack', 'ember', 'common', 'flurry',
    'Deal 4 damage twice.', { dmg: 4, hits: 2 },
    { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } });
  C('searing-brand', 'Searing Brand', 1, 'attack', 'ember', 'common', 'brand',
    'Deal 7 damage. Apply 1 Vulnerable.', { dmg: 7, vuln: 1 },
    { text: 'Deal 9 damage. Apply 2 Vulnerable.', fx: { dmg: 9, vuln: 2 } });
  C('ember-dart', 'Ember Dart', 0, 'attack', 'ember', 'common', 'dart',
    'Deal 4 damage.', { dmg: 4 },
    { text: 'Deal 6 damage.', fx: { dmg: 6 } });
  C('stoke', 'Stoke the Coals', 0, 'skill', 'ember', 'common', 'stoke',
    'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true },
    { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true } });
  C('cleave', 'Wide Cleave', 1, 'attack', 'ember', 'common', 'cleave',
    'Deal 8 damage to ALL enemies.', { aoe: 8 },
    { text: 'Deal 11 damage to ALL enemies.', fx: { aoe: 11 } });
  C('double-edge', 'Double Edge', 1, 'attack', 'ember', 'common', 'edge',
    'Deal 11 damage. Lose 2 HP.', { dmg: 11, selfDmg: 2 },
    { text: 'Deal 15 damage. Lose 2 HP.', fx: { dmg: 15, selfDmg: 2 } });
  C('guard-break', 'Guard Break', 1, 'attack', 'ember', 'uncommon', 'break',
    'Deal 8 damage. Apply 2 Vulnerable.', { dmg: 8, vuln: 2 },
    { text: 'Deal 11 damage. Apply 3 Vulnerable.', fx: { dmg: 11, vuln: 3 } });
  C('rally', 'War Rally', 1, 'power', 'ember', 'uncommon', 'rally',
    'Gain 2 Strength.', { str: 2 },
    { text: 'Gain 3 Strength.', fx: { str: 3 } });
  C('ember-storm', 'Ember Storm', 2, 'attack', 'ember', 'uncommon', 'storm',
    'Deal 6 damage to ALL enemies. Apply 1 Vulnerable to ALL.',
    { aoe: 6, aoeVuln: 1 },
    { text: 'Deal 9 damage to ALL. Apply 1 Vulnerable to ALL.',
      fx: { aoe: 9, aoeVuln: 1 } });
  C('executioner', 'Executioner', 2, 'attack', 'ember', 'uncommon', 'axe',
    'Deal 16 damage. Strength counts double.',
    { dmg: 16, strMult: 2 },
    { text: 'Deal 21 damage. Strength counts double.',
      fx: { dmg: 21, strMult: 2 } });
  C('berserk', 'Berserk', 0, 'power', 'ember', 'rare', 'berserk',
    'Gain 2 Strength. Lose 3 HP.', { str: 2, selfDmg: 3 },
    { text: 'Gain 3 Strength. Lose 3 HP.', fx: { str: 3, selfDmg: 3 } });
  C('meteor-call', 'Meteor Call', 3, 'attack', 'ember', 'rare', 'meteor',
    'Deal 24 damage to ALL enemies. Exhaust.',
    { aoe: 24, exhaust: true },
    { text: 'Deal 32 damage to ALL enemies. Exhaust.',
      fx: { aoe: 32, exhaust: true } });
  C('blood-kindling', 'Blood Kindling', 0, 'skill', 'ember', 'uncommon', 'kindling',
    'Lose 4 HP. Gain 2 Energy. Draw 1 card. Exhaust.',
    { selfDmg: 4, energy: 2, draw: 1, exhaust: true },
    { text: 'Lose 3 HP. Gain 2 Energy. Draw 1 card. Exhaust.',
      fx: { selfDmg: 3, energy: 2, draw: 1, exhaust: true } });
  C('ember-ascendant', 'Ember Ascendant', 2, 'power', 'ember', 'rare', 'ascend',
    'At the start of your turn, gain 1 Strength.',
    { power: { kind: 'strTurn', amount: 1 } },
    { cost: 1, text: 'At the start of your turn, gain 1 Strength.' });

  // ---- Frost: Block, Weak, patience ---------------------------------------
  C('frost-shard', 'Frost Shard', 1, 'attack', 'frost', 'common', 'shard',
    'Deal 5 damage. Apply 1 Weak.', { dmg: 5, weak: 1 },
    { text: 'Deal 7 damage. Apply 2 Weak.', fx: { dmg: 7, weak: 2 } });
  C('ash-veil', 'Ash Veil', 1, 'skill', 'frost', 'common', 'veil',
    'Gain 8 Block.', { block: 8 },
    { text: 'Gain 11 Block.', fx: { block: 11 } });
  C('quickstep', 'Quickstep', 0, 'skill', 'frost', 'common', 'step',
    'Gain 4 Block. Draw 1 card.', { block: 4, draw: 1 },
    { text: 'Gain 6 Block. Draw 1 card.', fx: { block: 6, draw: 1 } });
  C('rime-touch', 'Rime Touch', 1, 'skill', 'frost', 'common', 'rime',
    'Apply 2 Weak and 1 Vulnerable.', { weak: 2, vuln: 1 },
    { text: 'Apply 3 Weak and 2 Vulnerable.', fx: { weak: 3, vuln: 2 } });
  C('smoke-bomb', 'Smoke Bomb', 1, 'skill', 'frost', 'common', 'smoke',
    'Gain 6 Block. Apply 2 Weak to ALL enemies.',
    { block: 6, aoeWeak: 2 },
    { text: 'Gain 9 Block. Apply 2 Weak to ALL enemies.',
      fx: { block: 9, aoeWeak: 2 } });
  C('ice-wall', 'Ice Wall', 2, 'skill', 'frost', 'uncommon', 'wall',
    'Gain 15 Block.', { block: 15 },
    { text: 'Gain 20 Block.', fx: { block: 20 } });
  C('shield-slam', 'Shield Slam', 1, 'attack', 'frost', 'uncommon', 'slam',
    'Deal damage equal to your Block.', { shieldSlam: true },
    { cost: 0, text: 'Deal damage equal to your Block.' });
  C('shatter', 'Shatter', 2, 'attack', 'frost', 'uncommon', 'shatter',
    'Deal 12 damage. +10 vs Vulnerable enemies.',
    { dmg: 12, vulnBonus: 10 },
    { text: 'Deal 16 damage. +14 vs Vulnerable enemies.',
      fx: { dmg: 16, vulnBonus: 14 } });
  C('iron-stance', 'Iron Stance', 1, 'power', 'frost', 'uncommon', 'stance',
    'Gain 2 Dexterity. Block from cards is stronger.',
    { dex: 2 },
    { text: 'Gain 3 Dexterity. Block from cards is stronger.', fx: { dex: 3 } });
  C('glacial-patience', 'Glacial Patience', 1, 'power', 'frost', 'uncommon', 'glacier',
    'At the start of your turn, gain 3 Block.',
    { power: { kind: 'blockTurn', amount: 3 } },
    { text: 'At the start of your turn, gain 5 Block.',
      fx: { power: { kind: 'blockTurn', amount: 5 } } });
  C('frozen-tomb', 'Frozen Tomb', 2, 'skill', 'frost', 'rare', 'tomb',
    'Gain 12 Block. Apply 3 Weak.', { block: 12, weak: 3 },
    { text: 'Gain 16 Block. Apply 4 Weak.', fx: { block: 16, weak: 4 } });
  C('avalanche', 'Avalanche', 3, 'attack', 'frost', 'rare', 'avalanche',
    'Deal 30 damage.', { dmg: 30 },
    { text: 'Deal 40 damage.', fx: { dmg: 40 } });
  C('glaciers-grasp', "Glacier's Grasp", 2, 'attack', 'frost', 'uncommon', 'grasp',
    'Deal 8 damage. Gain 7 Block. Apply 2 Weak.',
    { dmg: 8, block: 7, weak: 2 },
    { text: 'Deal 11 damage. Gain 9 Block. Apply 2 Weak.',
      fx: { dmg: 11, block: 9, weak: 2 } });
  C('stone-skin', 'Stone Skin', 2, 'power', 'frost', 'rare', 'stone',
    'At the start of your turn, gain 5 Block. Gain 1 Dexterity.',
    { power: { kind: 'blockTurn', amount: 5 }, dex: 1 },
    { cost: 1, text: 'At the start of your turn, gain 5 Block. Gain 1 Dexterity.' });

  // ---- Thorn: Poison, Thorns, regeneration --------------------------------
  C('thorn-lash', 'Thorn Lash', 1, 'attack', 'thorn', 'common', 'lash',
    'Deal 5 damage. Apply 3 Poison.', { dmg: 5, poison: 3 },
    { text: 'Deal 7 damage. Apply 4 Poison.', fx: { dmg: 7, poison: 4 } });
  C('venom-drip', 'Venom Drip', 1, 'skill', 'thorn', 'common', 'venom',
    'Apply 6 Poison.', { poison: 6 },
    { text: 'Apply 9 Poison.', fx: { poison: 9 } });
  C('bramble-skin', 'Bramble Skin', 1, 'skill', 'thorn', 'common', 'bramble',
    'Gain 6 Block and 3 Thorns.', { block: 6, thorns: 3 },
    { text: 'Gain 8 Block and 5 Thorns.', fx: { block: 8, thorns: 5 } });
  C('drain', 'Leech Vine', 1, 'attack', 'thorn', 'common', 'leech',
    'Deal 7 damage. Heal 3 HP.', { dmg: 7, heal: 3 },
    { text: 'Deal 10 damage. Heal 4 HP.', fx: { dmg: 10, heal: 4 } });
  C('thorn-volley', 'Thorn Volley', 1, 'attack', 'thorn', 'uncommon', 'volley',
    'Deal 3 damage 3 times. Apply 1 Poison.',
    { dmg: 3, hits: 3, poison: 1 },
    { text: 'Deal 4 damage 3 times. Apply 2 Poison.',
      fx: { dmg: 4, hits: 3, poison: 2 } });
  C('creeping-rot', 'Creeping Rot', 2, 'skill', 'thorn', 'uncommon', 'rot',
    'Apply 7 Poison to ALL enemies.', { aoePoison: 7 },
    { text: 'Apply 10 Poison to ALL enemies.', fx: { aoePoison: 10 } });
  C('briar-heart', 'Briar Heart', 1, 'power', 'thorn', 'uncommon', 'briar',
    'Gain 2 Regeneration and 2 Thorns.', { regen: 2, thorns: 2 },
    { text: 'Gain 3 Regeneration and 3 Thorns.', fx: { regen: 3, thorns: 3 } });
  C('soul-harvest', 'Soul Harvest', 2, 'attack', 'thorn', 'uncommon', 'harvest',
    'Deal 12 damage. Heal 5 HP.', { dmg: 12, heal: 5 },
    { text: 'Deal 16 damage. Heal 7 HP.', fx: { dmg: 16, heal: 7 } });
  C('plague-bloom', 'Plague Bloom', 2, 'power', 'thorn', 'rare', 'bloom',
    'At the start of your turn, apply 2 Poison to ALL enemies.',
    { power: { kind: 'poisonTurn', amount: 2 } },
    { cost: 1, text: 'At the start of your turn, apply 2 Poison to ALL enemies.' });
  C('venom-detonation', 'Venom Detonation', 1, 'attack', 'thorn', 'rare', 'detonate',
    "Deal damage equal to twice the target's Poison. Apply 2 Poison.",
    { poisonBurst: 2, poison: 2 },
    { text: "Deal damage equal to 3 times the target's Poison. Apply 2 Poison.",
      fx: { poisonBurst: 3, poison: 2 } });
  C('phoenix-heart', 'Phoenix Heart', 1, 'power', 'thorn', 'rare', 'phoenix',
    'Gain 3 Regeneration.', { regen: 3 },
    { text: 'Gain 4 Regeneration.', fx: { regen: 4 } });

  // ---- Neutral: draw, energy, utility -------------------------------------
  C('battle-focus', 'Battle Focus', 1, 'skill', 'neutral', 'common', 'focus',
    'Draw 2 cards.', { draw: 2 },
    { text: 'Draw 3 cards.', fx: { draw: 3 } });
  C('second-wind', 'Second Wind', 1, 'skill', 'neutral', 'common', 'wind',
    'Heal 7 HP. Exhaust.', { heal: 7, exhaust: true },
    { text: 'Heal 11 HP. Exhaust.', fx: { heal: 11, exhaust: true } });
  C('fortify', 'Fortify', 2, 'skill', 'neutral', 'uncommon', 'fortify',
    'Gain 12 Block. Draw 1 card.', { block: 12, draw: 1 },
    { text: 'Gain 16 Block. Draw 2 cards.', fx: { block: 16, draw: 2 } });
  C('calm-mind', 'Calm Mind', 1, 'skill', 'neutral', 'uncommon', 'calm',
    'Gain 1 Energy. Draw 2 cards. Exhaust.',
    { energy: 1, draw: 2, exhaust: true },
    { text: 'Gain 1 Energy. Draw 3 cards. Exhaust.',
      fx: { energy: 1, draw: 3, exhaust: true } });
  C('piercing-rain', 'Piercing Rain', 2, 'attack', 'neutral', 'uncommon', 'rain',
    'Deal 5 damage 3 times.', { dmg: 5, hits: 3 },
    { text: 'Deal 7 damage 3 times.', fx: { dmg: 7, hits: 3 } });
  C('adrenaline-rush', 'Adrenaline Rush', 0, 'skill', 'neutral', 'rare', 'rush',
    'Gain 2 Energy. Draw 1 card. Exhaust.',
    { energy: 2, draw: 1, exhaust: true },
    { text: 'Gain 2 Energy. Draw 2 cards. Exhaust.',
      fx: { energy: 2, draw: 2, exhaust: true } });
  C('iron-rations', 'Iron Rations', 1, 'skill', 'neutral', 'uncommon', 'rations',
    'Heal 3 HP. Gain 6 Block. Exhaust.', { heal: 3, block: 6, exhaust: true },
    { text: 'Heal 5 HP. Gain 9 Block. Exhaust.',
      fx: { heal: 5, block: 9, exhaust: true } });
  C('time-sand', 'Sand of Hours', 1, 'skill', 'neutral', 'rare', 'sand',
    'Draw 3 cards. Exhaust.', { draw: 3, exhaust: true },
    { cost: 0, text: 'Draw 3 cards. Exhaust.' });

  // Resolve a card instance {id, up} into its effective definition.
  function resolve(inst) {
    const base = defs[inst.id];
    if (!base) return null;
    if (!inst.up || !base.up) return base;
    return Object.assign({}, base, base.up, { upgraded: true });
  }

  // Starter deck composition (10 cards).
  function starterDeck() {
    const deck = [];
    for (let i = 0; i < 5; i++) deck.push({ id: 'ember-slash', up: false });
    for (let i = 0; i < 4; i++) deck.push({ id: 'guard', up: false });
    deck.push({ id: 'kindle-jab', up: false });
    return deck;
  }

  // Draftable pool grouped by rarity (starters never appear as rewards).
  const pool = { common: [], uncommon: [], rare: [] };
  for (const id of Object.keys(defs)) {
    const r = defs[id].rarity;
    if (pool[r]) pool[r].push(id);
  }

  return { defs, resolve, starterDeck, pool,
           count: Object.keys(defs).length };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = CARDS;
