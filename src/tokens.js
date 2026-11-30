import { getBaseNetwork } from "./networks.js";

/**
 * Return the official USDC contract address for Base Mainnet or Base Sepolia.
 * The network input accepts the same aliases as getBaseNetwork().
 */
export function getBaseUsdcAddress(network) {
  return getBaseNetwork(network).usdc;
}

/**
 * Check whether an address matches the official USDC contract on a Base network.
 * Comparison is case-insensitive; this checks address identity, not code or token authenticity.
 */
export function isBaseUsdcAddress(network, address) {
  if (typeof address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return false;
  }
  return address.toLowerCase() === getBaseUsdcAddress(network).toLowerCase();
}
