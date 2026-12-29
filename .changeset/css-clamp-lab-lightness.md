---
"chroma-js": patch
---

Clamp the lightness of CSS `lab()`, `lch()`, `oklab()` and `oklch()` colors to its range (0 to 100, or 0 to 1 for Oklab) when parsing, as CSS Color 4 requires: `chroma('lab(120 100 0)')` returned `#ffd9ff` instead of the same color as `lab(100 100 0)` (`#ff98ff`).
