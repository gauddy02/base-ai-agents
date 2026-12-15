import test from "node:test";
import assert from "node:assert/strict";
import { decodeUsdcTransferReceipt } from "../src/erc20-receipts.js";

const token = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const otherToken = "0x1111111111111111111111111111111111111111";
const from = "0x2222222222222222222222222222222222222222";
const to = "0x3333333333333333333333333333333333333333";
const txHash = `0x${"a".repeat(64)}`;
const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

function topic(address) {
  return `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;
}

function transferLog(address = token, amount = 2_500_000n) {
  return {
    address,
    topics: [transferTopic, topic(from), topic(to)],
    data: `0x${amount.toString(16).padStart(64, "0")}`,
  };
}

function receipt(overrides = {}) {
  return {
    status: "0x1",
    transactionHash: txHash,
    logs: [transferLog()],
    ...overrides,
  };
}

test("decodes only Base Sepolia USDC transfers from a successful receipt", () => {
  const result = decodeUsdcTransferReceipt(
    receipt({ logs: [transferLog(otherToken), transferLog()] }),
    "sepolia",
  );

  assert.deepEqual(result, {
    transactionHash: txHash,
    network: "base-sepolia",
    contractAddress: token.toLowerCase(),
    transfers: [{
      contractAddress: token.toLowerCase(),
      from,
      to,
      amountAtomic: 2_500_000n,
      amount: "2.5",
    }],
  });
});

test("accepts numeric successful receipt status and returns empty transfers", () => {
  const result = decodeUsdcTransferReceipt(receipt({ status: 1, logs: [] }), 8453);
  assert.equal(result.network, "base-mainnet");
  assert.deepEqual(result.transfers, []);
});

test("ignores non-USDC logs and preserves exact micro-USDC values", () => {
  const result = decodeUsdcTransferReceipt(
    receipt({ logs: [transferLog(token, 1n), transferLog(otherToken, 99n)] }),
    "base-sepolia",
  );
  assert.equal(result.transfers.length, 1);
  assert.equal(result.transfers[0].amountAtomic, 1n);
  assert.equal(result.transfers[0].amount, "0.000001");
});

test("rejects failed or missing receipt status", () => {
  assert.throws(() => decodeUsdcTransferReceipt(receipt({ status: "0x0" }), "sepolia"), /successful status/);
  assert.throws(() => decodeUsdcTransferReceipt(receipt({ status: undefined }), "sepolia"), /successful status/);
});

test("rejects malformed receipts and transaction hashes", () => {
  assert.throws(() => decodeUsdcTransferReceipt(null, "sepolia"), /receipt must be an object/);
  assert.throws(() => decodeUsdcTransferReceipt(receipt({ transactionHash: "0x1234" }), "sepolia"), /transaction hash/);
  assert.throws(() => decodeUsdcTransferReceipt(receipt({ logs: null }), "sepolia"), /logs must be an array/);
});

test("rejects unsupported Base network identifiers", () => {
  assert.throws(() => decodeUsdcTransferReceipt(receipt(), "ethereum"), /Unsupported Base network/);
});

test("rejects malformed logs emitted by the selected USDC contract", () => {
  assert.throws(
    () => decodeUsdcTransferReceipt(receipt({ logs: [{ address: token, topics: [], data: "0x" }] }), "sepolia"),
    /three topics/,
  );
});
