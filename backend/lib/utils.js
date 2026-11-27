/**
 * Turns any incoming value into a trimmed string. Non-primitive values
 * (objects, arrays) become an empty string, which blocks query-operator
 * injection such as `{ "$gt": "" }`.
 */
export function cleanString(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

/** Escapes text so it can be used literally inside a RegExp. */
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
