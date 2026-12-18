# LOOMWRIGHT: a duel of rival master weavers. 36 illustrated cards, 4 thread suits on a counter wheel, pattern combos, a tapestry that remembers every play, a rival who reads your discards, 5-market campaign with draft boons

Two master weavers face off across one loom. Every card you play is
woven as a coloured thread into the bright tapestry in the middle of
the table, and it stays there: six of your threads complete a band for
bonus damage, and a counter hit unravels the rival's newest thread
before yours lands.

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rangga-jakti/loomwright-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rangga-jakti/loomwright-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

| Feature | Count |
| --- | --- |
| Illustrated cards (drawn SVG, no assets) | 36 |
| Thread suits on the counter wheel | 4 (Warp, Weft, Dye, Knot) |
| Pattern combos | 3 (pair, run of three, full row) |
| Campaign rivals | 5, ending with Grandmother Loom |
| Draft boons between duels | 6 |
| Seasons that boost a suit | 4, rotating |

Warp cuts Weft, Weft drinks Dye, Dye stains Knot, Knot binds Warp.
Counter the rival's last suit for +2 damage and an unravelled thread.
The rival watches your discards and the table shows her whole read:
the suit she expects, the answer she will play, and the suit that
counters her answer, so every turn is a two-step decision, set the
trap, spring it, or break your own pattern before she springs hers.
A hint search scores every affordable card and follow-up pair.
Win a duel to draft a boon, then face the next market rival.

No libraries, no network, no external assets: hand-written JavaScript,
inline SVG art and synthesized WebAudio sounds.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?shot=cover|table|combo|win` stages
the deterministic screenshot scenes used for the entry screenshots.

## Controls

- Mouse: click a glowing card to play it
- Keys 1-9: play the card in that hand slot
- H: hint, E or Enter: end turn

## Tests

```
node playtest.js
```

Drives the real rules headlessly: 150 duels across all five rivals,
combo and counter checks, tapestry bands, discard reading and a full
campaign walk.
