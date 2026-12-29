import Color from '../Color.js';

// simple Euclidean distance
export default function (a, b, mode = 'lab') {
    // Delta E (CIE 1976)
    // see http://www.brucelindbloom.com/index.html?Equations.html
    a = new Color(a);
    b = new Color(b);
    const l1 = mode === 'rgb' ? a.rgb(false) : a.get(mode);
    const l2 = mode === 'rgb' ? b.rgb(false) : b.get(mode);
    // channel letters, with oklch's hue at index 2
    const channels = mode.replace(/^ok/, '');
    // Lab and its polar forms append alpha only for non-opaque colors.
    const dimensions = ['lab', 'lch', 'hcl'].includes(channels) ? 3 : l1.length;
    let sum_sq = 0;
    for (let i = 0; i < dimensions; i++) {
        let d = (l1[i] || 0) - (l2[i] || 0);
        if (channels.charAt(i) === 'h') {
            // hue is an angle: take the short way around the color wheel
            d = Math.abs(d) % 360;
            if (d > 180) d = 360 - d;
        }
        sum_sq += d * d;
    }
    return Math.sqrt(sum_sq);
}
