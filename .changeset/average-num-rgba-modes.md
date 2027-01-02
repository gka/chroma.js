---
'chroma-js': patch
---

Fix `chroma.average()` in `num` and `rgba` modes. Averaging in `num` mode returned the first color instead of the numeric average (so `chroma.average(['red', 'blue'], 'num')` returned red, where `chroma.mix('red', 'blue', 0.5, 'num')` returns `#7f807f`), and averaging in `rgba` mode threw `unknown format: ...,rgba`. Modes that cannot be averaged channel by channel, such as `hex`, `css` or `temperature`, now throw `average mode ... is not defined` instead of silently returning a wrong color.
