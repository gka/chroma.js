import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('Setting RGB channels', () => {
    it('leaves fractional values in the other channels unchanged', () => {
        const color = chroma.rgb(10.25, 20.5, 30.75, 0.4);
        expect(color.set('rgb.b', 40).rgba(false)).toEqual([10.25, 20.5, 40, 0.4]);
        expect(color.rgba(false)).toEqual([10.25, 20.5, 30.75, 0.4]);
    });

    it('applies relative changes to the original channel when mutating', () => {
        const color = chroma.rgb(10.25, 20.5, 30.75);
        expect(color.set('rgb.r', '*2', true)).toBe(color);
        expect(color.rgb(false)).toEqual([20.5, 20.5, 30.75]);
    });
});
