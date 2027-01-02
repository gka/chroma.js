// OKHSL/OKHSV use the sRGB gamut geometry described by Björn Ottosson:
// https://bottosson.github.io/posts/colorpicker/
// Copyright (c) 2021 Björn Ottosson, MIT license (see LICENSE).
// Adapt the reference's fitted coefficients and Halley solver to shared
// matrix derivatives. The original direct sRGB/Oklab matrices keep the
// gamut boundary equations consistent with the reference coefficients.
import { gammaAdjustSRGB } from '../lab/rgb2lab.js';
import { compand } from '../lab/lab2rgb.js';
import limit from '../../utils/limit.js';

const RGB_FROM_LMS = [
    [4.0767416621, -3.3077115913, 0.2309699292],
    [-1.2684380046, 2.6097574011, -0.3413193965],
    [-0.0041960863, -0.7034186147, 1.707614701]
];

const LMS_FROM_RGB = [
    [0.4122214708, 0.5363325363, 0.0514459929],
    [0.2119034982, 0.6806995451, 0.1073969566],
    [0.0883024619, 0.2817188376, 0.6299787005]
];

const LAB_FROM_LMS = [
    [0.2104542553, 0.793617785, -0.0040720468],
    [1.9779984951, -2.428592205, 0.4505937099],
    [0.0259040371, 0.7827717662, -0.808675766]
];

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function hueDirection(h) {
    // Handle a powerless hue like the existing HSL/HSV modes.
    if (Number.isNaN(h)) h = 0;
    const angle = ((((h % 360) + 360) % 360) * Math.PI) / 180;
    return [Math.cos(angle), Math.sin(angle)];
}

const labToLmsDirection = (a, b) => [
    0.3963377774 * a + 0.2158037573 * b,
    -0.1055613458 * a - 0.0638541728 * b,
    -0.0894841775 * a - 1.291485548 * b
];

function linearRgb(L, C, direction) {
    const lms = direction.map((k) => (L + C * k) ** 3);
    return RGB_FROM_LMS.map((row) => dot(row, lms));
}

function toLab(r, g, b) {
    const rgb = [r, g, b].map((x) => gammaAdjustSRGB(x / 255));
    const lms = LMS_FROM_RGB.map((row) => Math.cbrt(dot(row, rgb)));
    return LAB_FROM_LMS.map((row) => dot(row, lms));
}

// The toe function remaps Oklab lightness for color picker controls.
const TOE_K1 = 0.206;
const TOE_K2 = 0.03;
const TOE_K3 = (1 + TOE_K1) / (1 + TOE_K2);

function toe(L) {
    const t = TOE_K3 * L - TOE_K1;
    const r = Math.sqrt(t * t + 4 * TOE_K2 * TOE_K3 * L);
    // Rationalize the difference for lightness close to zero.
    return t < 0 ? (2 * TOE_K2 * TOE_K3 * L) / (r - t) : (t + r) / 2;
}

const inverseToe = (l) => (l * l + TOE_K1 * l) / (TOE_K3 * (l + TOE_K2));

// The reference defines the cusp by hue sector. In a narrow blue region
// another zero of the red channel can occur before that cusp; taking the
// first zero instead changes the color space and breaks pure-blue roundtrips.
const CUSP_SECTORS = [
    {
        test: [-1.88170328, -0.80936493],
        fit: [1.19086277, 1.76576728, 0.59662641, 0.75515197, 0.56771245]
    },
    {
        test: [1.81444104, -1.19445276],
        fit: [0.73956515, -0.45954404, 0.08285427, 0.1254107, 0.14503204]
    },
    {
        test: null,
        fit: [1.35733652, -0.00915799, -1.1513021, -0.50559606, 0.00692167]
    }
];

// Derivatives of one cubic linear-sRGB channel with respect to chroma C.
function channelDerivatives(L, C, direction, row, boundary) {
    const nonlinear = direction.map((k) => L + C * k);
    return [
        dot(
            row,
            nonlinear.map((x) => x ** 3)
        ) - boundary,
        dot(
            row,
            nonlinear.map((x, i) => 3 * direction[i] * x * x)
        ),
        dot(
            row,
            nonlinear.map((x, i) => 6 * direction[i] ** 2 * x)
        )
    ];
}

