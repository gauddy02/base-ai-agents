import test from "node:test";
import assert from "node:assert/strict";
import { buildErc20TransferLogFilter } from "../src/erc20-log-filter.js";

const token = "0x3333333333333333333333333333333333333333";
const from = "0x1111111111111111111111111111111111111111";
const to = "0x2222222222222222222222222222222222222222";
const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const padded = (address) => `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;

test("builds a generic ERC-20 Transfer filter for the supplied token", () => {
  assert.deepEqual(buildErc20TransferLogFilter(token), {
    address: token,
    topics: [transferTopic, null, null],
  });
});

test("filters by sender and recipient and preserves block bounds", () => {
  assert.deepEqual(buildErc20TransferLogFilter(token, {
    from, to, fromBlock: "0x10", toBlock: "0x20",
  }), {
    address: token,
    topics: [transferTopic, padded(from), padded(to)],
    fromBlock: "0x10",
    toBlock: "0x20",
  });
});

test("supports either indexed address independently and normalizes casing", () => {
  assert.equal(buildErc20TransferLogFilter(token, { from }).topics[1], padded(from));
  assert.equal(buildErc20TransferLogFilter(token, { to }).topics[2], padded(to));
  assert.equal(
    buildErc20TransferLogFilter(token.toUpperCase().replace("0X", "0x")).address,
    token.toUpperCase().replace("0X", "0x"),
  );
});

test("rejects invalid contract and indexed addresses", () => {
  assert.throws(() => buildErc20TransferLogFilter("0x1234"), /contract address/);
  assert.throws(() => buildErc20TransferLogFilter(token, { from: "bad" }), /from.*address/);
  assert.throws(() => buildErc20TransferLogFilter(token, { to: 42 }), /to.*address/);
  assert.throws(() => buildErc20TransferLogFilter(token, null), /options must be an object/);
});

test("rejects reversed decimal and hexadecimal block bounds", () => {
  assert.throws(() => buildErc20TransferLogFilter(token, {
    fromBlock: "100", toBlock: "99",
  }), /fromBlock must not be greater/);
  assert.throws(() => buildErc20TransferLogFilter(token, {
    fromBlock: "0x20", toBlock: "0x10",
  }), /fromBlock must not be greater/);
});

test("does not compare symbolic block tags", () => {
  assert.equal(buildErc20TransferLogFilter(token, {
    fromBlock: "earliest", toBlock: "latest",
  }).toBlock, "latest");
});
