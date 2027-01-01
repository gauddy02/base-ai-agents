const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const HEX_QUANTITY_PATTERN = /^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/;
const BLOCK_TAGS = new Set(["latest", "pending", "safe", "finalized", "earliest"]);

function normalizeBlock(block) {
  if (typeof block !== "string" || block.length === 0) {
    throw new TypeError("block must be a supported tag or block quantity");
  }
  if (BLOCK_TAGS.has(block)) return block;
  if (HEX_QUANTITY_PATTERN.test(block)) return block.toLowerCase();
  if (/^(?:0|[1-9]\d*)$/.test(block)) return `0x${BigInt(block).toString(16)}`;
  throw new TypeError("block must be a supported tag or canonical block quantity");
}

/**
 * Build a JSON-RPC request for eth_getBalance.
 * This function does not contact an RPC provider or verify the returned balance.
 */
export function buildBaseBalanceRequest(address, block = "latest", id = 1) {
  if (typeof address !== "string" || !ADDRESS_PATTERN.test(address)) {
    throw new TypeError("address must be a 20-byte hexadecimal address");
  }
  if (!(typeof id === "string" && id.length > 0) &&
      !(typeof id === "number" && Number.isSafeInteger(id))) {
    throw new TypeError("id must be a non-empty string or safe integer");
  }
  return {
    jsonrpc: "2.0",
    id,
    method: "eth_getBalance",
    params: [address.toLowerCase(), normalizeBlock(block)],
  };
}
