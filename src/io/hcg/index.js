import chroma from '../../chroma.js';
import Color from '../../Color.js';
import input from '../input.js';
import { matchObject } from '../autodetect.js';
import hcg2rgb from './hcg2rgb.js';
import rgb2hcg from './rgb2hcg.js';

Color.prototype.hcg = function () {
    return rgb2hcg(this._rgb);
};

const hcg = (...args) => new Color(...args, 'hcg');
chroma.hcg = hcg;

input.format.hcg = hcg2rgb;

input.autodetect.push({
    p: 1,
    test: (...args) => {
        if (matchObject(args, 'hcg')) {
            return 'hcg';
        }
    }
});

export { hcg };
