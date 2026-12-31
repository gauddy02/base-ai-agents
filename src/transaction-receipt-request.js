/**
 * Build an eth_getTransactionReceipt JSON-RPC request for a Base-compatible RPC.
 * This helper validates and constructs a request only; it does not contact an RPC.
 */
export function buildBaseTransactionReceiptRequest(transactionHash, id = 1) {
  if (
    typeof transactionHash !== "string" ||
    !/^0x[a-fA-F0-9]{64}$/.test(transactionHash)
  ) {
    throw new TypeError("transactionHash must be a 32-byte hexadecimal transaction hash");
  }

  if (
    !(typeof id === "string" && id.length > 0) &&
    !(typeof id === "number" && Number.isSafeInteger(id))
  ) {
    throw new TypeError("id must be a non-empty string or safe integer");
  }

  return {
    jsonrpc: "2.0",
    id,
    method: "eth_getTransactionReceipt",
    params: [transactionHash.toLowerCase()],
  };
}
