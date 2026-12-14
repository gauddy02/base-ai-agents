import { formatUsdc, parseUsdc } from "./usdc.js";

const TRANSFER_SELECTOR = "a9059cbb";
const APPROVE_SELECTOR = "095ea7b3";
const TRANSFER_FROM_SELECTOR = "23b872dd";
const ALLOWANCE_SELECTOR = "dd62ed3e";
const BALANCE_OF_SELECTOR = "70a08231";
const UINT256_MAX = (1n << 256n) - 1n;

function encodeAddress(address, label) {
  if (typeof address !== "string" || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    throw new Error(`${label} must be a valid 20-byte EVM address`);
  }
  return address.slice(2).toLowerCase().padStart(64, "0");
}

function encodeUint256(value) {
  if (value > UINT256_MAX) {
    throw new Error("USDC amount exceeds the uint256 limit");
  }
  return value.toString(16).padStart(64, "0");
}

/**
 * Encode ERC-20 transfer(address,uint256) calldata for a six-decimal USDC amount.
 * This only encodes data; it does not select a token contract, sign, or send a transaction.
 */
export function encodeUsdcTransferData(recipient, amount) {
  const encodedRecipient = encodeAddress(recipient, "Recipient");
  const atomicAmount = parseUsdc(amount);
  return `0x${TRANSFER_SELECTOR}${encodedRecipient}${encodeUint256(atomicAmount)}`;
}

/**
 * Encode ERC-20 approve(address,uint256) calldata for a six-decimal USDC amount.
 * Review the spender and allowance amount carefully before asking a wallet to sign.
 * This only encodes data; it does not select a token contract, sign, or send a transaction.
 */
export function encodeUsdcApproveData(spender, amount) {
  const encodedSpender = encodeAddress(spender, "Spender");
  const atomicAmount = parseUsdc(amount);
  return `0x${APPROVE_SELECTOR}${encodedSpender}${encodeUint256(atomicAmount)}`;
}

/**
 * Encode ERC-20 transferFrom(address,address,uint256) calldata for a six-decimal USDC amount.
 * The caller must have sufficient allowance from the token owner.
 * This only encodes data; it does not select a token contract, sign, or send a transaction.
 */
export function encodeUsdcTransferFromData(owner, recipient, amount) {
  const encodedOwner = encodeAddress(owner, "Owner");
  const encodedRecipient = encodeAddress(recipient, "Recipient");
  const atomicAmount = parseUsdc(amount);
  return `0x${TRANSFER_FROM_SELECTOR}${encodedOwner}${encodedRecipient}${encodeUint256(atomicAmount)}`;
}

/**
 * Encode ERC-20 allowance(address,address) calldata for an eth_call.
 * The returned data is read-only call input; it does not perform an RPC request.
 */
export function encodeUsdcAllowanceCallData(owner, spender) {
  const encodedOwner = encodeAddress(owner, "Owner");
  const encodedSpender = encodeAddress(spender, "Spender");
  return `0x${ALLOWANCE_SELECTOR}${encodedOwner}${encodedSpender}`;
}

/**
 * Encode ERC-20 balanceOf(address) calldata for an eth_call.
 * The returned data is read-only call input; it does not perform an RPC request.
 */
export function encodeUsdcBalanceOfCallData(account) {
  const encodedAccount = encodeAddress(account, "Account");
  return `0x${BALANCE_OF_SELECTOR}${encodedAccount}`;
}

/**
 * Decode the 32-byte uint256 result returned by an ERC-20 balanceOf eth_call.
 * Returns the exact atomic-unit balance and a six-decimal USDC string.
 * This validates ABI result shape only; callers must verify the token contract,
 * network, and RPC response before using the balance in payment decisions.
 */
export function decodeUsdcBalanceOfResult(result) {
  if (typeof result !== "string" || !/^0x[a-fA-F0-9]{64}$/.test(result)) {
    throw new Error("USDC balanceOf result must be a 32-byte hex uint256");
  }

  const amountAtomic = BigInt(result);
  return {
    amountAtomic,
    amount: formatUsdc(amountAtomic),
  };
}


/**
 * Decode the 32-byte uint256 result returned by an ERC-20 allowance eth_call.
 * Returns the exact atomic-unit allowance and a six-decimal USDC string.
 * This validates ABI result shape only; callers must verify the token contract,
 * network, and RPC response before using the allowance in payment decisions.
 */
export function decodeUsdcAllowanceResult(result) {
  if (typeof result !== "string" || !/^0x[a-fA-F0-9]{64}$/.test(result)) {
    throw new Error("USDC allowance result must be a 32-byte hex uint256");
  }

  const amountAtomic = BigInt(result);
  return {
    amountAtomic,
    amount: formatUsdc(amountAtomic),
  };
}
