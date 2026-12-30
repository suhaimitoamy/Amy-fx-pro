"""Evidence gallery. Never includes APK, key, raw logs or real broker data."""
import html, json, sys
from pathlib import Path
p=Path(sys.argv[1]);p.mkdir(exist_ok=True,parents=True)
r=p/'report.json';data=json.loads(r.read_text()) if r.exists() else {'mode':'FIXTURE DEMO — test did not reach UI','checks':[]}
if not r.exists():r.write_text(json.dumps(data,indent=2))
rows=''.join(f'<li>{html.escape(str(x["case"]))}: {html.escape(str(x["result"]))}</li>' for x in data.get('checks',[]))
figs=''.join(f'<figure><img src="{html.escape(x.name)}" alt="FIXTURE DEMO"><figcaption>{html.escape(x.stem)}</figcaption></figure>' for x in sorted(p.glob('*.png')))
(p/'index.html').write_text(f'<!doctype html><meta charset="utf-8"><title>FIXTURE DEMO — Exness Terminal UX</title><style>body{{background:#101b28;color:#eee;font:16px system-ui;padding:20px}}main{{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}}figure{{margin:0}}img{{max-width:100%;border:1px solid #627384}}figcaption{{padding:6px}}</style><h1>FIXTURE DEMO — offline UI evidence</h1><p>No broker calls, no production keys, no real trading or physical device. Synthetic confirmation.</p><ul>{rows}</ul><main>{figs}</main>')
