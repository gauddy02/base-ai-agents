import test from "node:test";
import assert from "node:assert/strict";
import { buildBaseTransactionReceiptRequest } from "../src/transaction-receipt-request.js";

const HASH = `0x${"a".repeat(64)}`;

test("builds an eth_getTransactionReceipt request with the default ID", () => {
  assert.deepEqual(buildBaseTransactionReceiptRequest(HASH), {
    jsonrpc: "2.0",
    id: 1,
    method: "eth_getTransactionReceipt",
    params: [HASH],
  });
});

test("preserves a caller-supplied string or integer request ID", () => {
  assert.equal(buildBaseTransactionReceiptRequest(HASH, "receipt-7").id, "receipt-7");
  assert.equal(buildBaseTransactionReceiptRequest(HASH, 42).id, 42);
});

test("normalizes uppercase transaction hash digits", () => {
  const hash = `0x${"AB".repeat(32)}`;
  assert.equal(buildBaseTransactionReceiptRequest(hash).params[0], hash.toLowerCase());
});

test("rejects malformed transaction hashes", () => {
  for (const hash of [null, 123, "", "0x1234", `0x${"a".repeat(63)}`, `0x${"g".repeat(64)}`, `0X${"a".repeat(64)}`]) {
    assert.throws(() => buildBaseTransactionReceiptRequest(hash), /32-byte hexadecimal/);
  }
});

test("rejects invalid JSON-RPC IDs", () => {
  for (const id of ["", null, 1.5, Number.MAX_SAFE_INTEGER + 1, {}, true]) {
    assert.throws(() => buildBaseTransactionReceiptRequest(HASH, id), /non-empty string or safe integer/);
  }
});
