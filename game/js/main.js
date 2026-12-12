// main.js — CINDERPATH application shell: state, input, effects, saving.
// Rendering lives in render.js, rules in engine.js. This file wires mouse
// (click + drag-to-target), keyboard (1–9, Space, Esc, D, L, M, H),
// floating combat numbers, screen shake, sound cues and localStorage
// run persistence. A ?shot= parameter stages deterministic scenes for
// screenshots; without it the game boots to the title screen.
'use strict';
(() => {
  const app = document.getElementById('app');
  const tooltip = document.getElementById('tooltip');
  const SAVE_KEY = 'cinderpath-save-v1';
  const MUTE_KEY = 'cinderpath-muted';

  let run = null;              // current run (null = title screen)
  let ui = { selected: -1, target: 0, overlay: null, logOpen: false };
  let muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* private mode */ }
  AUDIO.setMuted(muted);

  // ------------------------------------------------------------- persistence
  function save() {
    try {
      if (run && !run.over) {
        const copy = JSON.parse(JSON.stringify(run));
        copy.fx = [];
        localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
      } else {
        localStorage.removeItem(SAVE_KEY);
      }
    } catch (e) { /* storage unavailable: game still plays */ }
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  // ----------------------------------------------------------------- render
  function render() {
    let html = RENDER.backdrop();
    if (!run) {
      html += '<div class="screen">' + RENDER.titleHtml(!!loadSave()) + '</div>';
    } else {
      const lowHp = !run.over && run.hp <= run.maxHp * 0.25;
      html += '<div class="screen' + (lowHp ? ' lowhp' : '') +
        '" id="screen">' + RENDER.topbar(run, muted);
      if (run.screen === 'combat') html += RENDER.combatHtml(run, ui);
      else if (run.screen === 'map') html += RENDER.mapHtml(run);
      else if (run.screen === 'reward') html += RENDER.rewardHtml(run);
      else if (run.screen === 'shop') html += RENDER.shopHtml(run);
      else if (run.screen === 'rest') html += RENDER.restHtml(run);
      else if (run.screen === 'event') html += RENDER.eventHtml(run);
      else if (run.screen === 'end') html += RENDER.endHtml(run);
      html += '</div>';
      html += '<div id="logdrawer" class="' + (ui.logOpen ? 'open' : '') + '">' +
        '<h3>Expedition Log</h3>' +
        run.log.slice().reverse().map((l) => '<div>' + RENDER.esc(l) + '</div>').join('') +
        '</div>';
    }
    if (ui.overlay) html += ui.overlay;
    app.innerHTML = html;
    playFx();
  }

  // ------------------------------------------------------------ visual fx
  function fighterCenter(who, idx) {
    const el = document.getElementById(
      who === 'player' ? 'fighter-player' : 'fighter-enemy-' + idx);
    const arena = document.getElementById('arena');
    if (!el || !arena) return null;
    const r = el.getBoundingClientRect();
    const a = arena.getBoundingClientRect();
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + 90, el };
  }

  function floatNum(x, y, text, cls) {
    const arena = document.getElementById('arena');
    if (!arena) return;
    const el = document.createElement('div');
    el.className = 'float-num ' + (cls || '');
    el.textContent = text;
    el.style.left = (x + (Math.random() * 44 - 22)) + 'px';
    el.style.top = y + 'px';
    arena.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }

  function burst(x, y, color, n) {
    const arena = document.getElementById('arena');
    if (!arena) return;
    for (let i = 0; i < (n || 14); i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      const size = 5 + Math.random() * 7;
      p.style.width = size + 'px'; p.style.height = size + 'px';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = color;
      p.style.setProperty('--dx', (Math.random() * 190 - 95) + 'px');
      p.style.setProperty('--dy', (Math.random() * 150 - 105) + 'px');
      arena.appendChild(p);
      setTimeout(() => p.remove(), 750);
    }
  }

  function banner(text) {
    const el = document.getElementById('turn-banner');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 950);
  }

  // Consume engine fx events: numbers, particles, shake, sound.
  function playFx() {
    if (!run || !run.fx.length) return;
    const events = run.fx.splice(0, run.fx.length);
    let delay = 0;
    for (const ev of events) {
      const at = delay;
      delay += ev.t === 'dmg' ? 130 : ev.t === 'banner' || ev.t === 'enemyTurn' ? 600 : 60;
      setTimeout(() => {
        if (ev.t === 'dmg') {
          const pos = fighterCenter(ev.who, ev.idx);
          if (!pos) return;
          if (ev.amount > 0) {
            floatNum(pos.x, pos.y, '-' + ev.amount,
              ev.poison ? 'poison' : '');
            burst(pos.x, pos.y + 30, ev.poison ? '#8fce4e' : '#ff8c42',
              ev.amount >= 18 ? 26 : 14);
            pos.el.classList.add('hit-flash');
            setTimeout(() => pos.el.classList.remove('hit-flash'), 160);
            AUDIO.play(ev.amount >= 18 ? 'bigHit' : 'hit');
          }
          if (ev.blocked > 0) {
            floatNum(pos.x, pos.y - 44, '⛨ ' + ev.blocked, 'block small');
            AUDIO.play('block');
          }
          if (ev.who === 'player' && ev.amount > 0) {
            const screen = document.getElementById('screen');
            if (screen) {
              screen.classList.remove('shake', 'flash-red');
              void screen.offsetWidth;
              screen.classList.add('shake', 'flash-red');
            }
            AUDIO.play('hurt');
          }
        } else if (ev.t === 'heal') {
          const pos = fighterCenter(ev.who, ev.idx);
          if (pos) { floatNum(pos.x, pos.y, '+' + ev.amount, 'heal');
                     burst(pos.x, pos.y + 30, '#7ed957', 10); }
          AUDIO.play('heal');
        } else if (ev.t === 'block') {
          const pos = fighterCenter('player');
          if (pos) floatNum(pos.x, pos.y - 30, '⛨ +' + ev.amount, 'block');
          AUDIO.play('block');
        } else if (ev.t === 'card') {
          AUDIO.play('card');
        } else if (ev.t === 'death') {
          const pos = fighterCenter('enemy', ev.idx);
          if (pos) burst(pos.x, pos.y + 40, '#ffb347', 34);
          AUDIO.play('death');
        } else if (ev.t === 'enemyAct') {
          const pos = fighterCenter('enemy', ev.idx);
          if (pos) {
            pos.el.classList.add('lunge');
            setTimeout(() => pos.el.classList.remove('lunge'), 240);
          }
        } else if (ev.t === 'enemyTurn') {
          banner('ENEMY TURN');
        } else if (ev.t === 'banner') {
          banner(ev.text);
        } else if (ev.t === 'enrage') {
          banner('VESKAR ENRAGES!');
          AUDIO.play('bigHit');
        }
      }, at);
    }
    if (run.over === 'victory') setTimeout(() => AUDIO.play('victory'), 500);
    if (run.over === 'defeat') setTimeout(() => AUDIO.play('defeat'), 500);
  }

  // -------------------------------------------------------------- game flow
  function afterAction() {
    ui.selected = -1;
    if (run && run.combat) {
      const alive = ENGINE.aliveEnemies(run);
      if (alive.length && run.combat.enemies[ui.target] &&
          run.combat.enemies[ui.target].hp <= 0)
        ui.target = run.combat.enemies.indexOf(alive[0]);
    }
    save();
    render();
  }

  function needsTarget(def) {
    return (def.type === 'attack' && !def.fx.aoe) || def.fx.poison ||
           def.fx.vuln || def.fx.weak || def.fx.poisonBurst;
  }

  function tryPlayCard(handIdx, targetIdx) {
    const c = run.combat;
    const inst = c.hand[handIdx];
    if (!inst) return;
    const def = CARDS.resolve(inst);
    if (def.cost > c.energy) { AUDIO.play('error'); return; }
    const alive = ENGINE.aliveEnemies(run);
    if (needsTarget(def) && alive.length > 1 &&
        (targetIdx === undefined || targetIdx === null)) {
      ui.selected = ui.selected === handIdx ? -1 : handIdx;
      AUDIO.play('click');
      render();
      return;
    }
    const target = targetIdx !== undefined && targetIdx !== null
      ? targetIdx : ui.target;
    flyCard(handIdx, def);
    if (ENGINE.playCard(run, handIdx, target)) afterAction();
  }

  // Clone the played card and fling it toward its pile while the real
  // state re-renders underneath — pure feel, no input is blocked.
  function flyCard(handIdx, def) {
    try {
      const el = document.querySelector('.hand .card[data-i="' + handIdx + '"]');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const clone = el.cloneNode(true);
      clone.classList.add('fly-clone');
      clone.style.left = r.left + 'px';
      clone.style.top = r.top + 'px';
      clone.style.width = r.width + 'px';
      clone.style.height = r.height + 'px';
      document.body.appendChild(clone);
      const exhaust = def.fx.exhaust || def.type === 'power';
      const pile = document.querySelector(exhaust ? '.pile.exhaust' : '.pile.discard');
      const pr = pile ? pile.getBoundingClientRect()
        : { left: window.innerWidth - 160, top: window.innerHeight - 160,
            width: 70, height: 90 };
      requestAnimationFrame(() => {
        clone.style.transform = 'translate(' +
          (pr.left + pr.width / 2 - (r.left + r.width / 2)) + 'px,' +
          (pr.top + pr.height / 2 - (r.top + r.height / 2)) +
          'px) scale(.32) rotate(' + (exhaust ? -14 : 10) + 'deg)';
        clone.style.opacity = '0.25';
      });
      setTimeout(() => clone.remove(), 380);
    } catch (e) { /* animation is optional */ }
  }

  function startNewRun(seed) {
    run = ENGINE.newRun(seed || String(Math.floor(Math.random() * 900000) + 100000));
    ui = { selected: -1, target: 0, overlay: null, logOpen: false };
    AUDIO.play('click');
    save();
    render();
  }

  function sortedDeck(deck) {
    return deck.slice().sort((a, b) => {
      const da = CARDS.defs[a.id], db = CARDS.defs[b.id];
      return da.cost - db.cost || da.name.localeCompare(db.name);
    });
  }

  const actions = {
    'new-run': () => {
      const input = document.getElementById('seed-input');
      startNewRun(input && input.value.trim() ? input.value.trim() : null);
    },
    'continue': () => {
      const saved = loadSave();
      if (saved) { run = saved; ui.overlay = null; AUDIO.play('click'); render(); }
    },
    'help': () => { ui.overlay = RENDER.helpOverlay(); render(); },
    'mute': () => toggleMute(),
    'mute-title': () => toggleMute(),
    'deck': () => {
      ui.overlay = RENDER.deckOverlay('YOUR DECK',
        run.deck.length + ' cards · click outside or press Esc to close',
        sortedDeck(run.deck));
      render();
    },
    'log': () => { ui.logOpen = !ui.logOpen; render(); },
    'close-overlay': () => { ui.overlay = null; render(); },
    'overlay-bg': (el, ev) => {
      if (ev.target.classList.contains('overlay')) {
        ui.overlay = null; render();
      }
    },
    'node': (el) => {
      if (ENGINE.enterNode(run, Number(el.dataset.i))) {
        ui.target = 0;
        AUDIO.play('click');
        afterAction();
      }
    },
    'card': (el) => tryPlayCard(Number(el.dataset.i)),
    'enemy': (el) => {
      const idx = Number(el.dataset.i);
      ui.target = idx;
      if (ui.selected >= 0) tryPlayCard(ui.selected, idx);
      else render();
    },
    'endturn': () => {
      if (run.screen === 'combat') { ENGINE.endTurn(run); afterAction(); }
    },
    'potion': (el) => {
      if (run.screen !== 'combat') { AUDIO.play('error'); return; }
      if (ENGINE.usePotion(run, Number(el.dataset.i), ui.target)) afterAction();
    },
    'pile-draw': () => pileOverlay('DRAW PILE', run.combat.drawPile),
    'pile-discard': () => pileOverlay('DISCARD PILE', run.combat.discard),
    'pile-exhaust': () => pileOverlay('EXHAUSTED', run.combat.exhaustPile),
    'reward-card': (el) => {
      if (ENGINE.takeRewardCard(run, Number(el.dataset.i))) {
        AUDIO.play('coin'); afterAction();
      }
    },
    'reward-skip': () => { ENGINE.skipRewardCard(run); afterAction(); },
    'to-map': () => { ENGINE.backToMap(run); AUDIO.play('click'); afterAction(); },
    'shop-card': (el) => {
      if (ENGINE.buyShopCard(run, Number(el.dataset.i))) {
        AUDIO.play('coin'); afterAction();
      } else AUDIO.play('error');
    },
    'shop-relic': () => {
      if (ENGINE.buyShopRelic(run)) { AUDIO.play('coin'); afterAction(); }
    },
    'shop-potion': () => {
      if (ENGINE.buyShopPotion(run)) { AUDIO.play('coin'); afterAction(); }
    },
    'shop-remove': () => {
      ui.overlay = RENDER.deckOverlay('REMOVE A CARD',
        'Choose a card to burn from your deck forever (' +
        run.shop.removePrice + ' gold).', run.deck, 'remove-card');
      render();
    },
    'remove-card': (el) => {
      if (ENGINE.removeCardAt(run, Number(el.dataset.i), run.shop.removePrice)) {
        run.shop.removed = true;
        ui.overlay = null;
        AUDIO.play('coin');
        afterAction();
      }
    },
    'rest-heal': () => {
      ENGINE.restHeal(run);
      AUDIO.play('heal');
      ENGINE.backToMap(run);
      afterAction();
    },
    'rest-upgrade': () => {
      ui.overlay = RENDER.deckOverlay('FORGE A CARD',
        'Choose a card to upgrade permanently (dimmed cards are already +).',
        run.deck, 'upgrade-card', true);
      render();
    },
    'upgrade-card': (el) => {
      if (ENGINE.upgradeCardAt(run, Number(el.dataset.i))) {
        ui.overlay = null;
        AUDIO.play('buff');
        ENGINE.backToMap(run);
        afterAction();
      } else AUDIO.play('error');
    },
    'event-choice': (el) => {
      const done = ENGINE.resolveEvent(run, Number(el.dataset.i));
      AUDIO.play(done ? 'click' : 'error');
      afterAction();
    },
  };

  function pileOverlay(title, pile) {
    ui.overlay = RENDER.deckOverlay(title,
      pile.length + ' cards', sortedDeck(pile));
    render();
  }

  function toggleMute() {
    muted = !muted;
    AUDIO.setMuted(muted);
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
    if (!muted) AUDIO.play('click');
    render();
  }

  app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const fn = actions[el.dataset.act];
    if (fn) fn(el, ev);
  });

  // Tooltip follows the mouse for any [data-tip] element.
  app.addEventListener('mousemove', (ev) => {
    const el = ev.target.closest('[data-tip]');
    if (!el) { tooltip.style.display = 'none'; return; }
    tooltip.innerHTML = el.dataset.tip;
    tooltip.style.display = 'block';
    const pad = 16;
    let x = ev.clientX + pad, y = ev.clientY + pad;
    const r = tooltip.getBoundingClientRect();
    if (x + r.width > window.innerWidth - 8) x = ev.clientX - r.width - pad;
    if (y + r.height > window.innerHeight - 8) y = ev.clientY - r.height - pad;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
  });
  app.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

  // Drag a card onto an enemy (or release it high) to play it.
  let drag = null;
  app.addEventListener('pointerdown', (ev) => {
    const el = ev.target.closest('.hand .card');
    if (!el || !run || run.screen !== 'combat') return;
    drag = { idx: Number(el.dataset.i), x0: ev.clientX, y0: ev.clientY,
             el, active: false, clone: null };
  });
  window.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x0, dy = ev.clientY - drag.y0;
    if (!drag.active && Math.hypot(dx, dy) > 26) {
      drag.active = true;
      drag.clone = drag.el.cloneNode(true);
      drag.clone.classList.add('dragging');
      const r = drag.el.getBoundingClientRect();
      drag.clone.style.position = 'fixed';
      drag.clone.style.left = r.left + 'px';
      drag.clone.style.top = r.top + 'px';
      drag.clone.style.margin = '0';
      drag.clone.style.transform = 'scale(1.1)';
      document.body.appendChild(drag.clone);
      drag.el.style.opacity = '0.35';
      drag.w = r.width; drag.h = r.height;
    }
    if (drag.active) {
      drag.clone.style.left = (ev.clientX - drag.w / 2) + 'px';
      drag.clone.style.top = (ev.clientY - drag.h / 2) + 'px';
    }
  });
  window.addEventListener('pointerup', (ev) => {
    if (!drag) return;
    const wasDrag = drag.active;
    const idx = drag.idx;
    if (drag.clone) drag.clone.remove();
    if (drag.el) drag.el.style.opacity = '';
    drag = null;
    if (!wasDrag) return; // plain click handles it
    // Suppress the click that follows a drag.
    const swallow = (e) => { e.stopPropagation(); e.preventDefault(); };
    app.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => app.removeEventListener('click', swallow, true), 50);
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    const enemyEl = under && under.closest ? under.closest('.fighter.enemy') : null;
    if (enemyEl) {
      tryPlayCard(idx, Number(enemyEl.dataset.i));
    } else if (ev.clientY < window.innerHeight - 270) {
      tryPlayCard(idx, ui.target);
    } else {
      render();
    }
  });

  // Keyboard controls.
  window.addEventListener('keydown', (ev) => {
    if (ev.target && ev.target.tagName === 'INPUT') {
      if (ev.key === 'Enter') actions['new-run']();
      return;
    }
    const key = ev.key.toLowerCase();
    if (key === 'escape') {
      if (ui.overlay) { ui.overlay = null; render(); }
      else if (ui.selected >= 0) { ui.selected = -1; render(); }
      else if (ui.logOpen) { ui.logOpen = false; render(); }
      return;
    }
    if (key === 'm') { toggleMute(); return; }
    if (key === 'h') { actions.help(); return; }
    if (!run) {
      if (key === 'enter' || key === ' ') actions['new-run']();
      return;
    }
    if (key === 'd') { actions.deck(); return; }
    if (key === 'l') { actions.log(); return; }
    if (run.screen === 'combat' && !ui.overlay) {
      if (key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        if (idx < run.combat.hand.length) tryPlayCard(idx);
      } else if (key === ' ' || key === 'enter') {
        ev.preventDefault();
        actions.endturn();
      }
    } else if ((key === ' ' || key === 'enter') && !ui.overlay) {
      if (run.screen === 'reward' && run.reward && run.reward.taken)
        actions['to-map']();
      else if (run.screen === 'shop') actions['to-map']();
      else if (run.screen === 'event' && run.event && run.event.resolved)
        actions['to-map']();
    }
  });

  // ------------------------------------------------- screenshot staging
  // ?shot=combat|map|reward|boss&seed=N stages a real, reachable game state
  // deterministically so screenshots show the actual game mid-run.
  function stageShot(kind, seed) {
    run = ENGINE.newRun(seed || 'cinderpath');
    run.relics = ['ember-heart', 'iron-buckler', 'war-banner'];
    run.maxHp = 80; run.hp = 63; run.gold = 148;
    run.potions = ['ember-flask', 'surge-draught'];
    run.deck.push({ id: 'cinder-flurry', up: true }, { id: 'ash-veil', up: false },
      { id: 'thorn-lash', up: false }, { id: 'battle-focus', up: false },
      { id: 'searing-brand', up: true }, { id: 'bramble-skin', up: false });
    // Walk a plausible path so the map shows visited rooms.
    let node = run.map.nodes.find((n) => n.row === 0);
    for (let step = 0; step < 5 && node; step++) {
      node.visited = true;
      run.nodeId = node.id;
      run.floor = node.row + 1;
      const nextId = node.next[Math.floor(node.next.length / 2)];
      node = run.map.nodes[nextId];
    }
    if (kind === 'map') {
      run.screen = 'map';
    } else if (kind === 'reward') {
      run.floor = 6;
      run.reward = { gold: 74, cards: [
        { id: 'meteor-call', up: false }, { id: 'glacial-patience', up: true },
        { id: 'creeping-rot', up: false }],
        relic: 'deep-lantern', potion: null, taken: false };
      run.relics.push('deep-lantern');
      run.screen = 'reward';
    } else {
      const boss = kind === 'boss';
      run.floor = boss ? ENGINE.ROWS + 1 : 6;
      if (boss) { run.hp = 47; run.gold = 212;
        run.relics.push('glacier-core', 'swift-boots'); }
      ENGINE.startCombat(run, { type: boss ? 'boss' : 'battle',
                                row: boss ? ENGINE.ROWS : 5 });
      const c = run.combat;
      c.turn = boss ? 7 : 3;
      c.block = boss ? 16 : 12;
      c.str = 2; c.thorns = boss ? 3 : 0;
      c.energy = 3; c.maxEnergy = 3;
      c.hand = boss
        ? [{ id: 'executioner', up: true }, { id: 'ice-wall', up: false },
           { id: 'thorn-volley', up: false }, { id: 'adrenaline-rush', up: false },
           { id: 'ember-storm', up: true }, { id: 'quickstep', up: false }]
        : [{ id: 'cinder-flurry', up: true }, { id: 'searing-brand', up: true },
           { id: 'ash-veil', up: false }, { id: 'thorn-lash', up: false },
           { id: 'battle-focus', up: false }, { id: 'meteor-call', up: false }];
      c.discard = [{ id: 'guard', up: false }, { id: 'ember-slash', up: false },
                   { id: 'kindle-jab', up: false }, { id: 'guard', up: false }];
      if (boss) {
        const e = c.enemies[0];
        e.hp = 118; e.phase = 2; e.str = 3; e.block = 15;
        e.vuln = 2; e.poison = 4;
        e.intent = { k: 'multi', v: 6, hits: 3, w: 2 };
      } else {
        // Two mid-fight enemies with readable, different intents.
        c.enemies = [
          { id: 'rust-knight', name: 'Rust Knight', art: 'knight',
            tier: 'normal', hp: 34, maxHp: 58, block: 0, str: 0,
            vuln: 2, weak: 0, poison: 3, phase: 1, dmgBonus: 1,
            intent: { k: 'atk', v: 10, w: 3 }, lastMove: null, sameMove: 1 },
          { id: 'thorn-witch', name: 'Thorn Witch', art: 'witch',
            tier: 'normal', hp: 27, maxHp: 42, block: 6, str: 0,
            vuln: 0, weak: 1, poison: 0, phase: 1, dmgBonus: 1,
            intent: { k: 'poison', v: 3, w: 2 }, lastMove: null, sameMove: 1 },
        ];
      }
      run.fx = [];
      run.screen = 'combat';
    }
    ui = { selected: -1, target: 0, overlay: null, logOpen: false };
    render();
  }

  // ------------------------------------------------------------------- boot
  const params = new URLSearchParams(window.location.search);
  if (params.get('shot')) {
    stageShot(params.get('shot'), params.get('seed'));
  } else {
    render();
  }
  // Exposed for headless verification harnesses.
  window.CINDERPATH = { get run() { return run; }, ENGINE, CARDS, BESTIARY };
})();
