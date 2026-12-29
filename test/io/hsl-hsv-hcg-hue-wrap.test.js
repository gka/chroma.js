import { describe, it, expect } from 'vitest';
import chroma from '../../index.js';

describe('hsl, hsv and hcg hue wrapping for angles outside a single turn', () => {
    const spaces = {
        hsl: [1, 0.5],
        hsv: [1, 0.75],
        hcg: [0.8, 0.4]
    };

    Object.keys(spaces).forEach((mode) => {
        const [a, b] = spaces[mode];

        it(`wraps ${mode} hues greater than 360 modulo 360`, () => {
            expect(chroma[mode](780, a, b).hex()).toBe(
                chroma[mode](60, a, b).hex()
            );
            expect(chroma[mode](1170, a, b).hex()).toBe(
                chroma[mode](90, a, b).hex()
            );
        });

        it(`wraps negative ${mode} hues below -360 modulo 360`, () => {
            expect(chroma[mode](-420, a, b).hex()).toBe(
                chroma[mode](300, a, b).hex()
            );
            expect(chroma[mode](-1020, a, b).hex()).toBe(
                chroma[mode](60, a, b).hex()
            );
        });

        it(`keeps hues within one turn unchanged in ${mode}`, () => {
            expect(chroma[mode](420, a, b).hex()).toBe(
                chroma[mode](60, a, b).hex()
            );
            expect(chroma[mode](-60, a, b).hex()).toBe(
                chroma[mode](300, a, b).hex()
            );
            expect(chroma[mode](360, a, b).hex()).toBe(
                chroma[mode](0, a, b).hex()
            );
        });
    });

    it('keeps golden-angle palettes periodic after several turns', () => {
        for (let i = 0; i < 20; i++) {
            const hue = i * 137.5;
            expect(chroma.hsl(hue, 0.6, 0.5).hex()).toBe(
                chroma.hsl(hue % 360, 0.6, 0.5).hex()
            );
            expect(chroma.hsv(hue, 0.6, 0.5).hex()).toBe(
                chroma.hsv(hue % 360, 0.6, 0.5).hex()
            );
        }
    });
});
