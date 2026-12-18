import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaseReceiptFees } from "../src/transaction-fees.js";

test("calculates execution and L1 data fees from hexadecimal Base receipt fields", () => {
  const result = calculateBaseReceiptFees({
    gasUsed: "0x5208",
    effectiveGasPrice: "0x3b9aca00",
    l1Fee: "0x989680",
  });
  assert.equal(result.gasUsed, 21000n);
  assert.equal(result.effectiveGasPriceWei, 1_000_000_000n);
  assert.equal(result.executionFeeWei, 21_000_000_000_000n);
  assert.equal(result.l1FeeWei, 10_000_000n);
  assert.equal(result.totalFeeWei, 21_000_010_000_000n);
});

test("accepts decimal integer strings and BigInt receipt values", () => {
  const result = calculateBaseReceiptFees({
    gasUsed: 21000n,
    effectiveGasPrice: "2000000000",
    l1Fee: 5n,
  });
  assert.equal(result.executionFeeWei, 42_000_000_000_000n);
  assert.equal(result.totalFeeWei, 42_000_000_000_005n);
});

test("does not treat a missing L1 fee as zero", () => {
  const result = calculateBaseReceiptFees({
    gasUsed: "0x1",
    effectiveGasPrice: "0x2",
  });
  assert.equal(result.executionFeeWei, 2n);
  assert.equal(result.l1FeeWei, null);
  assert.equal(result.totalFeeWei, null);
});

test("calculates fees for a failed transaction receipt too", () => {
  const result = calculateBaseReceiptFees({
    status: "0x0",
    gasUsed: "0x10",
    effectiveGasPrice: "0x3",
    l1Fee: "0x4",
  });
  assert.equal(result.totalFeeWei, 52n);
});

test("rejects malformed receipts and non-canonical quantities", () => {
  assert.throws(() => calculateBaseReceiptFees(null), /receipt must be an object/);
  assert.throws(() => calculateBaseReceiptFees({
    gasUsed: "01",
    effectiveGasPrice: "0x1",
  }), /canonical/);
  assert.throws(() => calculateBaseReceiptFees({
    gasUsed: "-1",
    effectiveGasPrice: "0x1",
  }), /canonical/);
  assert.throws(() => calculateBaseReceiptFees({
    gasUsed: "0x1",
    effectiveGasPrice: 1,
  }), /BigInt or an integer string/);
  assert.throws(() => calculateBaseReceiptFees({
    gasUsed: "0x1",
    effectiveGasPrice: "0x1",
    l1Fee: "-1",
  }), /canonical/);
});
