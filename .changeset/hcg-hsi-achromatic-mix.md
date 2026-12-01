---
'chroma-js': patch
---

Fix interpolating between black or white and a color in `hcg` mode, and between white and a color in `hsi` mode. The saturation of the color was kept for every step, which only works where black and white look the same at any saturation, so `chroma.mix('black', 'blue', 0.5, 'hcg')`, `chroma('blue').shade(0.5, 'hcg')` and `chroma('blue').tint(0.5, 'hsi')` all returned plain `#0000ff`. These cases now interpolate the saturation like any other pair of colors
