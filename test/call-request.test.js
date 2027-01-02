import test from "node:test";
import assert from "node:assert/strict";
import { buildBaseCallRequest } from "../src/call-request.js";

const to = "0x1111111111111111111111111111111111111111";
const data = "0x70a082310000000000000000000000002222222222222222222222222222222222222222";

test("builds an eth_call request at latest", () => {
  assert.deepEqual(buildBaseCallRequest(to, data), {
    jsonrpc: "2.0", id: 1, method: "eth_call",
    params: [{ to, data }, "latest"],
  });
});

test("normalizes address and calldata casing", () => {
  const result = buildBaseCallRequest(to.toUpperCase().replace("0X", "0x"), data.toUpperCase().replace("0X", "0x"));
  assert.equal(result.params[0].to, to);
  assert.equal(result.params[0].data, data);
});

test("accepts empty calldata and custom request IDs", () => {
  assert.equal(buildBaseCallRequest(to, "0x", "pending", "read-1").params[0].data, "0x");
  assert.equal(buildBaseCallRequest(to, "0x", "pending", "read-1").id, "read-1");
});

test("normalizes decimal and hexadecimal block quantities", () => {
  assert.equal(buildBaseCallRequest(to, data, "8453").params[1], "0x2105");
  assert.equal(buildBaseCallRequest(to, data, "0x0a").params[1], "0xa");
});

test("accepts supported block tags", () => {
  for (const tag of ["latest", "pending", "safe", "finalized", "earliest"]) {
    assert.equal(buildBaseCallRequest(to, data, tag).params[1], tag);
  }
});

test("rejects invalid destination, calldata, and block", () => {
  assert.throws(() => buildBaseCallRequest("0x123", data), TypeError);
  assert.throws(() => buildBaseCallRequest(to, "0x1"), TypeError);
  assert.throws(() => buildBaseCallRequest(to, "0xzz"), TypeError);
  assert.throws(() => buildBaseCallRequest(to, data, "latest "), TypeError);
});

test("rejects invalid request IDs", () => {
  assert.throws(() => buildBaseCallRequest(to, data, "latest", ""), TypeError);
  assert.throws(() => buildBaseCallRequest(to, data, "latest", 1.2), TypeError);
});
