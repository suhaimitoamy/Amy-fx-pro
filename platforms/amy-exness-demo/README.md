# Exness demo — offline handoff

Experimental source-only branch `experiment/exness-offline-dec30`. Base: Amy FX Pro `2.0.0-pro.545` (`ca0022b912e5c1553397bf173e0ad0dad310a391`). It is intentionally **not** based on or merged into the current Pro.552 release. Do not merge, deploy, bump, or enable this in production.

## Status
- An isolated demo API connection previously succeeded, including read-only account and candle data; the later integration attempt returned HTTP 401 / Exness error 1001 (`AUTH_INVALID_SIGNATURE`). The precise cause is not confirmed.
- Exness support advised checking EXN-DATA, EXN-SIGN, private key, payload serialization, body hash, timestamp and base64url encoding. See the [request signing documentation](https://www.exness-api.trade/authentication/request-signing).
- The public handoff contains the UI, data adapters, demo journal, synthetic fixture and offline JavaScript tests. The private connector, credential loading, live REST/WebSocket code and live experiment records are excluded. No real account data, keys or API credentials are included.
- The synthetic Python fixture is **not live prices**. Do not enable orders, use real accounts, or treat synthetic data as market observations. The private preview flag is off in the normal build.

## Offline verification
From the repository root:

```sh
node --test tests/exness-demo-source.test.mjs
python -m unittest discover -s platforms/amy-exness-demo -p 'test_fixture.py'
```

Next: reconcile changes with the latest `main` on an isolated branch, obtain a securely provisioned read-only demo credential and confirm the official gateway, then verify discovery, demo identity, quotes and candles independently before integrating. Do not reattempt live requests or execute trades as part of this offline handoff.