function rootUpdate(L, C, direction, row, boundary) {
    const [f, f1, f2] = channelDerivatives(L, C, direction, row, boundary);
    const u = f1 / (f1 * f1 - 0.5 * f * f2);
    return { u, step: -f * u };
}

function hueGeometry(h) {
    const [a, b] = hueDirection(h);
    const direction = labToLmsDirection(a, b);
    const sector = CUSP_SECTORS.findIndex(
        ({ test }) => !test || test[0] * a + test[1] * b > 1
    );
    const [k0, k1, k2, k3, k4] = CUSP_SECTORS[sector].fit;
    let maxS = k0 + k1 * a + k2 * b + k3 * a * a + k4 * a * b;
    // The reference suggests two or three Halley iterations for greater
    // accuracy, which matters particularly near saturated blue hues.
    for (let i = 0; i < 3; i++) {
        maxS += rootUpdate(1, maxS, direction, RGB_FROM_LMS[sector], 0).step;
    }
    const atBottom = linearRgb(1, maxS, direction);
    const cuspL = Math.cbrt(1 / Math.max(...atBottom));
    const cuspC = cuspL * maxS;
    return { a, b, direction, maxS, maxT: cuspC / (1 - cuspL), cuspL };
}

function maximumChroma(L, g) {
    if (L <= g.cuspL) return L * g.maxS;
    let C = (1 - L) * g.maxT;
    // Intersect each upper RGB-channel boundary, then take the first valid
    // step, using the same correction as the reference's intersection.
    for (let i = 0; i < 3; i++) {
        const steps = RGB_FROM_LMS.map((row) => {
            const { u, step } = rootUpdate(L, C, g.direction, row, 1);
            return u >= 0 ? step : Infinity;
        });
        C += Math.min(...steps);
    }
    return C;
}

// Fitted mid-saturation slopes from the reference, not gamut boundaries.
function midpointSlope(a, b) {
    const S =
        0.11516993 +
        1 /
            (7.4477897 +
                4.1590124 * b +
                a *
                    (-2.19557347 +
                        1.75198401 * b +
                        a *
                            (-2.13704948 -
                                10.02301043 * b +
                                a *
                                    (-4.24894561 +
                                        5.38770819 * b +
                                        4.69891013 * a))));
    const T =
        0.11239642 +
        1 /
            (1.6132032 -
                0.68124379 * b +
                a *
                    (0.40370612 +
                        0.90148123 * b +
                        a *
                            (-0.27087943 +
                                0.6122399 * b +
                                a *
                                    (0.00299215 -
                                        0.45399568 * b -
                                        0.14661872 * a))));
    return [S, T];
}

// Smooth minimum (a^-p + b^-p)^(-1/p), written to avoid overflow near
// white and black.
function softMinimum(a, b, p) {
    const small = Math.min(a, b);
    const large = Math.max(a, b);
    return small === 0 ? 0 : small / (1 + (small / large) ** p) ** (1 / p);
}

function chromaScales(L, g) {
    const upper = maximumChroma(L, g);
    const k = upper / Math.min(L * g.maxS, (1 - L) * g.maxT);
    const [s, t] = midpointSlope(g.a, g.b);
    return [
        softMinimum(0.4 * L, 0.8 * (1 - L), 2),
        0.9 * k * softMinimum(L * s, (1 - L) * t, 4),
        upper
    ];
}

function asRgb(L, C, direction) {
    return linearRgb(L, C, direction).map((v) => {
        // Suppress only floating-point endpoint noise. Actual out-of-gamut
        // RGB components still go through Color's standard clipping.
        if (v >= -1e-12 && v <= 0) return 0;
        if (v >= 1 && v <= 1 + 1e-12) return 255;
        return 255 * compand(v);
    });
}

function neutralRgb(l) {
    const n = 255 * compand(inverseToe(l) ** 3);
    return [n, n, n];
}

function neutralLightness(r) {
    return limit(toe(Math.cbrt(gammaAdjustSRGB(r / 255))));
}

