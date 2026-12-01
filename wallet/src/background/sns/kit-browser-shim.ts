/**
 * Lets sns-sdk-kit load under this extension's `@solana/kit` browser build.
 * Does not resolve names. The kit 8 browser entry omits a token-program import the SDK still names.
 */
export * from "@solana/kit";

export function getMinimumBalanceForRentExemption(): bigint {
  return 0n;
}
