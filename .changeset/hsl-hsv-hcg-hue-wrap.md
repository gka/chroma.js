---
"chroma-js": patch
---

Wrap `chroma.hsl()`, `chroma.hsv()` and `chroma.hcg()` hues of more than one turn (or below -360°) modulo 360, so angles such as `780` or `-420` produce the same color as `60` or `300` instead of black or `NaN` channels.
