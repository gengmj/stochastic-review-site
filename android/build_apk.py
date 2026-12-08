"""Build a universal signed APK with the official Android SDK (no Gradle/network).

SDK/JDK paths can be supplied by ANDROID_HOME/JAVA_HOME. Signing material lives
outside the repository and is reused for upgrade compatibility. Never publish it.
"""
from pathlib import Path
import argparse, json, os, secrets, shutil, subprocess, zipfile, xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SDK = Path(os.environ.get('ANDROID_HOME', 'F:/sjgc/.study/android-sdk'))
JAVA = Path(os.environ.get('JAVA_HOME', 'D:/PyCharm 2026.1.2/jbr')) / 'bin'
BT = SDK / 'build-tools/35.0.0'
PLATFORM = SDK / 'platforms/android-35/android.jar'
BUILD = ROOT / 'android/build'
PRIVATE = Path(os.environ.get('ANDROID_SIGNING_DIR', str(ROOT.parent / '.study/android-signing')))
parser = argparse.ArgumentParser()
parser.add_argument('--qa', action='store_true', help='Enable WebView debugging for emulator QA only')
args = parser.parse_args()

def run(argv, **kw):
    subprocess.run([str(a) for a in argv], check=True, **kw)

BUILD.mkdir(parents=True, exist_ok=True)
for directory in ['classes', 'dex', 'generated']:
    target = BUILD / directory
    # Only clear owned generated files, never the checkout or signing directory.
    if target.exists():
        assert target.resolve().parent == BUILD.resolve()
        shutil.rmtree(target)
    target.mkdir()

PRIVATE.mkdir(parents=True, exist_ok=True)
password_file = PRIVATE / 'release.password'
keystore = PRIVATE / 'release.jks'
if not password_file.exists():
    password_file.write_text(secrets.token_urlsafe(36), encoding='ascii')
    # Restrict the private directory to this Windows account and SYSTEM.
    if os.name == 'nt':
        account = subprocess.check_output(['whoami'], text=True).strip()
        run(['icacls', PRIVATE, '/inheritance:r', '/grant:r', account + ':(OI)(CI)F', 'SYSTEM:(OI)(CI)F'], stdout=subprocess.DEVNULL)
        run(['icacls', password_file, '/reset'], stdout=subprocess.DEVNULL)
env = dict(os.environ, STUDY_SIGN_PASS=password_file.read_text(encoding='ascii').strip())
if not keystore.exists():
    run([JAVA/'keytool.exe', '-genkeypair', '-keystore', keystore, '-storetype', 'JKS',
         '-storepass:env', 'STUDY_SIGN_PASS', '-keypass:env', 'STUDY_SIGN_PASS',
         '-alias', 'study-release', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000',
         '-dname', 'CN=Stochastic Review, OU=Personal Study, O=Study Tools, C=CN'], env=env)

source = ROOT/'android/app/src/main'
version = ET.parse(source/'AndroidManifest.xml').getroot().get('{http://schemas.android.com/apk/res/android}versionName')
run([BT/'aapt2.exe', 'compile', '--dir', source/'res', '-o', BUILD/'resources.zip'])
run([BT/'aapt2.exe', 'link', '-I', PLATFORM, '--manifest', source/'AndroidManifest.xml',
     '-o', BUILD/'base.apk', '--java', BUILD/'generated', BUILD/'resources.zip'])
flags = BUILD/'generated/cn/sjgc/review/BuildFlags.java'
flags.parent.mkdir(parents=True, exist_ok=True)
flags.write_text('package cn.sjgc.review; final class BuildFlags { static final boolean DEBUG = '+str(args.qa).lower()+'; static final String VERSION_NAME = '+json.dumps(version)+'; }', encoding='utf-8')
java_files = sorted((source/'java').rglob('*.java')) + sorted((BUILD/'generated').rglob('*.java'))
run([JAVA/'javac.exe', '--release', '11', '-encoding', 'UTF-8', '-classpath', PLATFORM,
     '-d', BUILD/'classes', *java_files])
with zipfile.ZipFile(BUILD/'classes.jar', 'w') as jar:
    for path in sorted((BUILD/'classes').rglob('*.class')):
        jar.write(path, path.relative_to(BUILD/'classes').as_posix())
run([JAVA/'java.exe', '-cp', BT/'lib/d8.jar', 'com.android.tools.r8.D8', '--release',
     '--min-api', '24', '--lib', PLATFORM, '--output', BUILD/'dex', BUILD/'classes.jar'])
shutil.copyfile(BUILD/'base.apk', BUILD/'unsigned.apk')
assets=[]
with zipfile.ZipFile(BUILD/'unsigned.apk', 'a', zipfile.ZIP_DEFLATED, compresslevel=6) as apk:
    for path in sorted((BUILD/'dex').glob('*.dex')):
        apk.write(path, path.name)
    for path in sorted((ROOT/'dist').rglob('*')):
        rel=path.relative_to(ROOT/'dist')
        if not path.is_file() or 'downloads' in rel.parts or rel.name=='sw.js':
            continue
        apk.write(path, 'assets/site/'+rel.as_posix())
        assets.append(rel.as_posix())
run([BT/'zipalign.exe', '-f', '4', BUILD/'unsigned.apk', BUILD/'aligned.apk'])
output=BUILD/('stochastic-review-qa.apk' if args.qa else 'stochastic-review-'+version+'.apk')
run([JAVA/'java.exe', '-jar', BT/'lib/apksigner.jar', 'sign', '--ks', keystore,
     '--ks-key-alias', 'study-release', '--ks-pass', 'env:STUDY_SIGN_PASS',
     '--key-pass', 'env:STUDY_SIGN_PASS', '--out', output, BUILD/'aligned.apk'], env=env)
run([JAVA/'java.exe', '-jar', BT/'lib/apksigner.jar', 'verify', '--verbose', output])
(BUILD/'asset-inventory.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'apk':str(output),'bytes':output.stat().st_size,'assets':len(assets),'qa':args.qa},ensure_ascii=False))
