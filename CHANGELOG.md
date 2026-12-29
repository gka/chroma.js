## Changelog

### 3.3.2

- Treat a missing (`NaN`) hue as 0 in `hsl`, `hsv` and `hcg` instead of returning black, so raising the saturation or chroma of a gray keeps its lightness: `chroma('#808080').set('hsl.s', 1)` returned `#010101` and now returns `#ff0101`.
- Autodetect CSS colors regardless of case and surrounding whitespace: `chroma('RGB(255, 0, 0)')`, `chroma('TRANSPARENT')` and `chroma(' hsl(0, 100%, 50%) ')` threw `unknown format` (and `chroma.valid()` returned `false`) although `chroma.css()` parses them
- Stop accepting `hs(…)` as a legacy `hsl(…)` CSS color: the legacy hsl pattern made the trailing `l` optional, so e.g. `chroma('hs(0, 100%, 50%)')` was parsed as red
- Clamp negative saturation to zero when parsing CSS `hsl()` and `hsla()` colors so they produce the same gray as `0%` saturation.
- Wrap CSS `hsl()` hue angles of more than one turn (such as `hsl(780deg, 100%, 50%)` or `hsl(3turn, 100%, 50%)`) modulo 360° per CSS Color 4 instead of returning black
- Accept an optional alpha in the comma syntax of `rgb()`, `rgba()`, `hsl()` and `hsla()`, as CSS Color 4 does.
- Accept missing alpha (`none`), out-of-range numeric alpha, and trailing whitespace in modern `rgb()`, `hsl()`, `lab()`, `lch()`, `oklab()` and `oklch()` strings. Missing alpha resolves to zero and numeric alpha uses the existing clipping behavior.
- Clamp negative chroma to zero when parsing CSS `lch()` and `oklch()` colors.
- Accept non-integer channel values in CSS `rgb()`/`rgba()` colors, e.g. `rgb(127.5 0 0)` or `rgb(255.0, 0, 0)`, which CSS allows but were rejected with `unknown format`
- Ignore optional alpha in Lab, LCH, HCL, OKLab and OKLCH distances so swapping the two colors gives the same result.
- Preserve fractional RGB channels when calculating Euclidean color distance so distinct colors are not treated as identical after rounding.
- Keep palette sampling available when a scale has an output format configured with `.out()`.
- Clear cached colors and nonlinear mapping when a scale's domain changes, so reusing a scale produces the same colors as a fresh scale with the new domain.
- Wrap `chroma.hsi()` hues of more than one turn (or below -360°) modulo 360 so angles such as `780` or `-420` produce the same color as `60` or `300`
- Fix `color.tint()` and `color.shade()` throwing `unknown hex color` in the light build (`chroma-js/light`), which doesn't include named colors.
- Fix mixing semi-transparent colors in `oklch`. The alpha was used as the hue, so `chroma.mix('#ff000080', '#0000ff80', 1, 'oklch')` returned red instead of blue.
- Clamp values outside a scale's domain to the padded endpoint colors so they cannot sample the parts of the gradient excluded by `.padding()`.
- Keep analyzed values in their original order when computing class breaks and skip sorting for limits that only need the domain.
- Fix `scale().domain([max, min]).classes(n)` ignoring the reversed domain, so the classified scale returned the same colors as the forward one. The colors of such scales are now in the opposite order.
- Fix `scale.correctLightness()` on scales with an uneven domain (more stops than two, not matching the colors): the domain mapping was applied twice, so the lightness drifted far from linear.
- Allow setting the alpha channel with `color.set('rgba.a', value)` and modifying other `rgba` channels without throwing an `unknown format` error.
- Sample the middle of the configured domain when requesting a single color from a scale.

### 3.3.1

