function toNonNegativeBigInt(value, name) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new RangeError(\`\${name} must be non-negative\`);
    return value;
  }
  if (typeof value === "string" && /^(0|[1-9]\d*)$/.test(value)) {
    return BigInt(value);
  }
  throw new TypeError(\`\${name} must be a non-negative integer string or BigInt\`);
}

/**
 * Calculate the EIP-1559 execution-fee ceiling for a transaction.
 *
 * This is the maximum execution-layer fee (gasLimit * maxFeePerGas), plus
 * the transaction value. It deliberately excludes Base's L1 data fee and
 * any application-specific costs; obtain those separately before budgeting.
 */
export function calculateBaseTransactionBudget({
  gasLimit,
  maxFeePerGas,
  maxPriorityFeePerGas = 0n,
  valueWei = 0n,
} = {}) {
  const gas = toNonNegativeBigInt(gasLimit, "gasLimit");
  const maxFee = toNonNegativeBigInt(maxFeePerGas, "maxFeePerGas");
  const priorityFee = toNonNegativeBigInt(maxPriorityFeePerGas, "maxPriorityFeePerGas");
  const value = toNonNegativeBigInt(valueWei, "valueWei");

  if (gas === 0n) {
    throw new RangeError("gasLimit must be greater than zero");
  }
  if (priorityFee > maxFee) {
    throw new RangeError("maxPriorityFeePerGas cannot exceed maxFeePerGas");
  }

  const maxExecutionFeeWei = gas * maxFee;
  return {
    gasLimit: gas,
    maxFeePerGas: maxFee,
    maxPriorityFeePerGas: priorityFee,
    valueWei: value,
    maxExecutionFeeWei,
    maxTotalCostWei: maxExecutionFeeWei + value,
  };
}
