import { getBaseNetwork } from "./networks.js";

/**
 * Verify that an eth_chainId response belongs to the expected Base network.
 *
 * Accepts a canonical hexadecimal JSON-RPC quantity, decimal integer string,
 * or safe integer number. Returns normalized network metadata on success.
 * This checks chain identity only; it does not authenticate the RPC provider.
 */
export function verifyBaseRpcChainId(network, chainId) {
  const expected = getBaseNetwork(network);

  let actual;
  if (typeof chainId === "string" && /^0x(?:0|[1-9a-fA-F][0-9a-fA-F]*)$/.test(chainId)) {
    actual = BigInt(chainId);
  } else if (typeof chainId === "string" && /^(0|[1-9][0-9]*)$/.test(chainId)) {
    actual = BigInt(chainId);
  } else if (typeof chainId === "number" && Number.isSafeInteger(chainId) && chainId >= 0) {
    actual = BigInt(chainId);
  } else if (typeof chainId === "bigint" && chainId >= 0n) {
    actual = chainId;
  } else {
    throw new TypeError("RPC chain ID must be a canonical quantity, non-negative BigInt, or safe integer");
  }

  if (actual !== BigInt(expected.chainId)) {
    throw new Error(
      `RPC chain ID mismatch: expected ${expected.chainId} for ${expected.network}, received ${actual}`,
    );
  }

  return {
    network: expected.network,
    chainId: expected.chainId,
    caip2: expected.caip2,
  };
}
