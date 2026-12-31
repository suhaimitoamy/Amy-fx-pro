"""CI gate: inspect both APKs, actual manifests, no private modules in public assets or DEX."""
import pathlib, os, subprocess, zipfile, re
root=pathlib.Path(__file__).resolve().parents[1]
base=root/'app/build/outputs/apk'
beta=next((base/'brokerBeta').glob('*.apk'))
release=next((base/'release').glob('*.apk'))
sdk=pathlib.Path(os.environ['ANDROID_HOME'])
aapt=sdk/'build-tools/35.0.0/aapt'
def manifest(file):
 return subprocess.check_output([str(aapt),'dump','badging',str(file)],text=True)
b,r=manifest(beta),manifest(release)
pid=lambda t: re.search(r"package: name='([^']+)'",t).group(1)
assert pid(b)==pid(r)+'.brokerbetafinal'
assert 'Exness Beta Final' in b and 'application-debuggable' not in b
def check(file,expect):
 with zipfile.ZipFile(file) as z:
  entries=z.namelist()
  assert not any('private.pem' in x or 'api_id.txt' in x or 'private_server.py' in x for x in entries)
  dex=b''.join(z.read(x) for x in entries if re.fullmatch(r'classes\d*\.dex',x))
  for name in ('ExnessDemoActivity','ExnessDemoSigner','ExnessDemoClient','ExnessDemoSession','ExnessPilotActivity','ExnessPilotDeviceClient'):
   assert (('Lcom/amyelitesuite/'+name+';').encode() in dex)==expect
  xml=subprocess.check_output([str(aapt),'dump','xmltree',str(file),'AndroidManifest.xml'],text=True)
  if expect:
   assert 'com.google.firebase.provider.FirebaseInitProvider' not in xml
   assert 'com.amyelitesuite.BootReceiver' not in xml
   # Read activity attributes from the merged binary manifest's aapt tree.
   blocks=[]
   attrs=None
   for line in xml.splitlines():
    stripped=line.strip()
    if stripped.startswith('E:'):
     if attrs is not None: blocks.append(attrs)
     attrs=[] if stripped.startswith('E: activity ') else None
    elif attrs is not None and stripped.startswith('A:'):
     attrs.append(stripped)
   if attrs is not None: blocks.append(attrs)
   activity=[x for x in blocks if any('com.amyelitesuite.ExnessPilotActivity' in line for line in x)]
   assert len(activity)==1
   assert any('android:exported' in line and '(type 0x12)0x0' in line for line in activity[0])

  else:
   assert 'com.amyelitesuite.ExnessDemoActivity' not in xml and 'com.amyelitesuite.ExnessPilotActivity' not in xml
  for x in entries:
   if x.startswith('assets/') and x.endswith(('.js','.html','.json')):
    raw=z.read(x)
    assert not re.search(rb'exnsk-[0-9a-fA-F]{40,}|-----BEGIN PRIVATE KEY-----',raw)
check(beta,True);check(release,False)
pwa=root/'build/pwa/assets'
assert pwa.is_dir() and (pwa/'app.js').is_file()
for p in pwa.rglob('*'):
 if p.is_file():
  assert 'exness-demo' not in str(p.relative_to(root/'build/pwa/assets'))
print('Beta and public APK boundaries verified')
