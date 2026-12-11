"""审计子路径资源、缓存清单与离线包的一致性。"""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import re
import zipfile

root = Path(__file__).parent
dist = root/'dist'
checked = set()


def check(url, parent):
    if not url or url.startswith(('#', 'http:', 'https:', 'data:', 'blob:', 'mailto:')) or '${' in url or re.search(r'''['"]\s*\+''', url):
        return
    assert not url.startswith('/'), (parent, 'root-absolute URL', url)
    name = unquote(urlsplit(url).path)
    if not name:
        return
    target = (parent.parent/name).resolve()
    assert target.is_relative_to(dist.resolve()), (parent, url)
    assert target.is_file() or target == dist.resolve(), (parent, 'missing asset', url)
    checked.add(target.relative_to(dist).as_posix())


for file in dist.rglob('*'):
    if file.suffix not in ('.html', '.css', '.js', '.json') or not file.is_file():
        continue
    text = file.read_text(encoding='utf-8-sig')
    if file.suffix == '.html' or file.name in ('app.js', 'review.js', 'b5-ai.js'):
        for url in re.findall(r'''\s(?:href|src)="([^"]+)"''', text):
            check(url, file)
    if file.suffix == '.css':
        for url in re.findall(r'''url\(["']?([^\s)'";]+)''', text):
            check(url, file)
    if file.name in ('app.js', 'review.js', 'sw.js', 'index.html'):
        assert not re.search(r'''(?:href|src)\s*=\s*["']/|(?:fetch|register)\(\s*["']/''', text), file

exams = json.loads((dist/'content/exams.json').read_text(encoding='utf-8-sig'))
audio = json.loads((dist/'content/audio.json').read_text(encoding='utf-8-sig'))
bank = exams['audioPriorityBank']
questions = [q for p in exams['papers'] for q in p['questions']] + exams['chapter5Selection'] + exams['selectedExercises']
question_ids = {q['id'] for q in questions}
audio_ids = {h['id'] for h in audio['highlights']}
module_ids = [m['id'] for m in bank['modules']]
assert len(module_ids) == len(set(module_ids)) == 6
assert len(bank['items']) == len({i['questionId'] for i in bank['items']}) == 56
assert [i['order'] for i in bank['items']] == list(range(1, 57))
assert sum(i['tier'] == 'P0' for i in bank['items']) == 25
assert sum(i['tier'] == 'P1' for i in bank['items']) == 31
for item in bank['items']:
    assert item['questionId'] in question_ids, item
    assert item['moduleId'] in module_ids and item['teacherReason'], item
    assert item['audioIds'] and set(item['audioIds']) <= audio_ids, item
    assert item['timestamps'], item
    for timestamp in item['timestamps']:
        assert re.fullmatch(r'\d\d:\d\d–\d\d:\d\d', timestamp), item
        start, end = [int(t[:2])*60+int(t[3:]) for t in timestamp.split('–')]
        assert 0 <= start < end <= audio['duration_seconds'], item
for h in audio['highlights']:
    assert h['relatedQuestionIds'] == [i['questionId'] for i in bank['items'] if h['id'] in i['audioIds']], h['id']
    assert h['relatedQuestionIds'], h['id']
bundle = (dist/'content/bundle.js').read_text(encoding='utf-8')
assert bundle == 'window.EXAMS='+json.dumps(exams, ensure_ascii=False)+';\nwindow.AUDIO='+json.dumps(audio, ensure_ascii=False)+';\n'
guide = (dist/bank['guide']).read_bytes()
assert guide == (root.parent/'output/随机过程_按录音重点题库.md').read_bytes()
assert all(i['questionId'].encode('utf-8') in guide for i in bank['items'])


def walk(value):
    if isinstance(value, str) and value.startswith('content/'):
        check(value, dist/'index.html')
    elif isinstance(value, list):
        for item in value:
            walk(item)
    elif isinstance(value, dict):
        for item in value.values():
            walk(item)


walk(exams)
sw = (dist/'sw.js').read_text(encoding='utf-8')
files = json.loads(re.search(r'const FILES=(\[.*\]);', sw).group(1))
for name in files:
    check(name, dist/'index.html')
assert 'content/exam-core-a4.pdf' in files and '.nojekyll' in files
assert not (dist/'downloads/stochastic-review-1.0.0.apk').exists()
assert (dist/'downloads/stochastic-review-1.1.0.apk').is_file()
assert not any('downloads/' in name for name in files)
archive = root.parent/'output/随机过程复习台_离线版.zip'
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for file in dist.rglob('*'):
        if file.is_file():
            assert z.read('随机过程复习台/dist/'+file.relative_to(dist).as_posix()) == file.read_bytes(), file
    entries = len(z.namelist())
result = dict(relativeAssetTargets=len(checked), brokenPaths=0, rootAbsolutePaths=0,
              audioPriorityQuestions=56, audioP0=25, audioP1=31, audioModules=6,
              linkedAudioHighlights=len(audio_ids), brokenQuestionIds=0, brokenAudioIds=0,
              bundleMatchesJson=True, standaloneGuideMatches=True,
              cacheEntries=len(files), offlineZipEntries=entries, zipBytes=archive.stat().st_size,
              zipMatchesDist=True, obsoleteApkRemoved=True)
(root/'verification/static-audit.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))
