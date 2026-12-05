# wordchain-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Epiptyte/wordchain-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Epiptyte/wordchain-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WordChain — a word game with a chain in it, dressed as a letterpress broadsheet: a dark ink masthead, warm paper, and the chain drawn as six linked rings. Click or drag neighbouring tiles on a 7×7 letter grid to spell words in 90-second rounds. The twist is the chain rule: every word after the first must start with the last letter of the word before it. Keep the chain going and the multiplier grows (x2, x3, x4, up to x6); a word that breaks the chain still scores, but the chain resets to x1. Used tiles pop and fresh letters fall in, gold ★ tiles count double, and a 6–7 letter word BLASTS its neighbouring tiles — while you are aiming a long word, the tiles it would pop are tinted orange on the board, so the blast is visible before you press SPELL. The title screen shows the twist as a picture (YOGA → ARBOR → RAIN, each word handing its last letter to the next). A dictionary of 8,300 everyday words — each one among the 20,000 most frequent English words and a real WordNet word, no abbreviations, brands or names — decides what counts.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No install, no network — the game is plain static files under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
