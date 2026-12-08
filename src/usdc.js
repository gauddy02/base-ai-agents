const DECIMALS = 6;
const UNIT = 10n ** BigInt(DECIMALS);

/**
 * Convert a human-readable USDC amount to atomic units without floating point.
 * Accepts at most six decimal places and rejects negative values.
 * Numeric inputs beyond Number.MAX_SAFE_INTEGER are rejected; use strings
 * whenever exact decimal input matters.
 */
export function parseUsdc(amount) {
  if (typeof amount !== "string" && typeof amount !== "number") {
    throw new TypeError("USDC amount must be a string or number");
  }
  if (typeof amount === "number" && Math.abs(amount) > Number.MAX_SAFE_INTEGER) {
    throw new Error("Unsafe numeric USDC amount; pass the exact value as a string");
  }
  const value = String(amount);
  if (!/^(0|[1-9][0-9]*)(\\.[0-9]{1,6})?$/.test(value)) {
    throw new Error("USDC amount must be non-negative with at most 6 decimals");
  }
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * UNIT + BigInt(fraction.padEnd(DECIMALS, "0") || "0");
}

/** Convert USDC atomic units (a bigint or integer string) to a decimal string. */
export function formatUsdc(atomicAmount) {
  if (
    (typeof atomicAmount !== "bigint" && typeof atomicAmount !== "string") ||
    !/^(0|[1-9][0-9]*)$/.test(String(atomicAmount))
  ) {
    throw new Error("Atomic USDC amount must be a non-negative integer");
  }
  const amount = BigInt(atomicAmount);
  const whole = amount / UNIT;
  const fraction = (amount % UNIT).toString().padStart(DECIMALS, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

/**
 * Compare two human-readable USDC amounts exactly.
 * Returns -1 when left is smaller, 0 when equal, and 1 when left is greater.
 * Prefer decimal strings to preserve the exact amount supplied by a user or API.
 */
export function compareUsdcAmounts(left, right) {
  const leftAtomic = parseUsdc(left);
  const rightAtomic = parseUsdc(right);
  if (leftAtomic < rightAtomic) return -1;
  if (leftAtomic > rightAtomic) return 1;
  return 0;
}
