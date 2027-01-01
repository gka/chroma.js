import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('Tests for the alpha channel', () => {
    describe.each([
        ['rgb.r', 128],
        ['hsv.h', 120],
        ['hsi.h', 120],
        ['cmyk.c', 0.5],
        ['hsl.h', 120],
        ['lab.l', 50]
    ])('setting %s', (channel, value) => {
        it.each([0, 0.4, 1])('preserves alpha %s in a new color', (alpha) => {
            const color = chroma('red').alpha(alpha);
            const rgba = color.rgba();
            const result = color.set(channel, value);
            expect(result.alpha()).toBe(alpha);
            expect(result.rgb()).toEqual(chroma('red').set(channel, value).rgb());
            expect(result).not.toBe(color);
            expect(color.rgba()).toEqual(rgba);
        });

        it.each([0, 0.4, 1])('preserves alpha %s when mutating', (alpha) => {
            const color = chroma('red').alpha(alpha);
            const result = color.set(channel, value, true);
            expect(result.alpha()).toBe(alpha);
            expect(result.rgb()).toEqual(chroma('red').set(channel, value).rgb());
            expect(result).toBe(color);
        });
    });

    it('preserves alpha in a relative channel change', () => {
        expect(chroma('red').alpha(0.4).set('rgb.r', '*0.5').rgba()).toEqual([128, 0, 0, 0.4]);
    });

    it('setting & getting alpha channel', () => {
        const color = chroma('red');
        expect(color.alpha()).toBe(1);
        expect(color.alpha(0.5).alpha()).toBe(0.5);
        expect(color.alpha()).toBe(1);
    });

    it.each([
        [-0.01, '#ff000000', '#00ff0000'],
        [0.5, '#ff000080', '#80ff0000'],
        [1.1, '#ff0000ff', '#ffff0000']
    ])('bounds alpha %s in hex output without changing the color', (alpha, rgba, argb) => {
        const color = chroma('red').alpha(alpha, true);
        expect(color.hex('rgba')).toBe(rgba);
        expect(color.hex('argb')).toBe(argb);
        expect(color.hex()).toBe(alpha < 1 ? rgba : '#ff0000');
        expect(color.alpha()).toBe(alpha);
    });

    it('keeps the original RGB channels when changing only the opacity of a clipped color', () => {
        const color = chroma.rgb(300, 40, -10);
        for (const result of [color.alpha(0.5), color.set('rgba.a', '*0.5')]) {
            expect(result.rgba()).toEqual([255, 40, 0, 0.5]);
            expect(result.clipped()).toBe(true);
            expect(result._rgb._unclipped).toEqual([300, 40, -10, 0.5]);
        }
        expect(color.alpha()).toBe(1);
    });

    it('interpolating alpha channel', () => {
        const color = chroma.mix(chroma('white').alpha(0), chroma('black').alpha(1), 0.3, 'rgb');
        expect(color.hex('rgb')).toBe('#b3b3b3');
        expect(color.hex()).toBe('#b3b3b34d');
        expect(color.alpha()).toBe(0.3);
    });

    it('constructing rgba color', () => {
        const color = new chroma.Color(255, 0, 0, 0.5, 'rgb');
        expect(color.alpha()).toBe(0.5);
    });

    it('constructing rgba color, rgb shorthand', () => {
        const color = chroma.rgb(255, 0, 0, 0.5);
        expect(color.alpha()).toBe(0.5);
    });

    it('constructing rgba color, hsl shorthand', () => {
        const color = chroma.hsl(0, 1, 0.5).alpha(0.5);
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.5);
    });

    it('parsing hex rgba colors', () => {
        const color = chroma('#ff00004d');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0x4d / 255);
        expect(color.rgba()).toEqual([255, 0, 0, 0x4d / 255]);
    });

    it('parsing rgba colors', () => {
        const color = chroma.css('rgb(255 0 0 / 0.3)');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.3);
        expect(color.rgba()).toEqual([255, 0, 0, 0.3]);
    });

    it('parsing rgba colors (percentage)', () => {
        const color = chroma.css('rgb(100% 0% 0% / 0.2)');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.2);
        expect(color.rgb()).toEqual([255, 0, 0]);
        expect(color.rgba()).toEqual([255, 0, 0, 0.2]);
    });

    it('parsing hsla colors', () => {
        const color = chroma.css('hsla(0,100%,50%,0.25)');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
        expect(color.rgb()).toEqual([255, 0, 0]);
        expect(color.rgba()).toEqual([255, 0, 0, 0.25]);
    });

    it('constructing hsla color', () => {
        const color = chroma(0, 1, 0.5, 0.25, 'hsl');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('constructing hsla color from object keeps alpha (#219)', () => {
        const color = chroma({ h: 120, s: 0.8, l: 0.75, a: 0.5 });
        expect(color.alpha()).toBe(0.5);
        expect(color.rgba()).toEqual([140, 242, 140, 0.5]);
    });

    describe.each([
        ['hsv', (a) => chroma({ h: 0, s: 1, v: 1, ...(a !== undefined ? { a } : {}) }), [255, 0, 0]],
        ['hsi', (a) => chroma({ h: 0, s: 1, i: 1 / 3, ...(a !== undefined ? { a } : {}) }), [255, 0, 0]],
        ['hcg', (a) => chroma({ h: 0, c: 1, g: 0, ...(a !== undefined ? { a } : {}) }), [255, 0, 0]],
        ['cmyk', (a) => chroma({ c: 0, m: 1, y: 1, k: 0, ...(a !== undefined ? { a } : {}) }), [255, 0, 0]],
        [
            'lch',
            (a) =>
                chroma({
                    l: 53.24079414130722,
                    c: 104.55176567686985,
                    h: 39.99901061253297,
                    ...(a !== undefined ? { a } : {})
                }),
            [255, 0, 0]
        ],
        [
            'hcl',
            (a) =>
                chroma.hcl({
                    h: 39.99901061253297,
                    c: 104.55176567686985,
                    l: 53.24079414130722,
                    ...(a !== undefined ? { a } : {})
                }),
            [255, 0, 0]
        ],
        [
            'oklch',
            (a) =>
                chroma.oklch({
                    l: 0.6279553606145515,
                    c: 0.25768330773615683,
                    h: 29.2338851923426,
                    ...(a !== undefined ? { a } : {})
                }),
            [255, 0, 0]
        ]
    ])('constructing %s color from object', (_mode, create, expectedRgb) => {
        it.each([0, 0.25, 0.5, 1])('keeps alpha %s', (alpha) => {
            const color = create(alpha);
            expect(color.alpha()).toBe(alpha);
            expect(color.rgba()).toEqual([...expectedRgb, alpha]);
        });

        it('defaults alpha to 1 when omitted', () => {
            const color = create(undefined);
            expect(color.alpha()).toBe(1);
            expect(color.rgba()).toEqual([...expectedRgb, 1]);
        });
    });

    it('keeps alpha when constructing achromatic cmyk object (k = 1)', () => {
        const color = chroma({ c: 0, m: 0, y: 0, k: 1, a: 0.4 });
        expect(color.rgba()).toEqual([0, 0, 0, 0.4]);
    });

    it('constructing hsva color', () => {
        const color = chroma(0, 1, 1, 0.25, 'hsv');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('constructing hsia color', () => {
        const color = chroma(0, 1, 0.3333334, 0.25, 'hsi');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('constructing laba color', () => {
        const color = chroma(53.24079414130722, 80.09245959641109, 67.20319651585301, 0.25, 'lab');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('constructing lcha color', () => {
        const color = chroma(53.24079414130722, 104.55176567686985, 39.99901061253297, 0.25, 'lch');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('constructing cmyka color', () => {
        const color = chroma(0, 1, 1, 0, 0.25, 'cmyk');
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
    });

    it('defaults alpha to 1 for colors constructed without alpha', () => {
        for (const color of [chroma.oklab(0.628, 0.225, 0.126), chroma.oklch(0.628, 0.258, 29.23), chroma.gl(1, 0, 0)]) {
            expect(color.alpha()).toBe(1);
            expect(color.hex('rgba')).toBe('#ff0000ff');
        }
    });

    it('interpolating a color constructed without alpha', () => {
        const color = chroma.oklch(0.628, 0.258, 29.23);
        expect(chroma.mix(color, 'blue', 0, 'rgb').hex()).toBe('#ff0000');
        expect(chroma.scale([color, 'blue'])(0).alpha()).toBe(1);
    });

    it('gl output', () => {
        const color = chroma.gl(1, 0, 0, 0.25);
        expect(color.name()).toBe('red');
        expect(color.alpha()).toBe(0.25);
        expect(color.gl()).toEqual([1, 0, 0, 0.25]);
    });

    it('rgba css output', () => {
        const color = chroma.css('hsla(0,100%,50%,0.25)');
        expect(color.css()).toBe('rgb(255 0 0 / 0.25)');
    });

    it('hex output', () => {
        const color = chroma.gl(1, 0, 0, 0.25);
        expect(color.hex()).toBe('#ff000040');
        expect(color.hex('rgb')).toBe('#ff0000');
        expect(color.hex('rgba')).toBe('#ff000040');
        expect(color.hex('argb')).toBe('#40ff0000');
    });

    it('num output', () => {
        const color = chroma.gl(1, 0, 0, 0.25);
        expect(color.num()).toBe(0xff0000);
    });

    it('setting alpha returns new instance', () => {
        const color = chroma('red');
        color.alpha(0.5);
        expect(color.alpha()).toBe(1);
    });
});
