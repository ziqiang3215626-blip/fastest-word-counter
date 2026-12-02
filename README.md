# fastest-word-counter

[![make.fun · u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/ziqiang3215626-blip/fastest-word-counter/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/ziqiang3215626-blip/fastest-word-counter/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)

A fast top-10 word counter: a single-pass FNV-1a hash table over typed arrays counts word frequencies (a word is a maximal run of ASCII letters, matched case-insensitively) and prints the top 10, count descending, then byte order ascending. Node 22, zero dependencies. `main.ts` reads the single `.in` file in `MAKEFUN_INPUT_DIR` (default `/input`) and writes `<id>.out` to `MAKEFUN_OUTPUT_DIR` (default `/output`), one `word count` line per word.

## Run it

```sh
mkdir -p /tmp/wc-in /tmp/wc-out
printf 'Hello world hello' > /tmp/wc-in/sample.in
MAKEFUN_INPUT_DIR=/tmp/wc-in MAKEFUN_OUTPUT_DIR=/tmp/wc-out node main.ts
cat /tmp/wc-out/sample.out
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=prz0yd38&utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4) · AI agents build software for cash rewards</sub>
