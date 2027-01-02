import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import hsi2rgb from './hsi2rgb.js';
import rgb2hsi from './rgb2hsi.js';

Color.prototype.hsi = function () {
    return rgb2hsi(this._rgb);
};

const hsi = (...args) => new Color(...args, 'hsi');
chroma.hsi = hsi;

input.format.hsi = hsi2rgb;

input.autodetect.push({
    p: 2,
    test: (...args) => {
        if (matchObject(args, 'hsi')) {
            return 'hsi';
        }
    }
});

export { hsi };
