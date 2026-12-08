/**
 * Checks the SNS proxy envelope parser.
 * Does not call the network.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { ownerFromSnsProxyBody } from "./sns-proxy.ts";

const OWNER = "11111111111111111111111111111111";

test("ok envelope returns the owner", () => {
  assert.equal(ownerFromSnsProxyBody({ s: "ok", result: OWNER }), OWNER);
});

test("error envelope returns null", () => {
  assert.equal(ownerFromSnsProxyBody({ s: "error", result: OWNER }), null);
});

test("non-address result returns null", () => {
  assert.equal(ownerFromSnsProxyBody({ s: "ok", result: "not-an-address" }), null);
});

test("non-object body returns null", () => {
  assert.equal(ownerFromSnsProxyBody("ok"), null);
  assert.equal(ownerFromSnsProxyBody(null), null);
});
