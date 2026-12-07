const NETWORKS = {
  "base-mainnet": {
    name: "Base",
    network: "base-mainnet",
    chainId: 8453,
    caip2: "eip155:8453",
    rpcEnv: "BASE_MAINNET_RPC_URL",
    defaultRpcUrl: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  },
  "base-sepolia": {
    name: "Base Sepolia",
    network: "base-sepolia",
    chainId: 84532,
    caip2: "eip155:84532",
    rpcEnv: "BASE_SEPOLIA_RPC_URL",
    defaultRpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  },
};

const ALIASES = new Map([
  ["base", "base-mainnet"],
  ["mainnet", "base-mainnet"],
  ["8453", "base-mainnet"],
  ["eip155:8453", "base-mainnet"],
  ["base-mainnet", "base-mainnet"],
  ["sepolia", "base-sepolia"],
  ["84532", "base-sepolia"],
  ["eip155:84532", "base-sepolia"],
  ["base-sepolia", "base-sepolia"],
]);

/** Resolve a Base network from a name, chain ID, or CAIP-2 identifier. */
export function getBaseNetwork(input) {
  const key = String(input ?? "").toLowerCase();
  const canonical = ALIASES.get(key);
  if (!canonical) {
    throw new Error(`Unsupported Base network: ${String(input)}`);
  }
  return Object.freeze({ ...NETWORKS[canonical] });
}

/**
 * Check whether an input identifies a supported Base network.
 * Unlike getBaseNetwork(), this predicate returns false instead of throwing.
 */
export function isBaseNetwork(input) {
  try {
    getBaseNetwork(input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve an RPC endpoint for a Base network.
 * Pass an environment-like object to override the public default endpoint.
 */
export function getBaseRpcUrl(network, env = {}) {
  const metadata = getBaseNetwork(network);
  const configured = env?.[metadata.rpcEnv];
  const rpcUrl = typeof configured === "string" && configured.trim()
    ? configured.trim()
    : metadata.defaultRpcUrl;

  let parsed;
  try {
    parsed = new URL(rpcUrl);
  } catch {
    throw new Error("Base RPC URL must be a valid absolute URL");
  }

  if (
    (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
    !parsed.hostname ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error("Base RPC URL must use HTTP(S) and must not contain credentials");
  }

  return rpcUrl;
}

/** Build a Basescan URL for a transaction hash or EVM address. */
export function getExplorerUrl(network, value, type = "tx") {
  if (type !== "tx" && type !== "address") {
    throw new Error('Explorer type must be "tx" or "address"');
  }
  const expectedLength = type === "tx" ? 64 : 40;
  if (
    typeof value !== "string" ||
    !new RegExp(`^0x[a-fA-F0-9]{${expectedLength}}$`).test(value)
  ) {
    throw new Error(`Expected a valid EVM ${type === "tx" ? "transaction hash" : "address"}`);
  }
  const base = getBaseNetwork(network).explorerUrl;
  return `${base}/${type}/${value}`;
}

/**
 * Build EIP-3085 wallet_addEthereumChain parameters for Base Mainnet or Base Sepolia.
 * The optional env object uses the same RPC override keys as getBaseRpcUrl().
 */
export function getBaseWalletAddChainParams(network, env = {}) {
  const metadata = getBaseNetwork(network);
  return {
    chainId: `0x${metadata.chainId.toString(16)}`,
    chainName: metadata.name,
    nativeCurrency: {
      name: "Ether",
      symbol: "ETH",
      decimals: 18,
    },
    rpcUrls: [getBaseRpcUrl(network, env)],
    blockExplorerUrls: [metadata.explorerUrl],
  };
}


/** Return the configured USDC contract address for a supported Base network. */
export function getBaseUsdcAddress(network) {
  return getBaseNetwork(network).usdc;
}

/**
 * Check whether an address matches the configured USDC contract for a Base network.
 * This validates address format and identity only; it does not verify onchain code.
 */
export function isBaseUsdcAddress(network, address) {
  if (typeof address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return false;
  }
  try {
    return getBaseUsdcAddress(network).toLowerCase() === address.toLowerCase();
  } catch {
    return false;
  }
}
