import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import oklab2rgb from './oklab2rgb.js';
import rgb2oklab from './rgb2oklab.js';

Color.prototype.oklab = function () {
    return rgb2oklab(this._rgb);
};

const oklab = (...args) => new Color(...args, 'oklab');
Object.assign(chroma, { oklab });

input.format.oklab = oklab2rgb;

input.autodetect.push({
    p: 2,
    test: (...args) => {
        if (matchObject(args, 'lab', false)) {
            return 'oklab';
        }
    }
});

export { oklab };
