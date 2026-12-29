---
"chroma-js": patch
---

fix(mix): interpolate semi-transparent colors in `oklch`. The alpha was used as the hue, so `chroma.mix('#ff000080', '#0000ff80', 1, 'oklch')` returned red instead of blue.
