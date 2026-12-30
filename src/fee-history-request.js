function toBlockCount(value) {
  let count;
  if (typeof value === "bigint" && value > 0n) {
    count = value;
  } else if (typeof value === "number" && Number.isSafeInteger(value) && value > 0) {
    count = BigInt(value);
  } else if (typeof value === "string" && /^(?:0x[1-9a-fA-F][0-9a-fA-F]*|[1-9][0-9]*)$/.test(value)) {
    count = BigInt(value);
  } else {
    throw new TypeError("blockCount must be a positive integer, BigInt, or canonical quantity");
  }
  return `0x${count.toString(16)}`;
}

function normalizeNewestBlock(value) {
  if (value === "latest" || value === "pending" || value === "safe" || value === "finalized") {
    return value;
  }
  if (typeof value === "string" && /^(?:0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)|(?:0|[1-9][0-9]*))$/.test(value)) {
    return `0x${BigInt(value).toString(16)}`;
  }
  if (typeof value === "bigint" && value >= 0n) {
    return `0x${value.toString(16)}`;
  }
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) {
    return `0x${value.toString(16)}`;
  }
  throw new TypeError("newestBlock must be a supported block tag or non-negative block quantity");
}

/**
 * Build an eth_feeHistory JSON-RPC request for a Base-compatible endpoint.
 * This only constructs the request; it does not contact an RPC provider.
 */
export function buildBaseFeeHistoryRequest(blockCount, newestBlock = "latest", rewardPercentiles = []) {
  if (!Array.isArray(rewardPercentiles)) {
    throw new TypeError("rewardPercentiles must be an array");
  }

  let previous = -Infinity;
  for (const percentile of rewardPercentiles) {
    if (typeof percentile !== "number" || !Number.isFinite(percentile) || percentile < 0 || percentile > 100) {
      throw new TypeError("Each reward percentile must be a finite number from 0 to 100");
    }
    if (percentile < previous) {
      throw new RangeError("rewardPercentiles must be in ascending order");
    }
    previous = percentile;
  }

  return {
    jsonrpc: "2.0",
    id: 1,
    method: "eth_feeHistory",
    params: [toBlockCount(blockCount), normalizeNewestBlock(newestBlock), [...rewardPercentiles]],
  };
}
