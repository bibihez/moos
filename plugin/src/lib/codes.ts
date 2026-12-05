import { createHash, randomBytes, randomInt } from "node:crypto";

// No 0/O, 1/I/L: easy to read aloud and type from a phone.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_LENGTH = 8;

/** A short invitation code such as "K7F2M9QX", shown as "K7F2-M9QX". Always holds a digit, so it never reads as a word. */
export function newInviteCode(): string {
  for (;;) {
    let code = "";
    for (let i = 0; i < CODE_LENGTH; i++) code += ALPHABET[randomInt(ALPHABET.length)];
    if (/[2-9]/.test(code)) return code;
  }
}

export function formatInviteCode(code: string): string {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** The organizer's secret: 24 random bytes, about 192 bits. Only its hash is stored. */
export function newOrganizerKey(): string {
  return randomBytes(24).toString("base64url");
}

export function hashOrganizerKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

/** Accepts a full invitation link, "K7F2-M9QX", "k7f2 m9qx" or a sentence containing the code. */
export function parseInviteCode(input: string): string | null {
  const fromLink = input.match(/\/j\/([A-Za-z0-9-]+)/);
  // Typographic dashes (non-breaking hyphen, en dash...) count as the plain hyphen.
  const text = (fromLink ? fromLink[1] : input).toUpperCase().replace(/[\u2010-\u2015\u2212]/g, "-");
  // Overlapping search, so "join gift K7F2-M9QX" still finds the code after "GIFT K7F2" fails.
  for (const match of text.matchAll(/(?=\b([A-Z0-9]{4})[\s-]?([A-Z0-9]{4})\b)/g)) {
    const code = match[1] + match[2];
    if (/[2-9]/.test(code) && [...code].every((ch) => ALPHABET.includes(ch))) return code;
  }
  return null;
}

/** Accepts the full private link or the bare key. */
export function parseOrganizerKey(input: string): string | null {
  const trimmed = input.trim();
  const fromLink = trimmed.match(/\/o\/([A-Za-z0-9_-]+)/);
  const key = fromLink ? fromLink[1] : trimmed;
  return /^[A-Za-z0-9_-]{32}$/.test(key) ? key : null;
}
