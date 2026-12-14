import test from "node:test";
import assert from "node:assert/strict";
import { decodeUsdcAllowanceResult } from "../src/erc20.js";

test("decodes a USDC allowance into exact atomic and decimal amounts", () => {
  const result = `0x${(1234567n).toString(16).padStart(64, "0")}`;
  assert.deepEqual(decodeUsdcAllowanceResult(result), {
    amountAtomic: 1234567n,
    amount: "1.234567",
  });
});

test("decodes a zero allowance", () => {
  assert.deepEqual(decodeUsdcAllowanceResult(`0x${"0".repeat(64)}`), {
    amountAtomic: 0n,
    amount: "0",
  });
});

test("decodes the maximum uint256 allowance without precision loss", () => {
  const max = (1n << 256n) - 1n;
  const result = `0x${max.toString(16).padStart(64, "0")}`;
  const decoded = decodeUsdcAllowanceResult(result);
  assert.equal(decoded.amountAtomic, max);
  assert.equal(BigInt(decoded.amountAtomic), max);
});

test("rejects malformed eth_call allowance results", () => {
  for (const value of ["0x", "0x1234", "1234", null, 123]) {
    assert.throws(
      () => decodeUsdcAllowanceResult(value),
      /32-byte hex uint256/,
    );
  }
});
