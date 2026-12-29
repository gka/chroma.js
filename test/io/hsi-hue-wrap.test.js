import { describe, it, expect } from 'vitest';
import chroma from '../../index.js';

describe('hsi hue wrapping for angles outside a single turn', () => {
    it('wraps hues greater than 360 modulo 360', () => {
        expect(
            chroma
                .hsi(780, 0.5, 0.5)
                .rgb()
                .map((v) => Math.round(v))
        ).toEqual(
            chroma
                .hsi(60, 0.5, 0.5)
                .rgb()
                .map((v) => Math.round(v))
        );
        expect(chroma.hsi(1140, 0.8, 0.6).hex()).toBe(
            chroma.hsi(60, 0.8, 0.6).hex()
        );
    });

    it('wraps negative hues below -360 modulo 360', () => {
        expect(chroma.hsi(-420, 0.5, 0.5).hex()).toBe(
            chroma.hsi(300, 0.5, 0.5).hex()
        );
        expect(chroma.hsi(-1020, 0.8, 0.6).hex()).toBe(
            chroma.hsi(60, 0.8, 0.6).hex()
        );
    });

    it('keeps golden-angle style loops periodic after multiple turns', () => {
        const turns = 7;
        const angle = turns * 360 + 210;
        expect(chroma.hsi(angle, 0.6, 0.7).hex()).toBe(
            chroma.hsi(210, 0.6, 0.7).hex()
        );
    });
});
