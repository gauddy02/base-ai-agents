import test from "node:test";
import assert from "node:assert/strict";
import { buildBaseFeeHistoryRequest } from "../src/fee-history-request.js";

test("builds a fee-history request with canonical hexadecimal block count", () => {
  assert.deepEqual(buildBaseFeeHistoryRequest(20, "latest", [10, 50, 90]), {
    jsonrpc: "2.0",
    id: 1,
    method: "eth_feeHistory",
    params: ["0x14", "latest", [10, 50, 90]],
  });
});

test("accepts BigInt and canonical decimal or hexadecimal quantities", () => {
  assert.equal(buildBaseFeeHistoryRequest(16n, 100).params[0], "0x10");
  assert.equal(buildBaseFeeHistoryRequest("0x20", "0x64").params[1], "0x64");
  assert.equal(buildBaseFeeHistoryRequest("32", 100n).params[0], "0x20");
});

test("supports empty reward percentiles and copies the supplied array", () => {
  const percentiles = [25, 75];
  const request = buildBaseFeeHistoryRequest(5, "safe", percentiles);
  assert.deepEqual(request.params[2], [25, 75]);
  assert.notEqual(request.params[2], percentiles);
});

test("rejects invalid block counts and newest block values", () => {
  for (const count of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, "0", "01", "0x00", null]) {
    assert.throws(() => buildBaseFeeHistoryRequest(count));
  }
  for (const block of ["earliest", "0x01", "-1", -1, 1.2, null]) {
    assert.throws(() => buildBaseFeeHistoryRequest(5, block));
  }
});

test("rejects invalid or unsorted reward percentiles", () => {
  for (const values of [[-1], [101], [NaN], ["50"], [80, 20], null]) {
    assert.throws(() => buildBaseFeeHistoryRequest(5, "latest", values));
  }
});
