import { getBaseNetwork } from "./networks.js";

const TRANSFER_EVENT_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

function addressTopic(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(value)) {
    throw new Error(`${name} must be a valid 20-byte EVM address`);
  }
  return `0x${value.slice(2).toLowerCase().padStart(64, "0")}`;
}

/**
 * Build an eth_getLogs filter for ERC-20 Transfer events emitted by Base USDC.
 * Optional from/to values filter the indexed sender and recipient topics.
 */
export function buildBaseUsdcTransferLogFilter(network, options = {}) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Transfer log filter options must be an object");
  }

  const metadata = getBaseNetwork(network);
  const fromTopic = addressTopic(options.from, "from");
  const toTopic = addressTopic(options.to, "to");

  if (
    options.fromBlock !== undefined &&
    options.toBlock !== undefined &&
    typeof options.fromBlock === "string" &&
    typeof options.toBlock === "string" &&
    /^0x[0-9a-f]+$/i.test(options.fromBlock) &&
    /^0x[0-9a-f]+$/i.test(options.toBlock) &&
    BigInt(options.fromBlock) > BigInt(options.toBlock)
  ) {
    throw new Error("fromBlock must not be greater than toBlock");
  }

  const filter = {
    address: metadata.usdc,
    topics: [TRANSFER_EVENT_TOPIC, fromTopic, toTopic],
  };

  if (options.fromBlock !== undefined) filter.fromBlock = options.fromBlock;
  if (options.toBlock !== undefined) filter.toBlock = options.toBlock;

  return filter;
}
