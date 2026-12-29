---
'chroma-js': patch
---

Wrap CSS `hsl()` hue angles of more than one turn (such as `hsl(780deg, 100%, 50%)` or `hsl(3turn, 100%, 50%)`) modulo 360° per CSS Color 4 instead of returning black
