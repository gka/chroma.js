import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import hsl2rgb from './hsl2rgb.js';
import rgb2hsl from './rgb2hsl.js';

Color.prototype.hsl = function () {
    return rgb2hsl(this._rgb);
};

const hsl = (...args) => new Color(...args, 'hsl');
chroma.hsl = hsl;

input.format.hsl = hsl2rgb;

input.autodetect.push({
    p: 2,
    test: (...args) => {
        if (matchObject(args, 'hsl')) {
            return 'hsl';
        }
    }
});

export { hsl };
