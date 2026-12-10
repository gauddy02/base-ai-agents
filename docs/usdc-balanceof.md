# USDC balanceOf call data and result decoding

Use `encodeUsdcBalanceOfCallData(account)` to build the input data for a read-only ERC-20 `balanceOf(address)` request, then decode the returned uint256 with `decodeUsdcBalanceOfResult(result)`.

```js
import { getBaseUsdcAddress } from "../src/networks.js";
import {
  encodeUsdcBalanceOfCallData,
  decodeUsdcBalanceOfResult,
} from "../src/erc20.js";

const account = "0x1111111111111111111111111111111111111111";
const result = await provider.request({
  method: "eth_call",
  params: [{
    to: getBaseUsdcAddress("base-sepolia"),
    data: encodeUsdcBalanceOfCallData(account),
  }, "latest"],
});

const balance = decodeUsdcBalanceOfResult(result);
console.log(balance.amount);       // e.g. "1.234567"
console.log(balance.amountAtomic); // e.g. 1234567n
```

The encoder validates the 20-byte account address and ABI-encodes the `balanceOf(address)` selector and argument. The decoder requires exactly one 32-byte hex uint256 and returns both the exact `BigInt` atomic-unit value and a human-readable six-decimal USDC string. Neither helper makes an RPC request or verifies the response. The caller remains responsible for choosing the correct network, verifying the token contract, and trusting the RPC source before using a balance in payment decisions.
