// Last-Line Deduper: keep each distinct line once, at its last occurrence,
// in the order of those last occurrences, as fast as Node 22 allows.
//
// The file is decoded as latin1, which maps every byte to exactly one
// character, so string equality is byte equality (UTF-8 sequences, a BOM,
// trailing blanks and composed accents all stay distinct exactly as their
// bytes differ). Splitting once lets V8 hash each line natively; walking
// the lines backwards, the first sighting of a line is its last occurrence,
// so a Set membership test decides keep-or-drop in one pass. Kept lines are
// collected in reverse, flipped, and joined with LF plus a final LF.
//
// Benchmarked on the kit's practice file against a hand-rolled
// open-addressing byte table and a backward slice-and-Set walk: the split
// version was the fastest of the three on this machine, because the native
// split and string hashing beat per-line JavaScript byte work on the short
// lines that dominate these tests.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inputName = readdirSync("/input")[0];
const text = readFileSync("/input/" + inputName, "latin1");

const lines = text.split("\n");
// Every line ends with an LF, so the split leaves one trailing empty piece
// that is the final terminator, not another line.
lines.pop();

const seen = new Set<string>();
const kept: string[] = [];
for (let i = lines.length - 1; i >= 0; i--) {
  const line = lines[i];
  if (!seen.has(line)) {
    seen.add(line);
    kept.push(line);
  }
}
kept.reverse();

const outputName = inputName.replace(/\.in$/, ".out");
writeFileSync("/output/" + outputName, kept.join("\n") + "\n", "latin1");
