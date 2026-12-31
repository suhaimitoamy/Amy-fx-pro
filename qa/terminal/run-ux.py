"""ADB UI test against the isolated, synthetic, offline Beta; screenshots ONLY."""
import argparse, hashlib, json, re, subprocess, sys, time, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
PARSER=argparse.ArgumentParser();PARSER.add_argument('--base',required=True);PARSER.add_argument('--candidate',required=True);PARSER.add_argument('--out',required=True);args=PARSER.parse_args()
OUT=Path(args.out);OUT.mkdir(parents=True,exist_ok=True)
PACKAGE='com.amyelitesuite.learningpreview.brokerbeta.uitest'; ACTIVITY='com.amyelitesuite.MainActivity'
REPORT=[]
def adb(*a,timeout=25,check=True):
    p=subprocess.run(['adb',*a],capture_output=True,timeout=timeout,check=check)
    return p.stdout

def xml():
    adb('shell','rm','-f','/sdcard/exness_fixture_ui.xml')
    adb('shell','uiautomator','dump','/sdcard/exness_fixture_ui.xml',timeout=20)
    x=adb('exec-out','cat','/sdcard/exness_fixture_ui.xml')
    return ET.fromstring(x)

def nodes():
    return list(xml().iter('node'))

def contains(n,text,exact=False):
    v=n.attrib.get('text','') or n.attrib.get('content-desc','')
    return v.casefold()==text.casefold() if exact else text.casefold() in v.casefold()

def wait_text(text,seconds=25,exact=False,enabled=False):
    end=time.monotonic()+seconds
    while time.monotonic()<end:
        try:
            for n in nodes():
                if contains(n,text,exact) and (not enabled or n.attrib.get('enabled')=='true'):return n
        except (subprocess.SubprocessError,ET.ParseError): pass
        time.sleep(.4)
    raise AssertionError('Missing UI element '+text)

def click(text,exact=False,scroll=False):
    for i in range(6 if scroll else 1):
        try:
            n=wait_text(text,seconds=8 if scroll else 30,exact=exact,enabled=True)
            if n.attrib.get('enabled')=='false':raise AssertionError('UI disabled '+text)
            b=[int(x) for x in re.findall(r'\d+',n.attrib['bounds'])];assert len(b)==4 and b[2]>b[0] and b[3]>b[1]
            adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(.5);return
        except AssertionError:
            if not scroll or i==5: raise
            adb('shell','input','swipe','320','920','320','280','300');time.sleep(.4)

def wait_visible(text,exact=False):
    # Start at top, scroll down until the actual visible node is found.
    for _ in range(3):adb('shell','input','swipe','320','280','320','970','260')
    for _ in range(7):
        try:return wait_text(text,seconds=5,exact=exact)
        except AssertionError:adb('shell','input','swipe','320','950','320','280','260')
    raise AssertionError('Missing visible UI '+text)

def bounds(n):
    values = tuple(map(int, re.findall(r'-?\d+', n.get('bounds', ''))))
    return values if len(values) == 4 else (0, 0, 0, 0)


def full_chart_refresh_bounds(root, require_enabled=True):
    parents = {child: parent for parent in root.iter() for child in parent}
    matching = [n for n in root.iter('node')
                if n.get('package') == PACKAGE
                and n.get('class') == 'android.widget.Button'
                and contains(n, 'Perbarui chart', exact=True)]
    if len(matching) != 1:
        return None
    n = matching[0]
    if (require_enabled and n.get('enabled') != 'true') or n.get('clickable') != 'true':
        return None
    parent = parents.get(n)
    while parent is not None and parent.get('class') != 'android.widget.ScrollView':
        parent = parents.get(parent)
    if parent is None:
        return None
    x1, y1, x2, y2 = bounds(n)
    sx1, sy1, sx2, sy2 = bounds(parent)
    # CI overrides wm size to 640x1280 and density to 320 (2px/dp).
    # UiAutomator reports clipped bounds. A 48dp minimum-height button wholly
    # inside its scroll viewport (strict vertical guards) proves it isn't a sliver.
    if (0 <= sx1 <= x1 < x2 <= sx2 <= 640
            and 0 <= sy1 < y1 < y2 < sy2 <= 1280
            and y2-y1 >= 96):
        return (x1, y1, x2, y2)
    return None


def chart_scroll_viewport(root):
    scrolls = [n for n in root.iter('node')
               if n.get('package') == PACKAGE and n.get('class') == 'android.widget.ScrollView']
    assert len(scrolls) == 1, 'Missing unique chart viewport'
    x1, y1, x2, y2 = bounds(scrolls[0])
    assert y2-y1 >= 100 and x2>x1, 'Invalid chart viewport'
    return scrolls[0], (x1, y1, x2, y2)


