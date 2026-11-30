import test from "node:test";
import assert from "node:assert/strict";
import { getBaseUsdcAddress, isBaseUsdcAddress } from "../src/tokens.js";

test("returns the official USDC address for each supported Base network", () => {
  assert.equal(
    getBaseUsdcAddress("base"),
    "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  );
  assert.equal(
    getBaseUsdcAddress("sepolia"),
    "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  );
});

test("matches the official USDC address case-insensitively", () => {
  const address = getBaseUsdcAddress("8453");
  assert.equal(isBaseUsdcAddress("base-mainnet", address), true);
  assert.equal(isBaseUsdcAddress("base", address.toLowerCase()), true);
});

test("does not accept a token address from the other Base network", () => {
  assert.equal(isBaseUsdcAddress("base", getBaseUsdcAddress("sepolia")), false);
  assert.equal(isBaseUsdcAddress("sepolia", getBaseUsdcAddress("base")), false);
});

test("returns false for malformed addresses", () => {
  for (const address of [null, "", "0x1234", "not-an-address", 123]) {
    assert.equal(isBaseUsdcAddress("base", address), false);
  }
});

test("throws for unsupported network identifiers", () => {
  assert.throws(() => getBaseUsdcAddress("ethereum"), /Unsupported Base network/);
  assert.throws(() => isBaseUsdcAddress("ethereum", "0x" + "1".repeat(40)), /Unsupported Base network/);
});
