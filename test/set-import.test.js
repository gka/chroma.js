import { it, expect } from 'vitest';
import { rgb } from '../src/io/rgb/index.js';
import '../src/ops/set.js';

// The main entry point would register alpha() and mask a missing dependency.
it('sets opacity with only the RGB and set modules imported', () => {
    const color = rgb(300, 20.5, -10, 0.8);
    const result = color.set('rgba.a', '*0.5');
    expect(result.rgba(false)).toEqual([255, 20.5, 0, 0.4]);
    expect(result._rgb._unclipped).toEqual([300, 20.5, -10, 0.4]);
    expect(color.rgba(false)).toEqual([255, 20.5, 0, 0.8]);
});
