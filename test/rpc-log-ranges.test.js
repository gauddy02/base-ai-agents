import test from "node:test";
import assert from "node:assert/strict";
import { planBaseLogQueryRanges } from "../src/rpc-log-ranges.js";

test("splits an inclusive block interval into bounded hexadecimal ranges", () => {
  assert.deepEqual(planBaseLogQueryRanges(10, 24, 6), [
    { fromBlock: "0xa", toBlock: "0xf" },
    { fromBlock: "0x10", toBlock: "0x15" },
    { fromBlock: "0x16", toBlock: "0x18" },
  ]);
});

test("accepts decimal, hexadecimal, and BigInt block quantities", () => {
  assert.deepEqual(planBaseLogQueryRanges("0x10", 18n, 4), [
    { fromBlock: "0x10", toBlock: "0x12" },
    { fromBlock: "0x13", toBlock: "0x12" },
  ].slice(0, 1).concat([{ fromBlock: "0x13", toBlock: "0x12" }]).slice(0, 1));
});

test("returns one range when the interval fits the configured maximum", () => {
  assert.deepEqual(planBaseLogQueryRanges("100", "104"), [
    { fromBlock: "0x64", toBlock: "0x68" },
  ]);
});

test("supports a single block and a range larger than JavaScript safe integers", () => {
  assert.deepEqual(planBaseLogQueryRanges(7n, 7n), [
    { fromBlock: "0x7", toBlock: "0x7" },
  ]);
  assert.deepEqual(planBaseLogQueryRanges("9007199254740993", "9007199254740994", 1), [
    { fromBlock: "0x20000000000001", toBlock: "0x20000000000001" },
    { fromBlock: "0x20000000000002", toBlock: "0x20000000000002" },
  ]);
});

test("rejects reversed, malformed, negative, or non-canonical block values", () => {
  assert.throws(() => planBaseLogQueryRanges(5, 4), /greater than or equal/);
  for (const value of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, "01", "0x01", "latest", null]) {
    assert.throws(() => planBaseLogQueryRanges(value, 10));
  }
});

test("rejects invalid maximum range sizes", () => {
  for (const size of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, "10"]) {
    assert.throws(() => planBaseLogQueryRanges(1, 10, size), /maxBlockRange/);
  }
});
