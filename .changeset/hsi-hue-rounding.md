---
'chroma-js': patch
---

Fix `color.hsi()` returning `NaN` as the hue of some saturated colors near a hue of 0° or 180°. When the green and blue channels differed only by a floating-point rounding error, the cosine passed to `Math.acos` ended up just outside `[-1, 1]`. For example, `chroma.hsi(180, 0.4, 0.6).hsi()` returned `[NaN, 0.4, 0.6]`, so converting it back with `chroma.hsi()` gave red (`#ff5c5c`) instead of `#5cb8b8`, and `hsi` interpolation ignored the color's hue.
