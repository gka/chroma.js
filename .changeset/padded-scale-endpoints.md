---
'chroma-js': patch
---

Clamp values outside a scale's domain to the padded endpoint colors so they cannot sample the parts of the gradient excluded by `.padding()`.
