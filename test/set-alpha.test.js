import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('Setting RGBA channels', () => {
    it('sets the alpha channel by relative value without throwing', () => {
        const color = chroma('rgba(255, 0, 255, 0.4)').set('rgba.a', '*0.5');
        expect(color.rgba(false)).toEqual([255, 0, 255, 0.2]);
    });

    it('sets the alpha channel to an absolute value and supports mutating mode', () => {
        const color = chroma('red').alpha(0.2);
        expect(color.set('rgba.a', 0.5).rgba(false)).toEqual([255, 0, 0, 0.5]);
        expect(color.alpha()).toBe(0.2);

        expect(color.set('rgba.a', 0.75, true)).toBe(color);
        expect(color.rgba(false)).toEqual([255, 0, 0, 0.75]);
    });

    it('preserves alpha when setting other rgba channels with fractional values', () => {
        const color = chroma.rgb(10.25, 20.5, 30.75, 0.4);
        expect(color.set('rgba.g', '*2').rgba(false)).toEqual([10.25, 41, 30.75, 0.4]);
        expect(color.get('rgba.a')).toBe(0.4);
    });

    it('still preserves alpha when setting the Lab a* chroma axis', () => {
        const color = chroma('red').alpha(0.4);
        expect(color.set('lab.a', 40).alpha()).toBe(0.4);
    });
});
