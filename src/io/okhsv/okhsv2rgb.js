import { unpack } from '../../utils/index.js';
import { okhsvToRgb } from '../oklab/okpicker.js';

const okhsv2rgb = (...args) => {
    args = unpack(args, 'hsva');
    const [h, s, v] = args;
    return [...okhsvToRgb(h, s, v), args.length > 3 ? args[3] : 1];
};

export default okhsv2rgb;
