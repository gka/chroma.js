---
"chroma-js": patch
---

Fix `color.tint()` and `color.shade()` throwing `unknown hex color` in the light build (`chroma-js/light`), which doesn't include named colors.
