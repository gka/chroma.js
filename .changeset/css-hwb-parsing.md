---
'chroma-js': minor
---

Parse CSS Color 4 `hwb()` colors, e.g. `chroma('hwb(0 20% 30%)')`. The hue accepts the same angle units as `hsl()`, whiteness and blackness are percentages (or `none`), alpha follows a slash, and whiteness + blackness of 100% or more gives the gray CSS specifies. Previously `hwb()` strings threw `unknown format` and `chroma.valid()` returned `false` for them.
