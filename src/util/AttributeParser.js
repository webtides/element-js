/**
 * Tests if a value is of type `object`
 * @param {any} value
 * @returns {boolean}
 */
export function isObjectLike(value) {
    return typeof value == 'object' && value !== null;
}

const NUMBER_PATTERN = /^-?(0|0\.\d+|[1-9]\d*(\.\d+)?)$/;
const JSON_NUMBER_PATTERN = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/;

/**
 * Parses a value as JSON without throwing for values that cannot be JSON.
 * `JSON.parse` only runs where the first character can open a JSON value,
 * and a leading number is only parsed when the whole value is a JSON number,
 * so plain-text values never throw a `SyntaxError`.
 * Returns `undefined` when the value is not JSON or parses to a falsy value.
 * @param {any} value
 * @returns {any}
 */
function tryParseJSON(value) {
    const text = String(value);
    const trimmed = text.trimStart();
    const first = trimmed[0];
    if (first === '{' || first === '[' || first === '"') {
        try {
            return JSON.parse(text) || undefined;
        } catch (e) {
            return undefined;
        }
    }
    if (first === '-' || (first >= '0' && first <= '9')) {
        if (!JSON_NUMBER_PATTERN.test(trimmed)) return undefined;
        return parseFloat(trimmed) || undefined;
    }
    return undefined;
}

/**
 * Tests if a value can be parsed as JSON
 * @param {any} value
 * @returns {boolean}
 */
export function isJSON(value) {
    return tryParseJSON(value) !== undefined;
}

/**
 * Tests if a value is `boolean`
 * @param {any} value
 * @returns {boolean}
 */
export function isBoolean(value) {
    return value === 'true' || value === 'false';
}

/**
 * Parses a value to `boolean`
 * @param {any} value
 * @returns {boolean}
 */
export function parseBoolean(value) {
    return value === 'true';
}

/**
 * Tests if a value is of type `string`
 * @param {any} value
 * @returns {boolean}
 */
export function isString(value) {
    return (
        typeof value === 'string' ||
        (!!value && typeof value === 'object' && Object.prototype.toString.call(value) === '[object String]')
    );
}

/**
 * Tests if a value is of type `number`
 * @param {any} value
 * @returns {boolean}
 */
export function isNumber(value) {
    return NUMBER_PATTERN.test(value);
}

/**
 * Tests if a value is of type `NaN`
 * @param {any} value
 * @returns {boolean}
 */
export function isNaN(value) {
    return Number.isNaN(value);
}

/**
 * Compare two values (deep). It compares primitive or complex values with JSON stringify.
 * @param {any} valueA
 * @param {any} valueB
 * @returns {boolean}
 */
export function deepEquals(valueA, valueB) {
    return JSON.stringify(valueA) === JSON.stringify(valueB);
}

/**
 * Parses an attribute value that comes in as a `string` to its corresponding type
 * @param {string} value
 * @param {PropertyOptions} options
 * @returns {string | number | boolean | object | array}
 */
export function parseAttribute(value, options = {}) {
    if (options.parse === false || !isString(value)) {
        // no-op
        return value;
    }
    if (typeof options.parse === 'function') {
        // custom parse fn
        return options.parse(value);
    }

    // default parse
    let parsedValue = value;

    if (isBoolean(value)) parsedValue = parseBoolean(value);
    else if (isNumber(value)) parsedValue = parseFloat(value);
    else {
        const parsedJSON = tryParseJSON(value);
        if (parsedJSON !== undefined) parsedValue = parsedJSON;
    }

    return parsedValue;
}

/**
 * Replaces dashed-expression (i.e. some-value) to a camel-cased expression (i.e. someValue)
 * @param {string} string
 * @returns {string}
 */
export function dashToCamel(string) {
    if (string.indexOf('-') === -1) return string;

    return string.replace(/-[a-z]/g, (matches) => matches[1].toUpperCase());
}

/**
 * Replaces camel-cased expression (i.e. someValue) to a dashed-expression (i.e. some-value)
 * @param {string} string
 * @returns {string}
 */
export function camelToDash(string) {
    return string.replace(/([A-Z])/g, '-$1').toLowerCase();
}

/**
 * Decodes an attribute according to {@link https://html.spec.whatwg.org/multipage/syntax.html#attributes-2} & {@link https://html.spec.whatwg.org/multipage/parsing.html#escapingString}
 * @param {string} attribute
 * @returns {string}
 */
export function decodeAttribute(attribute) {
    return `${attribute}`
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');
}

/**
 * Encodes an attribute according to {@link https://html.spec.whatwg.org/multipage/syntax.html#attributes-2} & {@link https://html.spec.whatwg.org/multipage/parsing.html#escapingString}
 * @param {string} attribute
 * @returns {string}
 */
export function encodeAttribute(attribute) {
    return `${attribute}`
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\r\n/g, '\n')
        .replace(/[\r\n]/g, '\n');
}
