from pathlib import Path
import json
import hashlib
from PIL import Image
from build_audio_bank import build as build_audio_bank
from build_audio_transcript import build as build_audio_transcript
from build_sheet_guide import build as build_sheet_guide
from build_homework_guide import build as build_homework_guide

root=Path(__file__).parent
dist=root/'dist'
build_audio_bank()
transcript=build_audio_transcript()
sheet_guide=build_sheet_guide()
homework_guide=build_homework_guide()
hw=dist/'content/homework'; hw.mkdir(parents=True,exist_ok=True)
for p in [36,37,38,81,82,83,84,119,120,182,183,184]:
    source=Path(f'F:/sjgc/.study/textbook_pages/p{p}.png') if p<180 else Path(f'F:/sjgc/.study/chapter4_homework/page-{p}.png')
    im=Image.open(source).convert('RGB')
    im.thumbnail((1700,2400))
    im.save(hw/f'p{p}.webp',quality=90,method=6)

exams=json.loads((dist/'content/exams.json').read_text(encoding='utf-8-sig'))
audio=json.loads((dist/'content/audio.json').read_text(encoding='utf-8-sig'))
(dist/'content/bundle.js').write_text('window.EXAMS='+json.dumps(exams,ensure_ascii=False)+';\nwindow.AUDIO='+json.dumps(audio,ensure_ascii=False)+';\nwindow.AUDIO_TRANSCRIPT='+json.dumps(transcript,ensure_ascii=False)+';\nwindow.SHEET_GUIDE='+json.dumps(sheet_guide,ensure_ascii=False)+';\nwindow.HOMEWORK_GUIDE='+json.dumps(homework_guide,ensure_ascii=False)+';\n',encoding='utf-8')
(dist/'content/b5-sources.js').write_text('window.B5_SOURCES='+json.dumps(json.loads((root/'preset-sources.json').read_text(encoding='utf-8-sig')),ensure_ascii=False)+';\n',encoding='utf-8')
files=[p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file() and p.name!='sw.js' and 'downloads' not in p.relative_to(dist).parts]
digest=hashlib.sha256()
for name in sorted(files):
    digest.update(name.encode('utf-8'))
    digest.update((dist/name).read_bytes())
cache="stochastic-b5-v2.3.0-"+digest.hexdigest()[:12]
(dist/'sw.js').write_text('''const CACHE='''+json.dumps(cache)+''';
const FILES='''+json.dumps(['./']+files,ensure_ascii=False)+''';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('stochastic-b5-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||Response.error())));});
''',encoding='utf-8')
print(json.dumps({'files':len(files),'knowledge': 'data.js','papers':len(exams['papers']),'selected_ch5':len(exams['chapter5Selection']),'audio_highlights':len(audio['highlights']),'bytes':sum(p.stat().st_size for p in dist.rglob('*') if p.is_file())},ensure_ascii=False))
