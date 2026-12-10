import { randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateOrderReference(): string {
  let suffix = "";
  for (let index = 0; index < 6; index += 1) {
    suffix += ALPHABET[randomInt(0, ALPHABET.length)];
  }
  return `BF-${new Date().getFullYear()}-${suffix}`;
}
