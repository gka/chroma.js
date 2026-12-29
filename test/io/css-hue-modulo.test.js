import { describe, it, expect } from 'vitest';
import chroma from '../../index.js';

describe('CSS hue periodicity beyond a single turn', () => {
    it('wraps hsl() angles greater than 360deg modulo 360deg', () => {
        expect(chroma('hsl(780deg, 100%, 50%)').hex()).toBe('#ffff00');
        expect(chroma('hsl(3turn, 100%, 50%)').hex()).toBe('#ff0000');
        expect(chroma('hsl(2.2turn, 100%, 50%)').hex()).toBe(
            chroma('hsl(72deg, 100%, 50%)').hex()
        );
    });

    it('wraps negative hsl() angles below -360deg modulo 360deg', () => {
        expect(chroma('hsl(-300deg, 100%, 50%)').hex()).toBe('#ffff00');
        expect(chroma('hsl(-420deg, 100%, 50%)').hex()).toBe(
            chroma('hsl(300deg, 100%, 50%)').hex()
        );
    });

    it('wraps rad and grad hsl() angles', () => {
        const fourPi = (4 * Math.PI).toFixed(6);
        expect(chroma(`hsl(${fourPi}rad, 100%, 50%)`).hex()).toBe('#ff0000');
        expect(chroma('hsl(1200grad, 100%, 50%)').hex()).toBe('#ff0000');
    });

    it('keeps lch() and oklch() hue angles periodic for multiple turns', () => {
        expect(chroma('lch(50% 50 780)').hex()).toBe(
            chroma('lch(50% 50 60)').hex()
        );
        expect(chroma('oklch(0.7 0.1 780)').hex()).toBe(
            chroma('oklch(0.7 0.1 60)').hex()
        );
    });
});
