---
"chroma-js": patch
---

Clamp negative saturation to zero when parsing CSS `hsl()` and `hsla()` colors so they produce the same gray as `0%` saturation.
