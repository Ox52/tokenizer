## Structure

```text
src
├── App.tsx
├── index.css
├── components
│   ├── MessageRow.tsx
│   ├── Select.tsx
│   └── TokenChips.tsx
└── lib
    ├── chatTemplate.ts
    ├── encodings.ts
    └── tokenizer.ts
```

## Summary

- Implemented a custom byte-level BPE tokenizer trained on a small built-in corpus.
- Added other easy-to-understand encoding modes: `my-bpe + regex off`, `char-level`, and `word-level`.
- Added special-token handling for `<|im_start|>`, `<|im_sep|>`, and `<|im_end|>`.
- Built a simple UI where the user can edit messages and the formatted prompt, choose an encoding, and see the token count, token chips, token IDs, and round-trip status.
- Kept the System row fixed while User and Assistant rows can be switched or removed.
- Added transparent dropdowns and a dark Eden-style background.
