---
'chroma-js': patch
---

Accept plain numbers for the saturation and lightness of CSS `hsl()` colors in the syntax with spaces, as CSS Color 4 does. `chroma('hsl(120 75 25)')` threw `unknown format` and now returns the same color as `hsl(120 75% 25%)`.
