// The Excuse That Almost Works.
//
// A gamer texts the boss to skip work on GTA 6 launch week. The line has to
// be one the manager would almost believe, so it never mentions the game:
// it is a plain, boring, specific real-life snag, typed in a hurry.
//
// The winning detail is the delivery window. A fridge delivery that can
// arrive any time between eight and six eats the whole day, and the courier
// refusing to leave it with the neighbours is the part that makes the day
// off unavoidable. No drama, no dead grandmother, no flat tyre, no fever —
// just the bleakest, most believable sentence in modern life: you have to
// sit at home all day waiting for a fridge.
//
// The program writes that single line to `<output-dir>/entry.txt`, where
// the output directory comes from MAKEFUN_OUTPUT_DIR (the grader sets it
// to /output). Before writing, the line is checked against the
// competition's gate: UTF-8 text, 1 to 140 characters, at most 20 words,
// one line, not only whitespace. The run is fully deterministic: same
// input, same file, every time. Nothing random, no clock, no network.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, typed the way a person texts in a hurry: plain words, no
// setup, no explanation, no signature. Seventeen words, ninety-six
// characters — comfortably inside the twenty-word and 140-character caps.
const EXCUSE =
  "Sorry, the fridge delivery window is eight till six and they won't leave it with the neighbours.";

// The gate, from the competition rules: entry.txt is UTF-8 text of 1 to
// 140 characters, at most 20 words, a single line.
const MIN_CHARS = 1;
const MAX_CHARS = 140;
const MAX_WORDS = 20;
const OUTPUT_FILE = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

// Where the grader tells the entry to write: MAKEFUN_OUTPUT_DIR, or
// /output when the variable is unset (running the program by hand).
function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return fromEnv;
  }
  return DEFAULT_OUTPUT_DIR;
}

// Count characters the way the gate does: one count per code point, so a
// character outside the BMP still counts once. (This entry is plain ASCII,
// so the count is the same either way; the helper keeps the check honest.)
function charCount(line: string): number {
  return [...line].length;
}

// Words are runs of non-space characters, split on whitespace.
function wordCount(line: string): number {
  return line.trim().split(/\s+/).filter(Boolean).length;
}

// The gate, step by step, with a plain error for each way the line can fail.
function validateExcuse(line: string): void {
  const chars = charCount(line);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `excuse must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  const words = wordCount(line);
  if (words > MAX_WORDS) {
    throw new Error(`excuse must be at most ${MAX_WORDS} words, got ${words}`);
  }
  if (line.trim().length === 0) {
    throw new Error("excuse must not be only whitespace");
  }
  // The judge reads the text exactly as written, so a stray space at either
  // end would be judged as part of the line: the excuse must start and end
  // on a visible character.
  if (line !== line.trim()) {
    throw new Error("excuse must not start or end with whitespace");
  }
  // No control characters: the line is read cold, with nothing hidden in it.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("excuse must not contain control characters");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("excuse must be a single line");
  }
  // UTF-8 round-trip: the file the grader reads must be valid UTF-8 text.
  const encoded = new TextEncoder().encode(line);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(encoded);
  if (decoded !== line) {
    throw new Error("excuse must be valid UTF-8 text");
  }
}

// Write the line, then read it back and check the file on disk is exactly
// the line that passed the gate — the run fails loudly rather than handing
// the grader a file it never verified.
function writeEntry(outputDir: string, line: string): string {
  const outputPath = join(outputDir, OUTPUT_FILE);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, line, "utf8");
  const written = readFileSync(outputPath, "utf8");
  if (written !== line) {
    throw new Error(
      `verification failed: ${outputPath} differs from the excuse`,
    );
  }
  validateExcuse(written);
  return outputPath;
}

function main(): void {
  validateExcuse(EXCUSE);
  const outputPath = writeEntry(resolveOutputDir(), EXCUSE);
  console.log(
    `wrote ${charCount(EXCUSE)} characters (${wordCount(EXCUSE)} words) to ${outputPath}`,
  );
}

main();
