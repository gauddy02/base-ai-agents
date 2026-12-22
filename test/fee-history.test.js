import test from "node:test";
import assert from "node:assert/strict";
import { summarizeBaseFeeHistory } from "../src/fee-history.js";

test("summarizes Base fee history using exact wei values", () => {
  const result = summarizeBaseFeeHistory({
    baseFeePerGas: ["0x64", "0xc8", "0x96"],
    gasUsedRatio: [0.5, 0.75],
  });
  assert.equal(result.blockCount, 2);
  assert.equal(result.latestBaseFeeWei, 150n);
  assert.equal(result.minBaseFeeWei, 100n);
  assert.equal(result.maxBaseFeeWei, 200n);
  assert.equal(result.averageGasUsedRatio, 0.625);
});

test("supports zero base fees and empty usage ratio values", () => {
  const result = summarizeBaseFeeHistory({
    baseFeePerGas: ["0x0", "0x0"],
    gasUsedRatio: [0],
  });
  assert.equal(result.latestBaseFeeWei, 0n);
  assert.equal(result.averageGasUsedRatio, 0);
});

test("rejects missing or mismatched arrays", () => {
  assert.throws(() => summarizeBaseFeeHistory(null), /must be an object/);
  assert.throws(() => summarizeBaseFeeHistory({ baseFeePerGas: ["0x1"] }), /at least two/);
  assert.throws(() => summarizeBaseFeeHistory({
    baseFeePerGas: ["0x1", "0x2"], gasUsedRatio: [],
  }), /one entry per returned block/);
});

test("rejects malformed fee quantities and gas ratios", () => {
  assert.throws(() => summarizeBaseFeeHistory({
    baseFeePerGas: ["01", "0x2"], gasUsedRatio: [0.5],
  }), /canonical hexadecimal/);
  for (const ratio of [-0.1, 1.1, NaN, "0.5"]) {
    assert.throws(() => summarizeBaseFeeHistory({
      baseFeePerGas: ["0x1", "0x2"], gasUsedRatio: [ratio],
    }), /between 0 and 1/);
  }
});
