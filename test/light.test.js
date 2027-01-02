import { describe, it, expect } from 'vitest';
import chroma from '../index-light.js';

// Import only the light build here, the full build extends the same objects.
describe('Light build', () => {
    it("doesn't include named colors", () => {
        expect(chroma.valid('white')).toBe(false);
    });

    it('supports tint() and shade()', () => {
        const red = chroma('#ff0000');
        expect(red.tint().hex()).toBe('#ffb4b4');
        expect(red.shade().hex()).toBe('#b40000');
        expect(red.tint(1).hex()).toBe('#ffffff');
        expect(red.shade(1).hex()).toBe('#000000');
        expect(red.tint(0.5, 'oklab').hex()).toBe(red.mix('#fff', 0.5, 'oklab').hex());
    });

    it('rejects invalid RGB arguments and bogus oklab objects', () => {
        expect(chroma.valid('nonsense', 0, 255)).toBe(false);
        expect(chroma.valid(null, 0, 255)).toBe(false);
        expect(chroma.valid([NaN, 0, 255])).toBe(false);
        expect(chroma.valid({ o: 1, k: 2, l: 3 })).toBe(false);
    });
});
