import { AxiosError } from "axios";
import { ErrorResponse } from "./types";

/**
 * Pull a human-readable message out of an API error.
 * Expects the server's `{ Error: { code, message } }` shape, but tolerates a
 * few common fallbacks (lowercase `error`, a flat `message`, network errors).
 */
export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  const axiosErr = err as AxiosError<ErrorResponse>;

  if (axiosErr?.isAxiosError && !axiosErr.response) {
    return "Unable to reach the server. Please check your connection.";
  }

  const data = axiosErr?.response?.data;
  return (
    data?.Error?.message ??
    data?.error?.message ??
    data?.message ??
    fallback
  );
}

/**
 * Pull the machine-readable error code (e.g. "ORDER_ALREADY_PAID",
 * "STOCK_INSUFFICIENT") out of an API error, for branching logic.
 */
export function getErrorCode(err: unknown): string | undefined {
  const axiosErr = err as AxiosError<ErrorResponse>;
  const data = axiosErr?.response?.data;
  return data?.Error?.code ?? data?.error?.code;
}
