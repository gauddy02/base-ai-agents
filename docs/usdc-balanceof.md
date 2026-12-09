# USDC balanceOf call data

Use `encodeUsdcBalanceOfCallData(account)` to build the input data for a read-only ERC-20 `balanceOf(address)` request.

```js
import { getBaseUsdcAddress } from "../src/networks.js";
import { encodeUsdcBalanceOfCallData } from "../src/erc20.js";

const account = "0x1111111111111111111111111111111111111111";
const data = encodeUsdcBalanceOfCallData(account);

const result = await provider.request({
  method: "eth_call",
  params: [{
    to: getBaseUsdcAddress("base-sepolia"),
    data,
  }, "latest"],
});
const balanceAtomic = BigInt(result);
console.log(balanceAtomic); // USDC has six decimals
```

The helper validates the 20-byte account address and ABI-encodes the `balanceOf(address)` selector and argument. The caller remains responsible for choosing the correct network and verifying the token contract. Decode the returned uint256 as atomic USDC units (six decimals); this helper does not make an RPC request or verify the response.
