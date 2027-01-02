import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('autodetect color', () => {
    it('autodetect named color', () => {
        const result = chroma('red');
        expect(result.hex()).toBe('#ff0000');
        expect(result.rgb()).toStrictEqual([255, 0, 0]);
    });

    it('autodetect hex color', () => {
        const result = chroma('#00ff00');
        expect(result.name()).toBe('lime');
    });

    it('autodetect hex color, no #', () => {
        const result = chroma('00ff00');
        expect(result.name()).toBe('lime');
    });

    it('autodetect 3-digit hex color, no #', () => {
        const result = chroma('0F0');
        expect(result.name()).toBe('lime');
        expect(result.alpha()).toBe(1);
    });

    it('autodetect 4-digit hex color', () => {
        const result = chroma('#0F09');
        expect(result.name()).toBe('lime');
        expect(result.alpha()).toBe(0.6);
    });

    it('autodetect RGB color', () => {
        const result = chroma(0, 0, 255);
        expect(result.hex()).toBe('#0000ff');
    });

    it('rejects non-numeric RGB channels', () => {
        expect(() => chroma('nonsense', 0, 255, 'rgb')).toThrow('invalid rgb color');
        expect(() => chroma(null, 0, 255, 'rgb')).toThrow('invalid rgb color');
    });

    it('rejects invalid RGB arrays and arguments instead of falling back to other spaces', () => {
        const invalidInputs = [
            ['nonsense', 0, 255],
            [null, 0, 255],
            [NaN, 128, 255],
            [['nonsense', 0, 255]],
            [[null, 0, 255]],
            [[NaN, 128, 255]],
            [['a', 'b', 'c', 'd']],
            [255, 0, 0, 2],
            [[255, 0, 0, 2]],
            [255, 0, 0, -1],
            [255, 0, 0, NaN],
            [[255, 0, 0, null]]
        ];

        for (const args of invalidInputs) {
            expect(() => chroma(...args)).toThrow('unknown format');
            expect(chroma.valid(...args)).toBe(false);
        }
    });

    it('rejects color objects with non-numeric or invalid channel values', () => {
        const invalidObjects = [
            { h: 'bad', s: 0.5, l: 0.5 },
            { h: null, s: 0.5, l: 0.5 },
            { h: 120, s: NaN, l: 0.5 },
            { h: 120, s: 0.5, l: 0.5, a: 'bad' },
            { h: 120, s: 0.5, l: 0.5, a: NaN },
            { h: 120, s: 0.5, l: 0.5, a: null },
            { h: 'bad', s: 1, v: 1 },
            { h: 'bad', s: 1, i: 0.5 },
            { h: 'bad', c: 1, g: 0 },
            { l: 'bad', a: 0, b: 0 },
            { l: 50, a: NaN, b: 0 },
            { l: 50, c: 'bad', h: 40 },
            { l: 50, c: NaN, h: 40 },
            { l: 50, c: 40, h: 'bad' },
            { c: 'bad', m: 0, y: 0, k: 0 },
            { c: 0, m: 0, y: 0, k: NaN },
            { c: 0, m: 0, y: 0, k: 0, a: 'bad' },
            { o: 1, k: 2, l: 3 },
            { o: 1, k: 2, h: 3 }
        ];

        for (const obj of invalidObjects) {
            expect(() => chroma(obj)).toThrow('unknown format');
            expect(chroma.valid(obj)).toBe(false);
        }
    });

    it('accepts achromatic color objects with a NaN hue', () => {
        expect(chroma({ h: NaN, s: 0, l: 0.5 }).hex()).toBe('#808080');
        expect(chroma({ h: NaN, s: 0, v: 0.5 }).hex()).toBe('#808080');
        expect(chroma({ h: NaN, s: 0, i: 0.5 }).hex()).toBe('#808080');
        expect(chroma({ h: NaN, c: 0, g: 0.5 }).hex()).toBe('#808080');
        expect(chroma({ l: 50, c: 0, h: NaN }).hex()).toBe('#777777');
    });

    it('still clips out-of-range numeric RGB channels', () => {
        expect(chroma(-1000, 0, 255, 'rgb').hex()).toBe('#0000ff');
        expect(chroma(1000, 0, 255, 'rgb').hex()).toBe('#ff00ff');
    });

    it('autodetect rgba color', () => {
        const result = chroma(255, 0, 0, 0.5);
        expect(result.css()).toBe('rgb(255 0 0 / 0.5)');
    });

    it('autodetect legacy hsl color', () => {
        const result = chroma('hsl(120, 100%, 50%)');
        expect(result.name()).toBe('lime');
    });

    it('autodetect modern hsl color', () => {
        const result = chroma('hsl(120deg 100% 50%)');
        expect(result.name()).toBe('lime');
    });

    it('autodetect css colors regardless of case', () => {
        expect(chroma('RGB(0, 255, 0)').name()).toBe('lime');
        expect(chroma('HSL(120deg 100% 50%)').name()).toBe('lime');
        expect(chroma('TRANSPARENT').alpha()).toBe(0);
    });

    it('autodetect css colors with surrounding whitespace', () => {
        expect(chroma(' rgb(0, 255, 0) ').name()).toBe('lime');
        expect(chroma('hsl(120, 100%, 50%) ').name()).toBe('lime');
    });
});
