import { getBaseNetwork } from "./networks.js";
import { parseUsdc } from "./usdc.js";

function normalizeAddress(value, label) {
  if (typeof value !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(value)) {
    throw new Error(`${label} must be a valid 20-byte EVM address`);
  }
  return value.toLowerCase();
}

/**
 * Find one exact expected USDC payment in a decoded Base transaction receipt.
 *
 * The receipt should come from decodeUsdcTransferReceipt(). This matches the
 * configured network/token, recipient, exact six-decimal amount, and optional
 * sender. It does not fetch a receipt or establish block finality.
 */
export function matchUsdcPayment(receipt, expected) {
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) {
    throw new TypeError("Decoded USDC receipt must be an object");
  }
  if (!expected || typeof expected !== "object" || Array.isArray(expected)) {
    throw new TypeError("Expected payment details must be an object");
  }

  const network = getBaseNetwork(receipt.network);
  const tokenAddress = network.usdc.toLowerCase();
  if (
    typeof receipt.contractAddress !== "string" ||
    receipt.contractAddress.toLowerCase() !== tokenAddress
  ) {
    throw new Error("Receipt USDC contract does not match the selected Base network");
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(receipt.transactionHash ?? "")) {
    throw new Error("Receipt must include a valid transaction hash");
  }
  if (!Array.isArray(receipt.transfers)) {
    throw new Error("Receipt transfers must be an array");
  }

  const recipient = normalizeAddress(expected.to, "Expected recipient");
  const sender = expected.from === undefined
    ? null
    : normalizeAddress(expected.from, "Expected sender");
  const amountAtomic = parseUsdc(expected.amount);

  const matches = receipt.transfers.filter((transfer) => {
    if (!transfer || typeof transfer !== "object") return false;
    return (
      typeof transfer.contractAddress === "string" &&
      transfer.contractAddress.toLowerCase() === tokenAddress &&
      typeof transfer.to === "string" &&
      transfer.to.toLowerCase() === recipient &&
      (sender === null ||
        (typeof transfer.from === "string" && transfer.from.toLowerCase() === sender)) &&
      typeof transfer.amountAtomic === "bigint" &&
      transfer.amountAtomic === amountAtomic
    );
  });

  if (matches.length === 0) {
    throw new Error("No USDC transfer matches the expected sender, recipient, and amount");
  }
  if (matches.length > 1) {
    throw new Error("Multiple USDC transfers match the expected payment; receipt is ambiguous");
  }

  return {
    transactionHash: receipt.transactionHash.toLowerCase(),
    network: network.network,
    contractAddress: tokenAddress,
    transfer: matches[0],
  };
}
