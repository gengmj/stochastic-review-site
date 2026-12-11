"""验证浏览器版面后规范PDF物理尺寸；绝不缩小字号。"""
from pathlib import Path
import json
try:
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import RectangleObject
except ImportError:
    raise SystemExit('缺少PDF校验库；请先运行：E:\\anaconda\\python.exe -m pip install pypdf')

root = Path(__file__).parent
output = root.parent/'output'
(output/'pdf').mkdir(parents=True, exist_ok=True)
layout = json.loads((root/'verification/preset/layout.json').read_text(encoding='utf-8'))
report = []
for name, width, height in [('b5', 176, 250), ('a4', 210, 297)]:
    for media in ['screen', 'print']:
        assert layout[name][media]['overflow'] == [], (name, media, layout[name][media])
        assert layout[name][media]['mathErrors'] == []
    reader = PdfReader(root/f'verification/preset/candidate-{name}.pdf')
    assert len(reader.pages) == 2, (name, len(reader.pages))
    writer = PdfWriter()
    for page in reader.pages:
        # Chromium取整误差小于0.3mm；只规范白边，不缩放内容。
        assert abs(float(page.mediabox.width)*25.4/72-width) < .3
        assert abs(float(page.mediabox.height)*25.4/72-height) < .3
        page.mediabox = RectangleObject([0, 0, width*72/25.4, height*72/25.4])
        page.cropbox = RectangleObject(page.mediabox)
        writer.add_page(page)
    writer.add_metadata({'/Title': f'随机过程 最基本一页纸 双面{name.upper()}', '/Subject': '2020–2025 · 16模块 · 10pt · 双栏'})
    pdf = output/f'pdf/随机过程_最基本一页纸_双面{name.upper()}.pdf'
    writer.write(pdf)
    (root/f'dist/content/exam-core-{name}.pdf').write_bytes(pdf.read_bytes())
    if name == 'b5':
        (output/'pdf/随机过程_双面B5_真题音频重点.pdf').write_bytes(pdf.read_bytes())
    final = PdfReader(pdf)
    dimensions = [[float(p.mediabox.width)*25.4/72, float(p.mediabox.height)*25.4/72] for p in final.pages]
    assert all(abs(w-width) < .00001 and abs(h-height) < .00001 for w, h in dimensions)
    assert all(len(p.extract_text()) > 500 for p in final.pages), 'PDF must contain real text on both sides'
    report.append(dict(format=name.upper(), path=str(pdf), pages=len(final.pages), dimensionsMM=dimensions, fontPt=10, columns=2, marginMM=6 if name=='b5' else 8))
(output/'随机过程_双面B5_真题重点_可编辑.json').write_bytes((root/'dist/content/exam-core-b5.json').read_bytes())
(root/'verification/preset/pdf-validation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False))
