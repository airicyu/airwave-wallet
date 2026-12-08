# Why 0.64.1 resolves `.sns` through the proxy

`@solana-name-service/sns-sdk-kit@1.0.1` declares a peer on `@solana/kit@^6.9.0` and `engines.node` of `>=24`. The extension is on Kit 8.6. Bun installs it anyway. npm treats the peer as a conflict, so a Windows checkout that uses npm cannot install `wallet/`. The package is also what forced `kit-browser-shim.ts`: its nested token-program import is missing from this extension's Kit browser entry.

The wallet calls only `resolve`. SDK Proxy v2 exposes that as `GET /resolve/:domain` and returns the owner in `{ "s": "ok", "result" }`. Dropping the package removes the peer, the Node engine pin, and the shim.

The proxy does not use the wallet's RPC. Sending `settings.rpcUrl` as a query would publish that URL and still could not reach `127.0.0.1`. The command therefore calls the proxy with no query. The existing missing-RPC error stays, because Send cannot continue without an RPC. A local validator no longer affects name lookup. That is the trade for removing the SDK. Registration and `.sol` stay out, matching 0.62.0.
