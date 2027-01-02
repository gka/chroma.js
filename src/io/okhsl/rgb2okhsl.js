import { unpack } from '../../utils/index.js';
import { rgbToOkhsl } from '../oklab/okpicker.js';

const rgb2okhsl = (...args) => {
    const [r, g, b] = unpack(args, 'rgb');
    return rgbToOkhsl(r, g, b);
};

export default rgb2okhsl;
