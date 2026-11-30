/**
 * This file tests resolveMainnetBlockhashProbeUrl. It checks that a filled Debug Mainnet
 * blockhash RPC wins over a ready custom Mainnet RPC, and that an empty or debug-off field
 * does not displace that custom RPC.
 *
 * The sign-transaction probe passes the trimmed custom Mainnet RPC only when
 * isMainnetRpcReady is true; otherwise it passes "".
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mainnetBlockhashProbeUrl,
  resolveMainnetBlockhashProbeUrl,
} from "./vendor-api-url.ts";

const DEBUG_BLOCKHASH_RPC = "http://127.0.0.1:8787";
const CUSTOM_MAINNET_RPC = "https://mainnet.example-rpc.test";
const OFFICIAL_MAINNET_RPC = "https://api.mainnet-beta.solana.com";

test("debug on and a filled field beat a ready custom Mainnet RPC", () => {
  assert.equal(
    resolveMainnetBlockhashProbeUrl(
      { debugModeEnabled: true, mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC },
      CUSTOM_MAINNET_RPC,
    ),
    DEBUG_BLOCKHASH_RPC,
  );
});

test("debug on with an empty field keeps a ready custom Mainnet RPC", () => {
  assert.equal(
    resolveMainnetBlockhashProbeUrl(
      { debugModeEnabled: true, mainnetBlockhashRpcUrl: "" },
      CUSTOM_MAINNET_RPC,
    ),
    CUSTOM_MAINNET_RPC,
  );
});

test("debug off ignores a leftover field and keeps a ready custom Mainnet RPC", () => {
  assert.equal(
    resolveMainnetBlockhashProbeUrl(
      { debugModeEnabled: false, mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC },
      CUSTOM_MAINNET_RPC,
    ),
    CUSTOM_MAINNET_RPC,
  );
});

test("with no custom Mainnet RPC, the probe URL matches mainnetBlockhashProbeUrl", () => {
  const cases = [
    { debugModeEnabled: true, mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC },
    { debugModeEnabled: true, mainnetBlockhashRpcUrl: "" },
    { debugModeEnabled: false, mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC },
    { debugModeEnabled: false, mainnetBlockhashRpcUrl: "" },
  ];
  for (const settings of cases) {
    assert.equal(resolveMainnetBlockhashProbeUrl(settings, ""), mainnetBlockhashProbeUrl(settings));
  }
  assert.equal(
    mainnetBlockhashProbeUrl({ debugModeEnabled: true, mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC }),
    DEBUG_BLOCKHASH_RPC,
  );
  assert.equal(
    mainnetBlockhashProbeUrl({ debugModeEnabled: true, mainnetBlockhashRpcUrl: "" }),
    OFFICIAL_MAINNET_RPC,
  );
  assert.equal(
    mainnetBlockhashProbeUrl({
      debugModeEnabled: false,
      mainnetBlockhashRpcUrl: DEBUG_BLOCKHASH_RPC,
    }),
    OFFICIAL_MAINNET_RPC,
  );
});
