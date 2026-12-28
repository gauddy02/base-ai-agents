import test from "node:test";
import assert from "node:assert/strict";
import { getBaseUsdcWatchAssetParams } from "../src/usdc-watch-asset.js";

test("builds wallet_watchAsset parameters for Base Mainnet USDC", () => {
  assert.deepEqual(getBaseUsdcWatchAssetParams("base"), {
    type: "ERC20",
    options: {
      address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      symbol: "USDC",
      decimals: 6,
    },
  });
});

test("builds wallet_watchAsset parameters for Base Sepolia USDC", () => {
  assert.deepEqual(getBaseUsdcWatchAssetParams("sepolia"), {
    type: "ERC20",
    options: {
      address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      symbol: "USDC",
      decimals: 6,
    },
  });
});

test("accepts Base network aliases", () => {
  assert.equal(
    getBaseUsdcWatchAssetParams("eip155:8453").options.address,
    getBaseUsdcWatchAssetParams("base-mainnet").options.address,
  );
  assert.equal(
    getBaseUsdcWatchAssetParams(84532).options.address,
    getBaseUsdcWatchAssetParams("base-sepolia").options.address,
  );
});

test("rejects unsupported networks", () => {
  assert.throws(() => getBaseUsdcWatchAssetParams("ethereum"), /Unsupported Base network/);
});
