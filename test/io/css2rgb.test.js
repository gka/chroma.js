import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

const css2rgb = chroma.input.format.css;

describe('Testing CSS2RGB color conversions', () => {
    const testCases = {
        // modern css colors
        'rgb(0 0 0)': [0, 0, 0, 1],
        'rgb(127.5 0 0)': [128, 0, 0, 1],
        'rgb(255.0, 0, 0)': [255, 0, 0, 1],
        'rgba(255.0, 0, 0, 0.5)': [255, 0, 0, 0.5],
        'rgb(0% 0% 0%)': [0, 0, 0, 1],
        'rgb(0% 100% 100%)': [0, 255, 255, 1],
        'rgb(none none 50%)': [0, 0, 128, 1],
        'rgb(0% 100% 100% / 0.5)': [0, 255, 255, 0.5],
        'rgb(0% 100% 100%/0.5)': [0, 255, 255, 0.5],
        'rgba(0% 100% 100%/0.5)': [0, 255, 255, 0.5],
        'hsl(0 -100% 50%)': [128, 128, 128, 1],

        // legacy css colors
        'rgb(0,0,0)': [0, 0, 0, 1],
        'rgb(100%,100%,100%)': [255, 255, 255, 1],
        'foobarrgb(100%,100%,100%)': undefined,
        'rgba(255,0,0,0.5)': [255, 0, 0, 0.5],
        'RGBA(255, 0, 0  , 0.5)': [255, 0, 0, 0.5],
        'RGBA (255, 0, 0  , 0.5)': undefined,
        'rgba(0%,100%,0%,.5)': [0, 255, 0, 0.5],
        'rgba(255,0,0,50%)': [255, 0, 0, 0.5],
        'rgba(255,0,0,0%)': [255, 0, 0, 0],
        'rgba(none,0,0,none)': [0, 0, 0, 0],
        'rgba(33.3%,0%,0%,1)': [85, 0, 0, 1],
        'hsl(240,100%,50%) ': [0, 0, 255, 1],
        'hsl(240 none 50%) ': [128, 128, 128, 1],
        'hsl(60,100%,50%)': [255, 255, 0, 1],
        'hsl(60,-10%,20%)': [51, 51, 51, 1],
        'hsla(120,-50%,50%,0.5)': [128, 128, 128, 0.5],
        'hsla(180,100%,50%,1)': [0, 255, 255, 1],
        'hsla(300,100%,50%,.25)': [255, 0, 255, 0.25],
        'hsl(240deg 100% 50% / 25%)': [0, 0, 255, 0.25],
        'rgba(32, 48, 96, 0.5)': [32, 48, 96, 0.5],
        blanchedalmond: [255, 235, 205, 1],
        blue: [0, 0, 255, 1],
        BlueViolet: [138, 43, 226, 1],
        BROWN: [165, 42, 42, 1],
        unknownColor: undefined,
        'lab(47.99% -30.39 -8.98)': [0, 128, 128, 1],
        'lab(47.99% -30.39 -8.98 / 0.25)': [0, 128, 128, 0.25],
        'lab(47.99% -24.312% -7.18%)': [0, 128, 128, 1],
        'lch(93.12 58.8 115.62)': [212, 248, 128, 1], // #d4f880
        'lch(93.12 58.8 115.62 / .5)': [212, 248, 128, 0.5], // #d4f880
        'lch(93.12 58.8 115.62 / 0.5)': [212, 248, 128, 0.5], // #d4f880
        'lch(93.12 58.8 115.62 /50%)': [212, 248, 128, 0.5], // #d4f880
        'lch(93.12% 58.8 115.62deg)': [212, 248, 128, 1], // #d4f880
        'lch(93.12% 39.2% 115.62deg)': [212, 248, 128, 1], // #d4f880
        'lch(50% -25 40deg)': [119, 119, 119, 1],
        'lch(50% -20% 40deg)': [119, 119, 119, 1],
        'lch(93.12% none none)': [235, 235, 235, 1],
        'lch(none 0 0)': [0, 0, 0, 1],
        'lch(none none none / 50%)': [0, 0, 0, 0.5],
        'oklch(92.83% 0.15 123.12deg)': [212, 248, 130, 1],
        'oklch(50% -0.1 40deg)': [99, 99, 99, 1],
        'oklch(50% -25% 40deg)': [99, 99, 99, 1],
        'oklch(92.83% none none)': [231, 231, 231, 1],
        // hue units: deg, grad, rad and turn
        'hsl(0.5turn 100% 50%)': [0, 255, 255, 1],
        'hsl(200grad 100% 50%)': [0, 255, 255, 1],
        'hsl(3.141592653589793rad 100% 50%)': [0, 255, 255, 1],
        'hsl(-0.25turn 100% 50% / 0.5)': [127, 0, 255, 0.5], // same as hsl(270 100% 50% / 0.5)
        'hsl(0.5turn, 100%, 50%)': [0, 255, 255, 1],
        'HSL(0.5TURN 100% 50%)': [0, 255, 255, 1],
        'lch(93.12% 58.8 0.32117turn)': [212, 248, 128, 1], // #d4f880
        'lch(93.12% 58.8 128.4667grad)': [212, 248, 128, 1], // #d4f880
        'oklch(92.83% 0.15 2.14885rad)': [212, 248, 130, 1],
        'hsl(1foo 100% 50%)': undefined,
        // CSS Color 4: rgb()/rgba() and hsl()/hsla() are aliases, alpha is optional
        'rgb(255, 0, 0, 0.5)': [255, 0, 0, 0.5],
        'rgba(255, 0, 0)': [255, 0, 0, 1],
        'hsl(180, 100%, 50%, 0.5)': [0, 255, 255, 0.5],
        'hsla(180, 100%, 50%)': [0, 255, 255, 1],
        'hsla(0.5turn, 100%, 50%, 50%)': [0, 255, 255, 0.5],
        transparent: [0, 0, 0, 0],
        // named colors
        red: [255, 0, 0, 1],
        ' RebeccaPurple ': [102, 51, 153, 1],
        constructor: undefined
    };

    Object.keys(testCases).forEach((name) => {
        it(`should correctly parse ${name}`, () => {
            expect(css2rgb(name)).toEqual(testCases[name]);
        });
    });

    it('should not accept hs() as a legacy hsl() color', () => {
        expect(css2rgb.test('hs(0, 100%, 50%)')).toBe(false);
        expect(chroma.valid('hs(0, 100%, 50%)')).toBe(false);
    });

    it('should use a replaced named color parser', () => {
        const named = chroma.input.format.named;
        chroma.input.format.named = (name) => {
            if (name === 'brand') return [1, 2, 3, 1];
            throw new Error('unknown color name: ' + name);
        };
        try {
            expect(css2rgb('brand')).toEqual([1, 2, 3, 1]);
            expect(css2rgb('red')).toEqual(undefined);
        } finally {
            chroma.input.format.named = named;
        }
    });
});
