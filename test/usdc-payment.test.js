import test from "node:test";
import assert from "node:assert/strict";
import { matchUsdcPayment } from "../src/usdc-payment.js";

const token = "0x036CbD53842c5426634e7929541eC2318f3dCF7e".toLowerCase();
const from = "0x1111111111111111111111111111111111111111";
const to = "0x2222222222222222222222222222222222222222";
const txHash = `0x${"b".repeat(64)}`;

function makeTransfer(overrides = {}) {
  return {
    contractAddress: token,
    from,
    to,
    amountAtomic: 1_250_000n,
    amount: "1.25",
    ...overrides,
  };
}

function makeReceipt(transfers = [makeTransfer()], overrides = {}) {
  return {
    transactionHash: txHash,
    network: "base-sepolia",
    contractAddress: token,
    transfers,
    ...overrides,
  };
}

test("matches the exact Base Sepolia USDC payment", () => {
  const result = matchUsdcPayment(makeReceipt(), { from, to, amount: "1.25" });
  assert.equal(result.transactionHash, txHash);
  assert.equal(result.network, "base-sepolia");
  assert.equal(result.transfer.amountAtomic, 1_250_000n);
});

test("allows sender to be omitted while requiring recipient and exact amount", () => {
  const result = matchUsdcPayment(makeReceipt(), { to, amount: "1.250000" });
  assert.equal(result.transfer.to, to);
});

test("matches one micro-USDC exactly and normalizes address casing", () => {
  const transfer = makeTransfer({
    from: from.toUpperCase().replace("0X", "0x"),
    to: to.toUpperCase().replace("0X", "0x"),
    amountAtomic: 1n,
  });
  const result = matchUsdcPayment(makeReceipt([transfer]), { from, to, amount: "0.000001" });
  assert.equal(result.transfer.amountAtomic, 1n);
});

test("rejects an amount, recipient, or sender mismatch", () => {
  assert.throws(() => matchUsdcPayment(makeReceipt(), { from, to, amount: "1.250001" }), /No USDC transfer matches/);
  assert.throws(() => matchUsdcPayment(makeReceipt(), { from, to: from, amount: "1.25" }), /No USDC transfer matches/);
  assert.throws(() => matchUsdcPayment(makeReceipt(), { from: to, to, amount: "1.25" }), /No USDC transfer matches/);
});

test("rejects a receipt whose token address does not match its Base network", () => {
  assert.throws(
    () => matchUsdcPayment(makeReceipt([], { contractAddress: "0x1111111111111111111111111111111111111111" }), { to, amount: "1.25" }),
    /does not match/,
  );
});

test("rejects ambiguous duplicate matching transfers", () => {
  assert.throws(
    () => matchUsdcPayment(makeReceipt([makeTransfer(), makeTransfer()]), { from, to, amount: "1.25" }),
    /Multiple USDC transfers/,
  );
});

test("rejects malformed input and unsupported networks", () => {
  assert.throws(() => matchUsdcPayment(null, { to, amount: "1.25" }), /receipt must be an object/);
  assert.throws(() => matchUsdcPayment(makeReceipt(), null), /Expected payment details/);
  assert.throws(() => matchUsdcPayment(makeReceipt([], { network: "ethereum" }), { to, amount: "1.25" }), /Unsupported Base network/);
  assert.throws(() => matchUsdcPayment(makeReceipt(), { to: "0x1234", amount: "1.25" }), /valid 20-byte/);
  assert.throws(() => matchUsdcPayment(makeReceipt(), { to, amount: "-1" }), /non-negative/);
});

test("rejects non-BigInt transfer amounts rather than coercing untrusted values", () => {
  const transfer = makeTransfer({ amountAtomic: "1250000" });
  assert.throws(() => matchUsdcPayment(makeReceipt([transfer]), { from, to, amount: "1.25" }), /No USDC transfer matches/);
});
