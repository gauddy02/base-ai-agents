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

function ceilDivide(numerator, denominator) {
  return (numerator + denominator - 1n) / denominator;
}

/**
 * Calculate higher EIP-1559 fee caps for a replacement transaction.
 *
 * The percentage is rounded up so the result is never below the requested
 * bump. This helper does not submit transactions or guarantee node acceptance.
 */
export function calculateBaseReplacementFees({
  previousMaxFeePerGas,
  previousMaxPriorityFeePerGas,
  bumpPercent = 10,
} = {}) {
  const previousMaxFee = toNonNegativeBigInt(
    previousMaxFeePerGas,
    "previousMaxFeePerGas",
  );
  const previousPriorityFee = toNonNegativeBigInt(
    previousMaxPriorityFeePerGas,
    "previousMaxPriorityFeePerGas",
  );

  if (previousPriorityFee > previousMaxFee) {
    throw new RangeError("previous priority fee cannot exceed previous max fee");
  }
  if (!Number.isSafeInteger(bumpPercent) || bumpPercent < 1) {
    throw new RangeError("bumpPercent must be a positive safe integer");
  }

  const multiplier = 100n + BigInt(bumpPercent);
  const denominator = 100n;
  const maxFeePerGas = ceilDivide(previousMaxFee * multiplier, denominator);
  const maxPriorityFeePerGas = ceilDivide(
    previousPriorityFee * multiplier,
    denominator,
  );

  return {
    previousMaxFeePerGas: previousMaxFee,
    previousMaxPriorityFeePerGas: previousPriorityFee,
    bumpPercent,
    maxFeePerGas,
    maxPriorityFeePerGas,
  };
}
