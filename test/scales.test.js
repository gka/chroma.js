import { describe, it, expect } from 'vitest';
import chroma from 'chroma-js';

const scale = chroma.scale;

describe('Some tests for scale()', () => {
    it('samples a palette even when individual lookups have an output format', () => {
        const f = scale(['black', 'white']).out('hex');
        expect(f(0.5)).toBe('#808080');
        expect(f.colors(1)).toEqual(['#808080']);
        expect(f.colors(1, null)).toEqual(['#808080']);
        expect(f.colors(3, 'rgb')).toEqual([
            [0, 0, 0],
            [128, 128, 128],
            [255, 255, 255]
        ]);
        expect(f.classes([0, 1, 2]).colors(0)).toEqual(['#000000', '#ffffff']);
    });

    it('clears cached colors when domain positions change', () => {
        const colors = ['red', 'yellow', 'blue'];
        const reused = scale(colors).domain([0, 10, 100]);
        reused(50);

        reused.domain([0, 50, 100]);

        const fresh = scale(colors).domain([0, 50, 100]);
        expect(reused(50).hex()).toBe(fresh(50).hex());
    });

    it.each([{ domain: [0, 100] }, { domain: [0, 50, 100] }])('removes an old nonlinear mapping when domain becomes $domain', ({ domain }) => {
        const colors = ['white', 'black'];
        const reused = scale(colors).domain([0, 10, 100]);
        reused.domain(domain);
        const fresh = scale(colors).domain(domain);

        for (const value of [0, 10, 25, 50, 75, 100]) {
            expect(reused(value).hex()).toBe(fresh(value).hex());
        }
    });

    describe('simple rgb scale (white-->black)', () => {
        const f = scale(['white', 'black']);

        it('starts white', () => {
            expect(f(0).hex()).toBe('#ffffff');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#808080');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#000000');
        });
    });

    describe('simple hsv scale (white-->black)', () => {
        const f = scale(['white', 'black']).mode('hsv');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#ffffff');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#808080');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#000000');
        });

        it('colors', () => {
            expect(f.colors()).toEqual(['#ffffff', '#000000']);
        });

        it('colors start and end', () => {
            expect(f.colors(2)).toEqual(['#ffffff', '#000000']);
        });

        it('color mode', () => {
            expect(f.colors(2, 'rgb')[1]).toEqual([0, 0, 0]);
        });

        it('color mode null len', () => {
            expect(f.colors(2, null).length).toBe(2);
        });

        it('color mode null', () => {
            expect(f.colors(2, null)[0]._rgb).toBeDefined();
        });
    });

    it.each([{ domain: [0, 1] }, { domain: [10, 20] }, { domain: [-20, -10] }, { domain: [20, 10] }])(
        'samples a single color at the center of domain $domain',
        ({ domain }) => {
            expect(scale(['white', 'black']).domain(domain).colors(1)).toEqual(['#808080']);
        }
    );

    describe('simple hsv scale (white-->black), classified', () => {
        const f = scale(['white', 'black']).classes(7).mode('hsv');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#ffffff');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#808080');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#000000');
        });

        it('colors', () => {
            expect(f.colors(7)).toEqual(['#ffffff', '#d5d5d5', '#aaaaaa', '#808080', '#555555', '#2a2a2a', '#000000']);
        });
    });

    describe('simple lab scale (white-->black)', () => {
        const f = scale(['white', 'black']).mode('lab');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#ffffff');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#777777');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#000000');
        });
    });

    describe('colorbrewer scale', () => {
        const f = scale('RdYlGn');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#a50026');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#ffffbf');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#006837');
        });
    });

    describe('colorbrewer scale - domained', () => {
        const f = scale('RdYlGn').domain([0, 100]);

        it('starts white', () => {
            expect(f(0).hex()).toBe('#a50026');
        });

        it('foo', () => {
            expect(f(10).hex()).not.toBe('#ffffbf');
        });

        it('mid gray', () => {
            expect(f(50).hex()).toBe('#ffffbf');
        });

        it('ends black', () => {
            expect(f(100).hex()).toBe('#006837');
        });

        it('returns domain', () => {
            expect(f.domain()).toEqual([0, 100]);
        });
    });

    describe('colorbrewer scale - lowercase', () => {
        const f = scale('rdylgn');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#a50026');
        });

        it('mid gray', () => {
            expect(f(0.5).hex()).toBe('#ffffbf');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#006837');
        });
    });

    describe('colorbrewer scale - domained - classified', () => {
        const f = scale('RdYlGn').domain([0, 100]).classes(5);

        it('starts white', () => {
            expect(f(0).hex()).toBe('#a50026');
        });

        it('10', () => {
            expect(f(10).hex()).toBe('#a50026');
        });

        it('mid gray', () => {
            expect(f(50).hex()).toBe('#ffffbf');
        });

        it('ends black', () => {
            expect(f(100).hex()).toBe('#006837');
        });

        it('get colors', () => {
            expect(f.colors(5)).toEqual(['#a50026', '#f98e52', '#ffffbf', '#86cb67', '#006837']);
        });
    });

    describe('colorbrewer scale - reversed domain - classified', () => {
        const f = scale('RdYlGn').domain([100, 0]).classes(5);

        it('starts green', () => {
            expect(f(0).hex()).toBe('#006837');
        });

        it('mid yellow', () => {
            expect(f(50).hex()).toBe('#ffffbf');
        });

        it('ends red', () => {
            expect(f(100).hex()).toBe('#a50026');
        });

        it('classes before domain', () => {
            const g = scale('RdYlGn').classes(5).domain([100, 0]);
            expect([0, 50, 100].map((v) => g(v).hex())).toEqual(['#006837', '#ffffbf', '#a50026']);
        });
    });

    describe('descending class breaks', () => {
        it('uses the same intervals and boundaries as ascending breaks', () => {
            const breaks = [100, 80, 50, 0];
            const f = scale(['black', 'white']).classes(breaks);
            const ascending = scale(['black', 'white']).classes([0, 50, 80, 100]);

            for (const value of [-1, 0, 25, 50, 65, 80, 90, 100, 101]) {
                expect(f(value).hex()).toBe(ascending(value).hex());
            }
            expect(f.colors(0)).toEqual(['#ffffff', '#808080', '#000000']);
            expect(f.classes()).toEqual([100, 80, 50, 0]);
        });

        it('uses numeric order when the first and last breaks are strings', () => {
            const breaks = ['2', '5', '10', '15'];
            for (const order of [breaks, breaks.slice().reverse()]) {
                const f = scale(['black', 'white']).classes(Object.freeze(order.slice()));
                expect([3, 5, 6, 10, 11].map((v) => f(v).hex())).toEqual(['#000000', '#808080', '#808080', '#ffffff', '#ffffff']);
                expect(f.classes()).toEqual(order);
            }
        });

        it('keeps the color direction set by a reversed domain', () => {
            const f = scale(['black', 'white']).domain([100, 0]).classes([100, 80, 50, 0]);
            expect([90, 65, 25].map((v) => f(v).hex())).toEqual(['#000000', '#808080', '#ffffff']);
        });
    });

    describe('automatic classes follow domain changes', () => {
        it('produces the same colors regardless of configuration order', () => {
            const domainFirst = scale(['black', 'white']).domain([-2, 2]).classes(5);
            const classesFirst = scale(['black', 'white']).classes(5).domain([-2, 2]);
            const expected = ['#000000', '#404040', '#808080', '#bfbfbf', '#ffffff'];

            expect(classesFirst.classes()).toEqual(domainFirst.classes());
            expect(classesFirst.colors(5)).toEqual(expected);
            expect([-2, -1, 0, 1, 2].map((value) => classesFirst(value).hex())).toEqual(expected);
        });

        it('recomputes boundaries after repeated domain changes', () => {
            const f = scale(['black', 'white']).classes(4).domain([0, 100]);
            f(50);
            f.domain([10, 30]);
            expect(f.classes()).toEqual([10, 15, 20, 25, 30]);
            const expected = scale(['black', 'white']).domain([10, 30]).classes(4);
            expect(f.colors(4)).toEqual(expected.colors(4));
        });

        it('uses the latest automatic class count', () => {
            const f = scale(['black', 'white']).classes(5).classes(2).domain([0, 10]);
            expect(f.classes()).toEqual([0, 5, 10]);
        });

        it('updates zero-class endpoints while keeping a continuous scale', () => {
            const f = scale(['black', 'white']).classes(5).classes(0).domain([10, 30]);
            expect(f.classes()).toEqual([10, 30]);
            expect(f(20).hex()).toBe('#808080');
        });

        it('preserves explicit class breaks after automatic classes', () => {
            const breaks = [0, 2, 7, 10];
            const f = scale(['black', 'white']).classes(5).classes(breaks).domain([-2, 20]);
            expect(f.classes()).toEqual(breaks);
            expect(f(5).hex()).toBe('#808080');
        });

        it('can return to automatic classes after explicit class breaks', () => {
            const f = scale(['black', 'white']).classes([0, 2, 7, 10]).classes(2).domain([10, 30]);
            expect(f.classes()).toEqual([10, 20, 30]);
        });
    });

    describe('calling domain with no arguments', () => {
        const f = scale('RdYlGn').domain([0, 100]).classes(5);

        it('returns domain', () => {
            expect(f.domain()).toEqual([0, 100]);
        });

        it('returns classes', () => {
            expect(f.classes()).toEqual([0, 20, 40, 60, 80, 100]);
        });
    });

    describe('source array keeps untouched', () => {
        const colors = chroma.brewer.Blues.slice(0);

        it('colors are an array', () => {
            expect(colors.length).toBe(9);
        });

        it('colors are strings', () => {
            expect(typeof colors[0]).toBe('string');
        });

        it('creating a color scale', () => {
            scale(colors);
            expect(true).toBe(true);
        });

        it('colors are still strings', () => {
            expect(typeof colors[0]).toBe('string');
        });
    });

    describe('domain with same min and max', () => {
        const f = scale(['white', 'black']).domain([1, 1]);

        it('returns color', () => {
            expect(f(1).hex()).toBe('#000000');
        });
    });

    describe('simple num scale (white-->black)', () => {
        const f = scale(['white', 'black']).mode('num');

        it('starts white', () => {
            expect(f(0).hex()).toBe('#ffffff');
        });

        it('25%', () => {
            expect(f(0.25).hex()).toBe('#bfffff');
        });

        it('50%', () => {
            expect(f(0.5).hex()).toBe('#7fffff');
        });

        it('75%', () => {
            expect(f(0.75).hex()).toBe('#3fffff');
        });

        it('95%', () => {
            expect(f(0.95).hex()).toBe('#0ccccc');
        });

        it('ends black', () => {
            expect(f(1).hex()).toBe('#000000');
        });
    });

    describe('css rgb colors', () => {
        const color = scale('YlGnBu')(0.3).css();

        it('have rounded rgb() values', () => {
            expect(color).toBe('rgb(170 222 183)');
        });
    });

    describe('css rgba colors', () => {
        const color = scale('YlGnBu')(0.3).alpha(0.675).css();

        it('dont round alpha value', () => {
            expect(color).toBe('rgb(170 222 183 / 0.675)');
        });
    });

    describe('get colors from a scale', () => {
        const f = scale(['yellow', 'darkgreen']);

        it('just colors', () => {
            expect(f.colors()).toEqual(['#ffff00', '#006400']);
        });

        it('five hex colors', () => {
            expect(f.colors(5)).toEqual(['#ffff00', '#bfd800', '#80b200', '#408b00', '#006400']);
        });

        it('three css colors', () => {
            expect(f.colors(3, 'css')).toEqual(['rgb(255 255 0)', 'rgb(128 178 0)', 'rgb(0 100 0)']);
        });
    });

    describe('get colors from a scale', () => {
        const f = scale(['yellow', 'darkgreen']);

        it('just colors', () => {
            expect(f.colors()).toEqual(['#ffff00', '#006400']);
        });

        it('five hex colors', () => {
            expect(f.colors(5)).toEqual(['#ffff00', '#bfd800', '#80b200', '#408b00', '#006400']);
        });

        it('three css colors', () => {
            expect(f.colors(3, 'css')).toEqual(['rgb(255 255 0)', 'rgb(128 178 0)', 'rgb(0 100 0)']);
        });
    });

    describe('get colors from a scale with more than two colors', () => {
        const f = scale(['yellow', 'orange', 'darkgreen']);

        it('just original colors', () => {
            expect(f.colors()).toEqual(['#ffff00', '#ffa500', '#006400']);
        });
    });

    describe('test example in readme', () => {
        const f = scale('RdYlGn');

        it('five hex colors (new)', () => {
            expect(f.colors(5)).toEqual(['#a50026', '#f98e52', '#ffffbf', '#86cb67', '#006837']);
        });
    });

    describe('weird result', () => {
        const f = scale([
            [0, 0, 0, 1],
            [255, 255, 255, 1]
        ])
            .domain([0, 10])
            .mode('rgb');

        it('has hex function at 0.5', () => {
            expect(typeof f(0.5).hex).toBe('function');
        });

        it('has hex function at 0', () => {
            expect(typeof f(0).hex).toBe('function');
        });
    });

    describe('scale padding, simple', () => {
        const f = scale('RdYlBu').padding(0.15);

        it('clamps out-of-domain values to the padded endpoints', () => {
            expect(f(-1).hex()).toBe(f(0).hex());
            expect(f(2).hex()).toBe(f(1).hex());
        });

        it('0', () => {
            expect(f(0).hex()).toBe('#e64f35');
        });

        it('0.5', () => {
            expect(f(0.5).hex()).toBe('#ffffbf');
        });

        it('1', () => {
            expect(f(1).hex()).toBe('#5d91c3');
        });
    });

    describe('scale padding, one-sided', () => {
        const f = scale('OrRd').padding([0.2, 0]);

        it('0', () => {
            expect(f(0).hex()).toBe('#fddcaf');
        });

        it('0.5', () => {
            expect(f(0.5).hex()).toBe('#f26d4b');
        });

        it('1', () => {
            expect(f(1).hex()).toBe('#7f0000');
        });
    });

    describe('colors return original colors', () => {
        const f = scale(['red', 'white', 'blue']);

        it('same colors', () => {
            expect(f.colors()).toEqual(['#ff0000', '#ffffff', '#0000ff']);
        });
    });

    describe('scale with one color', () => {
        const f = scale(['red']);

        it('should return that color', () => {
            expect(f(0.3).hex()).toBe('#ff0000');
        });
    });

    describe('scale() no data color', () => {
        const f = scale('OrRd');

        it('null --> nodata', () => {
            expect(f(null).hex()).toBe('#cccccc');
        });

        it('undefined --> nodata', () => {
            expect(f(undefined).hex()).toBe('#cccccc');
        });

        it('custom nodata color', () => {
            expect(f.nodata('#eee')(undefined).hex()).toBe('#eeeeee');
        });
    });

    describe('scale wrapped in a scale', () => {
        const f1 = scale('OrRd');
        const f = scale('OrRd').domain([0, 0.25, 1]);

        it('start', () => {
            expect(f(0).hex()).toBe(f1(0).hex());
        });

        it('end', () => {
            expect(f(1).hex()).toBe(f1(1).hex());
        });

        it('center', () => {
            expect(f(0.125).hex()).toBe(f1(0.25).hex());
        });

        it('center2', () => {
            expect(f(0.25).hex()).toBe(f1(0.5).hex());
        });

        it('center3', () => {
            expect(f(0.625).hex()).toBe(f1(0.75).hex());
        });
    });

    describe('multi-stop domain with matching ramp stops', () => {
        const f = scale(['yellow', 'red', 'black']).domain([0, 25, 100]);

        it('returns the original domain positions', () => {
            expect(f.domain()).toEqual([0, 25, 100]);
        });

        it('maps first stop', () => {
            expect(f(0).hex()).toBe('#ffff00');
        });

        it('maps mid stop', () => {
            expect(f(25).hex()).toBe('#ff0000');
        });

        it('maps last stop', () => {
            expect(f(100).hex()).toBe('#000000');
        });
    });

    describe('gamma scale with out-of-domain input', () => {
        const f = scale('YlGn').domain([5, 15]).gamma(1.2);

        it('clamps below domain to left endpoint', () => {
            expect(f(4).hex()).toBe('#ffffe5');
            expect(f(4).hex()).toBe(f(5).hex());
        });

        it('clamps above domain to right endpoint', () => {
            expect(f(16).hex()).toBe('#004529');
            expect(f(16).hex()).toBe(f(15).hex());
        });
    });
});
