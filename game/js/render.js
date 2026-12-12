// render.js — DOM builders for CINDERPATH screens (pure string templates).
// main.js owns state and input; everything here turns a run object into
// HTML. Card text numbers are highlighted so effects read at a glance.
'use strict';
const RENDER = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const STATUS_INFO = {
    vuln: ['Vulnerable', 'Takes 50% more damage from attacks.'],
    weak: ['Weak', 'Deals 25% less attack damage.'],
    frail: ['Frail', 'Gains 25% less Block from cards.'],
    poison: ['Poison', 'Loses this much HP at the start of its turn, then Poison drops by 1.'],
    str: ['Strength', 'Attacks deal this much extra damage.'],
    dex: ['Dexterity', 'Cards grant this much extra Block.'],
    thorns: ['Thorns', 'Attackers take this much damage back.'],
    regen: ['Regeneration', 'Heals this much at the start of your turn.'],
  };

  function backdrop() {
    let dots = '';
    for (let i = 0; i < 26; i++) {
      const left = (i * 37.7) % 100;
      const size = 4 + (i % 5) * 2.2;
      const dur = 7 + (i % 7) * 1.7;
      const delay = -(i * 1.31) % 12;
      dots += '<span class="ember-dot" style="left:' + left + '%;bottom:-3%;' +
        'width:' + size + 'px;height:' + size + 'px;animation-duration:' +
        dur + 's;animation-delay:' + delay + 's"></span>';
    }
    return '<div class="backdrop">' +
      '<svg class="ridge" viewBox="0 0 1280 360" preserveAspectRatio="none">' +
      '<path d="M0 360 L0 240 L180 130 L340 220 L520 90 L700 210 L880 110 ' +
      'L1060 225 L1280 140 L1280 360Z" fill="rgba(20,12,28,.55)"/>' +
      '<path d="M0 360 L0 300 L240 205 L460 285 L680 185 L920 290 L1120 220 ' +
      'L1280 275 L1280 360Z" fill="rgba(12,7,18,.8)"/></svg>' +
      '<svg style="position:absolute;inset:0;width:100%;height:100%" ' +
      'viewBox="0 0 1280 800" preserveAspectRatio="none">' +
      '<circle cx="1096" cy="92" r="44" fill="rgba(255,190,120,.10)"/>' +
      '<circle cx="1096" cy="92" r="27" fill="rgba(255,224,178,.30)"/>' +
      '<circle cx="1086" cy="84" r="6" fill="rgba(210,170,130,.30)"/>' +
      '<circle cx="1106" cy="100" r="4" fill="rgba(210,170,130,.30)"/>' +
      '<circle cx="1098" cy="104" r="3" fill="rgba(210,170,130,.28)"/>' +
      '</svg>' + dots + '</div>';
  }

  function topbar(run, muted) {
    let relics = '';
    for (const id of run.relics) {
      const r = BESTIARY.relics[id];
      relics += '<span class="relic-chip" data-tip="<b>' + esc(r.name) +
        '</b><br>' + esc(r.desc) + '">' + ART.icon(r.icon) + '</span>';
    }
    let potions = '';
    run.potions.forEach((id, i) => {
      if (id) {
        const p = BESTIARY.potions[id];
        potions += '<span class="potion-chip usable" data-act="potion" data-i="' + i +
          '" data-tip="<b>' + esc(p.name) + '</b><br>' + esc(p.desc) +
          '<br>Click to use in combat.">' + ART.icon(p.icon) + '</span>';
      } else {
        potions += '<span class="potion-chip empty" data-tip="Empty potion slot">' +
          ART.icon('flask') + '</span>';
      }
    });
    return '<div class="topbar"><span class="brand">CINDERPATH</span>' +
      '<span class="stat hp">' + ART.icon('heart') + run.hp + ' / ' + run.maxHp + '</span>' +
      '<span class="stat gold">' + ART.icon('gold') + run.gold + '</span>' +
      '<span class="stat floor">Floor ' + Math.max(1, run.floor) + ' / ' +
        (ENGINE.ROWS + 1) + '</span>' +
      '<span class="stat seed">seed ' + esc(run.seed) + '</span>' +
      '<span class="spacer"></span>' +
      '<span class="relic-row">' + relics + '</span>' +
      '<span class="relic-row">' + potions + '</span>' +
      '<button class="icon-btn" data-act="deck" data-tip="View your deck (D)">' +
        ART.icon('deck') + ' ' + run.deck.length + '</button>' +
      '<button class="icon-btn" data-act="log" data-tip="Combat log (L)">Log</button>' +
      '<button class="icon-btn" data-act="help" data-tip="How to play (H)">?</button>' +
      '<button class="icon-btn" data-act="mute" data-tip="Sound on/off (M)">' +
        (muted ? 'Muted' : 'Sound') + '</button></div>';
  }

  function cardHtml(inst, opts) {
    opts = opts || {};
    const def = CARDS.resolve(inst);
    const text = esc(def.text).replace(/(\d+)/g, '<b>$1</b>');
    const cls = 'card arch-' + def.arch + ' rarity-' + def.rarity +
      (opts.unplayable || opts.dim ? ' unplayable' : '') +
      (opts.selected ? ' selected' : '');
    const style = opts.style ? ' style="' + opts.style + '"' : '';
    const attrs = (opts.act ? ' data-act="' + opts.act + '"' : '') +
      (opts.i !== undefined ? ' data-i="' + opts.i + '"' : '');
    return '<div class="' + cls + '"' + style + attrs + '>' +
      '<div class="cost">' + def.cost + '</div>' +
      (opts.keyHint ? '<div class="key-hint">' + opts.keyHint + '</div>' : '') +
      '<div class="cname">' + esc(def.name) +
        (inst.up ? ' <span class="up-mark">+</span>' : '') + '</div>' +
      '<div class="cart">' + ART.cardArt(def.art) + '</div>' +
      '<div class="ctype">' + def.type + ' · ' + def.arch + '</div>' +
      '<div class="ctext">' + text + '</div></div>';
  }

  function statusChips(list) {
    // list: [key, amount, cssClass]
    let html = '<div class="status-row">';
    for (const item of list) {
      if (!item[1]) continue;
      const info = STATUS_INFO[item[0]];
      const iconName = item[0] === 'poison' ? 'poison'
        : item[0] === 'str' || item[0] === 'dex' || item[0] === 'regen'
          ? 'buff' : item[0] === 'thorns' ? 'elite' : 'debuff';
      html += '<span class="status-chip ' + item[2] + '" data-tip="<b>' +
        info[0] + ' ' + item[1] + '</b><br>' + info[1] + '">' +
        ART.icon(iconName) + info[0] + ' ' + item[1] + '</span>';
    }
    return html + '</div>';
  }

  function intentHtml(enemy) {
    const m = enemy.intent;
    if (!m) return '';
    let cls = 'intent', icon = 'sword', label = '';
    if (m.k === 'atk' || m.k === 'multi') {
      const d = ENGINE.intentDamage(enemy);
      cls += ' atk'; icon = m.hits > 1 ? 'swords' : 'sword';
      label = d.per + (d.hits > 1 ? ' × ' + d.hits : '');
    } else if (m.k === 'block') {
      cls += ' def'; icon = 'shield'; label = '' + m.v;
    } else if (m.k === 'buff') {
      cls += ' buff'; icon = 'buff'; label = '+' + m.str + ' STR';
    } else if (m.k === 'debuff') {
      cls += ' hex'; icon = 'debuff';
      label = m.weak ? 'Weak ' + m.weak : m.vuln ? 'Vuln ' + m.vuln
        : 'Frail ' + m.frail;
    } else if (m.k === 'poison') {
      cls += ' hex'; icon = 'poison'; label = 'Poison ' + m.v;
    } else if (m.k === 'heal') {
      cls += ' def'; icon = 'heal'; label = '' + m.v;
    }
    const tip = {
      atk: 'Intends to attack for ' + label + ' damage.',
      multi: 'Intends to attack ' + (m.hits || 1) + ' times for ' + label + '.',
      block: 'Intends to gain ' + m.v + ' Block.',
      buff: 'Intends to gain ' + m.str + ' Strength.',
      debuff: 'Intends to hex you: ' + label + '.',
      poison: 'Intends to apply ' + m.v + ' Poison.',
      heal: 'Intends to heal ' + m.v + ' HP.',
    }[m.k];
    return '<div class="intent-label">INTENT</div>' +
      '<div class="' + cls + '" data-tip="<b>' + esc(enemy.name) +
      '</b><br>' + tip + '">' + ART.icon(icon) + label + '</div>';
  }

  function hpbar(hp, maxHp, hero) {
    const pct = Math.max(0, Math.min(100, hp / maxHp * 100));
    return '<div class="hpbar' + (hero ? ' hero' : '') + '">' +
      '<div class="fill" style="width:' + pct + '%"></div>' +
      '<div class="hptext">' + hp + ' / ' + maxHp + '</div></div>';
  }

  function combatHtml(run, ui) {
    const c = run.combat;
    const enemies = c.enemies;
    const positions = enemies.length === 1 ? [63] : [52, 75.5];
    let fighters = '';
    // Hero
    fighters += '<div class="fighter hero" id="fighter-player">' +
      (c.block > 0 ? '<div class="blockbadge" data-tip="<b>Block ' + c.block +
        '</b><br>Absorbs damage before HP. Expires next turn.">' +
        ART.icon('shield') + c.block + '</div>' : '') +
      ART.creature('hero') +
      '<div class="name">You, the Ember Knight</div>' +
      hpbar(run.hp, run.maxHp, true) +
      statusChips([['str', c.str, 'good'], ['dex', c.dex, 'good'],
        ['thorns', c.thorns, 'good'], ['regen', c.regen, 'good'],
        ['vuln', c.vuln, 'bad'], ['weak', c.weak, 'bad'],
        ['frail', c.frail, 'bad'], ['poison', c.poison, 'poison']]) +
      '</div>';
    enemies.forEach((e, i) => {
      fighters += '<div class="fighter enemy' + (e.hp <= 0 ? ' dead' : '') +
        (ui.target === i ? ' targeted' : '') + '" id="fighter-enemy-' + i +
        '" data-act="enemy" data-i="' + i + '" style="left:' + positions[i] + '%">' +
        (e.hp > 0 ? intentHtml(e) : '') +
        (e.block > 0 && e.hp > 0
          ? '<div class="blockbadge">' + ART.icon('shield') + e.block + '</div>' : '') +
        ART.creature(e.art) +
        '<div class="name">' + esc(e.name) +
          (e.tier === 'elite' ? ' ★' : '') + '</div>' +
        hpbar(e.hp, e.maxHp, false) +
        statusChips([['str', e.str, 'bad'], ['vuln', e.vuln, 'good'],
          ['weak', e.weak, 'good'], ['poison', e.poison, 'poison']]) +
        '</div>';
    });

    // Hand fan: overlap grows only as the hand does, so a normal hand
    // stays fully readable and never buries the piles or END TURN.
    const n = c.hand.length;
    const mid = (n - 1) / 2;
    const CARD_W = 146, AVAIL = 738;
    let margin = 6;
    if (n > 1) margin = Math.max(-37, Math.min(6,
      (AVAIL - n * CARD_W) / (2 * (n - 1))));
    const rotStep = Math.min(2.6, 13 / Math.max(1, n - 1));
    let hand = '';
    c.hand.forEach((inst, i) => {
      const def = CARDS.resolve(inst);
      const rot = (i - mid) * rotStep;
      const lift = Math.abs(i - mid) * 4;
      hand += cardHtml(inst, {
        act: 'card', i, keyHint: i < 9 ? String(i + 1) : '',
        unplayable: def.cost > c.energy,
        selected: ui.selected === i,
        style: 'margin-left:' + margin + 'px;margin-right:' + margin +
          'px;transform:rotate(' + rot + 'deg) translateY(' + lift + 'px)',
      });
    });

    // Incoming-damage preview: exactly what ending the turn now costs.
    const incoming = c.enemies.reduce((sum, e) => {
      if (e.hp <= 0) return sum;
      const d = ENGINE.intentDamage(e);
      return sum + (d ? d.per * d.hits : 0);
    }, 0);
    const net = Math.max(0, incoming - c.block);
    const incomingChip = '<div class="incoming' + (net > 0 ? ' hurt' : ' safe') +
      '" data-tip="<b>Incoming damage</b><br>Telegraphed enemy attacks total ' +
      incoming + '. Your Block absorbs ' + Math.min(c.block, incoming) +
      ' if you end the turn now.">' +
      ART.icon('swords') + ' Incoming <b>' + incoming + '</b>' +
      '<span>' + (incoming === 0 ? 'no attacks telegraphed'
        : net > 0 ? 'Block ' + c.block + ' → take ' + net + ' HP'
        : 'fully blocked') + '</span></div>';

    const powers = c.powers.length
      ? '<div style="position:absolute;left:30px;top:14px;z-index:6;' +
        'font-size:16px;color:#ffd9a0;text-shadow:0 2px 4px #000">' +
        c.powers.map((p) => '✦ ' + esc(p.name)).join('<br>') + '</div>' : '';

    return '<div class="arena' + (ui.selected >= 0 ? ' targeting' : '') +
      '" id="arena">' + powers + fighters +
      (ui.selected >= 0
        ? '<div class="target-hint">Choose a target</div>' : '') +
      '<div class="turn-banner" id="turn-banner"></div></div>' +
      '<div class="combat-strip">' + incomingChip +
      '<div class="energy-orb" data-tip="<b>Energy</b><br>Spend Energy to play cards. Refills each turn.">' +
        '<div class="num">' + c.energy + '/' + c.maxEnergy + '</div>' +
        '<div class="lbl">ENERGY</div></div>' +
      '<div class="pile draw" data-act="pile-draw" data-tip="Draw pile — click to view">' +
        '<div class="stack">' + c.drawPile.length + '</div>' +
        '<div class="cap">DECK</div></div>' +
      '<div class="hand" id="hand">' + hand + '</div>' +
      '<div class="pile discard" data-act="pile-discard" data-tip="Discard pile — click to view">' +
        '<div class="stack">' + c.discard.length + '</div>' +
        '<div class="cap">DISCARD</div></div>' +
      '<div class="pile exhaust" data-act="pile-exhaust" data-tip="Exhausted cards — gone this combat">' +
        '<div class="stack">' + c.exhaustPile.length + '</div>' +
        '<div class="cap">EXHAUST</div></div>' +
      '<button id="endturn" class="primary" data-act="endturn">END TURN ▸</button>' +
      '</div>';
  }

  const NODE_ICON = { battle: 'swords', elite: 'elite', rest: 'rest',
                      shop: 'shop', event: 'event', boss: 'boss' };
  const NODE_NAME = { battle: 'Battle', elite: 'Elite — relic reward',
    rest: 'Rest — heal or upgrade', shop: 'Shop', event: 'Unknown event',
    boss: 'VESKAR, Heart of the Mountain' };

  function mapHtml(run) {
    const reach = ENGINE.reachable(run);
    const W = 900, H = 620;
    const x = (lane) => 80 + lane * ((W - 160) / (ENGINE.LANES - 1));
    const y = (row) => H - 26 - row * ((H - 78) / ENGINE.ROWS) -
      (row === ENGINE.ROWS ? 16 : 0);
    let lines = '';
    for (const n of run.map.nodes) {
      for (const toId of n.next) {
        const t = run.map.nodes[toId];
        const hot = run.nodeId === n.id ||
          (run.nodeId === null && n.row === 0);
        lines += '<line x1="' + x(n.lane) + '" y1="' + y(n.row) +
          '" x2="' + x(t.lane) + '" y2="' + y(t.row) + '" stroke="' +
          (hot ? 'rgba(255,210,62,.85)' : 'rgba(200,180,220,.34)') +
          '" stroke-width="' + (hot ? 4 : 2.6) + '" stroke-dasharray="7 6"/>';
      }
    }
    let nodes = '';
    for (const n of run.map.nodes) {
      const isReach = reach.indexOf(n.id) >= 0;
      nodes += '<button class="map-node ' + n.type +
        (n.visited ? ' visited' : '') +
        (run.nodeId === n.id ? ' current' : '') +
        (isReach ? ' reachable' : '') + '"' +
        (isReach ? ' data-act="node" data-i="' + n.id + '"' : ' disabled') +
        ' style="left:' + (x(n.lane) / W * 100) + '%;top:' + (y(n.row) / H * 100) + '%"' +
        ' data-tip="<b>' + NODE_NAME[n.type] + '</b><br>Floor ' + (n.row + 1) +
        (isReach ? '<br>Click to travel here.' : '') + '">' +
        ART.icon(NODE_ICON[n.type]) + '</button>';
    }
    const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'boss']
      .map((t) => '<span>' + ART.icon(NODE_ICON[t]) +
        NODE_NAME[t].split(' —')[0] + '</span>').join('');
    return '<div class="map-head"><h2>THE CINDERPATH</h2>' +
      '<p>Choose your route up the mountain. Every path ends at VESKAR — ' +
      'the glowing rooms are within reach.</p></div>' +
      '<div class="map-wrap"><svg class="map-svg" viewBox="0 0 ' + W + ' ' + H +
      '" preserveAspectRatio="none">' + lines + '</svg>' + nodes + '</div>' +
      '<div class="map-legend">' + legend + '</div>';
  }

  function rewardHtml(run) {
    const r = run.reward;
    let loot = '<span class="loot-chip">' + ART.icon('gold') + '+' + r.gold +
      ' Gold</span>';
    if (r.relic) {
      const rel = BESTIARY.relics[r.relic];
      loot += '<span class="loot-chip" data-tip="' + esc(rel.desc) + '">' +
        ART.icon(rel.icon) + esc(rel.name) + '</span>';
    }
    if (r.potion) {
      const p = BESTIARY.potions[r.potion];
      loot += '<span class="loot-chip" data-tip="' + esc(p.desc) + '">' +
        ART.icon(p.icon) + esc(p.name) + '</span>';
    }
    let cards = '';
    if (!r.taken) {
      cards = '<p style="margin-top:16px;font-size:20px">Choose a card to add ' +
        'to your deck — or skip to keep it lean.</p><div class="draft-row">' +
        r.cards.map((inst, i) => cardHtml(inst, { act: 'reward-card', i })).join('') +
        '</div><div class="row"><button data-act="reward-skip">Skip card</button></div>';
    } else {
      cards = '<div class="row"><button class="primary" data-act="to-map">' +
        'Continue up the mountain ▸</button></div>';
    }
    return '<div class="panel" style="max-width:980px"><h1>VICTORY</h1>' +
      '<div class="reward-loot">' + loot + '</div>' + cards + '</div>';
  }

  function shopHtml(run) {
    const s = run.shop;
    const items = s.cards.map((item, i) =>
      '<div class="shop-item' + (item.sold ? ' sold' : '') +
      (run.gold < item.price ? ' cant' : '') + '">' +
      cardHtml(item.inst, { act: 'shop-card', i }) +
      '<div class="price-tag">' + ART.icon('gold') + ' ' + item.price + '</div></div>'
    ).join('');
    let side = '';
    if (s.relic) {
      const rel = BESTIARY.relics[s.relic.id];
      side += '<div class="shop-box' + (s.relic.sold ? ' sold' : '') + '">' +
        ART.icon(rel.icon) + '<h4>' + esc(rel.name) + '</h4><p>' + esc(rel.desc) +
        '</p><button data-act="shop-relic"' +
        (run.gold < s.relic.price ? ' disabled' : '') + '>' +
        ART.icon('gold') + ' ' + s.relic.price + '</button></div>';
    }
    const pot = BESTIARY.potions[s.potion.id];
    side += '<div class="shop-box' + (s.potion.sold ? ' sold' : '') + '">' +
      ART.icon(pot.icon) + '<h4>' + esc(pot.name) + '</h4><p>' + esc(pot.desc) +
      '</p><button data-act="shop-potion"' +
      (run.gold < s.potion.price || run.potions.indexOf(null) < 0
        ? ' disabled' : '') + '>' + ART.icon('gold') + ' ' + s.potion.price +
      '</button></div>';
    side += '<div class="shop-box' + (s.removed ? ' sold' : '') + '">' +
      ART.icon('debuff') + '<h4>Card Removal</h4><p>The merchant burns one ' +
      'card from your deck, forever.</p><button data-act="shop-remove"' +
      (run.gold < s.removePrice || s.removed ? ' disabled' : '') + '>' +
      ART.icon('gold') + ' ' + s.removePrice + '</button></div>';
    return '<div class="panel" style="max-width:1080px"><h2>THE ASH MERCHANT</h2>' +
      '<p>“Fine wares for a fine climber. Gold talks, ash listens.”</p>' +
      '<div class="shop-grid">' + items + '</div>' +
      '<div class="shop-side">' + side + '</div>' +
      '<div class="row"><button class="primary" data-act="to-map">' +
      'Leave the shop ▸</button></div></div>';
  }

  function restHtml(run) {
    const healAmt = Math.round(run.maxHp * 0.3);
    return '<div class="panel" style="max-width:860px"><h2>EMBER REST</h2>' +
      '<p>A sheltered hollow, warm stones, a moment to breathe. ' +
      'The summit waits — choose one:</p>' +
      '<div class="choice-row">' +
      '<button class="choice-box" data-act="rest-heal">' + ART.icon('rest') +
      '<h3>Rest</h3><p>Heal ' + healAmt + ' HP (30% of max).</p></button>' +
      '<button class="choice-box" data-act="rest-upgrade">' + ART.icon('buff') +
      '<h3>Forge</h3><p>Upgrade a card in your deck, permanently.</p></button>' +
      '</div></div>';
  }

  function eventHtml(run) {
    const ev = run.event;
    let body = '<div class="panel" style="max-width:920px">' +
      '<h2>' + esc(ev.def.title) + '</h2><p>' + esc(ev.def.body) + '</p>';
    if (!ev.resolved) {
      body += '<div class="choice-row">' + ev.def.choices.map((ch, i) => {
        const cost = ch.fx.gamble || (ch.fx.gold < 0 ? -ch.fx.gold : 0);
        const cant = cost > run.gold;
        return '<button class="choice-box" data-act="event-choice" data-i="' + i +
          '" style="width:262px"' + (cant ? ' disabled' : '') +
          '><h3 style="font-size:20px">' + esc(ch.label) + '</h3><p>' +
          esc(ch.hint) + (cant ? ' (need ' + cost + ' gold)' : '') +
          '</p></button>';
      }).join('') + '</div>';
    } else {
      body += '<div class="event-result">' + esc(ev.resolved) + '</div>' +
        '<div class="row"><button class="primary" data-act="to-map">' +
        'Continue ▸</button></div>';
    }
    return body + '</div>';
  }

  function endHtml(run) {
    const win = run.over === 'victory';
    const s = run.stats;
    const box = (v, k) => '<div class="stat-box"><div class="v">' + v +
      '</div><div class="k">' + k + '</div></div>';
    return '<div class="panel" style="max-width:920px">' +
      '<div class="end-title ' + (win ? 'win' : 'lose') + '">' +
      (win ? 'SUMMIT CLAIMED' : 'THE MOUNTAIN WINS') + '</div>' +
      '<p>' + (win
        ? 'VESKAR shatters into a thousand cooling embers. Dawn breaks over ' +
          'the Cinderpath, and your deck becomes legend.'
        : 'Your cards scatter on the ash. Somewhere below, another climber ' +
          'shuffles a fresh deck…') + '</p>' +
      '<div class="stats-grid">' +
      box(run.floor, 'Floor reached') + box(s.battles, 'Battles') +
      box(s.elites, 'Elites faced') + box(s.turns, 'Turns') +
      box(s.cardsPlayed, 'Cards played') + box(s.damageDealt, 'Damage dealt') +
      box(s.bestHit, 'Biggest hit') + box(run.deck.length, 'Deck size') +
      '</div><p style="margin-top:14px;color:#b9a888">Seed ' + esc(run.seed) +
      ' · ' + run.relics.length + ' relics · ' + run.gold + ' gold left</p>' +
      '<div class="row"><button class="primary" data-act="new-run">' +
      'Climb again ▸</button></div></div>';
  }

  function titleHtml(hasSave) {
    return '<div class="title-wrap">' +
      ART.creature('hero', 'title-hero') +
      '<div class="game-title">CINDERPATH</div>' +
      '<div class="game-sub">A ROGUELIKE DECKBUILDER</div>' +
      '<p class="title-blurb">Climb a burning mountain one room at a time. ' +
      'Draft a deck of ember, frost and thorn cards, read every enemy\'s ' +
      'intent, spend your Energy wisely — and shatter VESKAR, ' +
      'Heart of the Mountain, at the summit.</p>' +
      '<div class="title-buttons">' +
      '<button class="primary" data-act="new-run">▶ New Run</button>' +
      (hasSave ? '<button class="primary" data-act="continue">Continue Run</button>' : '') +
      '<input class="seed-input" id="seed-input" placeholder="seed (optional)" ' +
      'maxlength="24">' +
      '<button data-act="help">How to Play</button>' +
      '<button data-act="mute-title">Sound</button></div>' +
      '<div class="title-keys"><b>Mouse</b> click / drag cards · ' +
      '<b>1–9</b> play card · <b>Space</b> end turn · <b>D</b> deck · ' +
      '<b>L</b> log · <b>M</b> mute</div></div>';
  }

  function deckOverlay(title, sub, cards, act, dimUpgraded) {
    return '<div class="overlay" data-act="overlay-bg"><div class="sheet">' +
      '<h2>' + esc(title) + '</h2><div class="sub">' + esc(sub) + '</div>' +
      '<div class="deck-grid">' +
      cards.map((inst, i) => cardHtml(inst,
        Object.assign(act ? { act, i } : {},
          { dim: !!(dimUpgraded && inst.up) }))).join('') +
      '</div><div class="row" style="display:flex;justify-content:center;margin-top:20px">' +
      '<button data-act="close-overlay">Close (Esc)</button></div></div></div>';
  }

  function helpOverlay() {
    return '<div class="overlay" data-act="overlay-bg"><div class="sheet">' +
      '<h2>HOW TO PLAY</h2><div class="sub">One run, one deck, one mountain.</div>' +
      '<div class="help-cols">' +
      '<div><b>The climb.</b> Pick a glowing room on the map: battles, elites ' +
      '(relic rewards), rests, shops and strange events. The crowned room at ' +
      'the top is VESKAR. Die, and the run ends.</div>' +
      '<div><b>Combat.</b> Each turn you draw 5 cards and refill Energy. ' +
      'Click a card to play it (attacks ask for a target when two enemies ' +
      'stand), drag it onto an enemy, or press 1–9. Space ends your turn.</div>' +
      '<div><b>Intents.</b> The banner above each enemy is exactly what it ' +
      'will do next: sword = damage, shield = Block, arrow = buff, ' +
      'droplet = Poison. Plan your Block around it.</div>' +
      '<div><b>Statuses.</b> Vulnerable: +50% damage taken. Weak: −25% ' +
      'damage dealt. Poison ticks each turn. Strength and Dexterity boost ' +
      'every attack and Block card.</div>' +
      '<div><b>Deckbuilding.</b> After each victory, draft 1 of 3 cards (or ' +
      'skip — lean decks win). Remove weak starters at shops, upgrade ' +
      'favorites at rests, collect relics and potions.</div>' +
      '<div><b>Archetypes.</b> Ember burns fast with Vulnerable and ' +
      'Strength. Frost walls up and slams with Block. Thorn poisons and ' +
      'reflects. Mix them, or commit and synergize.</div>' +
      '</div><div class="row" style="display:flex;justify-content:center;margin-top:22px">' +
      '<button class="primary" data-act="close-overlay">Back to the climb</button>' +
      '</div></div></div>';
  }

  return { backdrop, topbar, cardHtml, combatHtml, mapHtml, rewardHtml,
           shopHtml, restHtml, eventHtml, endHtml, titleHtml, deckOverlay,
           helpOverlay, esc };
})();
