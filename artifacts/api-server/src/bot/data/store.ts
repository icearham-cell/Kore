import crypto from "crypto";

// Valid products
const PRODUCTS = ["crunchyroll", "netflix", "roblox"];

// Generated codes waiting to be redeemed: code -> { userId, product }
const pendingCodes = new Map<string, { userId: string; product: string }>();

// Latest code per user so the modal can be pre-filled
const userLatestCode = new Map<string, string>();

// Redeemed codes (already used)
const usedCodes = new Set<string>();

export function isValidProduct(product: string): boolean {
  return PRODUCTS.includes(product.toLowerCase());
}

export function generateCode(userId: string, product: string): string {
  const code = crypto.randomBytes(6).toString("hex").toUpperCase();
  pendingCodes.set(code, { userId, product: product.toLowerCase() });
  userLatestCode.set(userId, code);
  return code;
}

export function getUserLatestCode(userId: string): string | undefined {
  return userLatestCode.get(userId);
}

export function redeemCode(
  code: string,
  userId: string
): { valid: boolean; product?: string } {
  if (usedCodes.has(code)) return { valid: false };

  const entry = pendingCodes.get(code);
  if (!entry) return { valid: false };
  if (entry.userId !== userId) return { valid: false };

  pendingCodes.delete(code);
  usedCodes.add(code);
  return { valid: true, product: entry.product };
}
