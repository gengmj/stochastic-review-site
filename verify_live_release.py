"""核对Pages的HTTP状态和已提交发布字节（Git文本规范化后的SHA-256）。"""
from pathlib import Path
import hashlib
import json
import subprocess
import time
from urllib.request import Request, urlopen

ROOT = Path(__file__).parent
BASE = 'https://gengmj.github.io/stochastic-review-site/'
PATHS = ['', 'content/bundle.js', 'review.js', 'app.js', 'style.css', 'review.css',
         'content/exams.json', 'content/audio.json', 'content/audio-priority-guide.md',
         'content/audio-transcript.md', 'content/audio-transcript-raw.txt',
         'content/audio-transcript.json', 'content/sheet-guide.json',
         'content/sheet-teaching-guide.md', 'content/all-knowledge-b5.json',
         'content/all-knowledge-b5.js', 'content/all-knowledge-b5.pdf',
         'content/homework-guide.json', 'content/homework-one-sheet-methods.md',
         'content/homework-priority-book.pdf', 'content/visual-openbook-guide.pdf',
         'content/sab-tiered-workbook.pdf', 'sw.js']


def verify():
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT).decode().strip()
    results = []
    for path in PATHS:
        repo_path = 'dist/'+(path or 'index.html')
        # Windows工作区可为CRLF；Pages部署的是Git提交中的LF字节。
        expected = subprocess.check_output(['git', 'show', f'{commit}:{repo_path}'], cwd=ROOT)
        sha = hashlib.sha256(expected).hexdigest()
        error = None
        for attempt in range(18):
            try:
                request = Request(BASE+path, headers={'Cache-Control': 'no-cache', 'User-Agent': 'stochastic-release-verifier'})
                with urlopen(request, timeout=40) as response:
                    status, body = response.status, response.read()
                actual = hashlib.sha256(body).hexdigest()
                assert status == 200 and actual == sha, f'HTTP {status}; expected {sha}, actual {actual}'
                results.append(dict(url=BASE+path, httpStatus=status, sha256=actual,
                                    matchesCommit=True, bytes=len(body)))
                break
            except Exception as exc:
                error = exc
                if attempt == 17:
                    raise RuntimeError(f'{BASE+path}: {error}') from exc
                time.sleep(10)
    result = dict(commit=commit, hashSource='committed Git blob bytes', files=results, errors=0)
    output = ROOT/'verification'
    output.mkdir(exist_ok=True)
    (output/'live-audio-release.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    verify()