def scroll_chart_to_top():
    # Scrolling is purely a viewport operation. Do not select Chart again:
    # selection could itself make a candle request and obscure the tap proof.
    # The fixed 640x1280 CI viewport and 200–330dp chart needs at most a few
    # swipes from the refresh controls; repeated downward finger motions
    # reach the top even if the asynchronous status text changes.
    for _ in range(4):
        node, (x1, y1, x2, y2) = chart_scroll_viewport(xml())
        if node.get('scrollable') != 'true':
            break
        x = (x1+x2)//2
        adb('shell', 'input', 'swipe', str(x), str(y1+(y2-y1)//4),
            str(x), str(y1+3*(y2-y1)//4), '350')
        time.sleep(.3)


def verify_chart_refresh_at_large_font(tf="M5", side="Bid", font="1.3", before_shot="12b-small-font-chart-controls", after_shot="12c-small-font-chart-refreshed"):
    assert float(adb('shell', 'settings', 'get', 'system', 'font_scale').decode().strip()) == float(font)
    # Start on Chart at the top; only swipe when the current node is clipped.
    # Use the actual scrollable viewport to avoid tapping a sticky nav button.
    for _ in range(6):
        root = xml()
        b = full_chart_refresh_bounds(root)
        if b is not None:
            snapshot(before_shot)
            # Specific candles endpoint counter, not a general signed read:
            # concurrent quote ticker activity cannot be mistaken for a tap.
            before = int(prefs().get('candlesCount', '0'))
            for attempt in range(2):
                # A live fixture ticker can briefly occupy the executor. Retry
                # once only if no candle request occurred, using fresh bounds.
                if int(prefs().get('candlesCount', '0')) <= before:
                    deadline = time.monotonic()+8
                    b = full_chart_refresh_bounds(xml())
                    while b is None and time.monotonic()<deadline:
                        time.sleep(.3)
                        b = full_chart_refresh_bounds(xml())
                    assert b is not None, 'Chart refresh clipped or disabled before tap'
                    adb('shell', 'input', 'tap', str((b[0]+b[2])//2), str((b[1]+b[3])//2))
                end = time.monotonic()+(5 if attempt==0 else 20)
                while time.monotonic() < end:
                    if int(prefs().get('candlesCount', '0')) > before:
                        scroll_chart_to_top()
                        assert int(prefs().get('candlesCount','0'))==before+1
                        wait_chart_loaded(tf,side)
                        snapshot(after_shot)
                        return
                    time.sleep(.3)
            raise AssertionError('Fully visible chart refresh did not request candles')
        if full_chart_refresh_bounds(root, require_enabled=False) is not None:
            time.sleep(.5)
            continue
        scroll, (x1, y1, x2, y2) = chart_scroll_viewport(root)
        assert scroll.get('scrollable') == 'true', 'Missing scrollable chart viewport'
        x = (x1+x2)//2
        adb('shell', 'input', 'swipe', str(x), str(y1+3*(y2-y1)//4),
            str(x), str(y1+(y2-y1)//4), '350')
        time.sleep(.5)
    raise AssertionError('Chart refresh never became fully visible and clickable')


def assert_absent_in_scroll(text):
    for _ in range(3):adb('shell','input','swipe','320','280','320','970','260')
    for _ in range(7):
        assert not any(contains(n,text) and n.attrib.get('enabled')=='true' for n in nodes()),'Unexpected enabled control '+text
        adb('shell','input','swipe','320','950','320','280','260')

def snapshot(name):
    file=OUT/(name+'.png');file.write_bytes(adb('exec-out','screencap','-p'));assert file.stat().st_size>3000

def prefs():
    # Only the disposable synthetic app is debuggable; never inspect a real Beta or secret.
    x=adb('shell','run-as',PACKAGE,'cat','shared_prefs/exness_ux_fixture.xml')
    root=ET.fromstring(x);return {e.attrib.get('name'):e.attrib.get('value',e.text) for e in root}

def verify_count(name,n):assert int(prefs().get(name,'0'))==n,f'Wrong fixture {name}'

def launch_diagnostics():
    def read(*args):
        try:
            return adb(*args, timeout=10, check=False).decode(
                'utf-8', 'replace')
        except subprocess.SubprocessError:
            return ''

    activities = read('shell', 'dumpsys', 'activity', 'activities')
    for line in activities.splitlines():
        if not re.search(r'topResumedActivity|mResumedActivity', line):
            continue
        if PACKAGE in line:
            resumed = ('Terminal' if 'ExnessPilotActivity' in line
                       else 'Main' if 'MainActivity' in line
                       else 'Other fixture activity')
        else:
            resumed = 'Outside fixture'
        print('Resumed:', resumed, flush=True)

    pid = read('shell', 'pidof', PACKAGE).strip()
    print('Fixture process alive:', bool(pid), flush=True)

    packages = read('shell', 'pm', 'list', 'packages', '-U', PACKAGE)
    match = re.search(
        r'package:' + re.escape(PACKAGE) + r'\s+uid:(\d+)', packages)
    if not match:
        print('Fixture UID unavailable', flush=True)
        return

    marker = read('logcat', '-b', 'main', '-d',
                  '--uid=' + match.group(1), '-v', 'raw',
                  'ExnessUxFixture:I', '*:S')
    print('Home feed suppression observed:',
          'HOME_FEED_SUPPRESSED' in marker, flush=True)

    crash = read('logcat', '-b', 'crash', '-d',
                 '--uid=' + match.group(1), '-v', 'raw')

    found = False
    for line in crash.splitlines()[-180:]:
        exception = re.match(
            r'^\s*(?:Caused by:\s*)?'
            r'([\w.$]+(?:Exception|Error))\b', line)
        frame = re.match(
            r'^\s*at\s+'
            r'((?:com\.amyelitesuite|okhttp3|okio|'
            r'com\.google\.firebase|com\.google\.android|'
            r'androidx|android\.webkit|org\.chromium|'
            r'java\.net|libcore\.io)\.[\w.$<>]+)'
            r'\(([\w.-]+\.(?:kt|java):\d+)\)', line)
        if exception:
            print('Exception:', exception.group(1), flush=True)
            found = True
        elif frame:
            print('Fixture frame:', *frame.groups(), flush=True)
            found = True

    if not found:
        print('No matching Java crash frames', flush=True)
        if not pid:
            exits = read('shell', 'dumpsys', 'activity', 'exit-info', PACKAGE)
            for reason in re.findall(r'\breason\s*=\s*(\d+)', exits)[:3]:
                print('Fixture exit reason:', reason, flush=True)

def require_terminal():
    raw = adb('shell', 'dumpsys', 'activity', 'activities',
              timeout=10).decode('utf-8', 'replace')
    resumed = [line for line in raw.splitlines()
               if re.search(r'topResumedActivity|mResumedActivity', line)]
    if not any(PACKAGE in line and 'ExnessPilotActivity' in line
               for line in resumed):
        raise AssertionError('Terminal no longer resumed')

def pairing_field(n):
    return (n.get('package') == PACKAGE
            and (n.get('class') == 'android.widget.EditText'
                 or n.get('content-desc') == 'FIXTURE_PAIRING_CODE'))

def focus_pairing_code():
    end = time.monotonic() + 15
    while time.monotonic() < end:
        require_terminal()
        try:
            edits = [n for n in nodes() if pairing_field(n)]
        except (subprocess.SubprocessError, ET.ParseError):
            time.sleep(.5)
            continue

        fields = []
        for n in edits:
            b = list(map(int, re.findall(
                r'-?\d+', n.get('bounds', ''))))
            if (n.get('enabled') == 'true'
                    and len(b) == 4
                    and 0 <= b[0] < b[2] <= 640
                    and 0 <= b[1] < b[3] <= 1280):
                fields.append((n, b))

        print('Pairing EditText count:', len(edits),
              'visible enabled:', len(fields),
              'password true:', sum(
                  n.get('password') == 'true' for n in edits),
              flush=True)

        if len(fields) > 1:
            raise AssertionError('Ambiguous pairing fields')

        if len(fields) == 1:
            _, b = fields[0]
            require_terminal()
            adb('shell', 'input', 'tap',
                str((b[0]+b[2])//2),
                str((b[1]+b[3])//2))
            time.sleep(.5)
            require_terminal()
            focused = [n for n in nodes() if pairing_field(n)
                       and n.get('enabled') == 'true'
                       and n.get('focused') == 'true']
            if len(focused) == 1:
                return
            print('Pairing field focus not verified', flush=True)

        time.sleep(.5)

    raise AssertionError('No visible enabled focused fixture EditText')

def launch():
    adb('shell', 'am', 'force-stop', PACKAGE)
    adb('logcat', '-b', 'crash', '-c', check=False)
    try:
        p = subprocess.run([
            'adb', 'shell', 'am', 'start', '-W',
            '-a', 'android.intent.action.MAIN',
            '-c', 'android.intent.category.LAUNCHER',
            '-n', PACKAGE + '/' + ACTIVITY
        ], capture_output=True, text=True, timeout=40)

        result = p.stdout + '\n' + p.stderr
        status = re.search(r'(?m)^Status:\s*(\w+)', result)
        print('Launch exit:', p.returncode,
              'status:', status.group(1) if status else 'unknown',
              flush=True)

        for field in ('TotalTime', 'WaitTime'):
            m = re.search(r'(?m)^' + field + r':\s*(\d+)', result)
            if m:
                print(field, m.group(1), flush=True)

        if p.returncode or re.search(
                r'(?im)^Error|SecurityException|Permission Denial',
                result):
            raise AssertionError('Fixture launcher rejected')

        launch_diagnostics()
        wait_text('Koneksi', seconds=45, exact=True)

    except Exception:
        launch_diagnostics()
        raise

def select(tab):click(tab,exact=True)
def step(name, fn):
    try:
        fn()
        REPORT.append({'case': name, 'result': 'PASS'})
    except Exception as exc:
        REPORT.append({'case': name, 'result': 'FAIL',
                       'reason': str(exc)[:150]})
        try:
            launch_diagnostics()
        except Exception:
            print('Failure diagnostics unavailable', flush=True)
        try:
            require_terminal()
            snapshot('failure')
        except Exception:
            print('Terminal screenshot unavailable', flush=True)
        raise

def pair():
    launch()
    require_terminal()
    snapshot('00-connection')
    focus_pairing_code()
    require_terminal()
    adb('shell', 'input', 'text', 'A'*32)
    time.sleep(.5)
    require_terminal()
    click('Hubungkan demo', scroll=True)
    time.sleep(2)
    select('Trade')
    wait_text('Saldo:', seconds=45)
    verify_count('pairCount', 1)
    snapshot('01-trade-initial')

def resume_and_update():
    before=prefs();fingerprint=before['fingerprint'];signed=int(before['signedReads']);launch();select('Trade');wait_text('Saldo:',seconds=45);verify_count('pairCount',1);assert prefs()['fingerprint']==fingerprint;assert int(prefs()['signedReads'])>signed
    signed=int(prefs()['signedReads']);adb('install','-r',args.candidate,timeout=90);launch();wait_text('••••1234',seconds=45);select('Trade');wait_text('Saldo:',seconds=45);after=prefs();assert after['fingerprint']==fingerprint and int(after['pairCount'])==1 and int(after['signedReads'])>signed;snapshot('02-paired-after-update')

def profile_route():
    select('Koneksi');click('Kembali ke Amy FX Pro',scroll=True);click('Profil',exact=True);click('Exness Demo · Terminal',scroll=True);wait_text('••••1234',seconds=45);verify_count('pairCount',1);snapshot('02b-profile-entry')

def wait_chart_loaded(tf,side='Bid',count=60):
    label=f'{tf} · {side} · {count} candle tertutup' if count else f'{tf} · {side} · Belum ada candle tertutup'
    return wait_text(label,seconds=30,exact=True)


def click_timeframe(tf):
    # Scroll horizontally within the visible timeframe strip (not the chart).
    order=('M1','M3','M5','M15','M30','H1','H4')
    for _ in range(8):
        tree=xml()
        strips=[n for n in tree.iter('node') if n.get('class')=='android.widget.HorizontalScrollView' and n.get('content-desc')=='Timeframe chart']
        assert len(strips)==1,'Missing timeframe strip'
        sx1,sy1,sx2,sy2=bounds(strips[0])
        controls=[n for n in strips[0].iter('node') if n.get('class')=='android.widget.Button' and n.get('text') in order]
        matching=[n for n in controls if n.get('text')==tf]
        if matching:
            b=bounds(matching[0])
            if sx1<=b[0]<b[2]<=sx2 and sy1<=b[1]<b[3]<=sy2 and b[2]-b[0]>=96 and b[3]-b[1]>=96:
                n=matching[0]
                if n.get('enabled')=='true' and n.get('clickable')=='true':
                    adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));time.sleep(.5);return
                time.sleep(.4);continue
        displayed=[order.index(n.get('text')) for n in controls if bounds(n)[2]-bounds(n)[0]>=96]
        left=not displayed or order.index(tf)>max(displayed)
        y=(sy1+sy2)//2;x1=sx1+(sx2-sx1)//5;x2=sx2-(sx2-sx1)//5
        adb('shell','input','swipe',str(x2 if left else x1),str(y),str(x1 if left else x2),str(y),'350')
        time.sleep(.4)
    raise AssertionError('Timeframe control was not wholly visible/clickable: '+tf)


QUOTE_ROLLOVER_UTC='2026-01-01T20:15:30Z'
WITA = timezone(timedelta(hours=8))
QUOTE_LABEL = re.compile(r'(Harga terbaru|Harga terakhir · bukan live) · (\d{2}-\d{2}-\d{4} \d{2}:\d{2}:\d{2}) WITA')


def quote_label(timestamp, now_ms):
    expected = datetime.fromisoformat(timestamp.replace('Z', '+00:00'))
    age = now_ms-int(expected.timestamp()*1000)
    kind = 'Harga terbaru' if 0 <= age <= 5000 else 'Harga terakhir · bukan live'
    return kind + ' · ' + expected.astimezone(WITA).strftime('%d-%m-%Y %H:%M:%S') + ' WITA'


def wita_timestamp(timestamp):
    return datetime.fromisoformat(timestamp.replace('Z', '+00:00')).astimezone(WITA).strftime('%d-%m-%Y %H:%M:%S')


def wait_quote_loaded(expected_kind='Harga terbaru', fixed_timestamp=None):
    wait_text('3500.1',seconds=30,exact=True);wait_text('3500.3',seconds=30,exact=True)
    end=time.monotonic()+30
    while time.monotonic()<end:
        try:
            # Capture fixture timestamps bracketing the XML dump. If the ticker
            # refreshed between observations, accept only one of these exact
            # synthetic UTC timestamps converted independently to UTC+8.
            before=prefs().get('lastQuoteTimestamp')
            matches=[QUOTE_LABEL.fullmatch(n.get('text','')) for n in nodes()]
            after=prefs().get('lastQuoteTimestamp')
            matches=[m for m in matches if m]
            timestamps=(fixed_timestamp,) if fixed_timestamp else tuple(t for t in (before,after) if t)
            if (len(matches)==1 and matches[0][1]==expected_kind
                    and any(matches[0][2]==wita_timestamp(t) for t in timestamps)):
                return
        except (subprocess.SubprocessError,ET.ParseError):pass
        time.sleep(.4)
    raise AssertionError('Quote WITA timestamp or recency label differs from fixture')


def quote_recency_and_rollover():
    # The fixed offline quote crosses into the next WITA calendar day, not just
    # a timezone suffix. It must be stale; future timestamps must be stale too.
    for flag, fixed in (('quote-rollover', QUOTE_ROLLOVER_UTC), ('quote-near-stale', None), ('quote-future', None)):
        mode(flag);launch();select('Harga')
        wait_quote_loaded('Harga terakhir · bukan live',fixed_timestamp=fixed)
        suffix=flag.removeprefix('quote-')
        if fixed:
            wait_text('Harga terakhir · bukan live · 02-01-2026 04:15:30 WITA',exact=True)
        snapshot('03b-quote-'+suffix)
    mode('');launch();select('Harga');wait_quote_loaded()
    snapshot('03b-quote-fresh')
    select('Trade');wait_text('Saldo:',seconds=45)

def chart_and_quotes():
    select('Harga');click('Perbarui harga',scroll=True);wait_text('Bid:',seconds=30);wait_quote_loaded();wait_text('••••1234');snapshot('03-harga');select('Chart');wait_chart_loaded('M5');wait_text('••••1234');snapshot('04-chart');select('Riwayat');wait_text('Tidak ada eksekusi',seconds=30);wait_text('••••1234');snapshot('05-history-empty');select('Trade');wait_text('Saldo:',seconds=45)

def chart_timeframes():
    select('Chart')
    for tf in ('M1','M5','M15','M30','H1','H4'):
        click_timeframe(tf);wait_chart_loaded(tf)
    click_timeframe('M5');wait_chart_loaded('M5')
    signed=int(prefs()['signedReads'])
    end=time.monotonic()+25
    while int(prefs()['signedReads'])<=signed and time.monotonic()<end:time.sleep(.5)
    assert int(prefs()['signedReads'])>signed,'No ticker read while chart open'
    wait_text('Harga Exness diperiksa.',seconds=25,exact=True)
    wait_chart_loaded('M5')
    snapshot('04b-chart-timeframes')
    select('Trade');wait_text('Saldo:',seconds=45)

SELECTED_CANDLE=re.compile(r'Chart (Bid|Ask), (.+?) WITA, buka ([0-9.]+), tertinggi ([0-9.]+), terendah ([0-9.]+), tutup ([0-9.]+)')


def selected_candle(side):
    def read():
        for n in nodes():
            m=SELECTED_CANDLE.fullmatch(n.get('content-desc',''))
            if m and m[1]==side:return m.groups()
    end=time.monotonic()+15
    while time.monotonic()<end:
        m=read()
        if m:return m
        time.sleep(.3)
    raise AssertionError('Missing selected candle '+side)


def pick_chart_candle():
    n=wait_text('Chart Bid, candle tertutup',exact=True)
    x1,y1,x2,y2=bounds(n)
    assert x2-x1>=200 and y2-y1>=160,'Chart not accessible to select'
    adb('shell','input','tap',str(x1+(x2-x1)//3),str(y1+2*(y2-y1)//3))
    return selected_candle('Bid')


def assert_fixture_ohlc(selected,tf='M3'):
    side,local,*values=selected
    data=prefs();assert data['lastCandleTf']==tf
    step={'M1':60,'M3':180,'M5':300,'M15':900,'M30':1800,'H1':3600,'H4':14400}[tf]
    end=int(data['lastCandleEnd'])
    hits=[i for i in range(1,61) if datetime.fromtimestamp(end-i*step,WITA).strftime('%d %b %H:%M')==local]
    assert len(hits)==1,(local,hits)
    i=hits[0]
    o=3500000+(i%7)*120;c=o+(110 if i%2==0 else -70)
    if side=='Ask':
        o=o+100+(i%3)*20;c=c+180+(i%4)*10
        expected=(o,max(o,c)+150,min(o,c)-50,c)
    else:expected=(o,max(o,c)+100,min(o,c)-100,c)
    assert tuple(values)==tuple(f'{v/1000:.3f}' for v in expected), (selected,expected)


def both_candle_controls():
    for font in ('1.0','1.3'):
        adb('shell','settings','put','system','font_scale',font)
        launch();select('Chart');wait_chart_loaded('M5')
        before=int(prefs().get('candlesCount','0'))
        click_timeframe('M3');wait_chart_loaded('M3')
        assert int(prefs()['candlesCount'])==before+1
        suffix='100' if font=='1.0' else '130'
        snapshot('21-m3-bid-'+suffix)
        base=pick_chart_candle();assert_fixture_ohlc(base)
        count=int(prefs()['candlesCount'])
        click('Ask',exact=True);wait_chart_loaded('M3','Ask')
        other=selected_candle('Ask');assert_fixture_ohlc(other)
        assert other[1]==base[1] and other[2:]!=base[2:]
        assert int(prefs()['candlesCount'])==count
        snapshot('22-m3-ask-'+suffix)
        click('Bid',exact=True);wait_chart_loaded('M3','Bid');assert selected_candle('Bid')==base
        assert int(prefs()['candlesCount'])==count
        click('Ask',exact=True);wait_chart_loaded('M3','Ask')
        verify_chart_refresh_at_large_font('M3','Ask',font,
            '23-m3-ask-refresh-control-'+suffix,'24-m3-ask-refreshed-'+suffix)
        assert int(prefs()['candlesCount'])==count+1
        fresh=selected_candle('Ask');assert fresh[1]==other[1];assert_fixture_ohlc(fresh)
        snapshot('25-m3-ask-selected-'+suffix)
    adb('shell','settings','put','system','font_scale','1.0')
    launch();select('Trade');wait_text('Saldo:',seconds=45)


def count_candle_reads():
    data=prefs()
    return int(data.get('candlesBothCount',0)),int(data.get('candlesLegacyCount',0))


def candle_contract_fixtures():
    mode('candle-legacy');launch();before=count_candle_reads()
    select('Chart');wait_chart_loaded('M5');wait_text('Mode Bid lama')
    # The quote ticker updates the global status every eight seconds. The
    # compatibility notice must persist independently after that update.
    wait_text('Harga Exness diperiksa.',seconds=25,exact=True)
    wait_text('Mode Bid lama')
    assert count_candle_reads()==(before[0]+1,before[1]+1)
    assert wait_text('M3',exact=True).get('enabled')=='false'
    assert wait_text('Ask',exact=True).get('enabled')=='false'
    click_timeframe('M1');wait_chart_loaded('M1');wait_text('Mode Bid lama')
    assert count_candle_reads()==(before[0]+1,before[1]+2)
    snapshot('26-candle-legacy')
    for flag,count in (('candle-empty',0),('candle-gap',59)):
        mode(flag);launch();before=count_candle_reads()
        select('Chart');wait_chart_loaded('M5','Bid',count)
        assert count_candle_reads()==(before[0]+1,before[1])
        click('Ask',exact=True);wait_chart_loaded('M5','Ask',count)
        assert count_candle_reads()==(before[0]+1,before[1])
        snapshot('26-'+flag)
    for flag in ('candle-missing-ask','candle-invalid-ohlc','candle-wrong-tf','candle-active','candle-unsealed','candle-429','candle-401','candle-403','candle-timeout','candle-identity','candle-rubbish'):
        mode(flag);launch();before=count_candle_reads()
        select('Chart')
        end=time.monotonic()+25
        while time.monotonic()<end and count_candle_reads()==before:time.sleep(.3)
        assert count_candle_reads()==(before[0]+1,before[1])
        wait_text('Candle belum tersedia')
        # No valid page, no Ask button and no implicit legacy request.
        assert wait_text('Ask',exact=True).get('enabled')=='false'
        assert count_candle_reads()==(before[0]+1,before[1])
        snapshot('27-'+flag)
    mode('');launch();select('Trade');wait_text('Saldo:',seconds=45)


def portfolio_projection_fixtures():
    mode('portfolio-missing');launch();select('Trade')
    wait_text('+0.20',exact=True);wait_visible('POSISI ( 2 )');wait_visible('ORDER ( 1 )')
    wait_visible('Sekarang: —  Profit: — —');wait_visible('Profit: 0.00 USD')
    assert wait_visible('BUY · 0,01').get('enabled')=='false'
    assert_absent_in_scroll('Tutup posisi demo')
    snapshot('30-portfolio-missing')
    mode('portfolio-conflict');launch();select('Trade');wait_text('— (belum terverifikasi)',exact=True)
    snapshot('31-portfolio-conflict')
    mode('portfolio-pagination');launch();select('Riwayat')
    wait_text('Eksekusi & biaya');wait_text('Hasil: 1.10 USD');click('Muat berikutnya',scroll=True)
    end=time.monotonic()+25
    while int(prefs().get('portfolioPage2Attempts','0'))<1 and time.monotonic()<end:time.sleep(.4)
    verify_count('portfolioPage2Attempts',1)
    wait_text('Hasil: 1.10 USD');click('Muat berikutnya',scroll=True)
    verify_count('portfolioPage2Attempts',2)
    result=wait_text('Hasil: 2.20 USD').get('text','')
    assert result.count('Hasil: 1.10 USD')==1 and 'admin_fee' in result and 'swap_fee' in result and 'Hasil: — —' in result
    snapshot('32-portfolio-history')
    # A non-DEMO response after a valid first page must remove account data, not retain it as a retryable transport error.
    mode('portfolio-identity');launch();select('Riwayat');wait_text('Hasil: 8.80 USD')
    click('Muat berikutnya',scroll=True)
    wait_text('Akun belum terverifikasi');wait_text('Riwayat belum diperbarui')
    assert_absent_in_scroll('Hasil: 8.80 USD');assert_absent_in_scroll('Muat berikutnya')
    snapshot('33-portfolio-identity-lock')
    select('Trade');wait_text('Akun belum terverifikasi')
    assert wait_visible('BUY · 0,01').get('enabled')=='false'
    assert wait_visible('SELL · 0,01').get('enabled')=='false'
    assert_absent_in_scroll('Tutup posisi demo')
    # Reopen with the same masked suffix but a new local session: old page disappears.
    mode('');launch();select('Riwayat');wait_text('Tidak ada eksekusi');wait_text('••••1234')
    select('Trade');wait_text('Saldo:',seconds=45);wait_visible('POSISI ( 0 )')
    verify_count('openCount',0);verify_count('closeCount',0)


def cancel_and_open():
    click('SELL · 0,01',scroll=True);wait_text('SELL DEMO',seconds=30);click('Batal',exact=True);verify_count('openCount',0);time.sleep(1);select('Trade');wait_text('Saldo:');click('BUY · 0,01',scroll=True);wait_text('BUY DEMO',seconds=30);snapshot('06-manual-preview');click('Batal',exact=True);verify_count('openCount',0);time.sleep(2);select('Trade');wait_text('Saldo:');click('BUY · 0,01',scroll=True);wait_text('BUY DEMO');click('Konfirmasi demo',exact=True);time.sleep(2);verify_count('openCount',1);select('Trade');wait_visible('POSISI ( 1 )');snapshot('07-position');assert wait_visible('BUY · 0,01').attrib.get('enabled')=='false';assert wait_visible('SELL · 0,01').attrib.get('enabled')=='false'

def close():
    wait_visible('Tutup posisi demo 0,01',exact=True);click('Tutup posisi demo 0,01',exact=True,scroll=True);wait_text('Tutup posisi DEMO XAUUSD');snapshot('08-close-preview');click('Konfirmasi tutup demo',exact=True);time.sleep(2);verify_count('closeCount',1);select('Trade');wait_visible('POSISI ( 0 )');select('Riwayat');wait_text('close',seconds=30);snapshot('09-history-close')

def unknown_restart():
    select('Trade');wait_text('Saldo:');click('BUY · 0,01',scroll=True);wait_text('BUY DEMO');click('Konfirmasi demo',exact=True);time.sleep(2);verify_count('openCount',2);verify_count('confirmRequests',3);launch();select('Trade');wait_visible('belum selesai');verify_count('openCount',2);verify_count('confirmRequests',3);snapshot('10-unknown-restart');click('Periksa status order terakhir',scroll=True);time.sleep(1);verify_count('openCount',2);verify_count('confirmRequests',3);click('Periksa status order terakhir',scroll=True);time.sleep(2);verify_count('openCount',2);verify_count('confirmRequests',3);assert json.loads(prefs()['intent'])['status']=='CONFIRMED'

def mode(value):
    assert value in ('','gate-off','stale','cooldown','quote-rollover','quote-near-stale','quote-future','candle-legacy','candle-empty','candle-gap','candle-missing-ask','candle-invalid-ohlc','candle-wrong-tf','candle-active','candle-unsealed','candle-429','candle-401','candle-403','candle-timeout','candle-identity','candle-rubbish','portfolio-missing','portfolio-conflict','portfolio-pagination','portfolio-identity')
    adb('shell','am','force-stop',PACKAGE)
    # This synthetic test app only; never edit any real app preferences.
    adb('shell','run-as',PACKAGE,'sh','-c',f"'mkdir -p files; printf %s {value or 'normal'} > files/ux.flags'")

def gated_and_stale():
    mode('cooldown');launch();select('Harga');click('Perbarui harga');wait_text('Tunggu 12 detik');snapshot('15-cooldown');select('Trade');wait_visible('POSISI ( 1 )');assert_absent_in_scroll('Tutup posisi demo');snapshot('16-gates-off')
    mode('stale');launch();select('Trade');wait_text('Data akun tertunda',seconds=30);snapshot('17-stale');mode('')

def small_font():
    adb('shell','settings','put','system','font_scale','1.3');launch();wait_text('••••1234',seconds=45);select('Harga');wait_quote_loaded();snapshot('11-small-font-harga');select('Chart');wait_chart_loaded('M5');snapshot('12-small-font-chart');verify_chart_refresh_at_large_font();select('Trade');wait_text('Saldo:',seconds=45);snapshot('13-small-font-trade');select('Koneksi');wait_visible('Lupakan sambungan HP');snapshot('14-small-font-koneksi')

SYNTHETIC_CODE='A'*32


def masked_pairing_field(field):
    if field.get('password') != 'true' or field.get('focused') != 'true':
        return False
    if field.get('enabled') != 'true':
        return False
    shown = field.get('text', '')
    # Android may redact AX text completely or expose only 32 password glyphs.
    # Any literal A (even a single character), or another unexpected readable
    # character, fails. Casefold also rejects accidental lowercase exposure.
    return not shown or (len(shown) == len(SYNTHETIC_CODE)
                         and all(c in '•●*·∙◦○⬤' for c in shown))


def candidate_fresh_connection():
    # Clear only the disposable fixture after preserving all update evidence.
    if PACKAGE != 'com.amyelitesuite.learningpreview.brokerbeta.uitest':
        raise RuntimeError('Unexpected fixture package')
    adb('shell','settings','put','system','font_scale','1.0')
    adb('shell','am','force-stop',PACKAGE)
    result=adb('shell','pm','clear',PACKAGE).decode('utf-8','replace')
    assert 'Success' in result
    launch();require_terminal();snapshot('18-candidate-unpaired')
    focus_pairing_code();require_terminal()
    adb('shell','input','text',SYNTHETIC_CODE);time.sleep(2.0);require_terminal()
    # Verify password semantics only after Android's last-character reveal window.
    end=time.monotonic()+15
    masked=False
    while time.monotonic()<end:
        try:
            fields=[n for n in nodes() if pairing_field(n) and n.get('focused')=='true']
            if len(fields)==1:
                assert masked_pairing_field(fields[0]), 'Candidate pairing field leaks part of the synthetic code or lacks password semantics'
                masked=True;break
        except (subprocess.SubprocessError,ET.ParseError):pass
        time.sleep(.4)
    assert masked,'Candidate pairing field does not mask the synthetic code'
    snapshot('19-candidate-masked-pairing')
    # Screenshot 19 is the visual evidence and must be inspected independently
    # of AX before release. A successful pairing below proves the field wasn't empty.
    fields=[n for n in nodes() if pairing_field(n) and n.get('focused')=='true']
    assert len(fields)==1 and masked_pairing_field(fields[0]), 'Mask changed during screenshot capture'
    click('Hubungkan demo',scroll=True)
    wait_text('••••1234',seconds=45);require_terminal();verify_count('pairCount',1)
    select('Trade');wait_text('Saldo:',seconds=45);wait_text('500.00 USD',seconds=45,exact=True);wait_text('••••1234');verify_count('pairCount',1)
    snapshot('20-candidate-paired')

try:
    adb('install',args.base,timeout=90)
    step('First synthetic pairing',pair)
    step('Restart and same-package update, unchanged key fingerprint',resume_and_update)
    step('Open terminal from existing profile',profile_route)
    step('Quotes, chart and history under one demo identity',chart_and_quotes)
    step('Exact WITA day rollover, stale and fresh quote labels',quote_recency_and_rollover)
    step('All six supported chart timeframes',chart_timeframes)
    step('Native M3 Bid/Ask, retained selected candle and refresh at 100/130 percent',both_candle_controls)
    step('Legacy and malformed candle contract fixtures fail closed',candle_contract_fixtures)
    step('Portfolio exact P/L, separate exposure, pagination retry and session reset',portfolio_projection_fixtures)
    step('Cancel and confirm one synthetic order',cancel_and_open)
    step('Close one selected demo fixture position',close)
    step('Unknown result preserved over restart, no resubmission',unknown_restart)
    step('Small screen with font scale 130 percent',small_font)
    step('Gate off, cooldown and stale UI',gated_and_stale)
    step('Fresh candidate connection and masked input',candidate_fresh_connection)
finally:
    (OUT/'report.json').write_text(json.dumps({'mode':'FIXTURE DEMO, offline, synthetic confirmation, not real broker or physical Infinix','checks':REPORT},indent=2))
