import test from "node:test";
import assert from "node:assert/strict";
import { encodeUsdcAllowanceCallData } from "../src/erc20.js";

const owner = "0x1111111111111111111111111111111111111111";
const spender = "0x2222222222222222222222222222222222222222";

test("encodes allowance selector and ABI-padded owner and spender", () => {
  const data = encodeUsdcAllowanceCallData(owner, spender);
  assert.equal(data.slice(0, 10), "0xdd62ed3e");
  assert.equal(data.slice(10, 74), owner.slice(2).padStart(64, "0"));
  assert.equal(data.slice(74, 138), spender.slice(2).padStart(64, "0"));
  assert.equal(data.length, 2 + 8 + 64 * 2);
});

test("normalizes mixed-case owner and spender addresses", () => {
  const mixedOwner = "0xAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa";
  const mixedSpender = "0xbBbBBBBbbBBBbbbBbbBbbbbBBbBbbbbBbBbbBBbB";
  const data = encodeUsdcAllowanceCallData(mixedOwner, mixedSpender);
  assert.equal(data.slice(10, 74), mixedOwner.slice(2).toLowerCase().padStart(64, "0"));
  assert.equal(data.slice(74, 138), mixedSpender.slice(2).toLowerCase().padStart(64, "0"));
});

test("rejects malformed owner and spender addresses", () => {
  assert.throws(() => encodeUsdcAllowanceCallData("0x1234", spender), /Owner.*20-byte EVM address/);
  assert.throws(() => encodeUsdcAllowanceCallData(owner, null), /Spender.*20-byte EVM address/);
});
