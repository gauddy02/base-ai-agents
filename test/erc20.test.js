import test from "node:test";
import assert from "node:assert/strict";
import { encodeUsdcTransferData } from "../src/erc20.js";

const recipient = "0x1111111111111111111111111111111111111111";

test("encodes the ERC-20 transfer selector and ABI-padded recipient", () => {
  const data = encodeUsdcTransferData(recipient, "1");
  assert.equal(data.slice(0, 10), "0xa9059cbb");
  assert.equal(data.slice(10, 74), recipient.slice(2).toLowerCase().padStart(64, "0"));
  assert.equal(data.length, 2 + 8 + 64 + 64);
});

test("encodes six-decimal USDC amounts exactly", () => {
  const oneMicro = encodeUsdcTransferData(recipient, "0.000001");
  const oneAndQuarter = encodeUsdcTransferData(recipient, "1.25");
  assert.equal(BigInt("0x" + oneMicro.slice(-64)), 1n);
  assert.equal(BigInt("0x" + oneAndQuarter.slice(-64)), 1250000n);
});

test("normalizes recipient address casing in calldata", () => {
  const mixedCase = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  const data = encodeUsdcTransferData(mixedCase, "2");
  assert.equal(data.slice(10, 74), mixedCase.slice(2).toLowerCase().padStart(64, "0"));
});

test("rejects invalid recipients and malformed USDC amounts", () => {
  assert.throws(() => encodeUsdcTransferData("0x1234", "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcTransferData(null, "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcTransferData(recipient, "-1"));
  assert.throws(() => encodeUsdcTransferData(recipient, "1.0000001"));
});

test("rejects values that exceed uint256", () => {
  const tooLarge = "1" + "0".repeat(72);
  assert.throws(() => encodeUsdcTransferData(recipient, tooLarge), /uint256 limit/);
});
