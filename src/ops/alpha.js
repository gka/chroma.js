import Color from '../Color.js';
import { type } from '../utils/index.js';

Color.prototype.alpha = function (a, mutate = false) {
    if (a !== undefined && type(a) === 'number') {
        if (mutate) {
            this._rgb[3] = a;
            return this;
        }
        // Reusing the bounded channels would hide clipping during interpolation.
        const [r, g, b] = this._rgb._unclipped || this._rgb;
        return new Color([r, g, b, a], 'rgb');
    }
    return this._rgb[3];
};
