/**
 * Unambiguous uppercase alphabet (omits I and O to prevent confusion with 1 and 0).
 */
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export const CATEGORIES = [
  "Vorfallbericht",
  "Protokoll",
  "Kuriosum",
  "Eilantrag",
  "Anhang",
  "Beweisstück",
] as const;

export type ArticleCategory = (typeof CATEGORIES)[number];

function secureRandomInt(maxExclusive: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  let value = 0;
  do {
    globalThis.crypto.getRandomValues(arr);
    value = arr[0];
  } while (value >= limit);
  return value % maxExclusive;
}

/**
 * Generates a fancy archive signature: 14 cryptographically random digits,
 * a hyphen, 4 random uppercase letters, and the `.pdf` suffix.
 * Works identically in Node.js and modern browsers.
 * Example: `74920183649201-KXQM.pdf`
 */
export function generateFancyDocId(): string {
  let digits = "";
  for (let i = 0; i < 14; i += 1) {
    digits += String(secureRandomInt(10));
  }

  let letters = "";
  for (let i = 0; i < 4; i += 1) {
    letters += CODE_ALPHABET[secureRandomInt(CODE_ALPHABET.length)];
  }

  return `${digits}-${letters}.pdf`;
}

/**
 * Strictly validates an archive document ID to guard against malformed lookups.
 */
export function isValidDocId(docId: string): boolean {
  return /^[0-9]{10,18}-[A-Z]{3,6}\.pdf$/.test(docId);
}

/**
 * Normalizes any user-supplied category string to one of the known archive categories.
 */
export function normalizeCategory(input?: string | null): ArticleCategory {
  if (!input) return "Vorfallbericht";
  const trimmed = input.trim();
  const match = CATEGORIES.find(
    (category) => category.toLowerCase() === trimmed.toLowerCase(),
  );
  return match ?? "Vorfallbericht";
}
