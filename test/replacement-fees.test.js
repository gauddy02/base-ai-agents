import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaseReplacementFees } from "../src/replacement-fees.js";

test("bumps both EIP-1559 fee caps by the default ten percent", () => {
  const result = calculateBaseReplacementFees({
    previousMaxFeePerGas: "100",
    previousMaxPriorityFeePerGas: "20",
  });
  assert.equal(result.maxFeePerGas, 110n);
  assert.equal(result.maxPriorityFeePerGas, 22n);
  assert.equal(result.bumpPercent, 10);
});

test("rounds fractional wei increases upward", () => {
  const result = calculateBaseReplacementFees({
    previousMaxFeePerGas: 1n,
    previousMaxPriorityFeePerGas: 1n,
    bumpPercent: 1,
  });
  assert.equal(result.maxFeePerGas, 2n);
  assert.equal(result.maxPriorityFeePerGas, 2n);
});

test("supports custom bump percentages and zero previous priority fee", () => {
  const result = calculateBaseReplacementFees({
    previousMaxFeePerGas: 1000n,
    previousMaxPriorityFeePerGas: 0n,
    bumpPercent: 25,
  });
  assert.equal(result.maxFeePerGas, 1250n);
  assert.equal(result.maxPriorityFeePerGas, 0n);
});

test("rejects priority fee greater than max fee", () => {
  assert.throws(() => calculateBaseReplacementFees({
    previousMaxFeePerGas: 10n,
    previousMaxPriorityFeePerGas: 11n,
  }), /cannot exceed/);
});

test("rejects invalid percentages and malformed fee values", () => {
  for (const bumpPercent of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, "10"]) {
    assert.throws(() => calculateBaseReplacementFees({
      previousMaxFeePerGas: 10n,
      previousMaxPriorityFeePerGas: 1n,
      bumpPercent,
    }));
  }
  for (const value of [-1n, "-1", "1.2", 10, "01", null]) {
    assert.throws(() => calculateBaseReplacementFees({
      previousMaxFeePerGas: value,
      previousMaxPriorityFeePerGas: 1n,
    }));
  }
});
