import test from "node:test";
import assert from "node:assert/strict";
import {
  encodeUsdcApproveData,
  encodeUsdcTransferData,
  encodeUsdcTransferFromData,
} from "../src/erc20.js";

const recipient = "0x1111111111111111111111111111111111111111";
const spender = "0x2222222222222222222222222222222222222222";
const owner = "0x3333333333333333333333333333333333333333";

test("encodes the ERC-20 transfer selector and ABI-padded recipient", () => {
  const data = encodeUsdcTransferData(recipient, "1");
  assert.equal(data.slice(0, 10), "0xa9059cbb");
  assert.equal(data.slice(10, 74), recipient.slice(2).toLowerCase().padStart(64, "0"));
  assert.equal(data.length, 2 + 8 + 64 + 64);
});

test("encodes six-decimal USDC transfer amounts exactly", () => {
  const oneMicro = encodeUsdcTransferData(recipient, "0.000001");
  const oneAndQuarter = encodeUsdcTransferData(recipient, "1.25");
  assert.equal(BigInt("0x" + oneMicro.slice(-64)), 1n);
  assert.equal(BigInt("0x" + oneAndQuarter.slice(-64)), 1250000n);
});

test("normalizes recipient address casing in transfer calldata", () => {
  const mixedCase = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  const data = encodeUsdcTransferData(mixedCase, "2");
  assert.equal(data.slice(10, 74), mixedCase.slice(2).toLowerCase().padStart(64, "0"));
});

test("rejects invalid transfer recipients and malformed USDC amounts", () => {
  assert.throws(() => encodeUsdcTransferData("0x1234", "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcTransferData(null, "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcTransferData(recipient, "-1"));
  assert.throws(() => encodeUsdcTransferData(recipient, "1.0000001"));
});

test("rejects transfer values that exceed uint256", () => {
  const tooLarge = "1" + "0".repeat(72);
  assert.throws(() => encodeUsdcTransferData(recipient, tooLarge), /uint256 limit/);
});

test("encodes the ERC-20 approve selector and ABI-padded spender", () => {
  const data = encodeUsdcApproveData(spender, "1");
  assert.equal(data.slice(0, 10), "0x095ea7b3");
  assert.equal(data.slice(10, 74), spender.slice(2).toLowerCase().padStart(64, "0"));
  assert.equal(data.length, 2 + 8 + 64 + 64);
});

test("encodes exact six-decimal approval amounts including zero", () => {
  const oneMicro = encodeUsdcApproveData(spender, "0.000001");
  const oneAndQuarter = encodeUsdcApproveData(spender, "1.25");
  const zero = encodeUsdcApproveData(spender, "0");
  assert.equal(BigInt("0x" + oneMicro.slice(-64)), 1n);
  assert.equal(BigInt("0x" + oneAndQuarter.slice(-64)), 1250000n);
  assert.equal(BigInt("0x" + zero.slice(-64)), 0n);
});

test("normalizes spender address casing in approval calldata", () => {
  const mixedCase = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  const data = encodeUsdcApproveData(mixedCase, "2");
  assert.equal(data.slice(10, 74), mixedCase.slice(2).toLowerCase().padStart(64, "0"));
});

test("rejects invalid approval spenders and malformed USDC amounts", () => {
  assert.throws(() => encodeUsdcApproveData("0x1234", "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcApproveData(null, "1"), /20-byte EVM address/);
  assert.throws(() => encodeUsdcApproveData(spender, "-1"));
  assert.throws(() => encodeUsdcApproveData(spender, "1.0000001"));
});

test("rejects approval values that exceed uint256", () => {
  const tooLarge = "1" + "0".repeat(72);
  assert.throws(() => encodeUsdcApproveData(spender, tooLarge), /uint256 limit/);
});

test("encodes transferFrom selector and both ABI-padded addresses", () => {
  const data = encodeUsdcTransferFromData(owner, recipient, "1");
  assert.equal(data.slice(0, 10), "0x23b872dd");
  assert.equal(data.slice(10, 74), owner.slice(2).padStart(64, "0"));
  assert.equal(data.slice(74, 138), recipient.slice(2).padStart(64, "0"));
  assert.equal(data.length, 2 + 8 + 64 * 3);
});

test("encodes transferFrom USDC amounts exactly, including one micro-USDC", () => {
  const data = encodeUsdcTransferFromData(owner, recipient, "0.000001");
  assert.equal(BigInt("0x" + data.slice(-64)), 1n);
  assert.equal(BigInt("0x" + encodeUsdcTransferFromData(owner, recipient, "1.25").slice(-64)), 1250000n);
});

test("normalizes owner and recipient casing in transferFrom calldata", () => {
  const mixedOwner = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  const mixedRecipient = "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB";
  const data = encodeUsdcTransferFromData(mixedOwner, mixedRecipient, "2");
  assert.equal(data.slice(10, 74), mixedOwner.slice(2).toLowerCase().padStart(64, "0"));
  assert.equal(data.slice(74, 138), mixedRecipient.slice(2).toLowerCase().padStart(64, "0"));
});

test("rejects invalid transferFrom addresses and malformed USDC amounts", () => {
  assert.throws(() => encodeUsdcTransferFromData("0x1234", recipient, "1"), /Owner.*20-byte/);
  assert.throws(() => encodeUsdcTransferFromData(owner, null, "1"), /Recipient.*20-byte/);
  assert.throws(() => encodeUsdcTransferFromData(owner, recipient, "-1"));
  assert.throws(() => encodeUsdcTransferFromData(owner, recipient, "1.0000001"));
});

test("rejects transferFrom values that exceed uint256", () => {
  const tooLarge = "1" + "0".repeat(72);
  assert.throws(() => encodeUsdcTransferFromData(owner, recipient, tooLarge), /uint256 limit/);
});
