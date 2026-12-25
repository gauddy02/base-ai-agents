function parseBlockNumber(value, name) {
  if (typeof value === "bigint") {
    if (value < 0n) throw new Error(`${name} must be a non-negative block number`);
    return value;
  }

  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new Error(`${name} must be a non-negative safe integer`);
    }
    return BigInt(value);
  }

  if (typeof value === "string") {
    if (/^(0|[1-9][0-9]*)$/.test(value)) return BigInt(value);
    if (/^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(value)) {
      return BigInt(value);
    }
  }

  throw new Error(`${name} must be a canonical decimal or hexadecimal block quantity`);
}

/**
 * Split an inclusive block interval into bounded eth_getLogs query ranges.
 * maxBlockRange is the maximum number of blocks in each returned range.
 */
export function planBaseLogQueryRanges(fromBlock, toBlock, maxBlockRange = 2_000) {
  const start = parseBlockNumber(fromBlock, "fromBlock");
  const end = parseBlockNumber(toBlock, "toBlock");

  if (end < start) {
    throw new Error("toBlock must be greater than or equal to fromBlock");
  }
  if (!Number.isSafeInteger(maxBlockRange) || maxBlockRange < 1) {
    throw new Error("maxBlockRange must be a positive safe integer");
  }

  const width = BigInt(maxBlockRange);
  const ranges = [];

  for (let cursor = start; cursor <= end;) {
    const last = cursor + width - 1n > end ? end : cursor + width - 1n;
    ranges.push({
      fromBlock: `0x${cursor.toString(16)}`,
      toBlock: `0x${last.toString(16)}`,
    });
    cursor = last + 1n;
  }

  return ranges;
}
