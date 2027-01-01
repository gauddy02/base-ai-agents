import test from "node:test";
import assert from "node:assert/strict";
import { buildBaseBalanceRequest } from "../src/balance-request.js";

const address = "0x1111111111111111111111111111111111111111";

test("builds a latest balance request", () => {
  assert.deepEqual(buildBaseBalanceRequest(address), {
    jsonrpc: "2.0", id: 1, method: "eth_getBalance",
    params: [address, "latest"],
  });
});

test("normalizes address and decimal block number", () => {
  assert.deepEqual(buildBaseBalanceRequest(address.toUpperCase().replace("0X", "0x"), "8453", "balance-1").params,
    [address, "0x2105"]);
});

test("accepts supported block tags", () => {
  assert.equal(buildBaseBalanceRequest(address, "safe").params[1], "safe");
});

test("normalizes hexadecimal block quantities", () => {
  assert.equal(buildBaseBalanceRequest(address, "0x00a").params[1], "0xa");
});

test("rejects malformed addresses and block identifiers", () => {
  assert.throws(() => buildBaseBalanceRequest("0x123"), TypeError);
  assert.throws(() => buildBaseBalanceRequest(address, "0x01"), TypeError);
  assert.throws(() => buildBaseBalanceRequest(address, "latest " ), TypeError);
});

test("rejects invalid request IDs", () => {
  assert.throws(() => buildBaseBalanceRequest(address, "latest", ""), TypeError);
  assert.throws(() => buildBaseBalanceRequest(address, "latest", 1.5), TypeError);
});
