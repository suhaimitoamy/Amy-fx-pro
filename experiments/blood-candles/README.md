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
