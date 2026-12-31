---
"chroma-js": patch
---

Preserve `clipped()` and the original RGB channels when changing opacity with `alpha()` or `set('rgba.a', …)`. This also fixes out-of-gamut colors from `mix()` and scales reporting that they were never clipped.
