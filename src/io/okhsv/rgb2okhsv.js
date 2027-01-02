import { unpack } from '../../utils/index.js';
import { rgbToOkhsv } from '../oklab/okpicker.js';

const rgb2okhsv = (...args) => {
    const [r, g, b] = unpack(args, 'rgb');
    return rgbToOkhsv(r, g, b);
};

export default rgb2okhsv;
