# Tokenizer

A Bun + React + Tailwind CSS app that demonstrates a tokenizer from scratch with a Tiktokenizer-style interface.

## Installation

```bash
bun install
```

## Development

```bash
bun dev
```

## Production build

```bash
bun run build
bun start
```

## Typecheck

```bash
bun x tsc --noEmit -p tsconfig.json
```

## Structure

```text
.
├── build.ts
├── index.html
├── package.json
├── tsconfig.json
├── bun.lock
└── src
    ├── App.tsx
    ├── frontend.tsx
    ├── index.html
    ├── index.ts
    ├── index.css
    ├── APITester.tsx
    ├── logo.svg
    ├── react.svg
    ├── components
    │   ├── MessageRow.tsx
    │   ├── Select.tsx
    │   └── TokenChips.tsx
    └── lib
        ├── chatTemplate.ts
        ├── encodings.ts
        └── tokenizer.ts
```

### Main files

- `src/lib/tokenizer.ts`: trains a small byte-level BPE vocabulary on load, supports regex pre-tokenization, and handles special tokens as single IDs.
- `src/lib/chatTemplate.ts`: builds a ChatML-style formatted prompt from message rows and keeps the final assistant turn open.
- `src/lib/encodings.ts`: exposes four encoding modes: `my-bpe`, `my-bpe + regex off`, `char-level`, and `word-level`.
- `src/components/MessageRow.tsx`: fixed System row plus removable User/Assistant rows that can switch roles.
- `src/components/Select.tsx`: custom deep-transparent dropdown used for encoding and role selection.
- `src/components/TokenChips.tsx`: colored token chips with token ID tooltips.
- `src/App.tsx`: main UI with editable messages, editable formatted prompt, token count, token chips, token IDs, and round-trip check.
- `src/index.css`: Eden-inspired dark animated background and glassy translucent panels.
- `build.ts`: Bun production build script with typed build config parsing.

## Summary

- Replaced the starter screen with a tokenizer playground.
- Implemented a custom BPE tokenizer with byte-level decoding and special tokens: `<|im_start|>`, `<|im_sep|>`, and `<|im_end|>`.
- Added four encoding modes without external tokenizer dependencies.
- Added a ChatML message template with a fixed System row and switchable/removable User and Assistant rows.
- Added an editable formatted prompt that recalculates tokens as it changes.
- Added custom transparent dropdowns, token chips, token IDs, token count, and round-trip verification.
- Restyled the page with a dark Eden-style background and fixed-height, non-scrolling layout.
