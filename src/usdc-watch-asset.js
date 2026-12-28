import { getBaseUsdcAddress } from "./networks.js";

/**
 * Build the asset metadata object for wallet_watchAsset on a supported Base network.
 * This only prepares wallet parameters; the caller must request user approval.
 */
export function getBaseUsdcWatchAssetParams(network) {
  return {
    type: "ERC20",
    options: {
      address: getBaseUsdcAddress(network),
      symbol: "USDC",
      decimals: 6,
    },
  };
}
