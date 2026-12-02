// Fastest Top-10 Word Counter — make.fun bounty entry (program/v1, node22).
//
// Contract (competition.yaml): run once per test case; read the case file in
// $MAKEFUN_INPUT_DIR (/input/<id>.in, the only file there) and write the
// answer to $MAKEFUN_OUTPUT_DIR (/output/<id>.out). stdin is closed; stdout
// is ignored. Every .in file present is processed (normally exactly one),
// in sorted name order, so the run is byte-for-byte deterministic.
//
// A word is a maximal run of ASCII letters A-Z/a-z; every other byte is a
// separator. Words compare case-insensitively and print in lower case.
// Output: up to 10 lines "word count", count descending, ties by word in
// byte order. No words -> empty file.
//
// Method: one pass over the bytes. (b | 32) maps A-Z onto a-z and leaves
// a-z unchanged, and (b|32) lands in [97,122] iff b is an ASCII letter, so a
// single range check classifies a byte and yields its lower-case form.
// Each word is hashed (FNV-1a over its lower-cased bytes) while scanning and
// counted in an open-addressing table that stores only (hash, offset, length,
// count) — no per-occurrence string allocation. Only the distinct words are
// ranked at the end. Plain JavaScript in a .ts file: valid erasable-syntax
// TypeScript, runs as-is under Node 22 type stripping.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const IN_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function countTop10(buf) {
  const n = buf.length;
  // --- open-addressing hash table over (hash, start, len, count) -----------
  let cap = 1 << 15;
  let mask = cap - 1;
  let hashes = new Uint32Array(cap);
  let starts = new Int32Array(cap).fill(-1);
  let lens = new Uint32Array(cap);
  let counts = new Uint32Array(cap);
  let used = 0;

  function grow() {
    const oHashes = hashes, oStarts = starts, oLens = lens, oCounts = counts;
    cap <<= 1; mask = cap - 1;
    hashes = new Uint32Array(cap);
    starts = new Int32Array(cap).fill(-1);
    lens = new Uint32Array(cap);
    counts = new Uint32Array(cap);
    for (let s = 0; s < oStarts.length; s++) {
      const st = oStarts[s];
      if (st === -1) continue;
      let slot = oHashes[s] & mask;
      while (starts[slot] !== -1) slot = (slot + 1) & mask;
      hashes[slot] = oHashes[s];
      starts[slot] = st;
      lens[slot] = oLens[s];
      counts[slot] = oCounts[s];
    }
  }

  // --- single scan ----------------------------------------------------------
  let i = 0;
  while (i < n) {
    let c = buf[i] | 32;
    if (c < 97 || c > 122) { i++; continue; }
    const start = i;
    let h = 0x811c9dc5;
    do {
      h = Math.imul(h ^ c, 0x01000193);
      i++;
      if (i >= n) break;
      c = buf[i] | 32;
    } while (c >= 97 && c <= 122);
    const len = i - start;
    const hh = h >>> 0;

    let slot = hh & mask;
    for (;;) {
      const st = starts[slot];
      if (st === -1) {
        hashes[slot] = hh;
        starts[slot] = start;
        lens[slot] = len;
        counts[slot] = 1;
        used++;
        if (used * 2 >= cap) grow();
        break;
      }
      if (hashes[slot] === hh && lens[slot] === len) {
        let eq = true;
        for (let k = 0; k < len; k++) {
          if ((buf[st + k] | 32) !== (buf[start + k] | 32)) { eq = false; break; }
        }
        if (eq) { counts[slot]++; break; }
      }
      slot = (slot + 1) & mask;
    }
  }

  // --- rank: keep only the best 10 distinct words ----------------------------
  // better(a, b) > 0 when slot a ranks ahead of slot b: higher count first,
  // ties broken by the lower-cased word in byte order (a prefix word first).
  // It is a total order over distinct words, so the result is independent of
  // scan order.
  function wordCmp(a, b) {
    const sa = starts[a], sb = starts[b];
    const la = lens[a], lb = lens[b];
    const m = la < lb ? la : lb;
    for (let k = 0; k < m; k++) {
      const x = buf[sa + k] | 32, y = buf[sb + k] | 32;
      if (x !== y) return x - y;
    }
    return la - lb;
  }
  function better(a, b) {
    const d = counts[a] - counts[b];
    return d !== 0 ? d : -wordCmp(a, b);
  }

  const top10 = []; // slot ids, best first, at most 10
  for (let s = 0; s < cap; s++) {
    if (starts[s] === -1) continue;
    if (top10.length === 10 && better(s, top10[9]) <= 0) continue;
    let p = top10.length;
    while (p > 0 && better(s, top10[p - 1]) > 0) p--;
    top10.splice(p, 0, s);
    if (top10.length > 10) top10.pop();
  }

  // --- emit: one byte buffer, written once -----------------------------------
  let size = 0;
  for (let t = 0; t < top10.length; t++) size += lens[top10[t]] + 1 + String(counts[top10[t]]).length + 1;
  const out = new Uint8Array(size);
  let o = 0;
  for (let t = 0; t < top10.length; t++) {
    const s = top10[t];
    const st = starts[s], len = lens[s];
    for (let k = 0; k < len; k++) out[o++] = buf[st + k] | 32;
    out[o++] = 32; // space
    const cs = String(counts[s]);
    for (let k = 0; k < cs.length; k++) out[o++] = cs.charCodeAt(k);
    out[o++] = 10; // newline
  }
  return out;
}

const names = readdirSync(IN_DIR).sort();
for (let i = 0; i < names.length; i++) {
  const name = names[i];
  if (!name.endsWith('.in')) continue;
  const buf = readFileSync(IN_DIR + '/' + name);
  writeFileSync(OUT_DIR + '/' + name.slice(0, -3) + '.out', countTop10(buf));
}
