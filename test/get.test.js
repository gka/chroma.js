import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('Getting RGB channels', () => {
    it('preserves fractional values when reading a single RGB channel', () => {
        const color = chroma.rgb(10.25, 20.5, 30.75, 0.4);
        expect(color.get('rgb.r')).toBe(10.25);
        expect(color.get('rgb.g')).toBe(20.5);
        expect(color.get('rgb.b')).toBe(30.75);
    });

    it('stays consistent with set() and keeps non-channel and other-mode getters unchanged', () => {
        const color = chroma.rgb(100.5, 120.25, 140.75);
        expect(color.set('rgb.g', '*2').get('rgb.r')).toBe(100.5);
        expect(color.get('rgb')).toEqual(color.rgb());
        expect(color.get('hsl.h')).toBe(color.hsl()[0]);
        expect(() => color.get('rgb.x')).toThrow('unknown channel x in mode rgb');
    });
});
