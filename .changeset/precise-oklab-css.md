---
"chroma-js": patch
---

Round `oklab()` and `oklch()` CSS output to 4 decimals instead of 3, so that the strings parse back to the same color: `chroma('cyan').css('oklab')` was read as `#08ffff`.
