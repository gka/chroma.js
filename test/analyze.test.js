import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

const analyze = chroma.analyze;

describe('Some tests for analyze()', () => {
    it('analyze an array of numbers', () => {
        const result = analyze([1, 2, 2, 3, 4, 5]);
        expect(result.sum).toBe(17);
        expect(result.count).toBe(6);
        expect(result.max).toBe(5);
        expect(result.min).toBe(1);
        expect(result.domain).toEqual([1, 5]);
    });

    it('computes numeric limits for values read as strings', () => {
        const result = analyze([{ value: '2' }, { value: '10' }, { value: 'missing' }], 'value');
        expect(result.sum).toBe(12);
        expect(result.domain).toEqual([2, 10]);
        expect(result.limits('e', 2)).toEqual([2, 6, 10]);
    });

    it.each([
        ['equal', [1, 6.5, 12]],
        ['quantile', [1, 6.5, 12]],
        ['k-means', [1, 3, 12]]
    ])('keeps analyzed values in input order after computing %s limits', (mode, expected) => {
        const values = [10, 2, 1, 11, 3, 12];
        const result = analyze(values);
        expect(result.limits(mode, 2)).toEqual(expected);
        expect(result.values).toEqual(values);
    });

    it('analyze an object of numbers', () => {
        const result = analyze({ a: 1, b: 2, c: 2, d: 3, e: 4, f: 5 });
        expect(result.sum).toBe(17);
        expect(result.count).toBe(6);
        expect(result.max).toBe(5);
        expect(result.min).toBe(1);
        expect(result.domain).toEqual([1, 5]);
    });

    it('analyze an array of objects', () => {
        const result = analyze([{ k: 1 }, { k: 2 }, { k: 2 }, { k: 3 }, { k: 4 }, { k: 5 }], 'k');
        expect(result.sum).toBe(17);
        expect(result.count).toBe(6);
        expect(result.max).toBe(5);
        expect(result.min).toBe(1);
        expect(result.domain).toEqual([1, 5]);
    });

    it('analyze an object of objects', () => {
        const result = analyze(
            {
                a: { k: 1 },
                b: { k: 2 },
                c: { k: 2 },
                d: { k: 3 },
                e: { k: 4 },
                f: { k: 5 }
            },
            'k'
        );
        expect(result.sum).toBe(17);
        expect(result.count).toBe(6);
        expect(result.max).toBe(5);
        expect(result.min).toBe(1);
        expect(result.domain).toEqual([1, 5]);
    });
});
