---
'chroma-js': patch
---

Preserve fractional RGB values when setting a channel with `color.set()`. Relative adjustments now start from the original channel value.
