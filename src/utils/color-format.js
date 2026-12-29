import colors from '../colors/w3cx11.js';
import valid from './valid.js';

export default (value) => {
    if (typeof value !== 'string' || !valid(value)) return;
    const color = value.toLowerCase();
    if (colors[color] || color === 'transparent') return 'named';
    const start = color.indexOf('(');
    return start === -1 ? 'hex' : color.slice(0, start);
};
