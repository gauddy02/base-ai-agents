const WEI_PER_ETHER = 10n ** 18n;

/**
 * Convert a decimal ETH string to wei without floating-point arithmetic.
 * Numeric inputs are intentionally rejected to avoid precision loss.
 */
export function parseEther(amount) {
  if (typeof amount !== "string") {
    throw new TypeError("ETH amount must be provided as a decimal string");
  }

  const value = amount.trim();
  const match = /^(0|[1-9]\d*)(?:\.(\d+))?$/.exec(value);
  if (!match) {
    throw new Error("ETH amount must be a non-negative decimal string");
  }

  const fraction = match[2] ?? "";
  if (fraction.length > 18) {
    throw new Error("ETH amount cannot have more than 18 decimal places");
  }

  return BigInt(match[1]) * WEI_PER_ETHER
    + BigInt((fraction + "0".repeat(18)).slice(0, 18) || "0");
}

/**
 * Format a non-negative wei integer as a trimmed decimal ETH string.
 */
export function formatEther(wei) {
  let value;
  if (typeof wei === "bigint") {
    value = wei;
  } else if (typeof wei === "string" && /^(0|[1-9]\d*)$/.test(wei)) {
    value = BigInt(wei);
  } else {
    throw new TypeError("Wei amount must be a non-negative integer string or BigInt");
  }

  if (value < 0n) {
    throw new Error("Wei amount must be non-negative");
  }

  const whole = value / WEI_PER_ETHER;
  const remainder = value % WEI_PER_ETHER;
  if (remainder === 0n) return whole.toString();

  const fraction = remainder.toString().padStart(18, "0").replace(/0+$/, "");
  return `${whole}.${fraction}`;
}
