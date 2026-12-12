// engine.js — CINDERPATH run & combat rules (pure logic, no DOM).
//
// The whole game state is one plain, JSON-serializable `run` object:
//   run = { seed, rng, hp, maxHp, gold, deck, relics, potions,
//           map, nodeId, floor, stats, combat, screen, ... }
// Functions mutate the run and append human-readable lines to run.log plus
// transient visual events to run.fx (damage numbers, shakes) that the
// renderer consumes. Because nothing here touches the DOM, the same engine
// runs headless in Node for balance simulation.
'use strict';
const ENGINE = (() => {
  const R = (typeof RNG !== 'undefined') ? RNG : require('./rng.js');
  const C = (typeof CARDS !== 'undefined') ? CARDS : require('./cards-data.js');
  const B = (typeof BESTIARY !== 'undefined') ? BESTIARY : require('./enemies-data.js');

  const ROWS = 13;          // map rows before the boss row
  const LANES = 5;          // horizontal lanes on the map
  const BASE_ENERGY = 3;
  const HAND_SIZE = 5;

  // ---------------------------------------------------------------- helpers
  function log(run, msg) {
    run.log.push(msg);
    if (run.log.length > 80) run.log.shift();
  }
  function fx(run, ev) { run.fx.push(ev); }
  function relicHook(run, key) {
    let total = 0;
    for (const id of run.relics) {
      const h = B.relics[id] && B.relics[id].hook[key];
      if (typeof h === 'number') total += h;
      else if (h === true) total = true;
    }
    return total;
  }
  function hasRelic(run, id) { return run.relics.indexOf(id) >= 0; }
  function clampHp(run) { run.hp = Math.max(0, Math.min(run.maxHp, run.hp)); }

  // ------------------------------------------------------------------- map
  // Branching map: ROWS rows of 2–4 nodes across LANES lanes; each node
  // links forward to 1–3 nodes in the next row within one lane of itself.
  // Row 0 is always a battle, the last row before the boss always offers a
  // rest, elites only appear from row 4, and a single boss node caps the map.
  function genMap(rng) {
    const nodes = [];
    let nextId = 0;
    const rows = [];
    for (let row = 0; row < ROWS; row++) {
      const count = row === 0 ? R.int(rng, 2, 3) : R.int(rng, 2, 4);
      const lanes = R.shuffle(rng, [0, 1, 2, 3, 4]).slice(0, count)
        .sort((a, b) => a - b);
      const rowNodes = lanes.map((lane) => {
        const node = { id: nextId++, row, lane, type: 'battle',
                       next: [], visited: false };
        nodes.push(node);
        return node;
      });
      rows.push(rowNodes);
    }
    const boss = { id: nextId++, row: ROWS, lane: 2, type: 'boss',
                   next: [], visited: false };
    nodes.push(boss);

    // Assign room types with row-aware weights.
    for (const node of nodes) {
      if (node.type === 'boss') continue;
      if (node.row === 0) { node.type = 'battle'; continue; }
      if (node.row === ROWS - 1) { node.type = 'rest'; continue; }
      const pairs = [['battle', 46], ['event', 16], ['rest', 12],
                     ['shop', 10]];
      if (node.row >= 4) pairs.push(['elite', 12]);
      if (node.row < 3) pairs[2][1] = 4; // fewer early rests
      node.type = R.weighted(rng, pairs);
    }
    // Guarantee at least one shop and two elites somewhere on the map.
    const mid = nodes.filter((n) => n.row >= 3 && n.row < ROWS - 1);
    if (!nodes.some((n) => n.type === 'shop') && mid.length)
      R.pick(rng, mid).type = 'shop';
    let elites = nodes.filter((n) => n.type === 'elite').length;
    const eliteSpots = nodes.filter((n) => n.row >= 5 && n.row < ROWS - 1 &&
                                           n.type === 'battle');
    while (elites < 2 && eliteSpots.length) {
      R.pick(rng, eliteSpots).type = 'elite';
      elites++;
    }

    // Wire edges forward; then repair orphans so every node is reachable
    // and every node can reach the boss.
    for (let row = 0; row < ROWS - 1; row++) {
      for (const node of rows[row]) {
        const targets = rows[row + 1].filter(
          (t) => Math.abs(t.lane - node.lane) <= 1);
        const pool = targets.length ? targets : rows[row + 1];
        const links = R.shuffle(rng, pool.slice())
          .slice(0, R.int(rng, 1, Math.min(3, pool.length)));
        node.next = links.map((t) => t.id).sort((a, b) => a - b);
      }
      // every node in the next row needs at least one incoming edge
      for (const t of rows[row + 1]) {
        if (!rows[row].some((n) => n.next.indexOf(t.id) >= 0)) {
          const from = rows[row].slice().sort(
            (a, b) => Math.abs(a.lane - t.lane) - Math.abs(b.lane - t.lane))[0];
          from.next.push(t.id);
          from.next.sort((a, b) => a - b);
        }
      }
    }
    for (const node of rows[ROWS - 1]) node.next = [boss.id];
    return { nodes, bossId: boss.id, rows: ROWS };
  }

  function nodeById(run, id) { return run.map.nodes[id]; }
  function reachable(run) {
    if (run.nodeId === null || run.nodeId === undefined)
      return run.map.nodes.filter((n) => n.row === 0).map((n) => n.id);
    return nodeById(run, run.nodeId).next.slice();
  }

  // ------------------------------------------------------------------- run
  function newRun(seed) {
    const run = {
      version: 1,
      seed: String(seed),
      rng: R.make(seed),
      hp: 80, maxHp: 80, gold: 60,
      deck: C.starterDeck(),
      relics: [], potions: [null, null],
      map: null, nodeId: null, floor: 0,
      screen: 'map', combat: null, reward: null, shop: null,
      event: null, pending: null,
      log: [], fx: [],
      stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0,
               damageTaken: 0, goldEarned: 0, turns: 0, bestHit: 0 },
      over: null, // 'victory' | 'defeat'
    };
    run.map = genMap(run.rng);
    log(run, 'You set foot on the Cinderpath. Seed ' + run.seed + '.');
    return run;
  }

  function gainGold(run, amount) {
    const bonus = relicHook(run, 'goldBonus') || 0;
    const total = amount > 0 ? Math.round(amount * (1 + bonus)) : amount;
    run.gold = Math.max(0, run.gold + total);
    if (total > 0) run.stats.goldEarned += total;
    return total;
  }
  function heal(run, amount) {
    const before = run.hp;
    run.hp = Math.min(run.maxHp, run.hp + amount);
    return run.hp - before;
  }
  function hurtOutsideCombat(run, amount) {
    run.hp = Math.max(0, run.hp - amount);
    run.stats.damageTaken += amount;
    if (run.hp <= 0) { run.over = 'defeat'; run.screen = 'end'; }
  }

  function randomRelic(run) {
    const owned = new Set(run.relics);
    const pool = Object.keys(B.relics).filter((id) => !owned.has(id));
    if (!pool.length) return null;
    const id = R.pick(run.rng, pool);
    run.relics.push(id);
    const hook = B.relics[id].hook;
    if (hook.maxHp) { run.maxHp += hook.maxHp; heal(run, hook.maxHp); }
    log(run, 'Relic gained: ' + B.relics[id].name + '.');
    return id;
  }
  function randomPotion(run) {
    const slot = run.potions.indexOf(null);
    if (slot < 0) return null;
    const id = R.pick(run.rng, Object.keys(B.potions));
    run.potions[slot] = id;
    log(run, 'Potion gained: ' + B.potions[id].name + '.');
    return id;
  }

  // ---------------------------------------------------------------- combat
  function scaleEnemy(run, id, floor) {
    const def = B.enemies[id];
    const hpScale = def.tier === 'boss' ? 1 : 1 + floor * 0.028;
    const hp = Math.round(R.int(run.rng, def.hp[0], def.hp[1]) * hpScale);
    return {
      id, name: def.name, art: def.art, tier: def.tier,
      hp, maxHp: hp, block: 0,
      str: 0, vuln: 0, weak: 0, poison: 0,
      intent: null, lastMove: null, sameMove: 0, phase: 1,
      dmgBonus: Math.floor(floor / 5),
    };
  }

  function pickEncounter(run, node) {
    if (node.type === 'boss') return ['veskar'];
    if (node.type === 'elite')
      return [R.pick(run.rng, ['ashen-duelist', 'cinder-colossus'])];
    const table = B.encounters.find((e) => node.row <= e.until) ||
                  B.encounters[B.encounters.length - 1];
    if (table.pair.length && R.chance(run.rng, 0.42))
      return R.pick(run.rng, table.pair).slice();
    return [R.pick(run.rng, table.solo)];
  }

  function startCombat(run, node) {
    const ids = pickEncounter(run, node);
    const combat = {
      nodeType: node.type, floor: node.row + 1, turn: 0,
      enemies: ids.map((id) => scaleEnemy(run, id, node.row)),
      drawPile: R.shuffle(run.rng, run.deck.map((c) => ({ id: c.id, up: c.up }))),
      hand: [], discard: [], exhaustPile: [],
      energy: 0, maxEnergy: BASE_ENERGY + (relicHook(run, 'energyEveryTurn') || 0),
      block: relicHook(run, 'startBlock') || 0,
      str: relicHook(run, 'startStr') || 0,
      dex: relicHook(run, 'startDex') || 0,
      thorns: relicHook(run, 'startThorns') || 0,
      regen: 0, vuln: 0, weak: 0, frail: 0, poison: 0,
      powers: [], over: false, won: false,
    };
    run.combat = combat;
    run.screen = 'combat';
    run.stats.battles++;
    if (node.type === 'elite') run.stats.elites++;
    for (const e of combat.enemies) rollIntent(run, combat, e);
    log(run, '— ' + combat.enemies.map((e) => e.name).join(' & ') +
             ' blocks the path! —');
    if (node.type === 'boss')
      fx(run, { t: 'banner', text: 'VESKAR, HEART OF THE MOUNTAIN' });
    else if (node.type === 'elite')
      fx(run, { t: 'banner', text: 'ELITE — ' + combat.enemies[0].name.toUpperCase() });
    startPlayerTurn(run, true);
    return combat;
  }

  function rollIntent(run, combat, enemy) {
    const def = B.enemies[enemy.id];
    let moves = def.moves.filter((m) => !m.from || combat.turn + 1 >= m.from);
    // Avoid the same move three times in a row; bosses buff more when enraged.
    if (enemy.sameMove >= 2)
      moves = moves.filter((m) => m !== enemy.lastMove);
    if (!moves.length) moves = def.moves;
    const pairs = moves.map((m) => {
      let w = m.w;
      if (enemy.tier === 'boss' && enemy.phase === 2 &&
          (m.k === 'multi' || m.k === 'buff')) w += 2;
      if (m.k === 'heal' && enemy.hp > enemy.maxHp * 0.7) w = 0.01;
      return [m, w];
    });
    const move = R.weighted(run.rng, pairs);
    enemy.sameMove = move === enemy.lastMove ? enemy.sameMove + 1 : 1;
    enemy.lastMove = move;
    enemy.intent = move;
  }

  // The telegraphed damage of an intent, after Strength and Weak.
  function intentDamage(enemy) {
    const m = enemy.intent;
    if (!m || (m.k !== 'atk' && m.k !== 'multi')) return null;
    let per = m.v + enemy.dmgBonus + enemy.str;
    if (enemy.weak > 0) per = Math.floor(per * 0.75);
    return { per: Math.max(0, per), hits: m.hits || 1 };
  }

  function drawCards(run, n) {
    const c = run.combat;
    for (let i = 0; i < n; i++) {
      if (c.hand.length >= 10) break;
      if (!c.drawPile.length) {
        if (!c.discard.length) break;
        c.drawPile = R.shuffle(run.rng, c.discard);
        c.discard = [];
        log(run, 'Discard pile shuffled into the deck.');
      }
      c.hand.push(c.drawPile.pop());
    }
  }

  function startPlayerTurn(run, first) {
    const c = run.combat;
    c.turn++;
    run.stats.turns++;
    // Poison ticks at the start of the owner's turn.
    if (run.combat.poison > 0) {
      damagePlayer(run, c.poison, 'Poison', true);
      c.poison = Math.max(0, c.poison - 1);
      if (checkCombatEnd(run)) return;
    }
    if (c.regen > 0) { heal(run, c.regen); fx(run, { t: 'heal', who: 'player', amount: c.regen }); }
    if (!first && !relicHook(run, 'retainBlock')) c.block = 0;
    c.energy = c.maxEnergy + (first ? (relicHook(run, 'firstTurnEnergy') || 0) : 0);
    for (const p of c.powers) {
      if (p.kind === 'strTurn') { c.str += p.amount; log(run, 'Ember Ascendant: +' + p.amount + ' Strength.'); }
      if (p.kind === 'blockTurn') { c.block += p.amount + c.dex; }
      if (p.kind === 'poisonTurn')
        for (const e of c.enemies) if (e.hp > 0) e.poison += p.amount;
    }
    drawCards(run, HAND_SIZE + (first ? (relicHook(run, 'firstTurnDraw') || 0) : 0));
    log(run, 'Turn ' + c.turn + ' — your move.');
  }

  function damageEnemy(run, enemy, raw, source) {
    if (enemy.hp <= 0) return 0;
    let amount = raw;
    if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
    const blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    const dealt = amount - blocked;
    enemy.hp = Math.max(0, enemy.hp - dealt);
    run.stats.damageDealt += dealt;
    if (dealt > run.stats.bestHit) run.stats.bestHit = dealt;
    fx(run, { t: 'dmg', who: 'enemy', idx: run.combat.enemies.indexOf(enemy),
              amount: dealt, blocked });
    log(run, source + ' hits ' + enemy.name + ' for ' + dealt +
             (blocked ? ' (' + blocked + ' blocked)' : '') + '.');
    // Boss phase change at half HP: enrage.
    if (enemy.tier === 'boss' && enemy.phase === 1 &&
        enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
      enemy.phase = 2;
      enemy.str += 3;
      enemy.block += 15;
      fx(run, { t: 'enrage', idx: run.combat.enemies.indexOf(enemy) });
      log(run, 'VESKAR cracks open — molten fury! +3 Strength, +15 Block.');
    }
    if (enemy.hp <= 0) {
      fx(run, { t: 'death', idx: run.combat.enemies.indexOf(enemy) });
      log(run, enemy.name + ' crumbles to ash.');
    }
    return dealt;
  }

  function damagePlayer(run, raw, source, ignoreBlock) {
    const c = run.combat;
    let amount = raw;
    if (c && c.vuln > 0 && !ignoreBlock) amount = Math.floor(amount * 1.5);
    let blocked = 0;
    if (c && !ignoreBlock) {
      blocked = Math.min(c.block, amount);
      c.block -= blocked;
    }
    const dealt = amount - blocked;
    run.hp = Math.max(0, run.hp - dealt);
    run.stats.damageTaken += dealt;
    fx(run, { t: 'dmg', who: 'player', amount: dealt, blocked });
    log(run, source + ' hits you for ' + dealt +
             (blocked ? ' (' + blocked + ' blocked)' : '') + '.');
    return dealt;
  }

  function gainBlock(run, amount) {
    const c = run.combat;
    let total = amount + c.dex;
    if (c.frail > 0) total = Math.floor(total * 0.75);
    c.block += Math.max(0, total);
    fx(run, { t: 'block', who: 'player', amount: Math.max(0, total) });
    return Math.max(0, total);
  }

  function aliveEnemies(run) {
    return run.combat.enemies.filter((e) => e.hp > 0);
  }

  function checkCombatEnd(run) {
    const c = run.combat;
    if (!c || c.over) return c ? c.over : false;
    if (run.hp <= 0) {
      c.over = true; c.won = false;
      run.over = 'defeat'; run.screen = 'end';
      log(run, 'The mountain claims another climber.');
      return true;
    }
    if (!aliveEnemies(run).length) {
      c.over = true; c.won = true;
      finishCombat(run);
      return true;
    }
    return false;
  }

  function finishCombat(run) {
    const c = run.combat;
    const healAfter = relicHook(run, 'healAfterCombat') || 0;
    if (healAfter) heal(run, healAfter);
    if (c.nodeType === 'boss') {
      run.over = 'victory'; run.screen = 'end';
      log(run, 'VESKAR shatters. The summit is yours!');
      return;
    }
    // Rewards: gold always, a card draft, relic from elites, potion chance.
    const gold = c.nodeType === 'elite' ? R.int(run.rng, 55, 80)
                                        : R.int(run.rng, 18, 34);
    const reward = { gold: gainGold(run, gold),
                     cards: draftCards(run, c.nodeType === 'elite'),
                     relic: null, potion: null, taken: false };
    if (c.nodeType === 'elite') reward.relic = randomRelic(run);
    if (R.chance(run.rng, 0.35)) reward.potion = randomPotion(run);
    run.reward = reward;
    run.screen = 'reward';
    log(run, 'Victory! +' + reward.gold + ' Gold.');
  }

  function draftCards(run, elite) {
    const picks = [];
    const seen = new Set();
    while (picks.length < 3) {
      const rarity = R.weighted(run.rng, elite
        ? [['common', 35], ['uncommon', 45], ['rare', 20]]
        : [['common', 58], ['uncommon', 32], ['rare', 10]]);
      const id = R.pick(run.rng, C.pool[rarity]);
      if (seen.has(id)) continue;
      seen.add(id);
      picks.push({ id, up: R.chance(run.rng, 0.12) });
    }
    return picks;
  }

  // Play hand[handIdx] at enemies[targetIdx] (target ignored for
  // non-targeted cards). Returns true if the play was legal.
  function playCard(run, handIdx, targetIdx) {
    const c = run.combat;
    if (!c || c.over) return false;
    const inst = c.hand[handIdx];
    if (!inst) return false;
    const def = C.resolve(inst);
    if (def.cost > c.energy) return false;
    const needsTarget = (def.type === 'attack' && !def.fx.aoe) ||
                        def.fx.poison || def.fx.vuln || def.fx.weak ||
                        def.fx.poisonBurst;
    let target = c.enemies[targetIdx];
    if (needsTarget && (!target || target.hp <= 0))
      target = aliveEnemies(run)[0];
    if (needsTarget && !target) return false;

    c.energy -= def.cost;
    c.hand.splice(handIdx, 1);
    run.stats.cardsPlayed++;
    fx(run, { t: 'card', name: def.name, arch: def.arch });
    log(run, 'You play ' + def.name + '.');
    applyFx(run, def, target);
    if (def.fx.exhaust || def.type === 'power') c.exhaustPile.push(inst);
    else c.discard.push(inst);
    checkCombatEnd(run);
    return true;
  }

  function applyFx(run, def, target) {
    const c = run.combat;
    const f = def.fx;
    const strBonus = c.str * (f.strMult || 1);
    if (f.shieldSlam) {
      damageEnemy(run, target, c.block, def.name);
    }
    if (f.poisonBurst && target) {
      // Payoff for a Poison stack: burst it without consuming it.
      damageEnemy(run, target, target.poison * f.poisonBurst, def.name);
    }
    if (f.dmg) {
      const hits = f.hits || 1;
      for (let i = 0; i < hits && target.hp > 0; i++) {
        let raw = f.dmg + strBonus;
        if (c.weak > 0) raw = Math.floor(raw * 0.75);
        if (f.vulnBonus && target.vuln > 0) raw += f.vulnBonus;
        damageEnemy(run, target, Math.max(0, raw), def.name);
      }
    }
    if (f.aoe) {
      for (const e of aliveEnemies(run)) {
        let raw = f.aoe + c.str;
        if (c.weak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(run, e, Math.max(0, raw), def.name);
      }
    }
    if (f.block) gainBlock(run, f.block);
    if (target && target.hp > 0) {
      if (f.vuln) target.vuln += f.vuln;
      if (f.weak) target.weak += f.weak;
      if (f.poison) target.poison += f.poison;
    }
    for (const e of aliveEnemies(run)) {
      if (f.aoeVuln) e.vuln += f.aoeVuln;
      if (f.aoeWeak) e.weak += f.aoeWeak;
      if (f.aoePoison) e.poison += f.aoePoison;
    }
    if (f.str) c.str += f.str;
    if (f.dex) c.dex += f.dex;
    if (f.thorns) c.thorns += f.thorns;
    if (f.regen) c.regen += f.regen;
    if (f.heal) { heal(run, f.heal); fx(run, { t: 'heal', who: 'player', amount: f.heal }); }
    if (f.energy) c.energy += f.energy;
    if (f.power) c.powers.push({ kind: f.power.kind, amount: f.power.amount,
                                 name: def.name });
    if (f.selfDmg) damagePlayer(run, f.selfDmg, def.name, true);
    if (f.draw) drawCards(run, f.draw);
  }

  function usePotion(run, slot, targetIdx) {
    const c = run.combat;
    const id = run.potions[slot];
    if (!id || !c || c.over) return false;
    run.potions[slot] = null;
    log(run, 'You use ' + B.potions[id].name + '.');
    fx(run, { t: 'card', name: B.potions[id].name, arch: 'neutral' });
    if (id === 'ember-flask') {
      const t = (c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0)
        ? c.enemies[targetIdx] : aliveEnemies(run)[0];
      if (t) damageEnemy(run, t, 14, 'Ember Flask');
    } else if (id === 'aegis-tonic') {
      c.block += 14;
      fx(run, { t: 'block', who: 'player', amount: 14 });
    } else if (id === 'surge-draught') {
      c.energy += 2;
      drawCards(run, 2);
    }
    checkCombatEnd(run);
    return true;
  }

  // End the player's turn: discard hand, enemies act on their intents,
  // statuses decay, new intents roll, next player turn begins.
  function endTurn(run) {
    const c = run.combat;
    if (!c || c.over) return;
    c.discard.push.apply(c.discard, c.hand);
    c.hand = [];
    fx(run, { t: 'enemyTurn' });

    for (const enemy of c.enemies) {
      if (enemy.hp <= 0) continue;
      // Enemy poison ticks before it acts; its Block then expires.
      if (enemy.poison > 0) {
        enemy.hp = Math.max(0, enemy.hp - enemy.poison);
        fx(run, { t: 'dmg', who: 'enemy', idx: c.enemies.indexOf(enemy),
                  amount: enemy.poison, blocked: 0, poison: true });
        log(run, 'Poison burns ' + enemy.name + ' for ' + enemy.poison + '.');
        enemy.poison = Math.max(0, enemy.poison - 1);
        if (enemy.hp <= 0) {
          fx(run, { t: 'death', idx: c.enemies.indexOf(enemy) });
          log(run, enemy.name + ' succumbs to poison.');
          continue;
        }
      }
      enemy.block = 0;
      const m = enemy.intent;
      if (m) enemyAct(run, enemy, m);
      if (checkCombatEnd(run)) return;
    }
    if (checkCombatEnd(run)) return;

    // Decay timed statuses on both sides.
    for (const e of c.enemies) {
      e.vuln = Math.max(0, e.vuln - 1);
      e.weak = Math.max(0, e.weak - 1);
    }
    c.vuln = Math.max(0, c.vuln - 1);
    c.weak = Math.max(0, c.weak - 1);
    c.frail = Math.max(0, c.frail - 1);
    for (const e of c.enemies) if (e.hp > 0) rollIntent(run, c, e);
    startPlayerTurn(run, false);
    if (!c.over) fx(run, { t: 'banner', text: 'YOUR TURN' });
  }

  function enemyAct(run, enemy, m) {
    const c = run.combat;
    fx(run, { t: 'enemyAct', idx: c.enemies.indexOf(enemy), kind: m.k });
    if (m.k === 'atk' || m.k === 'multi') {
      const dmg = intentDamage(enemy);
      for (let i = 0; i < dmg.hits; i++) {
        damagePlayer(run, dmg.per, enemy.name, false);
        if (c.thorns > 0 && enemy.hp > 0) {
          enemy.hp = Math.max(0, enemy.hp - c.thorns);
          fx(run, { t: 'dmg', who: 'enemy', idx: c.enemies.indexOf(enemy),
                    amount: c.thorns, blocked: 0 });
          log(run, 'Thorns sting ' + enemy.name + ' for ' + c.thorns + '.');
          if (enemy.hp <= 0) {
            fx(run, { t: 'death', idx: c.enemies.indexOf(enemy) });
            log(run, enemy.name + ' is shredded by thorns.');
            break;
          }
        }
        if (run.hp <= 0) return;
      }
    } else if (m.k === 'block') {
      enemy.block += m.v;
      log(run, enemy.name + ' braces for ' + m.v + ' Block.');
    } else if (m.k === 'buff') {
      enemy.str += m.str;
      log(run, enemy.name + ' grows stronger (+' + m.str + ' Strength).');
    } else if (m.k === 'debuff') {
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
      if (m.frail) c.frail += m.frail;
      log(run, enemy.name + ' hexes you.');
    } else if (m.k === 'poison') {
      c.poison += m.v;
      log(run, enemy.name + ' spits venom (' + m.v + ' Poison).');
    } else if (m.k === 'heal') {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + m.v);
      fx(run, { t: 'heal', who: 'enemy', idx: c.enemies.indexOf(enemy), amount: m.v });
      log(run, enemy.name + ' mends itself for ' + m.v + '.');
    }
  }

  // ------------------------------------------------------------ map travel
  function enterNode(run, nodeId) {
    const node = nodeById(run, nodeId);
    if (!node || reachable(run).indexOf(nodeId) < 0) return false;
    node.visited = true;
    run.nodeId = nodeId;
    run.floor = node.row + 1;
    run.reward = null; run.shop = null; run.event = null;
    if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
      startCombat(run, node);
    } else if (node.type === 'shop') {
      run.shop = genShop(run);
      run.screen = 'shop';
    } else if (node.type === 'rest') {
      run.screen = 'rest';
    } else if (node.type === 'event') {
      run.event = { def: R.pick(run.rng, B.events), resolved: null };
      run.screen = 'event';
    }
    return true;
  }

  function backToMap(run) {
    run.screen = 'map';
    run.combat = null; run.reward = null; run.shop = null; run.event = null;
  }

  // ------------------------------------------------------------------ shop
  function price(run, base) {
    const d = relicHook(run, 'shopDiscount') || 0;
    return Math.max(1, Math.round(base * (1 - d)));
  }
  function genShop(run) {
    const cards = draftCards(run, false).concat(draftCards(run, true).slice(0, 2))
      .map((inst) => {
        const rarity = C.defs[inst.id].rarity;
        const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 90 : 55;
        return { inst, price: price(run, base + R.int(run.rng, -8, 12)),
                 sold: false };
      });
    const relicPool = Object.keys(B.relics)
      .filter((id) => run.relics.indexOf(id) < 0);
    const relicId = relicPool.length ? R.pick(run.rng, relicPool) : null;
    const potionId = R.pick(run.rng, Object.keys(B.potions));
    return {
      cards,
      relic: relicId ? { id: relicId, price: price(run, 160), sold: false } : null,
      potion: { id: potionId, price: price(run, B.potions[potionId].price),
                sold: false },
      removePrice: price(run, 75), removed: false,
    };
  }
  function buyShopCard(run, idx) {
    const item = run.shop.cards[idx];
    if (!item || item.sold || run.gold < item.price) return false;
    run.gold -= item.price; item.sold = true;
    run.deck.push({ id: item.inst.id, up: item.inst.up });
    log(run, 'Bought ' + C.defs[item.inst.id].name + '.');
    return true;
  }
  function buyShopRelic(run) {
    const item = run.shop.relic;
    if (!item || item.sold || run.gold < item.price) return false;
    run.gold -= item.price; item.sold = true;
    run.relics.push(item.id);
    const hook = B.relics[item.id].hook;
    if (hook.maxHp) { run.maxHp += hook.maxHp; heal(run, hook.maxHp); }
    log(run, 'Bought relic ' + B.relics[item.id].name + '.');
    return true;
  }
  function buyShopPotion(run) {
    const item = run.shop.potion;
    const slot = run.potions.indexOf(null);
    if (!item || item.sold || slot < 0 || run.gold < item.price) return false;
    run.gold -= item.price; item.sold = true;
    run.potions[slot] = item.id;
    return true;
  }
  function removeCardAt(run, deckIdx, cost) {
    if (cost && run.gold < cost) return false;
    if (!run.deck[deckIdx]) return false;
    if (cost) run.gold -= cost;
    const gone = run.deck.splice(deckIdx, 1)[0];
    log(run, 'Removed ' + C.defs[gone.id].name + ' from your deck.');
    return true;
  }

  // ------------------------------------------------------------------ rest
  function restHeal(run) {
    const amount = Math.round(run.maxHp * 0.3) +
                   (relicHook(run, 'healOnRestBonus') || 0);
    const healed = heal(run, amount);
    log(run, 'You rest by the embers and heal ' + healed + ' HP.');
    return healed;
  }
  function upgradeCardAt(run, deckIdx) {
    const inst = run.deck[deckIdx];
    if (!inst || inst.up || !C.defs[inst.id].up) return false;
    inst.up = true;
    log(run, 'Upgraded ' + C.defs[inst.id].name + '.');
    return true;
  }

  // ---------------------------------------------------------------- events
  function resolveEvent(run, choiceIdx) {
    const ev = run.event;
    if (!ev || ev.resolved) return null;
    const choice = ev.def.choices[choiceIdx];
    if (!choice) return null;
    const f = choice.fx;
    const notes = [];
    if (f.gold) {
      if (f.gold < 0 && run.gold < -f.gold) return null; // pick another
      const got = gainGold(run, f.gold);
      notes.push((got >= 0 ? '+' : '') + got + ' Gold.');
    }
    if (f.heal) notes.push('Healed ' + heal(run, f.heal) + ' HP.');
    if (f.maxHp) { run.maxHp += f.maxHp; heal(run, f.maxHp);
                   notes.push('+' + f.maxHp + ' Max HP.'); }
    if (f.dmg) { hurtOutsideCombat(run, f.dmg);
                 notes.push('Lost ' + f.dmg + ' HP.');
                 if (run.over) { ev.resolved = notes.join(' ');
                                 return ev.resolved; } }
    if (f.relic) { const id = randomRelic(run);
                   notes.push(id ? 'Gained ' + B.relics[id].name + '.'
                                 : 'The altar is silent.'); }
    if (f.potion) { const id = randomPotion(run);
                    notes.push(id ? 'Gained ' + B.potions[id].name + '.'
                                  : 'Your potion belt is full.'); }
    if (f.rareCard) {
      const id = R.pick(run.rng, C.pool.rare);
      run.deck.push({ id, up: false });
      notes.push('Gained ' + C.defs[id].name + '.');
    }
    if (f.upgradeRandom) {
      const spots = run.deck.map((c, i) => i)
        .filter((i) => !run.deck[i].up && C.defs[run.deck[i].id].up);
      if (spots.length) {
        const i = R.pick(run.rng, spots);
        upgradeCardAt(run, i);
        notes.push('Upgraded ' + C.defs[run.deck[i].id].name + '.');
      } else notes.push('Nothing left to upgrade.');
    }
    if (f.removeStarter) {
      const i = run.deck.findIndex((c) => C.defs[c.id].rarity === 'starter');
      if (i >= 0) { const name = C.defs[run.deck[i].id].name;
                    run.deck.splice(i, 1);
                    notes.push('Removed ' + name + '.'); }
      else notes.push('No starter cards remain.');
    }
    if (f.gamble) {
      if (run.gold < f.gamble) notes.push('You cannot cover the bet.');
      else if (R.chance(run.rng, 0.5)) {
        run.gold -= f.gamble; // stake down, then the pot pays out
        const pot = gainGold(run, f.gamble * 2 + 10);
        notes.push('The dice love you! +' + pot + ' Gold (stake included).');
      } else {
        run.gold -= f.gamble;
        notes.push('Snake eyes. -' + f.gamble + ' Gold.');
      }
    }
    if (!notes.length) notes.push('You move on, unchanged.');
    ev.resolved = notes.join(' ');
    log(run, ev.def.title + ': ' + ev.resolved);
    return ev.resolved;
  }

  // ---------------------------------------------------------------- reward
  function takeRewardCard(run, idx) {
    const r = run.reward;
    if (!r || r.taken || !r.cards[idx]) return false;
    r.taken = true;
    run.deck.push({ id: r.cards[idx].id, up: r.cards[idx].up });
    log(run, 'Added ' + C.defs[r.cards[idx].id].name + ' to your deck.');
    return true;
  }
  function skipRewardCard(run) {
    if (run.reward) run.reward.taken = true;
  }

  return {
    ROWS, LANES, BASE_ENERGY, HAND_SIZE,
    newRun, genMap, nodeById, reachable, enterNode, backToMap,
    startCombat, playCard, endTurn, usePotion, intentDamage,
    aliveEnemies, draftCards, takeRewardCard, skipRewardCard,
    genShop, buyShopCard, buyShopRelic, buyShopPotion, removeCardAt,
    restHeal, upgradeCardAt, resolveEvent, randomRelic, randomPotion,
    gainGold, heal, relicHook, hasRelic, log,
  };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
