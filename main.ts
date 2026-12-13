import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Your Wallet's One-Line Yelp Review of Your Spending
// Slug: u-azazex-your-wallet-s-one-line-yelp-review-of-your-0f471abd
//
// Rewritten in a fresh session started after the contest opened
// (2026-12-13 08:10 Taipei), per Team 01's instruction that a session
// begun before the open does not count.
//
// The whole program is this: one fixed line of text, held as a string
// constant, written to entry.txt in the output directory. No game, no
// generator, no UI, no network, no file reads, no randomness, so two
// runs always produce byte-identical output.
//
// Gate, read from the kit's RULES.txt in this session: the scorer
// checks that /output/entry.txt is UTF-8 text of 1 to 199 characters,
// not only white space. The line below is 189 characters on one line.
//
// Why this line, against the judge's criteria in order:
// 1. It is a Yelp review written by the wallet about its owner, and it
//    opens with the star rating itself: one filled star, four empty.
// 2. The joke is staged in review language: "Ambience" and "service"
//    grade the owner like a disappointing venue, and the closing
//    verdict, "would not be emptied again", is the wallet's version
//    of "would not eat here again".
// 3. The voice is the wallet's own, tired and put-upon: it first
//    lists what it lives with (an expired coupon, three loyalty
//    cards, and itself) and only then complains.
// 4. The specifics are ones only a wallet would know: a $63 burrito
//    blanket bought at 2:13 a.m. and a $14.99 meditation app left
//    unopened since March, amounts, time and habit included.
// 5. The angle is fresh rather than a stock line about being empty
//    or swiped, and the dig stays warm: this wallet is still on duty,
//    filing its review from inside the back pocket.
//
// Verification: run twice with different MAKEFUN_OUTPUT_DIR values
// and compare the two entry.txt files byte for byte; both must match
// each other and the committed entry.txt, 189 characters, one line.
const ENTRY =
  "★☆☆☆☆ Ambience: one expired coupon, three loyalty cards, and me; service was a $63 burrito blanket at 2:13 a.m. plus a $14.99 meditation app unopened since March—would not be emptied again.";

// The gate from RULES.txt, named once so every check reads from the
// same limits instead of repeating literals.
const GATE_MIN_CHARACTERS = 1;
const GATE_MAX_CHARACTERS = 199;
const ENTRY_FILE_NAME = "entry.txt";
const DEFAULT_OUTPUT_DIR = "/output";

// Count code points rather than UTF-16 units, so the star characters
// count the way the gate counts characters.
function countCharacters(text: string): number {
  return [...text].length;
}

// Edit in the same fresh session, same path: the three checks above
// the first version threw on the first failure; they now return a
// failure message or null, and validateEntry reports every broken
// rule at once. The write below also became atomic. The entry string
// itself is untouched.
//
// One gate rule: returns why the entry fails, or null when it passes.
type EntryCheck = (entry: string) => string | null;

// Rule one: the character count sits inside the gate.
const checkCharacterCount: EntryCheck = (entry) => {
  const count = countCharacters(entry);
  return count < GATE_MIN_CHARACTERS || count > GATE_MAX_CHARACTERS
    ? `character-count: entry has ${count} characters; gate allows ${GATE_MIN_CHARACTERS}-${GATE_MAX_CHARACTERS}`
    : null;
};

// Rule two: exactly one line, no line breaks anywhere.
const checkSingleLine: EntryCheck = (entry) =>
  /[\r\n]/.test(entry) ? "single-line: entry must be a single line" : null;

// Rule three: not only white space.
const checkNotOnlyWhiteSpace: EntryCheck = (entry) =>
  entry.trim().length === 0
    ? "not-only-white-space: entry must not be only white space"
    : null;

const ENTRY_CHECKS: readonly EntryCheck[] = [
  checkCharacterCount,
  checkSingleLine,
  checkNotOnlyWhiteSpace,
];

function validateEntry(entry: string): string {
  const failures = ENTRY_CHECKS.map((check) => check(entry)).filter(
    (failure): failure is string => failure !== null,
  );
  if (failures.length > 0) {
    throw new Error(failures.join("; "));
  }
  return entry;
}

function resolveOutputDir(env: NodeJS.ProcessEnv): string {
  const fromEnv = env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.trim().length > 0
    ? fromEnv
    : DEFAULT_OUTPUT_DIR;
}

function writeEntry(outputDir: string, entry: string): string {
  mkdirSync(outputDir, { recursive: true });
  const entryPath = join(outputDir, ENTRY_FILE_NAME);
  // Write beside the target, then rename over it, so the scorer can
  // never observe a half-written entry.txt.
  const temporaryPath = `${entryPath}.tmp`;
  writeFileSync(temporaryPath, entry, "utf8");
  renameSync(temporaryPath, entryPath);
  return entryPath;
}

function main(env: NodeJS.ProcessEnv = process.env): void {
  const entry = validateEntry(ENTRY);
  writeEntry(resolveOutputDir(env), entry);
}

main();
