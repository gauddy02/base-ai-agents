const RETRYABLE_HTTP_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);
const NETWORK_ERROR_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET",
]);

/**
 * Classify a caller-supplied RPC/HTTP error for an agent's retry policy.
 *
 * This is a conservative hint, not a retry loop: callers should use bounded
 * retries with backoff and still handle errors returned by a retry.
 */
export function classifyBaseRpcError(error) {
  const value = error && typeof error === "object" ? error : {};
  const response = value.response && typeof value.response === "object"
    ? value.response
    : {};
  const rawStatus = value.status ?? value.statusCode ?? response.status;
  const status = Number.isInteger(rawStatus) ? rawStatus : null;
  const rawCode = value.code;
  const code = typeof rawCode === "number" || typeof rawCode === "string"
    ? rawCode
    : null;
  const message = typeof value.message === "string" ? value.message : String(error);

  if (status !== null) {
    return {
      kind: status === 429 ? "rate-limit" : "http",
      retryable: RETRYABLE_HTTP_STATUSES.has(status),
      code,
      status,
      message,
    };
  }

  if (typeof rawCode === "string" && NETWORK_ERROR_CODES.has(rawCode)) {
    return { kind: "network", retryable: true, code, status: null, message };
  }

  if (rawCode === -32005) {
    return { kind: "rate-limit", retryable: true, code, status: null, message };
  }

  if (typeof rawCode === "number") {
    return {
      kind: "rpc",
      retryable: false,
      code,
      status: null,
      message,
    };
  }

  return { kind: "unknown", retryable: false, code, status: null, message };
}
