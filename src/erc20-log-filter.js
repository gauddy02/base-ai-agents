const TRANSFER_EVENT_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

function normalizeContractAddress(value) {
  if (typeof value !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(value)) {
    throw new Error("address must be a valid 20-byte EVM contract address");
  }
  return value;
}

function addressTopic(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(value)) {
    throw new Error(`${name} must be a valid 20-byte EVM address`);
  }
  return `0x${value.slice(2).toLowerCase().padStart(64, "0")}`;
}

function validateBlockBounds(options) {
  const { fromBlock, toBlock } = options;
  if (fromBlock === undefined || toBlock === undefined) return;
  const isHex = (value) => typeof value === "string" && /^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(value);
  const isDecimal = (value) => typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value);
  if ((isHex(fromBlock) || isDecimal(fromBlock)) && (isHex(toBlock) || isDecimal(toBlock))) {
    if (BigInt(fromBlock) > BigInt(toBlock)) {
      throw new Error("fromBlock must not be greater than toBlock");
    }
  }
}

/**
 * Build an eth_getLogs filter for ERC-20 Transfer events from any token.
 * Supply the token contract explicitly; optional from/to values filter indexed
 * sender/recipient topics. This helper does not verify token identity or logs.
 */
export function buildErc20TransferLogFilter(address, options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Transfer log filter options must be an object");
  }
  const contractAddress = normalizeContractAddress(address);
  const fromTopic = addressTopic(options.from, "from");
  const toTopic = addressTopic(options.to, "to");
  validateBlockBounds(options);

  const filter = {
    address: contractAddress,
    topics: [TRANSFER_EVENT_TOPIC, fromTopic, toTopic],
  };
  if (options.fromBlock !== undefined) filter.fromBlock = options.fromBlock;
  if (options.toBlock !== undefined) filter.toBlock = options.toBlock;
  return filter;
}
