function toNonNegativeBigInt(value, name) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new RangeError(`${name} must be non-negative`);
    return value;
  }
  if (typeof value === "string" && /^(0|[1-9]\d*)$/.test(value)) {
    return BigInt(value);
  }
  throw new TypeError(`${name} must be a non-negative integer string or BigInt`);
}

/**
 * Calculate the EIP-1559 effective gas price for a Base transaction.
 *
 * This is a local calculation from supplied fee parameters; it does not
 * query an RPC, estimate the Base L1 data fee, or guarantee inclusion.
 */
export function calculateBaseEffectiveGasPrice({
  baseFeePerGas,
  maxFeePerGas,
  maxPriorityFeePerGas = 0n,
} = {}) {
  const baseFee = toNonNegativeBigInt(baseFeePerGas, "baseFeePerGas");
  const maxFee = toNonNegativeBigInt(maxFeePerGas, "maxFeePerGas");
  const maxPriorityFee = toNonNegativeBigInt(
    maxPriorityFeePerGas,
    "maxPriorityFeePerGas",
  );

  if (maxPriorityFee > maxFee) {
    throw new RangeError("maxPriorityFeePerGas cannot exceed maxFeePerGas");
  }
  if (maxFee < baseFee) {
    throw new RangeError("maxFeePerGas is below the current base fee");
  }

  const effectiveGasPriceWei =
    baseFee + (maxPriorityFee < maxFee - baseFee
      ? maxPriorityFee
      : maxFee - baseFee);

  return {
    baseFeePerGas: baseFee,
    maxFeePerGas: maxFee,
    maxPriorityFeePerGas: maxPriorityFee,
    effectiveGasPriceWei,
    effectivePriorityFeePerGasWei: effectiveGasPriceWei - baseFee,
  };
}
