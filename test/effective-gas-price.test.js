import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaseEffectiveGasPrice } from "../src/effective-gas-price.js";

test("applies the full priority fee when the max fee has headroom", () => {
  const result = calculateBaseEffectiveGasPrice({
    baseFeePerGas: "100",
    maxFeePerGas: "150",
    maxPriorityFeePerGas: "20",
  });
  assert.equal(result.effectiveGasPriceWei, 120n);
  assert.equal(result.effectivePriorityFeePerGasWei, 20n);
});

test("caps the effective price at maxFeePerGas", () => {
  const result = calculateBaseEffectiveGasPrice({
    baseFeePerGas: 100n,
    maxFeePerGas: 110n,
    maxPriorityFeePerGas: 30n,
  });
  assert.equal(result.effectiveGasPriceWei, 110n);
  assert.equal(result.effectivePriorityFeePerGasWei, 10n);
});

test("supports a zero priority fee and a max fee equal to base fee", () => {
  assert.equal(calculateBaseEffectiveGasPrice({
    baseFeePerGas: 100n,
    maxFeePerGas: 100n,
  }).effectiveGasPriceWei, 100n);
});

test("rejects an underpriced transaction and priority fee above max fee", () => {
  assert.throws(() => calculateBaseEffectiveGasPrice({
    baseFeePerGas: 101n,
    maxFeePerGas: 100n,
  }), /below the current base fee/);
  assert.throws(() => calculateBaseEffectiveGasPrice({
    baseFeePerGas: 1n,
    maxFeePerGas: 2n,
    maxPriorityFeePerGas: 3n,
  }), /cannot exceed/);
});

test("rejects negative, fractional, unsafe-number, and malformed inputs", () => {
  for (const value of [-1n, "-1", "1.2", 100, "01", null]) {
    assert.throws(() => calculateBaseEffectiveGasPrice({
      baseFeePerGas: value,
      maxFeePerGas: 200n,
    }));
  }
});
