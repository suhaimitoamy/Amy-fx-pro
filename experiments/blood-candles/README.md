# Blood candle aggregation experiment

Isolated prototype on experiment/blood-pro560 (base 80a2048). No app code or build configuration is changed. Blood 0.0.30 / Clang 19.1.7. This is an offline throughput study, not a signal/backtest or a browser/device performance test.

## Scope

The actual Mapping `aggregateClosedCandles` function accepts general inputs, normalizes, validates, deduplicates, and sorts them. The experimental Blood function and a matching streaming JS function accept only prevalidated, sorted, unique M1 records. The input TSV uses time in seconds and exactly scaled integer prices (1000 units per USD); missing minutes remain missing. The benchmark asserts exact equality of time and OHLC for every emitted candle and rejects incomplete intervals. It assumes source tick count = 1, so it is not a drop-in replacement for the production function. Historical timestamp provenance is unchanged; this benchmark does not assert market data accuracy.

Run with a locally installed Blood toolchain; in engine use `blood check`, `blood test`, `blood lint`, and `blood build --release -o /path/to/aggregate`. Then run `node benchmark.mjs /path/to/aggregate /path/to/normalized-input.tsv`. No raw data or generated binaries are committed. The script records 40 measurements per path, discards the initial 10, and checks output of M5, M15, H1. Cold time includes input reading, parsing and output transfer. Kernel timings exclude that and don't represent whole-app latency.

The Mapping caller in `market-data.js` uses this aggregation as a fallback for M5/M15 when data retrieval fails; H1 here is an additional benchmark, not evidence of an H1 live fallback.

For reproducibility: `python prepare-sample.py /path/to/m1-ny.tsv /path/to/normalized-input.tsv`, where m1-ny.tsv is the locally prepared 2019–2026 archive of active historical M1 records, with inferred NY timestamp handling on older archives. For the small sample use the first 2,400 lines of normalized-input.tsv.

## First measurements

Sample: first 20,000 active historical M1 records of each year 2019–2026, 160,000 total. All 45,159 output bars exactly matched time and OHLC. Median milliseconds (single session):

| TF | Existing JS | Equivalent streaming JS | Blood |
|---|---:|---:|---:|
| M5 | 106.122 | 4.218 | 0.363 |
| M15 | 129.766 | 3.948 | 0.266 |
| H1 | 115.918 | 2.778 | 0.240 |

Small 2,400-row sample: M5 479, M15 159, H1 39 bars, all exact matches.

| TF | Existing JS | Equivalent streaming JS | Blood kernel | Blood cold native process |
|---|---:|---:|---:|---:|
| M5 | 1.000 | 0.019 | 0.005 | 5.330 |
| M15 | 0.927 | 0.018 | 0.004 | 5.030 |
| H1 | 0.326 | 0.010 | 0.003 | 3.265 |

Blood is promising for bulk numeric work, but the optimized JS algorithm is already fast at live size. Not a basis for claiming app-wide acceleration. Browser WASM/WebView, data boundary cost inside the app, device profiling, and production input contract are untested. No production integration recommended from these results.

Additional native cold-process measurements (five subprocess launches per timeframe, median, 160k rows) were 136.56ms M5, 61.39ms M15, and 47.70ms H1. These are not comparable to JS compute-only figures; both paths require matched end-to-end measurements before integration.

## Active Chart integration (second experiment)

The active Chart `ict-workspace/app.js → engine.js → pivots()/structure()` calls a real Blood WebAssembly module. The rest of the analysis and rendering are unchanged. H4 still uses its original separate engine. Blood is loaded asynchronously; JavaScript is used until ready, for unsupported input, or permanently after a load/runtime failure until reload. A browser console can inspect `window.amyBloodPivotStatus()`. Experimental branch only:

- Default / `?blood=1`: Blood for the normalized pivot calculation.
- `?blood=js`: original JS.
- `?blood=js-batch`: comparable JS batch kernel (same algorithm and reuse as Blood).
- `?blood=verify`: compare the Blood pivot masks against JS.

Build from `experiments/blood-candles/pivot`, with Blood 0.0.30, Clang 19 and wasm-ld:

```
blood check
blood lint
blood build amy_pivot --release --target wasm32-unknown-unknown --emit cdylib -o ../../../app/src/main/assets/apps/mapping/js/ict-workspace/pivot.wasm
```

Committed binary: 4599 bytes; SHA-256 `13bfa348cc1d9d011df638f16eb89803c068ca1463659576a6fde073ee24a5c8`; no host imports. JS copies normalized f64 time/high/low to a temporary buffer, reads the confirmation bitmask, then frees the buffer. No price rounding or new trading rule.

### Test results
- 22/22 regression tests passed, including strict tie/gap, double pivots, causal prefix, complete analysis, invalid module fallback. PWA local build copied identical module.
- Actual Mapping page, local Chromium 156, 300 historical candles per timeframe seeded locally from 2026 archive (last 100,000 M1 rows, OHLC aggregated to M5/M15/H1), all external requests blocked except mocked historical Biquote responses. DOM timeframe handlers ran M15, M5, H1, H4. Chart had 9 canvases, Blood calls rose 2 → 12 → 17 → 17, verify reported no mismatch. WASM HTTP 404 rendered the Chart with JS (300 candles, 9 canvases, zero Blood calls). No page errors.
- Complete M15 `analyze()` benchmark in browser with 300 M15 and 300 H1 candles. Interleaved 40 per mode, first 10 excluded for timing. All 120 complete analysis results matched original JS; Blood call counter verified execution.

| Mode | Median | p95 |
|---|---:|---:|
| JS original | 9.1 ms | 23.6 ms |
| JS batch | 5.2 ms | 15.5 ms |
| Blood WASM | 5.8 ms | 9.3 ms |

One local browser session; initial lazy WASM load 1245.7 ms including fetch/scheduling on this cloud. This is not a measurement of FPS, whole app, startup across devices, or physical Android. Blood improves median against existing JS but not against equivalent batch JS; p95 was lower in this sample. Do not infer an app-wide speedup.

Reproduce: serve `app/src/main/assets` on localhost, then run `python experiments/blood-candles/browser-pivot-test.py /path/to/fixture.json /path/to/chromium http://127.0.0.1:8871` with Playwright installed and fixture shape `{M5:[{time,open,high,low,close}],M15:[...],H1:[...],now: seconds}`. This is an offline historical test, not live trading. No raw candle data, screenshots, official release or device build committed.
