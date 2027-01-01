# Chroma.js

[Chroma.js](https://vis4.net/chromajs/) is a ~~tiny~~ [small-ish](https://bundlejs.com/?q=chroma-js) zero-dependency JavaScript library for all kinds of color conversions and color scales.

[![Build Status](https://github.com/gka/chroma.js/actions/workflows/ci.yml/badge.svg)](https://github.com/gka/chroma.js/actions/workflows/ci.yml)
[![Build size](https://deno.bundlejs.com/?q=chroma-js&badge)](https://bundlejs.com/?q=chroma-js)



### Usage

Install from npm

```
npm install chroma-js
```

Import package into project

```javascript
import chroma from "chroma-js";
```

Initiate and manipulate colors:

```javascript
chroma('#D4F880').darken().hex();  // #a1c550
```

Working with color scales is easy, too:

```javascript
const scale = chroma.scale(['white', 'red']);
scale(0.5).hex(); // #ff8080
```

Lab/Lch interpolation looks better than RGB

```javascript
chroma.scale(['white', 'red']).mode('lab');
```

Use quantile class breaks to group values by rank:

```javascript
const values = [1, 2, 4, 8, 16, 32, 64, 128];
const quantileScale = chroma.scale('RdYlBu')
    .classes(chroma.limits(values, 'q', 7));
```

For logarithmically spaced class breaks, use positive values:

```javascript
const logScale = chroma.scale(['lightyellow', 'navy'])
    .classes(chroma.limits([1, 100000], 'l', 7));
```

### Like it?

Why not dive into the [interactive documentation](https://gka.github.io/chroma.js/) (there's a [static version](https://github.com/gka/chroma.js/blob/main/docs/src/index.md), too). You can download [chroma.min.cjs](https://unpkg.com/chroma-js/dist/chroma.min.cjs) or use the [hosted version on unpkg.com](https://app.unpkg.com/chroma-js@latest/files/dist).

You can use it in node.js, too!

    npm install chroma-js

Or you can use it in SASS using [chromatic-sass](https://github.com/bugsnag/chromatic-sass)!

### Want to contribute?

Come over and say hi in our [Discord channel](https://discord.gg/7fgurEqTRe)!

### Build instructions

First clone the repository and install the dev dependencies using [pnpm](https://pnpm.io):

    git clone git@github.com:gka/chroma.js.git
    cd chroma.js
    pnpm install

Then build the bundles in `/dist`:

    npm run build

Don't forget to test your changes! You will probably also want to add new tests to the `/test` folder in case you added a feature.

    npm test

And to update the documentation just run

    npm run docs

To preview the docs locally you can use

    npm run docs-preview

### Similar Libraries / Prior Art

* [Chromatist](https://github.com/jrus/chromatist)
* [GrapeFruit](https://github.com/xav/Grapefruit) (Python)
* [colors.py](https://github.com/mattrobenolt/colors.py) (Python)
* [d3.js](https://github.com/mbostock/d3)
* [Color Art](https://github.com/JiatLn/color-art) (Rust)



### Author

Chroma.js is written by [Gregor Aisch](http://driven-by-data.net).

### License

Released under [BSD license](http://opensource.org/licenses/BSD-3-Clause).
Versions prior to 0.4 were released under [GPL](http://www.gnu.org/licenses/gpl-3.0).

### Further reading

* [How To Avoid Equidistant HSV Colors](https://www.vis4.net/blog/avoid-equidistant-hsv-colors/)
* [Mastering Multi-hued Color Scales with Chroma.js](https://www.vis4.net/blog/mastering-multi-hued-color-scales/)

### FAQ

**There have been no commits in X weeks. Is chroma.js dead?**

No! It's just that the author of this library has other things to do than devoting every week of his life to making cosmetic changes to a piece of software that is working just fine as it is, just so that people like you don't feel like it's abandoned and left alone in this world to die. Bugs will be fixed. Some new things will come at some point. Patience.

**I want to help maintaining chroma.js!**

Yay, that's awesome! Please say hi at our [Discord chat](https://discord.gg/m2M7k5Nf) to get in touch
