import test from "node:test";
import assert from "node:assert/strict";
import { classifyBaseRpcError } from "../src/rpc-errors.js";

test("classifies HTTP rate limits as retryable", () => {
  assert.deepEqual(classifyBaseRpcError({ status: 429, message: "Too many requests" }), {
    kind: "rate-limit",
    retryable: true,
    code: null,
    status: 429,
    message: "Too many requests",
  });
});

test("classifies transient HTTP statuses as retryable", () => {
  for (const status of [408, 425, 500, 502, 503, 504]) {
    assert.equal(classifyBaseRpcError({ response: { status } }).retryable, true);
  }
});

test("does not retry ordinary client HTTP errors", () => {
  for (const status of [400, 401, 403, 404, 422]) {
    const result = classifyBaseRpcError({ statusCode: status });
    assert.equal(result.kind, "http");
    assert.equal(result.retryable, false);
  }
});

test("recognizes common transient network errors", () => {
  for (const code of ["ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_SOCKET"]) {
    assert.equal(classifyBaseRpcError({ code }).retryable, true);
  }
});

test("recognizes the JSON-RPC server-defined limit error", () => {
  assert.equal(classifyBaseRpcError({ code: -32005 }).kind, "rate-limit");
  assert.equal(classifyBaseRpcError({ code: -32005 }).retryable, true);
});

test("does not retry standard JSON-RPC request errors", () => {
  for (const code of [-32700, -32600, -32601, -32602, -32603]) {
    const result = classifyBaseRpcError({ code, message: "RPC error" });
    assert.equal(result.kind, "rpc");
    assert.equal(result.retryable, false);
    assert.equal(result.code, code);
  }
});

test("handles unknown and non-object errors conservatively", () => {
  assert.equal(classifyBaseRpcError(new Error("unexpected")).retryable, false);
  assert.equal(classifyBaseRpcError("offline").kind, "unknown");
});
