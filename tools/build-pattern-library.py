#!/usr/bin/env python3
"""
Builds /apps/mapping/data/xauusd-patterns-v1.json from real XAUUSD 2022-2026
monthly release archives (M15, M5, H1).
"""
import csv
import io
import json
import math
import os
import urllib.request
import zipfile
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

BASE_URL = "https://github.com/suhaimitoamy/Amy-fx-pro/releases/download/amyfx-market-dataset-8years"
TARGET_YEARS = ["2022", "2023", "2024", "2025", "2026"]
CACHE_DIR = "/tmp/amyfx_dataset_cache"
OUT_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "apps", "mapping", "data", "xauusd-patterns-v1.json")

TZ_NY = ZoneInfo("America/New_York")
TZ_WITA = ZoneInfo("Asia/Makassar")
TZ_UTC = timezone.utc

WINDOW_LEN = 20
M15_FWD = 4   # 15m (1 bar), 30m (2 bars), 60m (4 bars)
M5_FWD = 12   # 15m (3 bars), 30m (6 bars), 60m (12 bars)


def fetch_bytes(url: str, cache_name: str) -> bytes:
    os.makedirs(CACHE_DIR, exist_ok=True)
    cpath = os.path.join(CACHE_DIR, cache_name)
    if os.path.exists(cpath) and os.path.getsize(cpath) > 100:
        with open(cpath, "rb") as f:
            return f.read()
    req = urllib.request.Request(url, headers={"User-Agent": "amyfx-pattern-builder"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        data = resp.read()
    with open(cpath, "wb") as f:
        f.write(data)
    return data


def parse_csv_from_zip(zf: zipfile.ZipFile, tf_token: str, is_2026: bool):
    target_name = None
    for name in zf.namelist():
        if f"_{tf_token}_" in name and name.lower().endswith(".csv"):
            target_name = name
            break
    if not target_name:
        return []

    bars = []
    with zf.open(target_name) as f:
        text = io.TextIOWrapper(f, encoding="utf-8", errors="ignore")
        reader = csv.reader(text)
        header = next(reader, None)
        if not header:
            return []
        for row in reader:
            if len(row) < 5:
                continue
            ts_str = row[0].strip()
            try:
                o = float(row[1])
                h = float(row[2])
                l = float(row[3])
                c = float(row[4])
            except ValueError:
                continue
            if not (o > 100 and h >= l and h > 100 and l > 100 and c > 100):
                continue

            if is_2026 or "T" in ts_str or ts_str.endswith("Z"):
                # 2026 UTC archive includes flat zero-volume weekend/holiday bars
                vol = float(row[5]) if len(row) > 5 and row[5] else 0.0
                dt_utc = datetime.strptime(ts_str[:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=TZ_UTC)
                dt_ny = dt_utc.astimezone(TZ_NY)
                # Filter weekend closure (Fri >=17:00 NY through Sun <17:00 NY) + daily rollover flat bars
                wd = dt_ny.weekday()  # Mon=0 .. Fri=4, Sat=5, Sun=6
                if wd == 5 or (wd == 4 and dt_ny.hour >= 17) or (wd == 6 and dt_ny.hour < 17):
                    continue
                if h == l and o == c and vol <= 0.0:
                    continue
            else:
                # 2022-2025 CSV datetime is America/New_York wall clock
                dt_ny = datetime.strptime(ts_str[:19], "%Y-%m-%d %H:%M:%S").replace(tzinfo=TZ_NY)
                dt_utc = dt_ny.astimezone(TZ_UTC)
                wd = dt_ny.weekday()
                if wd == 5 or (wd == 4 and dt_ny.hour >= 17) or (wd == 6 and dt_ny.hour < 17):
                    continue

            ts = int(dt_utc.timestamp())
            dt_wita = dt_utc.astimezone(TZ_WITA)
            bars.append((ts, o, h, l, c, dt_ny, dt_wita))
    return bars


def ny_session_bucket(dt_wita: datetime, dt_ny: datetime) -> str:
    wh = dt_wita.hour
    if 6 <= wh <= 13:
        return "ASIA"
    if 14 <= wh <= 19:
        return "LONDON"
    return "NY"


def ny_trading_day(dt_ny: datetime) -> str:
    # Rollover at 17:00 NY shifts evening open into next trading day
    from datetime import timedelta
    shifted = dt_ny + timedelta(hours=7)
    return shifted.strftime("%Y-%m-%d")


def compute_h1_bias_series(h1_bars):
    """Causal H1 trend bias (+1, -1, 0) at each H1 close index."""
    biases = []
    # Compare EMA-like fast(8) vs slow(24) + HH/HL structure strictly causally
    closes = [b[4] for b in h1_bars]
    ema8 = closes[0] if closes else 0.0
    ema24 = closes[0] if closes else 0.0
    a8 = 2.0 / 9.0
    a24 = 2.0 / 25.0
    for i, b in enumerate(h1_bars):
        c = b[4]
        ema8 = c * a8 + ema8 * (1.0 - a8)
        ema24 = c * a24 + ema24 * (1.0 - a24)
        atr_h1 = max(1.0, sum(abs(h1_bars[j][2] - h1_bars[j][3]) for j in range(max(0, i - 13), i + 1)) / min(14, i + 1))
        diff = ema8 - ema24
        if diff > 0.25 * atr_h1 and c > ema24:
            biases.append(1)
        elif diff < -0.25 * atr_h1 and c < ema24:
            biases.append(-1)
        else:
            biases.append(0)
    return biases


def lookup_causal_h1_bias(ts: int, h1_ts, h1_biases) -> int:
    import bisect
    # Only use H1 bars strictly closed at or before ts (bar open <= ts - 3600)
    idx = bisect.bisect_right(h1_ts, ts - 3600) - 1
    if idx < 0:
        return 0
    return h1_biases[idx]


def compute_atr14(bars, end_idx: int) -> float:
    start = max(1, end_idx - 13)
    trs = []
    for i in range(start, end_idx + 1):
        _, o, h, l, c, _, _ = bars[i]
        pc = bars[i - 1][4]
        tr = max(h - l, abs(h - pc), abs(l - pc))
        trs.append(tr)
    if not trs:
        return max(0.25, bars[end_idx][2] - bars[end_idx][3])
    return max(0.25, sum(trs) / len(trs))


def compute_er(window) -> float:
    net = abs(window[-1][4] - window[0][1])
    path = sum(abs(window[i][4] - window[i - 1][4]) for i in range(1, len(window)))
    if path <= 1e-6:
        return 0.0
    return round(min(1.0, net / path), 2)


def compute_dr_pct(bars, end_idx: int, lookback: int) -> int:
    lo_idx = max(0, end_idx - lookback + 1)
    hi = max(bars[k][2] for k in range(lo_idx, end_idx + 1))
    lo = min(bars[k][3] for k in range(lo_idx, end_idx + 1))
    span = hi - lo
    if span <= 0.1:
        return 50
    c = bars[end_idx][4]
    pct = ((c - lo) / span) * 100.0
    return max(0, min(100, int(round(pct))))


def measure_outcome(bars, end_idx: int, steps_ahead: int, atr: float):
    fut = bars[end_idx + 1 : end_idx + 1 + steps_ahead]
    if len(fut) < steps_ahead:
        return None
    # Verify no huge weekend gap inside forward horizon (max gap 3 hours)
    for k in range(len(fut)):
        prev_ts = bars[end_idx][0] if k == 0 else fut[k - 1][0]
        if fut[k][0] - prev_ts > 3 * 3600:
            return None
    base_c = bars[end_idx][4]
    end_c = fut[-1][4]
    max_h = max(b[2] for b in fut)
    min_l = min(b[3] for b in fut)
    ret_atr = (end_c - base_c) / atr
    up_atr = max(0.0, (max_h - base_c) / atr)
    dn_atr = max(0.0, (base_c - min_l) / atr)
    if ret_atr > 0.08:
        d = 1
    elif ret_atr < -0.08:
        d = -1
    else:
        d = 0
    return [d, round(ret_atr, 2), round(up_atr, 2), round(dn_atr, 2)]


def extract_patterns(bars, h1_ts, h1_biases, tf: str, fwd_bars: int, min_gap_bars: int, max_per_year: int):
    # Pre-group indices by year so each year 2022-2026 gets balanced representation
    candidates_by_year = {int(y): [] for y in TARGET_YEARS}
    dr_lookback = 48 if tf == "M15" else 96

    i = WINDOW_LEN + 14
    limit = len(bars) - fwd_bars - 1
    while i < limit:
        win = bars[i - WINDOW_LEN + 1 : i + 1]
        # Skip if window crosses a weekend (> 3h gap)
        broken = False
        for k in range(1, len(win)):
            if win[k][0] - win[k - 1][0] > 3 * 3600:
                broken = True
                break
        if broken:
            i += 1
            continue

        # Skip rollover NY hour 17:00
        dt_ny = win[-1][5]
        if dt_ny.hour == 17:
            i += 1
            continue

        atr = compute_atr14(bars, i)
        if atr < (0.35 if tf == "M15" else 0.20):
            i += 1
            continue

        o15_steps = 1 if tf == "M15" else 3
        o30_steps = 2 if tf == "M15" else 6
        o60_steps = 4 if tf == "M15" else 12
        o15 = measure_outcome(bars, i, o15_steps, atr)
        o30 = measure_outcome(bars, i, o30_steps, atr)
        o60 = measure_outcome(bars, i, o60_steps, atr)
        if o15 is None or o30 is None or o60 is None:
            i += 1
            continue

        yr = win[-1][6].year
        if yr not in candidates_by_year:
            i += 1
            continue

        ts = win[-1][0]
        bp = win[-1][4]
        ses = ny_session_bucket(win[-1][6], dt_ny)
        h1_b = lookup_causal_h1_bias(ts, h1_ts, h1_biases)
        er = compute_er(win)
        dr = compute_dr_pct(bars, i, dr_lookback)

        # Local window trend (+1 bull / -1 bear / 0 balanced)
        net_win = (win[-1][4] - win[0][1]) / atr
        m_dir = 1 if net_win > 0.6 else (-1 if net_win < -0.6 else 0)

        # Compact bars relative to bp (last closed price)
        pb = [
            [
                round(b[1] - bp, 2),
                round(b[2] - bp, 2),
                round(b[3] - bp, 2),
                round(b[4] - bp, 2),
            ]
            for b in win
        ]
        fb = [
            [
                round(b[1] - bp, 2),
                round(b[2] - bp, 2),
                round(b[3] - bp, 2),
                round(b[4] - bp, 2),
            ]
            for b in bars[i + 1 : i + 1 + fwd_bars]
        ]

        # Score salience (killzones & active price action slightly favored while preserving balanced regime samples)
        dt_wita = win[-1][6]
        wh = dt_wita.hour
        in_kz = (9 <= wh <= 11) or (13 <= wh <= 15) or (20 <= wh or wh <= 1)
        range_span = (max(b[2] for b in win) - min(b[3] for b in win)) / atr
        # Deterministic spacing + slight preference for clean non-dead windows
        rec = {
            "id": f"{tf}_{dt_wita.strftime('%Y%m%d_%H%M')}",
            "tf": tf,
            "ts": ts,
            "wita": dt_wita.strftime("%Y-%m-%d %H:%M"),
            "day": ny_trading_day(dt_ny),
            "yr": yr,
            "ses": ses,
            "h1": h1_b,
            "md": m_dir,
            "dr": dr,
            "er": er,
            "atr": round(atr, 2),
            "bp": round(bp, 2),
            "pb": pb,
            "fb": fb,
            "o15": o15,
            "o30": o30,
            "o60": o60,
            "_score": (1.5 if in_kz else 0.0) + min(range_span, 8.0) * 0.15,
        }
        candidates_by_year[yr].append(rec)
        i += min_gap_bars

    selected = []
    for yr in sorted(candidates_by_year.keys()):
        pool = candidates_by_year[yr]
        if len(pool) <= max_per_year:
            chosen = pool
        else:
            # Uniform chronological stride across the entire year so all months & seasons are covered evenly
            step = len(pool) / float(max_per_year)
            chosen = [pool[int(k * step)] for k in range(max_per_year)]
        for r in chosen:
            r.pop("_score", None)
            selected.append(r)
    return selected


def main():
    print("Fetching manifest...")
    manifest = json.loads(fetch_bytes(f"{BASE_URL}/manifest_months.json", "manifest_months.json"))
    all_m15, all_m5, all_h1 = [], [], []

    for y in TARGET_YEARS:
        items = manifest.get(y, [])
        is_2026 = (y == "2026")
        print(f"Downloading & parsing {y} ({len(items)} months)...")
        for item in items:
            fname = item["file"]
            raw = fetch_bytes(f"{BASE_URL}/{fname}", fname)
            zf = zipfile.ZipFile(io.BytesIO(raw))
            all_h1.extend(parse_csv_from_zip(zf, "H1", is_2026))
            all_m15.extend(parse_csv_from_zip(zf, "M15", is_2026))
            all_m5.extend(parse_csv_from_zip(zf, "M5", is_2026))

    # Deduplicate & sort strictly ascending by timestamp
    def dedup_sort(arr):
        seen = {}
        for row in arr:
            seen[row[0]] = row
        return [seen[k] for k in sorted(seen.keys())]

    all_h1 = dedup_sort(all_h1)
    all_m15 = dedup_sort(all_m15)
    all_m5 = dedup_sort(all_m5)
    print(f"Total clean bars: H1={len(all_h1)}, M15={len(all_m15)}, M5={len(all_m5)}")

    h1_ts = [b[0] for b in all_h1]
    h1_biases = compute_h1_bias_series(all_h1)

    m15_patterns = extract_patterns(all_m15, h1_ts, h1_biases, "M15", M15_FWD, min_gap_bars=12, max_per_year=360)
    m5_patterns = extract_patterns(all_m5, h1_ts, h1_biases, "M5", M5_FWD, min_gap_bars=36, max_per_year=280)

    combined = m15_patterns + m5_patterns
    payload = {
        "version": 1,
        "symbol": "XAUUSD",
        "windowBars": WINDOW_LEN,
        "years": [2022, 2026],
        "counts": {
            "total": len(combined),
            "M15": len(m15_patterns),
            "M5": len(m5_patterns),
        },
        "patterns": combined,
    }

    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_PATH) / 1024.0
    print(f"Wrote {OUT_PATH}: total={len(combined)} (M15={len(m15_patterns)}, M5={len(m5_patterns)}), size={size_kb:.1f} KB")

    # Quick blind sanity summary: check 2022-2025 vs 2026 base rate UP/DOWN parity
    p22_25 = [p for p in m15_patterns if p["yr"] <= 2025]
    p26 = [p for p in m15_patterns if p["yr"] == 2026]
    up22 = sum(1 for p in p22_25 if p["o15"][0] == 1)
    up26 = sum(1 for p in p26 if p["o15"][0] == 1)
    print(f"Sanity M15 15m UP rate: 2022-2025={up22}/{len(p22_25)} ({(up22/max(1,len(p22_25)))*100:.1f}%), 2026={up26}/{len(p26)} ({(up26/max(1,len(p26)))*100:.1f}%)")


if __name__ == "__main__":
    main()
