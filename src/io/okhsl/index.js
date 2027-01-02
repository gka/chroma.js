import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import okhsl2rgb from './okhsl2rgb.js';
import rgb2okhsl from './rgb2okhsl.js';

Color.prototype.okhsl = function () {
    return rgb2okhsl(this._rgb);
};

const okhsl = (...args) => new Color(...args, 'okhsl');
chroma.okhsl = okhsl;
input.format.okhsl = okhsl2rgb;

// The channels overlap with hsl. Require an explicit mode instead
// of changing existing array/object autodetection.
export { okhsl };
