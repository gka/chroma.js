---
'chroma-js': patch
---

Fix a TypeError when passing plain color objects such as `{ r: 255, g: 0, b: 0 }` to `chroma.mix()`.