// The color space is defined for saturation/lightness/value in [0,1].
// Do not silently clamp arbitrary input coordinates; Color clips output.
export function okhslToRgb(h, s, l) {
    if (l === 0) return [0, 0, 0];
    if (l === 1) return [255, 255, 255];
    if (s === 0) return neutralRgb(l);
    const L = inverseToe(l);
    // Avoid singular denominators at representable endpoints due to
    // underflow or rounding of a valid lightness extremely close to 0/1.
    if (l > 0 && L ** 3 === 0) return [0, 0, 0];
    if (l < 1 && L >= 1) return [255, 255, 255];
    const g = hueGeometry(h);
    const [C0, mid, max] = chromaScales(L, g);
    // Piecewise rational curve with matching derivative at s = 0.8.
    const low = s < 0.8;
    const t = low ? s / 0.8 : (s - 0.8) / 0.2;
    const base = low ? 0 : mid;
    const slope = low ? 0.8 * C0 : 0.3125 * mid * (mid / C0);
    const bend = 1 - slope / ((low ? mid : max) - base);
    const C = base + (t * slope) / (1 - bend * t);
    return asRgb(L, C, g.direction);
}

export function rgbToOkhsl(r, g, b) {
    if (r === g && g === b) return [NaN, 0, neutralLightness(r)];
    const [L, a, b_] = toLab(r, g, b);
    const C = Math.hypot(a, b_);
    const h = ((Math.atan2(b_, a) * 180) / Math.PI + 360) % 360;
    const l = limit(toe(L));
    if (C < 1e-10 || l === 0 || l === 1) return [NaN, 0, l];
    const geometry = hueGeometry(h);
    const [C0, mid, max] = chromaScales(L, geometry);
    const low = C < mid;
    const base = low ? 0 : mid;
    const slope = low ? 0.8 * C0 : 0.3125 * mid * (mid / C0);
    const bend = 1 - slope / ((low ? mid : max) - base);
    // Invert the same rational curve algebraically.
    const t = (C - base) / (slope + bend * (C - base));
    return [h, limit(low ? 0.8 * t : 0.8 + 0.2 * t), l];
}

const HSV_S0 = 0.5;

function upperValue(s, g) {
    const k = 1 - HSV_S0 / g.maxS;
    const d = HSV_S0 + g.maxT * (1 - k * s);
    return [1 - (s * HSV_S0) / d, (s * g.maxT * HSV_S0) / d];
}

function curvedGamutScale(Lv, Cv, g) {
    // Apply the toe then rescale the value=1 slice to the curved RGB gamut.
    const correctedL = inverseToe(Lv);
    const correctedC = (Cv * correctedL) / Lv;
    return Math.cbrt(
        1 / Math.max(...linearRgb(correctedL, correctedC, g.direction))
    );
}

export function okhsvToRgb(h, s, v) {
    if (v === 0) return [0, 0, 0];
    if (s === 0) return v === 1 ? [255, 255, 255] : neutralRgb(v);
    const g = hueGeometry(h);
    const [Lv, Cv] = upperValue(s, g);
    const L = inverseToe(v * Lv);
    const C = (L * Cv) / Lv;
    const k = curvedGamutScale(Lv, Cv, g);
    return asRgb(L * k, C * k, g.direction);
}

export function rgbToOkhsv(r, g, b) {
    if (r === g && g === b) return [NaN, 0, neutralLightness(r)];
    const [L, a, b_] = toLab(r, g, b);
    const C = Math.hypot(a, b_);
    const h = ((Math.atan2(b_, a) * 180) / Math.PI + 360) % 360;
    if (C < 1e-10 || L === 0) return [NaN, 0, limit(toe(L))];
    const geometry = hueGeometry(h);
    const t = geometry.maxT / (C + L * geometry.maxT);
    const Lv = t * L;
    const Cv = t * C;
    const k = curvedGamutScale(Lv, Cv, geometry);
    const v = toe(L / k) / Lv;
    const s =
        ((HSV_S0 + geometry.maxT) * Cv) /
        (geometry.maxT * (HSV_S0 + (1 - HSV_S0 / geometry.maxS) * Cv));
    return [h, limit(s), limit(v)];
}
