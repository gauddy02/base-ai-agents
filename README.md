# Base AI Agents Toolkit

Small, dependency-free utilities for AI agents and applications built on Base.

## What's included

- **Base network metadata:** chain IDs, CAIP-2 identifiers, RPC environment-variable names, default RPC endpoints, Basescan URLs, and official USDC contract addresses for Base Mainnet and Base Sepolia.
- **Network detection and normalization:** check whether an input identifies a supported Base network, and resolve common aliases such as `base`, `mainnet`, `sepolia`, numeric chain IDs, and CAIP-2 identifiers.
- **RPC endpoint resolution:** select the correct public Base RPC endpoint or provide a network-specific custom endpoint.
- **Wallet network setup:** generate EIP-3085 `wallet_addEthereumChain` parameters for Base Mainnet and Base Sepolia.
- **Explorer links:** safely build Basescan transaction and address URLs.
- **Exact USDC math, calldata, and event decoding:** parse and format six-decimal amounts, compare USDC values, encode ERC-20 transfer, approval, and transferFrom calls, and decode USDC Transfer event logs without floating-point arithmetic.

## Requirements

- Node.js 20 or newer
- npm

## Install and test

```bash
npm test
```

No third-party runtime dependencies are required.

## Quick start

```js
import {
  getBaseNetwork,
  getBaseRpcUrl,
  getBaseWalletAddChainParams,
  getExplorerUrl,
  isBaseNetwork,
} from "./src/networks.js";
import { parseUsdc, formatUsdc, compareUsdcAmounts } from "./src/usdc.js";
import {
  encodeUsdcApproveData,
  encodeUsdcTransferData,
  encodeUsdcTransferFromData,
  encodeUsdcAllowanceCallData,
} from "./src/erc20.js";
import { decodeUsdcTransferLog } from "./src/erc20-events.js";

const network = getBaseNetwork("eip155:84532");
console.log(network.name);       // Base Sepolia
console.log(network.chainId);    // 84532
console.log(network.usdc);       // Base Sepolia USDC contract

// Use a non-throwing guard when accepting a user- or agent-supplied chain.
if (isBaseNetwork(process.env.CHAIN_ID)) {
  console.log("Supported Base network");
}

// Uses the public endpoint unless the matching environment variable is set.
const rpcUrl = getBaseRpcUrl("sepolia", process.env);
console.log(rpcUrl); // https://sepolia.base.org (by default)

// Build parameters for wallet_addEthereumChain (EIP-3085).
const addChainParams = getBaseWalletAddChainParams("base", process.env);
console.log(addChainParams.chainId); // "0x2105"

// Compare payment amounts exactly before applying an agent spending limit.
const paymentAmount = parseUsdc("0.025");
console.log(paymentAmount);      // 25000n (USDC atomic units)
console.log(formatUsdc(paymentAmount)); // "0.025"
if (compareUsdcAmounts("4.999999", "5.00") < 0) {
  console.log("Payment is below the 5 USDC limit");
}

// Encode a USDC transfer call for a wallet or transaction builder.
const calldata = encodeUsdcTransferData(
  "0x1111111111111111111111111111111111111111",
  "1.25",
);
console.log(calldata.slice(0, 10)); // "0xa9059cbb" (transfer selector)

// Encode an explicit USDC allowance for a spender.
const approval = encodeUsdcApproveData(
  "0x2222222222222222222222222222222222222222",
  "10",
);
console.log(approval.slice(0, 10)); // "0x095ea7b3" (approve selector)

// Encode a transferFrom call after the token owner has approved the caller.
const delegatedTransfer = encodeUsdcTransferFromData(
  "0x3333333333333333333333333333333333333333",
  "0x1111111111111111111111111111111111111111",
  "1.25",
);
console.log(delegatedTransfer.slice(0, 10)); // "0x23b872dd" (transferFrom selector)

// Encode read-only allowance(address,spender) call data for eth_call.
const allowanceCall = encodeUsdcAllowanceCallData(
  "0x3333333333333333333333333333333333333333",
  "0x2222222222222222222222222222222222222222",
);
console.log(allowanceCall.slice(0, 10)); // "0xdd62ed3e" (allowance selector)

// Decode a Transfer log obtained from a transaction receipt.
const transfer = decodeUsdcTransferLog({
  address: network.usdc,
  topics: [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x0000000000000000000000001111111111111111111111111111111111111111",
    "0x0000000000000000000000002222222222222222222222222222222222222222",
  ],
  data: "0x" + (1250000n).toString(16).padStart(64, "0"),
});
console.log(transfer.amount); // "1.25"

const txHash = "0x" + "a".repeat(64);
console.log(getExplorerUrl("sepolia", txHash));
// https://sepolia.basescan.org/tx/0x...
```

