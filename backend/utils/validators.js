// utils/validators.js
// Tiny helpers used by several controllers to clean and check user input.

// Returns the text without spaces at both ends. Anything that is not a string becomes ''.
// (Protects us from requests like {"fullName": {"$ne": ""}} or numbers/arrays.)
export function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// "12" -> 12, 12 -> 12, "abc" / 1.5 / -3 / 0 -> null
export function parsePositiveInt(value) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  return Number.isInteger(number) && number > 0 ? number : null;
}

// Accepts a price like "120" or "120.50" (max 2 decimals, > 0). Returns a number or null.
export function parsePrice(value) {
  const text = typeof value === 'number' ? String(value) : cleanText(value);
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(text)) return null;
  const price = Number(text);
  return price > 0 ? price : null;
}

// Form data and JSON both send booleans in different shapes: true, "true", "1", 1 ...
// Returns true / false, or null when the value is not understood.
export function parseBoolean(value) {
  if (value === true || value === 'true' || value === '1' || value === 1) return true;
  if (value === false || value === 'false' || value === '0' || value === 0) return false;
  return null;
}

// In SQL LIKE, the characters % and _ are wildcards. We escape them so a user
// searching for "50%" really searches for the text "50%".
export function escapeLike(text) {
  return text.replace(/[\\%_]/g, (character) => `\\${character}`);
}
