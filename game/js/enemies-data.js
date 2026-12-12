// enemies-data.js — bestiary, relics, potions and events for CINDERPATH.
//
// Enemy move vocabulary (interpreted by engine.js, telegraphed as intents):
//   atk    {v}            single hit for v damage
//   multi  {v, hits}      hits separate strikes of v damage
//   block  {v}            gain v Block
//   buff   {str}          gain Strength (permanent, this combat)
//   debuff {weak|vuln|frail}  apply a status to the player
//   poison {v}            apply Poison to the player
//   heal   {v}            restore HP
// `w` is the move's selection weight; `from` is the earliest turn it may
// be chosen (turn 1 is always a readable attack or guard, never a buff).
'use strict';
const BESTIARY = (() => {
  const enemies = {};
  function E(id, name, hp, art, tier, moves) {
    enemies[id] = { id, name, hp, art, tier, moves };
  }

  // ---- Regular enemies (10) ------------------------------------------------
  E('ash-rat', 'Ash Rat', [26, 32], 'rat', 'normal', [
    { k: 'atk', v: 6, w: 3 }, { k: 'multi', v: 3, hits: 2, w: 2 },
    { k: 'debuff', weak: 1, w: 1, from: 2 }]);
  E('cinder-imp', 'Cinder Imp', [30, 38], 'imp', 'normal', [
    { k: 'atk', v: 7, w: 3 }, { k: 'buff', str: 2, w: 1, from: 2 },
    { k: 'atk', v: 10, w: 1, from: 3 }]);
  E('stone-sentry', 'Stone Sentry', [42, 50], 'sentry', 'normal', [
    { k: 'atk', v: 8, w: 2 }, { k: 'block', v: 10, w: 2 },
    { k: 'atk', v: 12, w: 1, from: 3 }]);
  E('thorn-witch', 'Thorn Witch', [34, 42], 'witch', 'normal', [
    { k: 'poison', v: 3, w: 2 }, { k: 'atk', v: 7, w: 2 },
    { k: 'debuff', frail: 2, w: 1, from: 2 }]);
  E('glass-serpent', 'Glass Serpent', [36, 44], 'serpent', 'normal', [
    { k: 'multi', v: 4, hits: 2, w: 3 }, { k: 'atk', v: 11, w: 2 },
    { k: 'debuff', vuln: 2, w: 1, from: 2 }]);
  E('furnace-brute', 'Furnace Brute', [46, 54], 'brute', 'normal', [
    { k: 'atk', v: 11, w: 3 }, { k: 'block', v: 8, w: 1 },
    { k: 'buff', str: 2, w: 1, from: 3 }]);
  E('grave-moth', 'Grave Moth', [28, 36], 'moth', 'normal', [
    { k: 'atk', v: 6, w: 2 }, { k: 'debuff', weak: 2, w: 2, from: 2 },
    { k: 'heal', v: 8, w: 1, from: 3 }]);
  E('rust-knight', 'Rust Knight', [42, 50], 'knight', 'normal', [
    { k: 'atk', v: 10, w: 3 }, { k: 'block', v: 12, w: 2 },
    { k: 'multi', v: 5, hits: 2, w: 1, from: 2 }]);
  E('mire-hag', 'Mire Hag', [40, 48], 'hag', 'normal', [
    { k: 'poison', v: 4, w: 2 }, { k: 'atk', v: 8, w: 2 },
    { k: 'debuff', frail: 2, w: 1, from: 2 }]);
  E('bell-wraith', 'Bell Wraith', [38, 46], 'wraith', 'normal', [
    { k: 'atk', v: 9, w: 2 }, { k: 'multi', v: 4, hits: 3, w: 2, from: 2 },
    { k: 'buff', str: 2, w: 1, from: 3 }]);

  // ---- Elites (2) ----------------------------------------------------------
  E('ashen-duelist', 'Ashen Duelist', [86, 96], 'duelist', 'elite', [
    { k: 'multi', v: 5, hits: 3, w: 3 }, { k: 'atk', v: 15, w: 2 },
    { k: 'block', v: 14, w: 1 }, { k: 'buff', str: 2, w: 1, from: 3 }]);
  E('cinder-colossus', 'Cinder Colossus', [102, 114], 'colossus', 'elite', [
    { k: 'atk', v: 16, w: 3 }, { k: 'block', v: 16, w: 2 },
    { k: 'multi', v: 7, hits: 2, w: 2, from: 2 },
    { k: 'buff', str: 3, w: 1, from: 4 }]);

  // ---- Boss: two phases, enrages below half HP (engine handles phase 2) ----
  E('veskar', 'VESKAR, Heart of the Mountain', [205, 205], 'veskar', 'boss', [
    { k: 'atk', v: 14, w: 3 }, { k: 'multi', v: 6, hits: 3, w: 2 },
    { k: 'block', v: 18, w: 1 }, { k: 'debuff', vuln: 2, w: 1, from: 2 },
    { k: 'buff', str: 2, w: 1, from: 3 }]);

  // Encounter tables by act progress. Early floors are single, gentle foes;
  // later floors pair enemies up. `solo`/`pair` list enemy ids.
  const encounters = [
    { until: 2,  solo: ['ash-rat', 'cinder-imp', 'grave-moth'], pair: [] },
    { until: 5,  solo: ['stone-sentry', 'thorn-witch', 'glass-serpent', 'cinder-imp'],
                  pair: [['ash-rat', 'ash-rat'], ['cinder-imp', 'grave-moth']] },
    { until: 9,  solo: ['furnace-brute', 'rust-knight', 'mire-hag', 'bell-wraith'],
                  pair: [['ash-rat', 'thorn-witch'], ['glass-serpent', 'grave-moth'],
                         ['cinder-imp', 'cinder-imp']] },
    { until: 99, solo: ['furnace-brute', 'bell-wraith', 'rust-knight'],
                  pair: [['rust-knight', 'grave-moth'], ['mire-hag', 'glass-serpent'],
                         ['furnace-brute', 'ash-rat'], ['bell-wraith', 'thorn-witch']] },
  ];

  // ---- Relics (12 passive artifacts) ---------------------------------------
  // Hook fields read by engine.js: maxHp, healAfterCombat, startBlock,
  // firstTurnEnergy, firstTurnDraw, startStr, startDex, startThorns,
  // goldBonus (fraction), shopDiscount (fraction), healOnRestBonus,
  // energyEveryTurn (extra max energy), retainBlock (Block persists).
  const relics = {};
  function R(id, name, icon, desc, hook) {
    relics[id] = { id, name, icon, desc, hook };
  }
  R('ember-heart', 'Ember Heart', 'heart', '+8 Max HP. Heal 8 now.', { maxHp: 8 });
  R('iron-buckler', 'Iron Buckler', 'buckler', 'Start each combat with 8 Block.', { startBlock: 8 });
  R('swift-boots', 'Swift Boots', 'boots', 'Draw 2 extra cards on turn 1.', { firstTurnDraw: 2 });
  R('surge-crystal', 'Surge Crystal', 'crystal', '+1 Energy on turn 1.', { firstTurnEnergy: 1 });
  R('war-banner', 'War Banner', 'banner', 'Start each combat with 1 Strength.', { startStr: 1 });
  R('duelist-glove', 'Duelist Glove', 'glove', 'Start each combat with 1 Dexterity.', { startDex: 1 });
  R('thorn-crown', 'Thorn Crown', 'crown', 'Start each combat with 3 Thorns.', { startThorns: 3 });
  R('blood-vial', 'Blood Vial', 'vial', 'Heal 4 HP after each combat.', { healAfterCombat: 4 });
  R('gilded-coin', 'Gilded Coin', 'coin', 'Gain 30% more Gold.', { goldBonus: 0.3 });
  R('merchant-seal', 'Merchant Seal', 'seal', 'Shop prices are 25% lower.', { shopDiscount: 0.25 });
  R('deep-lantern', 'Deep Lantern', 'lantern', '+1 Max Energy every turn.', { energyEveryTurn: 1 });
  R('glacier-core', 'Glacier Core', 'core', 'Your Block no longer expires.', { retainBlock: true });

  // ---- Potions (3) ---------------------------------------------------------
  const potions = {
    'ember-flask': { id: 'ember-flask', name: 'Ember Flask', icon: 'flask',
      desc: 'Deal 14 damage to an enemy.', price: 45 },
    'aegis-tonic': { id: 'aegis-tonic', name: 'Aegis Tonic', icon: 'tonic',
      desc: 'Gain 14 Block.', price: 45 },
    'surge-draught': { id: 'surge-draught', name: 'Surge Draught', icon: 'draught',
      desc: 'Gain 2 Energy and draw 2 cards.', price: 55 },
  };

  // ---- Events (6 branching choices, resolved by engine.js) -----------------
  const events = [
    { id: 'wishing-well', title: 'The Ashen Well', art: 'well',
      body: 'A stone well breathes warm air. Something glitters far below, ' +
            'and the rope beside it is older than the mountain road.',
      choices: [
        { label: 'Climb down for the glitter', hint: 'Risky. Rich.',
          fx: { gold: 70, dmg: 8 } },
        { label: 'Drink from the bucket', hint: 'Heal 14 HP.',
          fx: { heal: 14 } },
        { label: 'Leave it be', hint: 'Nothing happens.', fx: {} }] },
    { id: 'wandering-smith', title: 'The Wandering Smith', art: 'smith',
      body: 'A smith with ember-bright eyes offers to reforge one of your ' +
            'cards — for a fair price, she says, grinning.',
      choices: [
        { label: 'Pay 60 Gold: upgrade a random card', hint: 'Permanent upgrade.',
          fx: { gold: -60, upgradeRandom: true } },
        { label: 'Pay 40 Gold: remove a random starter card', hint: 'A leaner deck.',
          fx: { gold: -40, removeStarter: true } },
        { label: 'Decline politely', hint: 'Keep your gold.', fx: {} }] },
    { id: 'shrine', title: 'Shrine of Cinders', art: 'shrine',
      body: 'Offerings of ash and bone ring a black altar. The air hums ' +
            'with a bargain waiting to be struck.',
      choices: [
        { label: 'Offer blood: lose 10 HP, gain a relic', hint: 'Power has a price.',
          fx: { dmg: 10, relic: true } },
        { label: 'Pray quietly', hint: 'Heal 10 HP.', fx: { heal: 10 } },
        { label: 'Take the offering coins', hint: '+45 Gold. The hum stops.',
          fx: { gold: 45 } }] },
    { id: 'lost-caravan', title: 'The Lost Caravan', art: 'caravan',
      body: 'A supply cart lies overturned, its driver long gone. Crates ' +
            'of trail rations and a locked strongbox remain.',
      choices: [
        { label: 'Take the rations', hint: 'Heal 18 HP.', fx: { heal: 18 } },
        { label: 'Force the strongbox', hint: '+80 Gold, lose 6 HP.',
          fx: { gold: 80, dmg: 6 } },
        { label: 'Search the crates', hint: 'Gain a random potion.',
          fx: { potion: true } }] },
    { id: 'mirror-pool', title: 'The Mirror Pool', art: 'pool',
      body: 'Still black water shows you — older, scarred, and holding a ' +
            'deck you do not recognize. It reaches out a card.',
      choices: [
        { label: 'Take the offered card', hint: 'Gain a random rare card.',
          fx: { rareCard: true } },
        { label: 'Drink deep', hint: '+6 Max HP.', fx: { maxHp: 6 } },
        { label: 'Walk away', hint: 'Some doors stay shut.', fx: {} }] },
    { id: 'gambling-imp', title: 'The Gambling Imp', art: 'imp',
      body: '"Double or nothing!" squeaks an imp, shaking a cup of bone ' +
            'dice. "Fifty gold says the mountain loves you today."',
      choices: [
        { label: 'Bet 50 Gold', hint: '50%: win 110. 50%: lose the bet.',
          fx: { gamble: 50 } },
        { label: 'Offer 20 Gold for a potion', hint: 'A sure thing.',
          fx: { gold: -20, potion: true } },
        { label: 'No deal', hint: 'The imp pouts.', fx: {} }] },
  ];

  return { enemies, encounters, relics, potions, events };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = BESTIARY;
