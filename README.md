# CINDERPATH — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/feriyansyahlubis/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/feriyansyahlubis/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Climb a burning mountain one room at a time. Draft a deck of ember, frost
and thorn cards, read every enemy's intent, spend your Energy wisely — and
shatter **VESKAR, Heart of the Mountain**, at the summit.

![CINDERPATH mid-combat: hand of cards, energy orb, two enemies with intents](screenshots/1-combat.jpg)

## Play

Open `game/index.html` in a desktop browser — that's it. No build step, no
network requests, no dependencies. Everything (art, sound, music) is
generated in code: inline SVG creatures and WebAudio synthesis.

## The run

- **Branching map** of 14 floors: battles, elites, rests, shops and events,
  every path ending at the boss. You choose the route and the risk.
- **50 cards** across three archetypes with real synergies — Ember
  (Vulnerable, Strength, multi-hit, Blood Kindling's HP-for-energy),
  Frost (Block walls, Weak, Shield Slam), Thorn (Poison stacks with a
  Venom Detonation payoff, Thorns, regeneration) — plus neutral
  draw/energy glue. Every card has an upgraded form.
- **13 enemies** with telegraphed intents (attack / multi-hit / block /
  buff / hex / poison / heal), 2 elites, and a two-phase boss that enrages
  below half HP.
- **Incoming-damage preview**: the combat HUD totals every telegraphed
  attack against your Block, so ending a turn is an informed decision.
- **12 relics, 3 potions, 6 branching events**, gold economy, shop with
  card removal, rest sites (heal or forge an upgrade), card draft of
  1-from-3 after every victory (skipping is a real choice).
- **Seeded runs** (type your own seed), autosave to localStorage with
  Continue, end-of-run statistics, combat log, deck/pile viewers, tooltips
  everywhere.

## Controls

- **Mouse:** click a card to play it (click an enemy to target), or drag a
  card onto an enemy. Click glowing map rooms to travel.
- **Keyboard:** `1`–`9` play a card, `Space`/`Enter` end turn, `Esc` close,
  `D` deck, `L` log, `H` help, `M` mute.

## Source layout

| File | Role |
| --- | --- |
| `game/js/rng.js` | Seeded mulberry32 RNG; a run is fully described by its seed |
| `game/js/cards-data.js` | The 46-card pool, archetypes, upgrades |
| `game/js/enemies-data.js` | Bestiary + intents, relics, potions, events |
| `game/js/engine.js` | Pure run/combat rules (no DOM — runs headless in Node) |
| `game/js/art.js` | Original inline-SVG creatures, card glyphs, icons |
| `game/js/audio-synth.js` | WebAudio SFX + ambient pad, zero audio files |
| `game/js/render.js` | HTML builders for every screen |
| `game/js/main.js` | Input (click/drag/keyboard), effects, saving, boot |
| `game/css/*.css` | Layout, combat arena + cards, map/shop/event screens |
| `main.ts` | Packages `game/` + `screenshots/` and writes `dossier.json` |

Balance was tuned with a greedy bot playing full runs headlessly against
`engine.js` (600 seeded runs: ~39% victories, ~66% reaching the boss —
a human reading intents and the incoming-damage preview does better).

## License

MIT — see [LICENSE](LICENSE). `vendor/makefun-game.ts` is the make.fun
game-kit library, copied unchanged as the kit requires.
