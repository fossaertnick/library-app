/** Checks an ISBN of 10 or 13 characters and gives it back as 13 digits; null when it is not a valid ISBN. */
export function normalizeIsbn(value: string): string | null {
  const isbn = value.replace(/[\s-]/g, '').toUpperCase();
  if (/^\d{13}$/.test(isbn)) return checkDigit13(isbn) === isbn[12] ? isbn : null;
  if (/^\d{9}[\dX]$/.test(isbn)) {
    const sum = [...isbn].reduce((total, char, i) => total + (char === 'X' ? 10 : Number(char)) * (10 - i), 0);
    if (sum % 11 !== 0) return null;
    const start = `978${isbn.slice(0, 9)}`;
    return start + checkDigit13(start);
  }
  return null;
}

function checkDigit13(isbn: string): string {
  const sum = [...isbn.slice(0, 12)].reduce((total, digit, i) => total + Number(digit) * (i % 2 === 0 ? 1 : 3), 0);
  return String((10 - (sum % 10)) % 10);
}
