---
"chroma-js": patch
---

fix(hsl,hsv,hcg): treat powerless NaN hue as 0 instead of black when raising saturation/chroma on achromatic colors