- Compute numeric domains, sums and class breaks for numeric strings in input data.
- Fix `chroma.average(colors, 'oklch')` averaging the hue as a plain number instead of around the color wheel, so `average(['#ff0000', '#ff00ff'], 'oklch')` returned teal (`#00c596`) instead of a pinkish red
- Clamp the alpha byte when formatting hex colors. Out-of-range opacity set with `color.alpha(value, true)` could produce invalid hex digits or wrap to a different opacity.
- Keep a zero backdrop channel black when blending with a fully bright source channel in `chroma.blend(a, b, 'dodge')`.
- Accept all CSS angle units for the hue in `hsl()`, `lch()` and `oklch()` strings. The CSS parser only knew `deg`, so `chroma('hsl(0.5turn 100% 50%)')`, `chroma('lch(50% 30 1rad)')` and `chroma('oklch(60% 0.15 200grad)')` threw `unknown format`, and `chroma.valid()` returned `false` for them. `grad`, `rad` and `turn` hues are now converted to degrees, as CSS Color 4 does.
- Fix `chroma.distance(a, b, mode)` treating the hue as a plain number in modes with a hue channel (`hsl`, `hsv`, `hsi`, `hcg`, `hcl`, `lch`, `oklch`), so two reds on either side of hue 0 (`#ff0000` and `#ff0001`) were 359.8 apart in `hsl` instead of 0.2
- Fix `color.hsi()` returning `NaN` as the hue of some saturated colors near a hue of 0° or 180°. When the green and blue channels differed only by a floating-point rounding error, the cosine passed to `Math.acos` ended up just outside `[-1, 1]`. For example, `chroma.hsi(180, 0.4, 0.6).hsi()` returned `[NaN, 0.4, 0.6]`, so converting it back with `chroma.hsi()` gave red (`#ff5c5c`) instead of `#5cb8b8`, and `hsi` interpolation ignored the color's hue.
- Preserve caller-provided weights when averaging colors, including weights from frozen palette configurations.
- Fix `chroma.setLabWhitePoint('b')` using the white point of illuminant A, so Lab conversions under B returned the same values as under A. B now uses its own white point (X 0.99072, Z 0.85223).
- Fix a TypeError when passing plain color objects such as `{ r: 255, g: 0, b: 0 }` to `chroma.mix()`.
- Fix `color.num()` for colors with fractional RGB channels, such as colors from scales, `mix()` or `chroma.lab()`. The channels were not rounded, so `num()` could return a non-integer and disagree with `hex()`. For example, `chroma.scale(['white', 'red'])(0.5).num()` returned `16744319.5` while `hex()` returned `'#ff8080'`. The channels are now rounded first, so `num()` returns `0xff8080`, matching `hex()`.
- Keep the alpha channel when constructing a color from an `hsv`, `hsi`, `hcg`, `cmyk`, `lch`, `hcl`, or `oklch` object (matching `rgb` and `hsl`).
- Fix `css('oklab')` and `css('oklch')` rounding a/b and chroma to 2 decimals instead of 3, which made the CSS string a visibly different color (e.g. `#d4090e` parsed back as `#d31100`)
- Keep OKLab and OKLCh conversions on D65 when the Lab white point changes. After `chroma.setLabWhitePoint('d50')`, `chroma('#7654cd').oklab()` and `chroma.oklab(...)` previously used D50-adapted XYZ; they now give the same result as with the default white point.
- Preserve fractional RGB values when setting a channel with `color.set()`. Relative adjustments now start from the original channel value.
- Preserve fractional RGB channels when setting luminance so the resulting color retains the requested brightness.

### 3.3.0

