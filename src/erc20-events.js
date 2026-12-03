import { formatUsdc } from "./usdc.js";

const TRANSFER_EVENT_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const ZERO_TOPIC_PREFIX = "0".repeat(24);

/**
 * Decode an ERC-20 Transfer event log using the six-decimal USDC format.
 *
 * Verify log.address against the official USDC contract for the selected
 * Base network before trusting the decoded payment. This function only
 * decodes log data; it does not fetch or verify a transaction receipt.
 */
export function decodeUsdcTransferLog(log) {
  if (!log || typeof log !== "object" || Array.isArray(log)) {
    throw new TypeError("Transfer log must be an object");
  }

  if (typeof log.address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(log.address)) {
    throw new Error("Transfer log must include a valid 20-byte contract address");
  }

  if (!Array.isArray(log.topics) || log.topics.length !== 3) {
    throw new Error("Transfer log must contain exactly three topics");
  }

  const [eventTopic, fromTopic, toTopic] = log.topics;
  if (typeof eventTopic !== "string" || eventTopic.toLowerCase() !== TRANSFER_EVENT_TOPIC) {
    throw new Error("Log is not an ERC-20 Transfer event");
  }

  for (const [name, topic] of [["sender", fromTopic], ["recipient", toTopic]]) {
    if (
      typeof topic !== "string" ||
      !/^0x[a-fA-F0-9]{64}$/.test(topic) ||
      topic.slice(2, 26).toLowerCase() !== ZERO_TOPIC_PREFIX
    ) {
      throw new Error(`Transfer ${name} topic is not a valid indexed address`);
    }
  }

  if (typeof log.data !== "string" || !/^0x[a-fA-F0-9]{64}$/.test(log.data)) {
    throw new Error("Transfer log data must be one 32-byte uint256 amount");
  }

  const from = `0x${fromTopic.slice(-40).toLowerCase()}`;
  const to = `0x${toTopic.slice(-40).toLowerCase()}`;
  const amountAtomic = BigInt(log.data);

  return {
    contractAddress: log.address.toLowerCase(),
    from,
    to,
    amountAtomic,
    amount: formatUsdc(amountAtomic),
  };
}
