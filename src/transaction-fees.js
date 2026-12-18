function toRpcQuantity(value, name) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new RangeError(`${name} must be non-negative`);
    return value;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a BigInt or an integer string`);
  }
  if (/^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(value)) {
    return BigInt(value);
  }
  if (/^(0|[1-9][0-9]*)$/.test(value)) {
    return BigInt(value);
  }
  throw new Error(`${name} must be a canonical decimal or hexadecimal RPC quantity`);
}

/**
 * Calculate the fees reported by a Base transaction receipt.
 *
 * The execution fee is gasUsed * effectiveGasPrice. Base's L1 data fee is
 * included only when the receipt supplies l1Fee; otherwise totalFeeWei is
 * null so callers do not mistake an unknown L1 fee for zero.
 *
 * This parses a caller-supplied receipt and does not fetch, authenticate,
 * or establish finality for it.
 */
export function calculateBaseReceiptFees(receipt) {
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) {
    throw new TypeError("Transaction receipt must be an object");
  }

  const gasUsed = toRpcQuantity(receipt.gasUsed, "gasUsed");
  const effectiveGasPrice = toRpcQuantity(receipt.effectiveGasPrice, "effectiveGasPrice");
  const executionFeeWei = gasUsed * effectiveGasPrice;

  const hasL1Fee = receipt.l1Fee !== undefined && receipt.l1Fee !== null;
  const l1FeeWei = hasL1Fee ? toRpcQuantity(receipt.l1Fee, "l1Fee") : null;

  return {
    gasUsed,
    effectiveGasPriceWei: effectiveGasPrice,
    executionFeeWei,
    l1FeeWei,
    totalFeeWei: l1FeeWei === null ? null : executionFeeWei + l1FeeWei,
  };
}
