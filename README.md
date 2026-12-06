# The Vowel Burglar

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/llleohuang-spec/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/llleohuang-spec/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for make.fun's "Build a Word Game People Want to Play" bounty ($100 USDC, top 10 paid).

## The game

**The Vowel Burglar** — overnight, a burglar stole every vowel (A, E, I, O, U) out of the world's famous sayings. The consonants are still there, staring at you. You are the detective. Put the vowels back.

## The twist

You never guess a word — you **rebuild** one. Every blank is a stolen vowel, and the consonants around it are your only clues. Say the skeleton out loud and your mouth usually knows which vowel belongs there.

## Rules

- **8 rounds.** Each round shows one famous saying with its vowels blanked out. Fill every blank to close the case.
- **Right vowel:** +10 points, the blank turns green. **Wrong vowel:** −5 points and a strike — 3 strikes in a round and the round is lost, answer revealed.
- **45 seconds a round.** Closing a round pays +25 plus 1 point per second left.
- **Hint** reveals one vowel for −15 points. **Skip** gives up the round and shows the answer.
- Finish all 8 rounds to earn your detective rank, from "The Burglar's Apprentice" up to "Grand Vowel Detective".

## Controls

- **Keyboard:** type A / E / I / O / U to fill the selected blank; ← → move between blanks; Backspace clears a blank; H for a hint.
- **Mouse / touch:** click any blank to select it, click a vowel button to fill it, or use the Hint and Skip buttons.
- **Play again** on the results screen starts a fresh game with a new shuffled set of sayings.

## How to run

No install, no network, no build step — plain static files under `game/`:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html` from any static server.

## Layout

- `game/index.html` — the page; `game/styles.css` — the detective-noir look
- `game/src/words.js` — the sayings and tuning numbers
- `game/src/game.js` — the rules: rounds, scoring, strikes, timer, hints
- `game/src/render.js` — every screen, drawn from the game state
- `game/src/shots.js` — the three deterministic screenshot scenes (`?shot=start|play|end&seed=1`)
- `game/src/main.js` — boot, input wiring, round clock, best score
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 1-start (how to play), 2-play (a round in progress), 3-end (results)

## License

MIT — see [LICENSE](LICENSE).
