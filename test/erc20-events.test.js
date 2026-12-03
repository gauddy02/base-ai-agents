import test from "node:test";
import assert from "node:assert/strict";
import { decodeUsdcTransferLog } from "../src/erc20-events.js";

const contract = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
const from = "0x1111111111111111111111111111111111111111";
const to = "0x2222222222222222222222222222222222222222";
const transferTopic = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

function addressTopic(address) {
  return `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;
}

function makeLog(amount = 1_250_000n) {
  return {
    address: contract,
    topics: [transferTopic, addressTopic(from), addressTopic(to)],
    data: `0x${amount.toString(16).padStart(64, "0")}`,
  };
}

test("decodes sender, recipient, and six-decimal USDC amount", () => {
  assert.deepEqual(decodeUsdcTransferLog(makeLog()), {
    contractAddress: contract.toLowerCase(),
    from,
    to,
    amountAtomic: 1_250_000n,
    amount: "1.25",
  });
});

test("decodes zero-value and one-micro-USDC transfers exactly", () => {
  assert.equal(decodeUsdcTransferLog(makeLog(0n)).amount, "0");
  const oneMicro = decodeUsdcTransferLog(makeLog(1n));
  assert.equal(oneMicro.amountAtomic, 1n);
  assert.equal(oneMicro.amount, "0.000001");
});

test("normalizes address casing", () => {
  const log = makeLog();
  log.address = contract.toUpperCase().replace("0X", "0x");
  log.topics[1] = addressTopic(from.toUpperCase().replace("0X", "0x"));
  assert.equal(decodeUsdcTransferLog(log).contractAddress, contract.toLowerCase());
  assert.equal(decodeUsdcTransferLog(log).from, from);
});

test("rejects malformed log objects and contract addresses", () => {
  assert.throws(() => decodeUsdcTransferLog(null), /object/);
  assert.throws(() => decodeUsdcTransferLog({ ...makeLog(), address: "0x1234" }), /contract address/);
});

test("rejects wrong event signatures and malformed topics", () => {
  const wrongSignature = makeLog();
  wrongSignature.topics[0] = `0x${"0".repeat(64)}`;
  assert.throws(() => decodeUsdcTransferLog(wrongSignature), /not an ERC-20 Transfer/);

  const badAddressTopic = makeLog();
  badAddressTopic.topics[1] = `0x${"1".repeat(24)}${from.slice(2)}`;
  assert.throws(() => decodeUsdcTransferLog(badAddressTopic), /indexed address/);

  assert.throws(() => decodeUsdcTransferLog({ ...makeLog(), topics: [transferTopic] }), /three topics/);
});

test("rejects malformed transfer data", () => {
  assert.throws(() => decodeUsdcTransferLog({ ...makeLog(), data: "0x01" }), /32-byte uint256/);
  assert.throws(() => decodeUsdcTransferLog({ ...makeLog(), data: "0x" + "g".repeat(64) }), /32-byte uint256/);
});