- `chroma.blend()` now takes the alpha of both colors into account, compositing the second color over the first (source-over). Previously alpha was discarded, so a transparent top color still changed the result and two translucent colors produced an opaque one. Blending opaque colors gives the same results as before. Results can now be translucent, in which case `hex()` returns eight digits (e.g. `chroma.blend('rgba(0,0,255,0.5)', 'rgba(255,0,0,0.5)', 'normal').hex()` is `'#aa0055bf'`). Also fixes `burn` throwing for a white backdrop with a black source, which now returns white.
- Fix `chroma.average()` in hue-based modes (`hsl`, `hsv`, `lch`, `hcl`, …) depending on the order of the colors. The first color's weight was applied to its hue angle as well as its contribution, and an achromatic first color (e.g. white or gray) was counted as hue 0° (red). For example, `chroma.average(['white', 'blue'], 'hsl')` returned `#df9fdf` instead of `#9f9fdf`.
- Fix hcl/lch/oklch interpolation not reaching pure black/white exactly when interpolating from a saturated color
- Preserve full alpha precision when parsing `#rrggbbaa` / `#rgba` hex colors. `hex2rgb` rounded the alpha channel to two decimals, so 136 of 256 alpha bytes did not round-trip (for example `chroma('#ff000088').hex()` returned `#ff000087`). Alpha is now parsed exactly as `aa / 255`, matching the RGB channels and CSS Color 4.
- Fix the `hcg` color space. `color.hcg()` returned chroma and grayness on a 0–100 scale while `chroma.hcg()` expects 0–1, so converting a color to HCG and back, as well as mixing, averaging or building scales in `hcg` mode, produced black or threw an error. `color.hcg()` now returns chroma and grayness on a 0–1 scale.
- Keep the alpha channel when constructing a color from an HSL object. `chroma({ h: 120, s: 0.8, l: 0.75, a: 0.5 })` previously returned an opaque color; it now has an alpha of `0.5`, like the RGB object form already did.
- Fix `chroma.limits(data, 'k', n)` (k-means) dropping clusters. The cluster tally was incremented inside the nearest-centroid loop, so each point was counted up to `n` times against intermediate best-so-far indices, corrupting the centroid means. It is now counted once per point after the argmin, so well-separated data yields the expected breaks (`chroma.limits([0,1,2,50,51,52,100,101,102], 'k', 3)` returns `[0, 2, 52, 102]`).
- Handle missing LCH lightness as zero when parsing CSS colors.
- Fix parsing of legacy `rgba(r, g, b, a)` CSS colors: percentage alpha (e.g. `rgba(255,0,0,50%)`) was read on the 0–255 channel scale and clamped to 1, and `none` produced `NaN` channels
- Fix alpha being `NaN` for colors constructed without an alpha channel from `oklab`, `oklch` or `gl`
- Reject non-numeric RGB channels instead of silently treating them as `0`. `chroma('nonsense', 0, 255, 'rgb')` and `chroma(null, 0, 255, 'rgb')` now throw `invalid rgb color`, as do `NaN` channels or alpha. Out-of-range numbers are still clipped as before.
- Rename the internal RGB-to-HSV converter from `rgb2hsl` to `rgb2hsv`, so stack traces and debugging show the correct name. No change in behavior.
- Fix `scale.classes(n)` ignoring a later `scale.domain()` call. Class boundaries set with a number are now recomputed when the domain changes, so `.classes(5).domain([-2, 2])` gives the same five colors as `.domain([-2, 2]).classes(5)` instead of only black and white. Explicit class breaks passed as an array are unchanged when the domain changes.
- Fix scales with a `gamma()` throwing for values outside the domain. `chroma.scale('YlGn').domain([5, 15]).gamma(1.2)(4)` previously threw an error; out-of-domain values are now clamped to the nearest end of the scale, as they are without a gamma.
- Preserve opacity when setting an individual color channel.

### 3.2.0

- scale.domain now returns the original domain array when called with no arguments

### 3.1.3

- updated dependencies

### 3.1.2

- fixed a bug in Lch interpolation of hue-less colors

### 3.1.1

- fix: allow deep-imports in vite projects

### 3.1.0

