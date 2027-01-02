import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import hsv2rgb from './hsv2rgb.js';
import rgb2hsv from './rgb2hsv.js';

Color.prototype.hsv = function () {
    return rgb2hsv(this._rgb);
};

const hsv = (...args) => new Color(...args, 'hsv');
chroma.hsv = hsv;

input.format.hsv = hsv2rgb;

input.autodetect.push({
    p: 2,
    test: (...args) => {
        if (matchObject(args, 'hsv')) {
            return 'hsv';
        }
    }
});

export { hsv };