## API

### `getBaseNetwork(input)`

Accepts `base`, `mainnet`, `8453`, `eip155:8453`, `base-mainnet`, `sepolia`, `84532`, `eip155:84532`, or `base-sepolia`. Returns a fresh network metadata object. Throws for unsupported networks.

### `isBaseNetwork(input)`

Returns `true` when the input resolves to Base Mainnet or Base Sepolia, and `false` for unsupported values. It accepts the same aliases as `getBaseNetwork` and is useful for validating untrusted chain identifiers without exception handling.

### `getBaseRpcUrl(network, env = {})`

Returns the configured RPC URL for a supported Base network. It reads `BASE_MAINNET_RPC_URL` for Mainnet or `BASE_SEPOLIA_RPC_URL` for Sepolia from the optional environment-like object. If the value is missing or blank, it falls back to the public endpoint (`https://mainnet.base.org` or `https://sepolia.base.org`). Only absolute HTTP(S) URLs without embedded credentials are accepted. Pass `process.env` in Node.js to use environment variables.

### `getBaseWalletAddChainParams(network, env = {})`

Returns an EIP-3085-compatible object for `wallet_addEthereumChain`, including the hexadecimal chain ID, network name, ETH native currency metadata, configured RPC URL, and Basescan URL. Accepts the same network aliases as `getBaseNetwork` and the same optional RPC overrides as `getBaseRpcUrl`. This helper only builds wallet request parameters; it does not connect to a wallet or submit a request.

### `getExplorerUrl(network, value, type = "tx")`

Builds a Basescan URL for a 32-byte transaction hash or 20-byte EVM address. The type must be `tx` or `address`.

### `getBaseUsdcAddress(network)`

Returns the official USDC contract address for Base Mainnet or Base Sepolia. It accepts the same aliases as `getBaseNetwork`.

### `isBaseUsdcAddress(network, address)`

Returns `true` when a valid 20-byte EVM address matches the official USDC contract configured for the selected Base network (case-insensitive), or `false` otherwise. It checks address identity only; it does not verify contract code or token authenticity.

### `parseUsdc(amount)`

Converts a non-negative decimal amount with up to six fractional digits into a `BigInt` atomic-unit value. Pass decimal strings to preserve the exact input. Numeric inputs whose absolute value exceeds `Number.MAX_SAFE_INTEGER` are rejected because JavaScript may already have rounded them before conversion.

### `formatUsdc(atomicAmount)`

Converts a non-negative integer string or `BigInt` atomic-unit value into a trimmed decimal string.

### `compareUsdcAmounts(left, right)`

Compares two human-readable USDC amounts exactly and returns `-1`, `0`, or `1`. It accepts the same non-negative, maximum-six-decimal inputs as `parseUsdc`. This is useful for checking payment amounts against agent spending limits without converting to JavaScript floating-point numbers.

### `encodeUsdcTransferData(recipient, amount)`

Returns ABI-encoded calldata for the ERC-20 `transfer(address,uint256)` function using USDC's six-decimal amount format. It validates the recipient address and uint256 amount range. The output is transaction input data only: it does not choose a token contract, sign, or broadcast a transaction. Before signing, applications must independently verify the selected network and USDC contract address.

### `encodeUsdcApproveData(spender, amount)`

Returns ABI-encoded calldata for the ERC-20 `approve(address,uint256)` function using USDC's six-decimal amount format. It validates the spender address and uint256 amount range. The output only encodes an allowance request; it does not choose a token contract, sign, or broadcast a transaction. Review the spender and allowance amount carefully before asking a wallet to sign. Prefer the smallest practical allowance and revoke unused approvals when appropriate.

### `encodeUsdcTransferFromData(owner, recipient, amount)`

Returns ABI-encoded calldata for the ERC-20 `transferFrom(address,address,uint256)` function using USDC's six-decimal amount format. It validates both 20-byte addresses and the uint256 amount range. The token owner must have granted the caller sufficient allowance for the transfer. This helper only encodes transaction input data; it does not check allowance, choose a token contract, sign, or broadcast a transaction. Verify the network, USDC contract, owner, recipient, and allowance before signing.

