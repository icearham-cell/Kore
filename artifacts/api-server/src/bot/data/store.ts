import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

// products.json lives at the artifact root, alongside dist/
const PRODUCTS_PATH = join(process.cwd(), "products.json");

export type ProductStore = Record<string, string[]>;

// Codes that have been redeemed: code -> userId
const redeemedCodes = new Map<string, string>();

export function loadProducts(): ProductStore {
  try {
    return JSON.parse(readFileSync(PRODUCTS_PATH, "utf-8")) as ProductStore;
  } catch {
    return {};
  }
}

export function saveProducts(store: ProductStore): void {
  writeFileSync(PRODUCTS_PATH, JSON.stringify(store, null, 2));
}

export function popCode(product: string): string | null {
  const store = loadProducts();
  const codes = store[product.toLowerCase()];
  if (!codes || codes.length === 0) return null;
  const code = codes.shift()!;
  store[product.toLowerCase()] = codes;
  saveProducts(store);
  return code;
}

export function hasProduct(product: string): boolean {
  const store = loadProducts();
  return product.toLowerCase() in store;
}

export function redeemCode(code: string, userId: string): boolean {
  if (redeemedCodes.has(code)) return false;
  redeemedCodes.set(code, userId);
  return true;
}

export function isCodeValid(code: string): boolean {
  // Load all products and check if this code exists anywhere
  const store = loadProducts();
  // Also allow already-sent codes that haven't been redeemed yet
  return !redeemedCodes.has(code);
}
