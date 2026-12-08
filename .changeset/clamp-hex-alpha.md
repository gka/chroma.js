---
"chroma-js": patch
---

Clamp the alpha byte when formatting hex colors. Out-of-range opacity set with `color.alpha(value, true)` could produce invalid hex digits or wrap to a different opacity.