### `encodeUsdcAllowanceCallData(owner, spender)`

Returns ABI-encoded calldata for the ERC-20 `allowance(address,address)` view function. Use the result as the `data` field in an `eth_call` to the verified USDC contract, then decode the returned 32-byte uint256 allowance. This helper validates and normalizes both addresses but does not make an RPC request, verify the token contract, or interpret the returned value.

### `decodeUsdcAllowanceResult(result)`

Decodes the 32-byte uint256 returned by an `eth_call` using the allowance calldata helper. Returns the exact atomic-unit allowance as a `BigInt` and a human-readable six-decimal USDC string. It validates ABI result shape only; verify the network, USDC contract, and RPC response before using the allowance in payment decisions.

### `decodeUsdcTransferLog(log)`

Decodes an ERC-20 `Transfer(address,address,uint256)` event log into the normalized contract address, sender, recipient, atomic USDC amount, and human-readable six-decimal amount. It validates the event signature, indexed address topics, and 32-byte amount data. Verify the log's contract address against the official USDC address for the selected Base network before trusting the result; this helper does not fetch receipts or verify transaction finality.

## Safety notes

- The RPC URL helper only resolves configuration; it does not make RPC requests, sign transactions, or move funds.
- The wallet helper only constructs EIP-3085 parameters; applications must still ask the user to approve wallet network changes.
- The transfer, approval, and transferFrom encoders only create calldata. They do not verify the token contract, select a network, sign, or send a transaction.
- ERC-20 approvals grant a spender permission to move tokens up to the approved amount. Verify the spender and avoid unlimited allowances unless the use case explicitly requires them.
- The transferFrom encoder does not check allowance; the token contract enforces allowance when the transaction executes.
- The allowance calldata helper only builds an `eth_call` request payload. Verify the USDC contract and decode the RPC response before using it in payment decisions.
- The event decoder only parses a supplied log. Applications must verify the emitting contract, transaction receipt status, and required confirmation/finality policy before treating a payment as settled.
- USDC comparison is an exact local calculation only; integrations must still enforce limits at the wallet or signing boundary.
- Public RPC endpoints may have rate limits. Use a provider endpoint for production workloads and keep provider credentials in environment variables.
- Never hardcode private keys or seed phrases.
- Use Base Sepolia while developing and verify network/token configuration before mainnet use.
- Treat values returned by external APIs as untrusted input.

### `matchUsdcPayment(receipt, expected)`

Matches one exact expected USDC payment in the decoded result returned by `decodeUsdcTransferReceipt()`. Provide the expected recipient (`to`), exact decimal USDC amount (`amount`), and optionally the expected sender (`from`). It verifies the decoded receipt's network/token pairing and requires exactly one matching transfer; missing or duplicate matches are rejected.

```js
import { decodeUsdcTransferReceipt } from "./src/erc20-receipts.js";
import { matchUsdcPayment } from "./src/usdc-payment.js";

const decoded = decodeUsdcTransferReceipt(receipt, "base-sepolia");
const payment = matchUsdcPayment(decoded, {
  from: "0x1111111111111111111111111111111111111111",
  to: "0x2222222222222222222222222222222222222222",
  amount: "1.25",
});
console.log(payment.transfer.amount); // "1.25"
```

This is a local matching check over a supplied decoded receipt. It does not fetch or verify the receipt, establish block finality, or replace application-specific payment authorization. Verify transaction inclusion/finality and the expected payment details before crediting an account or fulfilling an order.

## Network references

