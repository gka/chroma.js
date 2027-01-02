import { type } from '../utils/index.js';

const isValidChannel = (value, allowNaN = false) =>
    type(value) === 'number' && (allowNaN || !Number.isNaN(value));

export const matchObject = (args, keys, hasAlpha = true) => {
    if (args.length !== 1 || type(args[0]) !== 'object') return false;
    const obj = args[0];
    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (!isValidChannel(obj[key], key === 'h')) return false;
    }
    if (hasAlpha && obj.a !== undefined && !isValidChannel(obj.a)) return false;
    return true;
};
