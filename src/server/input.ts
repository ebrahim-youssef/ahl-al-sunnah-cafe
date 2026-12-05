// Helpers for server-function validators, which receive untrusted data from the browser.

/** The value if it is a string (untouched: passwords must not be trimmed), else ''. */
export const text = (value: unknown) => (typeof value === 'string' ? value : '')
