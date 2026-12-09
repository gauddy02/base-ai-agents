import test from "node:test";
import assert from "node:assert/strict";
import { encodeUsdcBalanceOfCallData } from "../src/erc20.js";

const account = "0x1111111111111111111111111111111111111111";

test("encodes balanceOf(address) calldata with the ERC-20 selector", () => {
  const expectedWord = account.slice(2).padStart(64, "0");
  assert.equal(
    encodeUsdcBalanceOfCallData(account),
    `0x70a08231${expectedWord}`,
  );
});

test("normalizes the account address to lowercase", () => {
  const mixedCase = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  assert.equal(
    encodeUsdcBalanceOfCallData(mixedCase),
    `0x70a08231${mixedCase.slice(2).toLowerCase().padStart(64, "0")}`,
  );
});

test("rejects malformed balanceOf account addresses", () => {
  for (const value of ["", "0x1234", null, 42]) {
    assert.throws(() => encodeUsdcBalanceOfCallData(value), /valid 20-byte EVM address/);
  }
});
