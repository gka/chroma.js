---
'chroma-js': patch
---

Fix cached scales returning the wrong color when domain stops are close together: `chroma.scale(['white', 'red', 'black']).domain([0, 1, 100000])` returned white for `1` after it was called with `0`.
