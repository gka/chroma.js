import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import lab2rgb from './lab2rgb.js';
import rgb2lab from './rgb2lab.js';
import { getLabWhitePoint, setLabWhitePoint } from './lab-constants.js';

Color.prototype.lab = function () {
    return rgb2lab(this._rgb);
};

const lab = (...args) => new Color(...args, 'lab');
Object.assign(chroma, { lab, getLabWhitePoint, setLabWhitePoint });

input.format.lab = lab2rgb;

input.autodetect.push({
    p: 2,
    test: (...args) => {
        if (matchObject(args, 'lab', false)) {
            return 'lab';
        }
    }
});

export { lab, getLabWhitePoint, setLabWhitePoint };
