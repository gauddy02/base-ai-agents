function parseRpcWei(value, field) {
  if (typeof value !== "string" ||
      !/^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(value)) {
    throw new TypeError(`${field} must be a canonical hexadecimal RPC quantity`);
  }
  return BigInt(value);
}

/**
 * Summarize a caller-supplied eth_feeHistory response.
 * Returns exact wei values and a floating-point average gas-use ratio.
 * This does not query an RPC or predict future Base fees.
 */
export function summarizeBaseFeeHistory(history) {
  if (!history || typeof history !== "object" || Array.isArray(history)) {
    throw new TypeError("Fee history must be an object");
  }
  const fees = history.baseFeePerGas;
  const ratios = history.gasUsedRatio;
  if (!Array.isArray(fees) || fees.length < 2) {
    throw new Error("baseFeePerGas must contain at least two entries");
  }
  if (!Array.isArray(ratios) || ratios.length !== fees.length - 1) {
    throw new Error("gasUsedRatio must contain one entry per returned block");
  }

  const parsedFees = fees.map((fee, index) => parseRpcWei(fee, `baseFeePerGas[${index}]`));
  if (ratios.some((ratio) => typeof ratio !== "number" ||
      !Number.isFinite(ratio) || ratio < 0 || ratio > 1)) {
    throw new Error("gasUsedRatio entries must be finite numbers between 0 and 1");
  }

  const minBaseFeeWei = parsedFees.reduce((a, b) => a < b ? a : b);
  const maxBaseFeeWei = parsedFees.reduce((a, b) => a > b ? a : b);
  const averageGasUsedRatio = ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length;

  return {
    blockCount: ratios.length,
    latestBaseFeeWei: parsedFees[parsedFees.length - 1],
    minBaseFeeWei,
    maxBaseFeeWei,
    averageGasUsedRatio,
  };
}
