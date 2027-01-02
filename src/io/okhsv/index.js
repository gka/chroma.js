import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import okhsv2rgb from './okhsv2rgb.js';
import rgb2okhsv from './rgb2okhsv.js';

Color.prototype.okhsv = function () {
    return rgb2okhsv(this._rgb);
};

const okhsv = (...args) => new Color(...args, 'okhsv');
chroma.okhsv = okhsv;
input.format.okhsv = okhsv2rgb;

// The channels overlap with hsv. Require an explicit mode instead
// of changing existing array/object autodetection.
export { okhsv };
