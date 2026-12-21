import test from "node:test";
import assert from "node:assert/strict";
import { verifyBaseRpcChainId } from "../src/rpc-chain-id.js";

test("verifies Base Mainnet chain ID in JSON-RPC hexadecimal form", () => {
  assert.deepEqual(verifyBaseRpcChainId("base", "0x2105"), {
    network: "base-mainnet",
    chainId: 8453,
    caip2: "eip155:8453",
  });
});

test("verifies Base Sepolia using decimal strings, numbers, and BigInt", () => {
  for (const chainId of ["84532", 84532, 84532n]) {
    assert.equal(verifyBaseRpcChainId("sepolia", chainId).caip2, "eip155:84532");
  }
});

test("rejects a valid but unexpected chain ID", () => {
  assert.throws(
    () => verifyBaseRpcChainId("base", "0x14a34"),
    /RPC chain ID mismatch: expected 8453/,
  );
});

test("rejects malformed, unsafe, and negative chain IDs", () => {
  for (const chainId of ["01", "0x02105", "8453.0", -1, 1.5, Number.MAX_SAFE_INTEGER + 1, -1n, null]) {
    assert.throws(() => verifyBaseRpcChainId("base", chainId));
  }
});

test("rejects unsupported expected networks", () => {
  assert.throws(() => verifyBaseRpcChainId("ethereum", "0x1"), /Unsupported Base network/);
});
