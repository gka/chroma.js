import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

describe('chroma.colorFormat', () => {
    it('distinguishes different representations of the same color', () => {
        expect(chroma.colorFormat('red')).toBe('named');
        expect(chroma.colorFormat('#f00')).toBe('hex');
        expect(chroma.colorFormat('rgb(255 0 0)')).toBe('rgb');
        expect(chroma.colorFormat('hsl(0, 100%, 50%)')).toBe('hsl');
    });

    it('rejects unknown colors and non-string input', () => {
        expect(chroma.colorFormat('bread')).toBeUndefined();
        expect(chroma.colorFormat([255, 0, 0])).toBeUndefined();
    });
});

