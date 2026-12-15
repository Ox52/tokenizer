const PATTERN =
  /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;

// Small built-in training text. Add more to get a better vocab.
const CORPUS = `
The quick brown fox jumps over the lazy dog. The dog didn't care.
Hello world! Hello, tokenizer. It's 2026 and we're building from scratch.
{"tool": "search", "args": {"query": "weather in Pune"}}
function add(a, b) { return a + b; }
The agent called the tool and the tool returned the result.
`.repeat(20);

const enc = new TextEncoder();
const dec = new TextDecoder();

const SPECIAL_TOKENS = ["<|im_start|>", "<|im_sep|>", "<|im_end|>"] as const;

type SpecialToken = (typeof SPECIAL_TOKENS)[number];

const specialTokenIds = new Map<string, number>([
  ["<|im_start|>", 100000],
  ["<|im_sep|>", 100001],
  ["<|im_end|>", 100002],
]);

const specialIdToToken = new Map<number, SpecialToken>(
  SPECIAL_TOKENS.map((token) => [specialTokenIds.get(token) ?? 0, token] as const),
);

const SPECIAL_SPLIT_PATTERN = new RegExp(`(${SPECIAL_TOKENS.map(escapeRegExp).join("|")})`, "g");

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

type Pair = [number, number];

function mergeIds(ids: number[], [a, b]: Pair, newId: number) {
  const out: number[] = [];
  for (let i = 0; i < ids.length; i++) {
    if (i < ids.length - 1 && ids[i] === a && ids[i + 1] === b) {
      out.push(newId);
      i++;
    } else out.push(ids[i]!);
  }
  return out;
}

// ---------- training (runs once on load) ----------
const merges = new Map<string, number>(); // "a,b" -> new id
const vocab = new Map<number, Uint8Array>();
for (let i = 0; i < 256; i++) vocab.set(i, new Uint8Array([i]));

function train(text: string, vocabSize: number) {
  // regex split first, so merges never cross chunk boundaries
  let words = (text.match(PATTERN) ?? []).map((w) => Array.from(enc.encode(w)));

  for (let newId = 256; newId < vocabSize; newId++) {
    const counts = new Map<string, number>();
    for (const w of words)
      for (let i = 0; i < w.length - 1; i++) {
        const k = `${w[i]},${w[i + 1]}`;
        counts.set(k, (counts.get(k) ?? 0) + 1);
      }
    if (counts.size === 0) break;

    let best = "", max = 0;
    for (const [k, v] of counts) if (v > max) { max = v; best = k; }

    const pair = best.split(",").map(Number) as Pair;
    words = words.map((w) => mergeIds(w, pair, newId));
    merges.set(best, newId);
    vocab.set(newId, new Uint8Array([...vocab.get(pair[0])!, ...vocab.get(pair[1])!]));
  }
}

train(CORPUS, 400);

// ---------- encode / decode ----------
function bpe(chunk: string): number[] {
  let ids = Array.from(enc.encode(chunk));
  while (ids.length >= 2) {
    let bestKey: string | null = null, bestRank = Infinity;
    for (let i = 0; i < ids.length - 1; i++) {
      const k = `${ids[i]},${ids[i + 1]}`;
      const r = merges.get(k);
      if (r !== undefined && r < bestRank) { bestRank = r; bestKey = k; }
    }
    if (bestKey === null) break;
    ids = mergeIds(ids, bestKey.split(",").map(Number) as Pair, bestRank);
  }
  return ids;
}

export function splitWords(text: string, useRegex = true): string[] {
  return useRegex ? (text.match(PATTERN) ?? []) : [text];
}

export type TokenizedWord = {
  word: string;
  ids: number[];
};

export function tokenize(text: string, useRegex = true): TokenizedWord[] {
  return splitWords(text, useRegex).map((word) => ({ word, ids: bpe(word) }));
}

export function encode(text: string, useRegex = true): number[] {
  return text.split(SPECIAL_SPLIT_PATTERN).flatMap((part) => {
    const specialId = specialTokenIds.get(part);
    if (specialId !== undefined) return [specialId];
    return tokenize(part, useRegex).flatMap((item) => item.ids);
  });
}

export function decodeToken(id: number): string {
  const specialToken = specialIdToToken.get(id);
  if (specialToken !== undefined) return specialToken;
  return dec.decode(vocab.get(id) ?? new Uint8Array());
}

export function decode(ids: number[]): string {
  const parts: string[] = [];
  let bytes: number[] = [];

  const flushBytes = () => {
    if (bytes.length === 0) return;
    parts.push(dec.decode(new Uint8Array(bytes)));
    bytes = [];
  };

  for (const id of ids) {
    const specialToken = specialIdToToken.get(id);
    if (specialToken !== undefined) {
      flushBytes();
      parts.push(specialToken);
      continue;
    }
    const piece = vocab.get(id);
    if (piece) bytes.push(...piece);
  }

  flushBytes();
  return parts.join("");
}
