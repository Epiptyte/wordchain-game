# wordchain-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Epiptyte/wordchain-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Epiptyte/wordchain-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WordChain — a word game with a chain in it. Click or drag neighbouring tiles on a 7×7 letter grid to spell words in 90-second rounds. The twist is the chain rule: every word after the first must start with the last letter of the word before it. Keep the chain going and the multiplier grows (x2, x3, x4, up to x6); a word that breaks the chain still scores, but the chain resets to x1. Used tiles pop and fresh letters fall in, gold ★ tiles count double, a 6–7 letter word BLASTS its neighbouring tiles, and a dictionary of 8,322 everyday words — each one among the 20,000 most frequent English words and a real WordNet word, no abbreviations, brands or names — decides what counts.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No install, no network — the game is plain static files under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=qjn6qsht&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
