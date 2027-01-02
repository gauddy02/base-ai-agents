const ADDRESS_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const DATA_PATTERN = /^0x(?:[0-9a-fA-F]{2})*$/;
const QUANTITY_PATTERN = /^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/;
const BLOCK_TAGS = new Set(["latest", "pending", "safe", "finalized", "earliest"]);

function normalizeBlock(block) {
  if (typeof block !== "string" || block.length === 0) {
    throw new TypeError("block must be a supported tag or block quantity");
  }
  if (BLOCK_TAGS.has(block)) return block;
  if (QUANTITY_PATTERN.test(block)) return block.toLowerCase();
  if (/^0x[0-9a-fA-F]+$/.test(block)) return `0x${BigInt(block).toString(16)}`;
  if (/^(?:0|[1-9]\d*)$/.test(block)) return `0x${BigInt(block).toString(16)}`;
  throw new TypeError("block must be a supported tag or canonical block quantity");
}

/**
 * Build a JSON-RPC request for eth_call.
 * This helper does not execute the call or verify the returned data.
 */
export function buildBaseCallRequest(to, data, block = "latest", id = 1) {
  if (typeof to !== "string" || !ADDRESS_PATTERN.test(to)) {
    throw new TypeError("to must be a 20-byte hexadecimal address");
  }
  if (typeof data !== "string" || !DATA_PATTERN.test(data)) {
    throw new TypeError("data must be 0x-prefixed, even-length hexadecimal data");
  }
  if (!(typeof id === "string" && id.length > 0) &&
      !(typeof id === "number" && Number.isSafeInteger(id))) {
    throw new TypeError("id must be a non-empty string or safe integer");
  }
  return {
    jsonrpc: "2.0",
    id,
    method: "eth_call",
    params: [{ to: to.toLowerCase(), data: data.toLowerCase() }, normalizeBlock(block)],
  };
}
