import test from "node:test";
import assert from "node:assert/strict";
import {
  getBaseNetwork,
  getExplorerUrl,
  getBaseWalletAddChainParams,
  isBaseNetwork,
  getBaseUsdcAddress,
  isBaseUsdcAddress,
} from "../src/networks.js";

test("resolves Base Mainnet aliases", () => {
  for (const alias of ["base", "mainnet", "8453", "eip155:8453"]) {
    assert.equal(getBaseNetwork(alias).chainId, 8453);
  }
});

test("resolves Base Sepolia aliases", () => {
  for (const alias of ["sepolia", "84532", "eip155:84532"]) {
    assert.equal(getBaseNetwork(alias).chainId, 84532);
  }
});

test("identifies supported Base networks without throwing", () => {
  for (const alias of ["base", "mainnet", 8453, "eip155:8453", "sepolia", 84532, "eip155:84532"]) {
    assert.equal(isBaseNetwork(alias), true);
  }
  for (const input of ["ethereum", "84532x", "", null, undefined]) {
    assert.equal(isBaseNetwork(input), false);
  }
});

test("returns official USDC addresses for both networks", () => {
  assert.equal(getBaseNetwork("base").usdc, "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913");
  assert.equal(getBaseNetwork("sepolia").usdc, "0x036CbD53842c5426634e7929541eC2318f3dCF7e");
});

test("rejects networks outside Base", () => {
  assert.throws(() => getBaseNetwork("ethereum"), /Unsupported Base network/);
});

test("builds correct Basescan transaction and address URLs", () => {
  const hash = "0x" + "a".repeat(64);
  const address = "0x" + "b".repeat(40);
  assert.equal(getExplorerUrl("base", hash), `https://basescan.org/tx/${hash}`);
  assert.equal(getExplorerUrl("sepolia", address, "address"), `https://sepolia.basescan.org/address/${address}`);
});

test("rejects invalid explorer values, lengths, and types", () => {
  const hash = "0x" + "a".repeat(64);
  const address = "0x" + "b".repeat(40);
  assert.throws(() => getExplorerUrl("base", "not-a-hash"), /transaction hash/);
  assert.throws(() => getExplorerUrl("base", address), /transaction hash/);
  assert.throws(() => getExplorerUrl("base", hash, "address"), /address/);
  assert.throws(() => getExplorerUrl("base", hash, "block"), /Explorer type/);
});

test("builds EIP-3085 wallet parameters for Base Mainnet", () => {
  assert.deepEqual(getBaseWalletAddChainParams("base"), {
    chainId: "0x2105",
    chainName: "Base",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: ["https://mainnet.base.org"],
    blockExplorerUrls: ["https://basescan.org"],
  });
});

test("builds EIP-3085 wallet parameters for Base Sepolia and custom RPC", () => {
  assert.deepEqual(getBaseWalletAddChainParams("sepolia", {
    BASE_SEPOLIA_RPC_URL: "https://rpc.example.test",
  }), {
    chainId: "0x14a34",
    chainName: "Base Sepolia",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrls: ["https://rpc.example.test"],
    blockExplorerUrls: ["https://sepolia.basescan.org"],
  });
});

test("wallet parameters reject unsupported networks and unsafe RPC overrides", () => {
  assert.throws(() => getBaseWalletAddChainParams("ethereum"), /Unsupported Base network/);
  assert.throws(() => getBaseWalletAddChainParams("base", {
    BASE_MAINNET_RPC_URL: "javascript:alert(1)",
  }), /HTTP\(S\)/);
});


test("returns the configured USDC address for each Base network", () => {
  assert.equal(getBaseUsdcAddress("base"), "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913");
  assert.equal(getBaseUsdcAddress("sepolia"), "0x036CbD53842c5426634e7929541eC2318f3dCF7e");
});

test("matches official Base USDC addresses case-insensitively", () => {
  const mainnetUsdc = getBaseUsdcAddress("base");
  const sepoliaUsdc = getBaseUsdcAddress("sepolia");
  assert.equal(isBaseUsdcAddress("base", mainnetUsdc), true);
  assert.equal(isBaseUsdcAddress("base", mainnetUsdc.toLowerCase()), true);
  assert.equal(isBaseUsdcAddress("sepolia", sepoliaUsdc.toUpperCase().replace("0X", "0x")), true);
  assert.equal(isBaseUsdcAddress("base", sepoliaUsdc), false);
  assert.equal(isBaseUsdcAddress("ethereum", mainnetUsdc), false);
  assert.equal(isBaseUsdcAddress("base", "0x1234"), false);
  assert.equal(isBaseUsdcAddress("base", null), false);
});
