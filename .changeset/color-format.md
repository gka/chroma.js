---
"chroma-js": minor
---

Add `chroma.colorFormat(value)` to identify the format of a color string. For example, `red`, `#f00` and `rgb(255 0 0)` return `named`, `hex` and `rgb` respectively. Unrecognized colors return `undefined`.
