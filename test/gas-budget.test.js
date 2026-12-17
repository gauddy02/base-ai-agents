import test from "node:test";
import assert from "node:assert/strict";
import { calculateBaseTransactionBudget } from "../src/gas-budget.js";

test("calculates the maximum execution fee with exact integer arithmetic", () => {
  const budget = calculateBaseTransactionBudget({
    gasLimit: 21000n,
    maxFeePerGas: 3000000000n,
    maxPriorityFeePerGas: 1000000000n,
  });
  assert.equal(budget.maxExecutionFeeWei, 63000000000000n);
  assert.equal(budget.maxTotalCostWei, 63000000000000n);
});

test("includes native ETH value in the maximum transaction budget", () => {
  const budget = calculateBaseTransactionBudget({
    gasLimit: "21000",
    maxFeePerGas: "3000000000",
    maxPriorityFeePerGas: "1000000000",
    valueWei: "100000000000000000",
  });
  assert.equal(budget.maxExecutionFeeWei, 63000000000000n);
  assert.equal(budget.maxTotalCostWei, 100630000000000000n);
});

test("defaults optional priority fee and value to zero", () => {
  const budget = calculateBaseTransactionBudget({
    gasLimit: 1n,
    maxFeePerGas: 2n,
  });
  assert.equal(budget.maxPriorityFeePerGas, 0n);
  assert.equal(budget.valueWei, 0n);
  assert.equal(budget.maxTotalCostWei, 2n);
});

test("rejects zero gas limit and priority fee above max fee", () => {
  assert.throws(
    () => calculateBaseTransactionBudget({ gasLimit: 0n, maxFeePerGas: 1n }),
    /greater than zero/,
  );
  assert.throws(
    () => calculateBaseTransactionBudget({
      gasLimit: 1n,
      maxFeePerGas: 1n,
      maxPriorityFeePerGas: 2n,
    }),
    /cannot exceed/,
  );
});

test("rejects negative, fractional, unsafe-number, and malformed inputs", () => {
  for (const gasLimit of [-1n, "-1", "1.5", 21000, "01", null]) {
    assert.throws(() => calculateBaseTransactionBudget({
      gasLimit,
      maxFeePerGas: 1n,
    }));
  }
  assert.throws(() => calculateBaseTransactionBudget({
    gasLimit: 1n,
    maxFeePerGas: -1n,
  }));
  assert.throws(() => calculateBaseTransactionBudget({
    gasLimit: 1n,
    maxFeePerGas: 1n,
    valueWei: "1e18",
  }));
});
