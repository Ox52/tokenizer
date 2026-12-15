import { decode as decodeBpe, decodeToken as decodeBpeToken, encode as encodeBpe } from "./tokenizer";

export type EncodingName = "my-bpe" | "my-bpe-no-regex" | "char-level" | "word-level";

export type EncodingOption = {
  value: EncodingName;
  label: string;
};

export type EncodedText = {
  ids: number[];
  decodeToken: (id: number) => string;
  decode: (ids: number[]) => string;
};

export const ENCODINGS: EncodingOption[] = [
  { value: "my-bpe", label: "my-bpe" },
  { value: "my-bpe-no-regex", label: "my-bpe + regex off" },
  { value: "char-level", label: "char-level" },
  { value: "word-level", label: "word-level" },
];

function encodeCharLevel(text: string): EncodedText {
  const ids = Array.from(text).map((char) => char.codePointAt(0) ?? 0);

  return {
    ids,
    decodeToken: (id) => String.fromCodePoint(id),
    decode: (ids) => ids.map((id) => String.fromCodePoint(id)).join(""),
  };
}

function encodeWordLevel(text: string): EncodedText {
  const words = text.match(/\S+\s*/g) ?? [];
  const idByWord = new Map<string, number>();
  const wordById = new Map<number, string>();
  let nextId = 300000;

  for (const word of words) {
    if (idByWord.has(word)) continue;
    idByWord.set(word, nextId);
    wordById.set(nextId, word);
    nextId++;
  }

  const ids = words.map((word) => idByWord.get(word) ?? 0);

  return {
    ids,
    decodeToken: (id) => wordById.get(id) ?? "",
    decode: (ids) => ids.map((id) => wordById.get(id) ?? "").join(""),
  };
}

export function encodeWith(name: EncodingName, text: string): EncodedText {
  if (name === "char-level") return encodeCharLevel(text);
  if (name === "word-level") return encodeWordLevel(text);

  const useRegex = name === "my-bpe";
  return {
    ids: encodeBpe(text, useRegex),
    decodeToken: decodeBpeToken,
    decode: decodeBpe,
  };
}