- [Base network information](https://docs.base.org/base-chain/network-information)
- [Base documentation](https://docs.base.org/)
- [Base Mainnet explorer](https://basescan.org/)
- [Base Sepolia explorer](https://sepolia.basescan.org/)
- [Circle USDC contract addresses](https://developers.circle.com/stablecoins/usdc-contract-addresses)


### `parseEther(amount)` and `formatEther(wei)`

Convert native ETH values to and from wei using exact `BigInt` arithmetic. `parseEther` accepts a non-negative decimal string with up to 18 fractional digits and returns wei as a `BigInt`. It rejects JavaScript numbers to avoid floating-point precision loss. `formatEther` accepts a non-negative wei `BigInt` or integer string and returns a trimmed decimal ETH string.

```js
import { parseEther, formatEther } from "./src/ether.js";

const gasBudget = parseEther("0.0025");
console.log(gasBudget); // 2500000000000000n
console.log(formatEther(gasBudget)); // "0.0025"
```

These helpers only convert units locally. They do not estimate gas, query Base RPC, sign transactions, or submit transactions.


### `calculateBaseTransactionBudget(options)`

Calculate an EIP-1559 transaction's maximum execution-fee budget using exact `BigInt` arithmetic. Supply `gasLimit`, `maxFeePerGas`, and optionally `maxPriorityFeePerGas` and `valueWei` as non-negative integer strings or `BigInt` values. The helper returns the maximum execution fee (`gasLimit * maxFeePerGas`) and the maximum total including native ETH value.

```js
import { calculateBaseTransactionBudget } from "./src/gas-budget.js";

const budget = calculateBaseTransactionBudget({
  gasLimit: "21000",
  maxFeePerGas: "3000000000",
  maxPriorityFeePerGas: "1000000000",
  valueWei: "100000000000000000",
});
console.log(budget.maxExecutionFeeWei); // 63000000000000n
console.log(budget.maxTotalCostWei);    // 100630000000000000n
```

**Base fee caveat:** this is an execution-layer ceiling only. Base transactions may also incur an L1 data fee; this helper does not estimate or include that fee. Obtain the L1 data fee from an appropriate Base-aware estimator/RPC before deciding whether an account has sufficient funds. This function does not estimate gas, query RPC, sign, or submit transactions.


### `calculateBaseReceiptFees(receipt)`

Calculate the actual execution fee reported by a Base transaction receipt using `gasUsed * effectiveGasPrice`. If the receipt includes Base's `l1Fee` field, the helper adds it and returns `totalFeeWei`. If `l1Fee` is absent, `totalFeeWei` is `null` rather than incorrectly treating the unknown L1 data fee as zero. Receipt quantities may be canonical hexadecimal RPC quantities, decimal integer strings, or `BigInt` values.

```js
import { calculateBaseReceiptFees } from "./src/transaction-fees.js";

const fees = calculateBaseReceiptFees({
  gasUsed: "0x5208",
  effectiveGasPrice: "0x3b9aca00",
  l1Fee: "0x989680",
});
console.log(fees.executionFeeWei); // 21000000000000n
console.log(fees.l1FeeWei);        // 10000000n
console.log(fees.totalFeeWei);     // 21000010000000n
```

This helper only calculates fees from a caller-supplied receipt. It does not fetch or authenticate the receipt, estimate future fees, or establish transaction finality. Treat a missing L1 fee as unknown and obtain a trusted Base receipt before using the result for accounting.


### `verifyBaseRpcChainId(network, chainId)`

Check that the `eth_chainId` value returned by an RPC endpoint matches the Base network your application expects. Accepts canonical hexadecimal JSON-RPC quantities (such as `"0x2105"`), decimal integer strings, safe integer numbers, or non-negative `BigInt` values. Returns normalized network metadata on success and throws on a mismatch or malformed value.

```js
import { verifyBaseRpcChainId } from "./src/rpc-chain-id.js";

// Call this with the chain ID returned by your configured RPC endpoint.
const network = verifyBaseRpcChainId("base", "0x2105");
console.log(network.caip2); // "eip155:8453"
```

This is a chain-identity check, not RPC-provider authentication. Applications should still use a trusted HTTPS endpoint, handle RPC errors, and verify transaction/contract data independently.


### `summarizeBaseFeeHistory(history)`

Summarize a caller-supplied Ethereum JSON-RPC `eth_feeHistory` response. It reports the block count, latest/minimum/maximum base fee in exact wei (`BigInt`), and average gas-used ratio. Base fee quantities must be canonical hexadecimal RPC values; gas-use ratios must be finite numbers from 0 to 1.

```js
import { summarizeBaseFeeHistory } from "./src/fee-history.js";

const summary = summarizeBaseFeeHistory({
  baseFeePerGas: ["0x64", "0xc8", "0x96"],
  gasUsedRatio: [0.5, 0.75],
});
console.log(summary.latestBaseFeeWei); // 150n
console.log(summary.averageGasUsedRatio); // 0.625
```

This helper only summarizes supplied fee-history data. It does not query an RPC, forecast future fees, or include Base L1 data fees in a transaction cost estimate.


### `calculateBaseEffectiveGasPrice(options)`

Calculate the EIP-1559 effective gas price from a supplied Base base fee, `maxFeePerGas`, and optional `maxPriorityFeePerGas`. Uses exact `BigInt` arithmetic and caps the effective priority fee when the max-fee ceiling leaves less room than the requested tip.

```js
import { calculateBaseEffectiveGasPrice } from "./src/effective-gas-price.js";

const quote = calculateBaseEffectiveGasPrice({
  baseFeePerGas: "1000000000",
  maxFeePerGas: "3000000000",
  maxPriorityFeePerGas: "500000000",
});
console.log(quote.effectiveGasPriceWei); // 1500000000n
```

Throws if the max fee is below the supplied base fee or the priority fee exceeds the max fee. This is a local calculation only: it does not query an RPC, guarantee transaction inclusion, or include Base's separate L1 data fee.


### `calculateBaseReplacementFees(options)`

Calculate bumped EIP-1559 `maxFeePerGas` and `maxPriorityFeePerGas` values for a replacement transaction. The default bump is 10%; provide `bumpPercent` to choose another positive whole-number percentage. Results use exact `BigInt` arithmetic and round fractional wei upward so the requested bump is not undercut.

```js
import { calculateBaseReplacementFees } from "./src/replacement-fees.js";

const fees = calculateBaseReplacementFees({
  previousMaxFeePerGas: "3000000000",
  previousMaxPriorityFeePerGas: "1000000000",
  bumpPercent: 15,
});
console.log(fees.maxFeePerGas); // 3450000000n
console.log(fees.maxPriorityFeePerGas); // 1150000000n
```

This helper only calculates suggested fee caps from caller-supplied values. It does not inspect pending transactions, account for the current Base base fee or L1 data fee, submit a replacement, or guarantee that a node will accept it. Check the latest network conditions and wallet/provider replacement rules before submitting.


### `planBaseLogQueryRanges(fromBlock, toBlock, maxBlockRange = 2000)`

Split an inclusive block interval into bounded hexadecimal `fromBlock`/`toBlock` pairs for sequential `eth_getLogs` requests. This helps event-monitoring agents avoid oversized block-range queries while preserving complete coverage of the requested interval. Block inputs may be canonical decimal or hexadecimal strings, non-negative `BigInt` values, or non-negative safe integers.

```js
import { planBaseLogQueryRanges } from "./src/rpc-log-ranges.js";

const ranges = planBaseLogQueryRanges("1000", "5500", 2000);
// [
//   { fromBlock: "0x3e8", toBlock: "0xbbf" },
//   { fromBlock: "0xbc0", toBlock: "0x1397" },
//   { fromBlock: "0x1398", toBlock: "0x157c" },
// ]
```

The helper only plans ranges; it does not make RPC requests, discover provider-specific limits, guarantee that a provider accepts a query, or verify returned logs. Tune `maxBlockRange` to the RPC provider and retry smaller ranges when required.


### `buildBaseUsdcTransferLogFilter(network, options = {})`

Build an `eth_getLogs` filter for ERC-20 `Transfer` events emitted by the configured Base USDC contract. Optionally provide `from` and/or `to` addresses to filter the indexed sender and recipient topics, plus `fromBlock` and `toBlock` bounds.

```js
import { buildBaseUsdcTransferLogFilter } from "./src/usdc-log-filter.js";

const filter = buildBaseUsdcTransferLogFilter("base-sepolia", {
  from: "0x1111111111111111111111111111111111111111",
  toBlock: "latest",
});
// Pass filter as the second parameter to eth_getLogs.
```

This helper only constructs the filter. It does not make RPC requests, verify returned logs or receipts, establish finality, or prove that a transfer satisfies an application's payment requirements. Use a trusted Base RPC endpoint and independently validate results before acting on them.


### `buildErc20TransferLogFilter(address, options = {})`

Build a generic `eth_getLogs` filter for ERC-20 `Transfer` events from any token contract you supply. Unlike the Base USDC-specific helper above, this function accepts an explicit contract address, so agents can monitor other ERC-20 assets on Base or another EVM network. Optional `from` and `to` values filter indexed sender and recipient topics; optional block bounds are passed through.

```js
import { buildErc20TransferLogFilter } from "./src/erc20-log-filter.js";

const filter = buildErc20TransferLogFilter(
  "0x3333333333333333333333333333333333333333",
  {
    to: "0x2222222222222222222222222222222222222222",
    fromBlock: "0x100",
    toBlock: "latest",
  },
);
// Pass filter as the second parameter to eth_getLogs.
```

The contract address is caller-supplied and is not verified against a token registry or onchain bytecode. This helper only builds a filter; it does not make RPC requests, validate returned logs, establish finality, or prove a payment. Verify the token contract and RPC results independently before acting on them.


### `getBaseUsdcWatchAssetParams(network)`

Prepare the asset metadata for the EIP-747 `wallet_watchAsset` wallet request. It returns the configured USDC contract for Base Mainnet or Base Sepolia, with the six-decimal USDC metadata.

```js
import { getBaseUsdcWatchAssetParams } from "./src/usdc-watch-asset.js";

const params = getBaseUsdcWatchAssetParams("base");
// Request wallet approval with:
// await window.ethereum.request({
//   method: "wallet_watchAsset",
//   params,
// });
```

This helper only builds request parameters. The wallet controls whether the asset is added and should prompt the user for approval; the helper does not access a wallet or change wallet settings.


### `classifyBaseRpcError(error)`

Classify a caller-supplied RPC or transport error into a conservative retry hint. It recognizes transient HTTP statuses (including 429 rate limits), common network connection errors, and JSON-RPC error code `-32005` (limit exceeded). Standard JSON-RPC request errors and unknown errors are marked non-retryable.

```js
import { classifyBaseRpcError } from "./src/rpc-errors.js";

const result = classifyBaseRpcError({ status: 429, message: "Rate limited" });
if (result.retryable) {
  // Apply your own bounded retry policy with exponential backoff.
}
console.log(result.kind); // "rate-limit"
```

The classifier does not retry requests, interpret provider-specific error messages, or guarantee that a retry will succeed. Treat its result as a hint, use bounded backoff, and avoid retrying non-idempotent operations unless your application can safely deduplicate them.


### `buildBaseFeeHistoryRequest(blockCount, newestBlock = "latest", rewardPercentiles = [])`

Build a JSON-RPC 2.0 request payload for `eth_feeHistory`. The helper converts a positive block count to a canonical hexadecimal quantity, accepts supported block tags or non-negative block quantities, and validates that reward percentiles are finite, between 0 and 100, and in ascending order.

```js
import { buildBaseFeeHistoryRequest } from "./src/fee-history-request.js";

const request = buildBaseFeeHistoryRequest(20, "latest", [10, 50, 90]);
// Send this payload to your configured Base RPC endpoint.
console.log(request.method); // "eth_feeHistory"
console.log(request.params); // ["0x14", "latest", [10, 50, 90]]
```

This helper only builds the request object. It does not contact an RPC provider, validate the response, or estimate future fees. Provider support and limits may vary; handle RPC errors and validate returned fee-history data before using it.


### `buildBaseTransactionReceiptRequest(transactionHash, id = 1)`

Build a JSON-RPC 2.0 request for `eth_getTransactionReceipt`. It validates a 32-byte hexadecimal transaction hash, normalizes its hex digits to lowercase, and accepts a non-empty string or safe-integer request ID.

```js
import { buildBaseTransactionReceiptRequest } from "./src/transaction-receipt-request.js";

const request = buildBaseTransactionReceiptRequest(
  "0x" + "a".repeat(64),
  "payment-check-1",
);
// Send the request to your configured Base RPC endpoint.
console.log(request.method); // "eth_getTransactionReceipt"
```

This helper only constructs the request payload. It does not contact an RPC provider, verify the returned receipt, establish finality, or confirm a payment. Validate the RPC response and apply your application's confirmation policy before acting on receipt data.

### `buildBaseCallRequest(to, data, block = "latest", id = 1)`

Build a JSON-RPC 2.0 request for `eth_call`. It validates and normalizes the destination address and even-length hexadecimal calldata, accepts supported block tags or canonical block quantities, and validates the request ID.

```js
import { buildBaseCallRequest } from "./src/call-request.js";

const request = buildBaseCallRequest(
  "0x1111111111111111111111111111111111111111",
  "0x70a082310000000000000000000000002222222222222222222222222222222222222222",
  "latest",
);
// Send this payload to your configured Base RPC endpoint.
console.log(request.method); // "eth_call"
```

This helper only constructs the request object. It does not execute the call, contact an RPC provider, or verify the returned data. Verify the target contract and validate RPC responses before using them in application decisions.
