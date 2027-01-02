import { describe, it, expect } from 'vitest';
import chroma, { okhsl, okhsv } from 'chroma-js';

// Reference vectors from Ottosson's colorconversion.js, using three Halley
// iterations in both gamut solvers as suggested in the source:
// https://bottosson.github.io/posts/colorpicker/
// Hue is converted from turns to degrees. RGB values are on the 0..255 scale.
const reference = [
    {
        name: 'okhsl',
        create: okhsl,
        component: 'l',
        forward: [
            [
                [18, 0.42, 0.55],
                [178.42895, 109.784015, 111.840099]
            ],
            [
                [170, 0.77, 0.64],
                [66.27223, 177.742059, 144.657188]
            ],
            [
                [302, 0.31, 0.85],
                [215.770184, 208.532818, 228.810919]
            ],
            [
                [250, 0.8, 0.75],
                [135.330201, 190.029944, 246.595288]
            ],
            [
                [264, 1, 0.25],
                [0, 32.347492, 159.944815]
            ]
        ],
        reverse: [
            [
                [12, 34, 56],
                [250.603481, 0.618241361, 0.143335338]
            ],
            [
                [89, 123, 200],
                [264.861312, 0.625034481, 0.527535278]
            ],
            [
                [0, 0, 255],
                [264.052021, 0.999999997, 0.366565339]
            ]
        ],
        clipped: [264.053, 0.99, 0.3]
    },
    {
        name: 'okhsv',
        create: okhsv,
        component: 'v',
        forward: [
            [
                [18, 0.42, 0.55],
                [134.422087, 82.960501, 84.40223]
            ],
            [
                [170, 0.77, 0.64],
                [49.584954, 156.481682, 125.87641]
            ],
            [
                [302, 0.31, 0.85],
                [180.864723, 160.929854, 213.205026]
            ],
            [
                [250, 0.8, 0.75],
                [50.08195, 121.033866, 188.040345]
            ],
            [
                [264, 1, 0.25],
                [0, 8.954668, 72.062931]
            ]
        ],
        reverse: [
            [
                [12, 34, 56],
                [250.603481, 0.731189353, 0.216808846]
            ],
            [
                [89, 123, 200],
                [264.861312, 0.531478038, 0.796434317]
            ],
            [
                [0, 0, 255],
                [264.052021, 0.999999987, 0.999999965]
            ]
        ],
        clipped: [264.053, 0.98, 1]
    }
];

function close(actual, expected, digits = 5) {
    expect(actual).toHaveLength(expected.length);
    actual.forEach((value, i) =>
        expect(value).toBeCloseTo(expected[i], digits)
    );
}

for (const {
    name,
    create,
    component,
    forward,
    reverse,
    clipped
} of reference) {
    describe(name, () => {
        it('matches forward reference conversion vectors', () => {
            for (const [input, expected] of forward) {
                close(create(...input).rgb(false), expected);
            }
        });

        it('matches reverse reference conversion vectors', () => {
            for (const [rgb, expected] of reverse) {
                close(chroma.rgb(rgb)[name](), expected);
            }
        });

        it('uses the same explicit constructor and named export', () => {
            const [h, s, q] = [123, 0.52, 0.68];
            const expected = create(h, s, q, 0.4).rgba(false);
            close(create([h, s, q, 0.4]).rgba(false), expected);
            close(
                create({ h, s, [component]: q, a: 0.4 }).rgba(false),
                expected
            );
            close(chroma[name](h, s, q, 0.4).rgba(false), expected);
            close(chroma(h, s, q, 0.4, name).rgba(false), expected);
            close(chroma([h, s, q, 0.4], name).rgba(false), expected);
            close(
                chroma({ h, s, [component]: q, a: 0.4 }, name).rgba(false),
                expected
            );
            expect(create(h, s, q, 0).alpha()).toBe(0);
            expect(create(h, s, q).alpha()).toBe(1);
            expect(create(h, s, q, 0.4)[name]()).toHaveLength(3);
        });

        it('handles black, white and powerless hues', () => {
            expect(chroma('#000')[name]()).toEqual([NaN, 0, 0]);
            expect(chroma('#fff')[name]()).toEqual([NaN, 0, 1]);
            expect(create(NaN, 0, 0).rgb()).toEqual([0, 0, 0]);
            expect(create(NaN, 0, 1).rgb()).toEqual([255, 255, 255]);
            expect(create(240, 1, 0).rgb()).toEqual([0, 0, 0]);
            const gray = chroma('#808080')[name]();
            expect(gray[0]).toBeNaN();
            expect(gray[1]).toBe(0);
            expect(gray[2]).toBeCloseTo(0.535706464, 7);
            expect(create(...gray).hex()).toBe('#808080');
            close(
                create(NaN, 0.4, 0.6).rgb(false),
                create(0, 0.4, 0.6).rgb(false)
            );
            expect(create(120, 0.99, Number.MIN_VALUE).rgb(false)).toEqual([
                0, 0, 0
            ]);
        });

        it('wraps the hue in degrees', () => {
            const expected = create(25, 0.45, 0.6).rgb(false);
            for (const h of [-335, 385, 745, -695]) {
                close(create(h, 0.45, 0.6).rgb(false), expected);
            }
        });

        it('round trips the RGB gamut, including saturated blue edges', () => {
            const channels = [0, 1, 16, 64, 128, 192, 254, 255];
            for (const r of channels)
                for (const g of channels)
                    for (const b of channels) {
                        const input = chroma.rgb(r, g, b);
                        const coordinates = input[name]();
                        expect(coordinates[1]).toBeGreaterThanOrEqual(0);
                        expect(coordinates[1]).toBeLessThanOrEqual(1);
                        expect(coordinates[2]).toBeGreaterThanOrEqual(0);
                        expect(coordinates[2]).toBeLessThanOrEqual(1);
                        const output = create(...coordinates).rgb(false);
                        close(output, [r, g, b], 2);
                    }
        });

        it('leaves genuine out-of-gamut coordinates to Color clipping', () => {
            // The reference's sRGB gamut is not star-convex for every hue.
            // A narrow blue region can have a negative red component even
            // with normalized picker coordinates.
            const color = create(...clipped);
            expect(color.clipped()).toBe(true);
            expect(color.rgb(false)[0]).toBe(0);
            // Also leave extrapolated numeric inputs to the normal RGB clip.
            expect(create(120, 1.01, 0.5).clipped()).toBe(true);
        });

        it('supports channel access and preserves alpha on set', () => {
            const color = create(18, 0.3, 0.55, 0.25);
            expect(color.get(name + '.s')).toBeCloseTo(0.3, 5);
            const changed = color.set(name + '.s', 0.5);
            expect(changed.get(name + '.s')).toBeCloseTo(0.5, 5);
            expect(changed.alpha()).toBe(0.25);
            expect(color.alpha()).toBe(0.25);
        });
    });
}

describe('explicit OKHSL/OKHSV modes', () => {
    it('does not change existing HSL/HSV or RGB autodetection', () => {
        expect(chroma({ h: 120, s: 1, l: 0.5 }).hex()).toBe('#00ff00');
        expect(chroma({ h: 120, s: 0.5, v: 0.8 }).hex()).toBe('#66cc66');
        expect(chroma([120, 0.5, 0.5]).hex()).toBe('#780101');
    });

    it('treats the upper OKHSL lightness endpoint without a singularity', () => {
        expect(okhsl(120, 0.99, 1 - Number.EPSILON / 2).rgb(false)).toEqual([
            255, 255, 255
        ]);
        expect(okhsl(120, 1, 1).rgb(false)).toEqual([255, 255, 255]);
    });
});
