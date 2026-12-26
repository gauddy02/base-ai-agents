import test from "node:test";
import assert from "node:assert/strict";
import { buildBaseUsdcTransferLogFilter } from "../src/usdc-log-filter.js";

const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const from = "0x1111111111111111111111111111111111111111";
const to = "0x2222222222222222222222222222222222222222";
const padded = (address) => `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;

test("builds a Base Mainnet USDC Transfer filter", () => {
  assert.deepEqual(buildBaseUsdcTransferLogFilter("base"), {
    address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    topics: [transferTopic, null, null],
  });
});

test("builds a Base Sepolia filter with sender, recipient, and block bounds", () => {
  assert.deepEqual(buildBaseUsdcTransferLogFilter("sepolia", {
    from, to, fromBlock: "0x100", toBlock: "0x200",
  }), {
    address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    topics: [transferTopic, padded(from), padded(to)],
    fromBlock: "0x100",
    toBlock: "0x200",
  });
});

test("supports filtering only by sender or only by recipient", () => {
  assert.deepEqual(buildBaseUsdcTransferLogFilter("base", { from }).topics, [
    transferTopic, padded(from), null,
  ]);
  assert.deepEqual(buildBaseUsdcTransferLogFilter("base", { to }).topics, [
    transferTopic, null, padded(to),
  ]);
});

test("normalizes address casing in indexed topics", () => {
  const filter = buildBaseUsdcTransferLogFilter("base", {
    from: from.toUpperCase().replace("0X", "0x"),
  });
  assert.equal(filter.topics[1], padded(from));
});

test("rejects invalid networks, addresses, and options", () => {
  assert.throws(() => buildBaseUsdcTransferLogFilter("ethereum"), /Unsupported Base network/);
  assert.throws(() => buildBaseUsdcTransferLogFilter("base", { from: "0x1234" }), /from.*address/);
  assert.throws(() => buildBaseUsdcTransferLogFilter("base", { to: 5 }), /to.*address/);
  assert.throws(() => buildBaseUsdcTransferLogFilter("base", null), /options must be an object/);
});

test("rejects reversed hexadecimal block bounds", () => {
  assert.throws(() => buildBaseUsdcTransferLogFilter("base", {
    fromBlock: "0x20", toBlock: "0x10",
  }), /fromBlock must not be greater/);
});
