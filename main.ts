// Scores six texts a neglected houseplant might send, then writes the best one.
// No dependencies: Node 22+ strips the types and runs this directly.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CANDIDATES: string[] = [
  "Day eight. The tap is a rumour, my third leaf resigned, and your laundry gets more water than me.",
  "My soil is dust, my leaves are curled, and the radiator is winning. Reply with water or a eulogy.",
  "I stood in the same dry dirt all week; even the dust on your blinds looks hydrated.",
  "Your cactus got a weekend away; I got the radiator. Funny how the quiet one is always thirsty.",
  "Not to be dramatic, my last three leaves are on the floor. Water is a thing, remember?",
  "I drooped past you twice today and you called me aesthetic. I am dying here, not decorating.",
];

// Each cliché is a deduction; each concrete neglect detail is a small reward.
const CLICHES: RegExp[] = [
  /please water me/i,
  /\bwater me\b/i,
  /\bi(?:'m| am) (?:so )?thirsty\b/i,
  /\bdear (?:owner|human)\b/i,
  /\bi need water\b/i,
];

const DETAILS: RegExp[] = [
  /\bsoil|dirt\b/i,
  /\bdust|dusty\b/i,
  /\bleaf|leaves\b/i,
  /\bcurl(?:ed|ing|s)?\b/i,
  /\bdroop(?:ed|ing|s)?\b/i,
  /\bradiator|boiler\b/i,
  /\bwindowsill|sill\b/i,
  /\btap|kettle\b/i,
  /\bblinds|curtains?\b/i,
  /\blaundry\b/i,
  /\bbrown|crisp|crust\b/i,
  /\bcrack(?:ed|s)?\b/i,
];

// A dry punchline lands in the final clause: guilt, not begging.
const PUNCHLINE = /\b(remember|decorating|eulogy|hydrated|politely|technically|rumou?r|weekend)\b/i;

const words = (line: string): string[] => line.trim().split(/\s+/).filter(Boolean);

function score(line: string): number {
  const tokens = words(line);
  const count = tokens.length;
  let value = 50;

  // Hard limit is 20 words; anything over 18 gets progressively expensive.
  if (count > 18) value -= (count - 18) * 3;
  if (count < 8) value -= (8 - count) * 2;

  for (const pattern of CLICHES) {
    if (pattern.test(line)) value -= 9;
  }

  for (const pattern of DETAILS) {
    if (pattern.test(line)) value += 3;
  }

  // Direct address is the guilt engine; a little goes a long way.
  const youHits = Math.min(3, (line.match(/\byou(?:r)?\b/gi) || []).length);
  value += youHits * 2;

  // A short opener plus a long sigh is how a real text lands.
  const sentences = line.split(/[.!?;]+\s*/).filter(Boolean);
  if (sentences.length === 2 && words(sentences[0]).length <= 4) value += 3;

  // Reward a punchline in the tail, where a text message actually lands it.
  const tail = tokens.slice(-6).join(" ");
  if (PUNCHLINE.test(tail)) value += 6;
  if (/\?$/.test(line.trim())) value += 2;

  return value;
}

const ranked = CANDIDATES.map((line, index) => ({ line, index, value: score(line) })).sort(
  (a, b) => b.value - a.value || a.index - b.index,
);

const winner = ranked[0];
const winnerWords = words(winner.line).length;
const winnerChars = winner.line.length;

// Self-check the gate before writing: non-empty, 1..140 chars, max 20 words.
if (winnerChars < 1 || winnerChars > 140 || winnerWords > 20) {
  throw new Error(`winner fails gate: ${winnerChars} chars, ${winnerWords} words`);
}

for (const entry of ranked) {
  const count = words(entry.line).length;
  console.error(`${String(entry.value).padStart(3)}  ${String(count).padStart(2)}w  ${entry.line}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), `${winner.line}\n`, "utf8");

console.log(winner.line);
console.log(`words: ${winnerWords}`);
console.log(`chars: ${winnerChars}`);
