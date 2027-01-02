import Color from '../Color.js';
import { clip_rgb } from '../utils/index.js';
// average in 'num' mode needs the num format and Color.prototype.num,
// which are otherwise only registered by the full bundle's io imports
import '../io/num/index.js';

const { pow, sqrt, PI, cos, sin, atan2 } = Math;

// the modes average can compute channel by channel; anything else
// (e.g. 'hex', 'css' or 'temperature', whose getters return a string
// or a single number) used to silently return the first color or
// throw a confusing error, so reject it up front instead
const average_modes = new Set([
    'lrgb',
    'rgb',
    'rgba',
    'hsl',
    'hsv',
    'hsi',
    'hcg',
    'lab',
    'lch',
    'hcl',
    'oklab',
    'oklch',
    'cmyk',
    'gl',
    'num'
]);

export default (colors, mode = 'lrgb', weights = null) => {
    if (!average_modes.has(mode)) {
        throw new Error(`average mode ${mode} is not defined`);
    }
    const l = colors.length;
    if (!weights) weights = Array.from(new Array(l)).map(() => 1);
    // normalize weights
    const k =
        l /
        weights.reduce(function (a, b) {
            return a + b;
        });
    weights = weights.map((weight) => weight * k);
    // convert colors to Color objects
    colors = colors.map((c) => new Color(c));
    if (mode === 'lrgb') {
        return _average_lrgb(colors, weights);
    }
    if (mode === 'num') {
        return _average_num(colors, weights);
    }
    if (mode === 'rgba') {
        // alpha is averaged separately below, so the rgb channels
        // are all that is left to average here; there is no 'rgba'
        // input format to construct the result with
        mode = 'rgb';
    }
    // channel letters, with oklch's hue at index 2
    const channels = mode.replace(/^ok/, '');
    const first = colors.shift();
    const xyz = first.get(mode);
    const cnt = [];
    let dx = 0;
    let dy = 0;
    // initial color
    for (let i = 0; i < xyz.length; i++) {
        cnt.push(isNaN(xyz[i]) ? 0 : weights[0]);
        if (channels.charAt(i) === 'h') {
            if (!isNaN(xyz[i])) {
                const A = (xyz[i] / 180) * PI;
                dx += cos(A) * weights[0];
                dy += sin(A) * weights[0];
            }
            xyz[i] = 0;
        } else {
            xyz[i] = (xyz[i] || 0) * weights[0];
        }
    }

    let alpha = first.alpha() * weights[0];
    colors.forEach((c, ci) => {
        const xyz2 = c.get(mode);
        alpha += c.alpha() * weights[ci + 1];
        for (let i = 0; i < xyz.length; i++) {
            if (!isNaN(xyz2[i])) {
                cnt[i] += weights[ci + 1];
                if (channels.charAt(i) === 'h') {
                    const A = (xyz2[i] / 180) * PI;
                    dx += cos(A) * weights[ci + 1];
                    dy += sin(A) * weights[ci + 1];
                } else {
                    xyz[i] += xyz2[i] * weights[ci + 1];
                }
            }
        }
    });

    for (let i = 0; i < xyz.length; i++) {
        if (channels.charAt(i) === 'h') {
            let A = (atan2(dy / cnt[i], dx / cnt[i]) / PI) * 180;
            while (A < 0) A += 360;
            while (A >= 360) A -= 360;
            xyz[i] = A;
        } else {
            xyz[i] = xyz[i] / cnt[i];
        }
    }
    alpha /= l;
    return new Color(xyz, mode).alpha(alpha > 0.99999 ? 1 : alpha, true);
};

const _average_lrgb = (colors, weights) => {
    const l = colors.length;
    const xyz = [0, 0, 0, 0];
    for (let i = 0; i < colors.length; i++) {
        const col = colors[i];
        const f = weights[i] / l;
        const rgb = col._rgb;
        xyz[0] += pow(rgb[0], 2) * f;
        xyz[1] += pow(rgb[1], 2) * f;
        xyz[2] += pow(rgb[2], 2) * f;
        xyz[3] += rgb[3] * f;
    }
    xyz[0] = sqrt(xyz[0]);
    xyz[1] = sqrt(xyz[1]);
    xyz[2] = sqrt(xyz[2]);
    if (xyz[3] > 0.9999999) xyz[3] = 1;
    return new Color(clip_rgb(xyz));
};

const _average_num = (colors, weights) => {
    const l = colors.length;
    let num = 0;
    let alpha = 0;
    colors.forEach((col, i) => {
        // weights are normalized to sum to the number of colors,
        // like in the channel-by-channel average above
        num += col.num() * weights[i];
        alpha += col.alpha() * weights[i];
    });
    alpha /= l;
    return new Color(num / l, 'num').alpha(alpha > 0.99999 ? 1 : alpha, true);
};
