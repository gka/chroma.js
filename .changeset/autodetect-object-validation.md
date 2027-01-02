---
"chroma-js": patch
---

fix(autodetect): only match valid plain color objects in non-RGB autodetectors so invalid RGB arrays/arguments and objects with non-numeric channels are rejected instead of falling back to `lab`, `hsl` or `cmyk`
