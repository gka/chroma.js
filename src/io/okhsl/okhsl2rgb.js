import { unpack } from '../../utils/index.js';
import { okhslToRgb } from '../oklab/okpicker.js';

const okhsl2rgb = (...args) => {
    args = unpack(args, 'hsla');
    const [h, s, l] = args;
    return [...okhslToRgb(h, s, l), args.length > 3 ? args[3] : 1];
};

export default okhsl2rgb;
