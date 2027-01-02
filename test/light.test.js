import { describe, it, expect } from 'vitest';
import chroma from '../index-light.js';

// Import only the light build here, the full build extends the same objects.
describe('Light build', () => {
    it("doesn't include named colors", () => {
        expect(chroma.valid('white')).toBe(false);
    });

    it('does not include OKHSL and OKHSV', () => {
        expect(chroma.okhsl).toBeUndefined();
        expect(chroma.okhsv).toBeUndefined();
        expect(chroma('#808080').okhsl).toBeUndefined();
        expect(chroma('#808080').okhsv).toBeUndefined();
    });

    it('supports tint() and shade()', () => {
        const red = chroma('#ff0000');
        expect(red.tint().hex()).toBe('#ffb4b4');
        expect(red.shade().hex()).toBe('#b40000');
        expect(red.tint(1).hex()).toBe('#ffffff');
        expect(red.shade(1).hex()).toBe('#000000');
        expect(red.tint(0.5, 'oklab').hex()).toBe(red.mix('#fff', 0.5, 'oklab').hex());
    });
});
