# MARIGOLD MARKET — 216 cards · 12 patrons · 36 charms · 12 days

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-market-216/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/iqbalrebel27/marigold-market-216/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)

A trick-taking card duel at a bright morning market. The patron's next
bid is face-up — counter it on purpose, chain suits, run ranks, pair up,
and draft charms between patrons. Beat all **12 patrons** in **12 market
days** to become Market Champion.

## The honest counts

- **216 cards** = 4 suits (Sun ☀ disc, River drop, Chili flame, Leaf —
  shape *and* colour) × ranks 1–9 × 6 finishes, every finish with a real
  effect: Plain, Foil (+2 power), Spiced (burn 2), Dewy (heal 2),
  Woven (draw + coin), Gilded (+3 coins). Coin cost 0–3.
- **12 patrons**, one per day, each favouring a suit, bidding smarter
  and harder as the days climb.
- **36 charms** = 6 families × 6 tiers, drafted 1-of-3 after each win;
  suit charms add power, coin charms pay daily, heart charms heal on
  lane wins. They stack all campaign.
- 3 stall lanes, daily rotating trump suit (+2), 24 hearts each side,
  combos: same-suit chain ×2/×3, rising run, pair.

## How to play

1. The patron's hand is face-up and their **intent bubble** shows the
   exact suit and bid they will answer with.
2. Click one of your 6 cards, then a stall lane (pay its coin cost).
   The patron answers; higher **POWER** takes the lane and the loser
   drops hearts equal to the gap.
3. First to 0 hearts falls. Win to draft a charm; lose and the market
   closes. Haggle (+3 coins) when you cannot afford a counter.
4. Progress (best day, championships) persists in `localStorage`.

**Controls:** mouse click card → lane · `1`–`6` pick card · `←`/`→`
lane · `Enter` play · `E` haggle · `H` help · `M` mute · `R` restart.
Deterministic replay with `?seed=`; screenshot staging with `?shot=1..4`.

## Structure

- `game/index.html` — static page, zero network, zero libraries.
- `game/src/cards.js` — combinatorial card/patron/charm data.
- `game/src/duel.js` — pure rules + patron AI (Node-importable).
- `game/src/art.js` — all canvas drawing (cards, patrons, market).
- `game/src/audio.js` — WebAudio synth sound effects.
- `game/src/main.js` — UI, input, screens, animation, staging.
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to the
  output dir and writes `dossier.json` via `vendor/makefun-game.ts`.
- `verify.mjs` — counts, 200 AI-vs-AI duels, byte-identical dossier,
  real-input browser checks, regenerates the 4 screenshots.

Run locally: serve `game/` over HTTP (ES modules) and open `index.html`.
Verify everything: `node verify.mjs`.

MIT licensed. Built for the make.fun card-game bounty, 18 Dec 2026.
