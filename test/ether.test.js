import test from "node:test";
import assert from "node:assert/strict";
import { formatEther, parseEther } from "../src/ether.js";

test("parses whole and fractional ETH amounts exactly", () => {
  assert.equal(parseEther("1"), 1000000000000000000n);
  assert.equal(parseEther("0.1"), 100000000000000000n);
  assert.equal(parseEther("0.000000000000000001"), 1n);
  assert.equal(parseEther("1.000000000000000001"), 1000000000000000001n);
});

test("formats wei values without losing precision", () => {
  assert.equal(formatEther(1000000000000000000n), "1");
  assert.equal(formatEther("100000000000000000"), "0.1");
  assert.equal(formatEther(1n), "0.000000000000000001");
  assert.equal(formatEther(1000000000000000001n), "1.000000000000000001");
  assert.equal(formatEther(0n), "0");
});

test("trims insignificant fractional zeroes", () => {
  assert.equal(parseEther("2.500000000000000000"), 2500000000000000000n);
  assert.equal(formatEther(2500000000000000000n), "2.5");
});

test("rejects unsafe numeric inputs and malformed decimal strings", () => {
  for (const value of [1, 0.1, Number.MAX_SAFE_INTEGER + 1, "", "  ", "-1", "+1", "1e-3", ".5", "01", "1."]) {
    assert.throws(() => parseEther(value));
  }
});

test("rejects amounts with more than 18 decimal places", () => {
  assert.throws(() => parseEther("0.0000000000000000001"), /18 decimal places/);
});

test("rejects invalid wei values", () => {
  for (const value of [-1n, -1, "-1", "1.0", "01", "not-a-number", null]) {
    assert.throws(() => formatEther(value));
  }
});
