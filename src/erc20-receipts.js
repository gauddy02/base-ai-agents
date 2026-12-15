import { getBaseNetwork } from "./networks.js";
import { decodeUsdcTransferLog } from "./erc20-events.js";

const SUCCESS_STATUSES = new Set([1, 1n, "1", "0x1", "0x01"]);

/**
 * Decode USDC Transfer events from a successful transaction receipt on Base.
 *
 * The network selects the expected USDC contract, so logs emitted by other
 * contracts are ignored. This checks receipt status and parses matching logs;
 * it does not fetch the receipt, verify its block/finality, or prove that a
 * transfer satisfies an application's expected sender, recipient, or amount.
 */
export function decodeUsdcTransferReceipt(receipt, network) {
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) {
    throw new TypeError("Transaction receipt must be an object");
  }

  if (!SUCCESS_STATUSES.has(receipt.status)) {
    throw new Error("Transaction receipt must have successful status");
  }

  if (
    typeof receipt.transactionHash !== "string" ||
    !/^0x[a-fA-F0-9]{64}$/.test(receipt.transactionHash)
  ) {
    throw new Error("Transaction receipt must include a valid 32-byte transaction hash");
  }

  if (!Array.isArray(receipt.logs)) {
    throw new Error("Transaction receipt logs must be an array");
  }

  const metadata = getBaseNetwork(network);
  const tokenAddress = metadata.usdc.toLowerCase();
  const transfers = receipt.logs
    .filter((log) =>
      log &&
      typeof log.address === "string" &&
      log.address.toLowerCase() === tokenAddress
    )
    .map((log) => decodeUsdcTransferLog(log));

  return {
    transactionHash: receipt.transactionHash.toLowerCase(),
    network: metadata.network,
    contractAddress: tokenAddress,
    transfers,
  };
}