- feat: parse `'transparent'` as black with 0% opacity - resolves [#280](https://github.com/gka/chroma.js/issues/280)
- make it easier to access colorbrewer palette names - resolves [#314](https://github.com/gka/chroma.js/issues/314)
- docs: explain differences to official colorbrewer scales - resolves [#316](https://github.com/gka/chroma.js/issues/316)
- fix: correct parsing of modern css colors with percentage alpha - resolves [#297](https://github.com/gka/chroma.js/issues/297)
- fix: css output for hue-less colors in lch() and oklch() - resolves [#357](https://github.com/gka/chroma.js/issues/357)

### 3.0.0

- 🎉 NEW: Add support for modern CSS color spaces. This means you can now export and parse CSS colors in `lab()`, `lch()`, `oklab()`, `oklch()` space.
- 🎉 NEW: you can now control the standard white reference point for the CIE Lab and CIE Lch color spaces via `setLabWhitePoint`.
- Breaking: `color.css()` will no longer return [legacy CSS colors](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/rgb#legacy_syntax_comma-separated_values) like `rgb(255, 255, 0)` but use modern CSS colors like `rgb(255 255 0)` instead.
- fix: you can now use chroma.js both via the default export as well as named exports in ES6.
- fix: switch to W3C implementation of OKLab color space

### 2.6.0

- 🎉 NEW: add [`color.shade()`](#color-shade), [`color.tint()`](#color-shade).
- fix: remove false w3c color cornflower

### 2.5.0

- refactored code base to ES6 modules

### 2.4.0

- add support for Oklab and Oklch color spaces

### 2.3.0

- use binom of degree n in chroma.bezier

### 2.2.0

- use Delta e2000 for chroma.deltaE #269

### 2.0.3

- hsl2rgb will, like other x2rgb conversions now set the default alpha to 1

### 2.0.2

- use a more mangle-safe check for Color class constructor to fix issues with uglifyjs and terser

### 2.0.1

- added `chroma.valid()` for checking if a color can be parsed by chroma.js

### 2.0.0

- chroma.js has been ported from CoffeeScript to ES6! This means you can now import parts of chroma in your projects!
- changed HCG input space from [0..360,0..100,0..100] to [0..360,0..1,0..1] (to be in line with HSL)
- added new object unpacking (e.g. `hsl2rgb({h,s,l})`)
- changed default interpolation to `lrgb` in mix/interpolate and average.
- if colors can't be parsed correctly, chroma will now throw Errors instead of silently failing with console.errors

### 1.4.1

- chroma.scale() now interprets `null` as NaN and returns the fallback color. Before it had interpreted `null` as `0`
- added `scale.nodata()` to allow customizing the previously hard-coded fallback (aka "no data") color #cccccc

### 1.4.0

- color.hex() now automatically sets the mode to 'rgba' if the colors alpha channel is < 1. so `chroma('rgba(255,0,0,.5)').hex()` will now return `"#ff000080"` instead of `"#ff0000"`. if this is not what you want, you must explicitly set the mode to `rgb` using `.hex("rgb")`.
- bugfix in chroma.average in LRGB mode ([#187](https://github.com/gka/chroma.js/issues/187))
- chroma.scale now also works with just one color ([#180](https://github.com/gka/chroma.js/issues/180))

### 1.3.5

- added LRGB interpolation

### 1.3.4

- passing _null_ as mode in scale.colors will return chroma objects

### 1.3.3

- added [color.clipped](https://gka.github.io/chroma.js/#color-clipped)
- added [chroma.distance](https://gka.github.io/chroma.js/#chroma-distance)
- added [chroma.deltaE](https://gka.github.io/chroma.js/#chroma-deltae)
- [color.set](https://gka.github.io/chroma.js/#color-set) now returns a new chroma instance
- chroma.scale now allows [disabling of internal cache](https://gka.github.io/chroma.js/#scale-cache)
- [chroma.average](https://gka.github.io/chroma.js/#chroma-average) now works with any color mode
- added unit tests for color conversions
- use hex colors as default string representation
- RGB channels are now stored as floats internally for higher precision
- bugfix with cubehelix and constant lightness
- bugfix in chroma.limits quantiles
- bugfix when running scale.colors(1)
- bugfix in hsi2rgb color conversion

### 1.2.2

- scale.colors() now returns the original colors instead of just min/max range

### 1.2.0

- added chroma.average for averaging colors

### 1.1.0

- refactored chroma.scale
- changed behaviour of scale.domain
- added scale.classes
- added scale.padding

### 1.0.2

- standardized alpha channel construction
- chroma.bezier automatically returns chroma.scale

### 1.0.1

- added simple color output to chroma.scale().colors()

### 1.0.0

- numeric interpolation does what it should
- refactored and modularized code base
- changed argument order of Color::interpolate
