import { parseUsdc } from "./usdc.js";

const TRANSFER_SELECTOR = "a9059cbb";
const UINT256_MAX = (1n << 256n) - 1n;

/**
 * Encode ERC-20 transfer(address,uint256) calldata for a six-decimal USDC amount.
 * This only encodes data; it does not select a token contract, sign, or send a transaction.
 */
export function encodeUsdcTransferData(recipient, amount) {
  if (typeof recipient !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(recipient)) {
    throw new Error("Recipient must be a valid 20-byte EVM address");
  }

  const atomicAmount = parseUsdc(amount);
  if (atomicAmount > UINT256_MAX) {
    throw new Error("USDC amount exceeds the uint256 limit");
  }

  const encodedRecipient = recipient.slice(2).toLowerCase().padStart(64, "0");
  const encodedAmount = atomicAmount.toString(16).padStart(64, "0");

  return `0x${TRANSFER_SELECTOR}${encodedRecipient}${encodedAmount}`;
}
