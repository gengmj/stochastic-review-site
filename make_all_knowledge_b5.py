"""生成覆盖全书全部 33 个知识点的自由密排双面 B5 预置方案（不规整 12 轨拼图）。"""
from pathlib import Path
import json
import subprocess

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'


def load_all_knowledge():
    code = (
        "global.window={}; require('./dist/data.js');"
        "console.log(JSON.stringify(window.STUDY.knowledge.map(k=>({"
        "id:k.id, chapter:k.chapter, lesson:k.lesson, title:k.title, compact:k.compact||k.summary"
        "}))));"
    )
    out = subprocess.check_output(['node', '-e', code], cwd=ROOT, text=True, encoding='utf-8')
    return json.loads(out)


def build(font=10, margin=5, split_idx=18):
    ks = load_all_knowledge()
    assert len(ks) == 33, len(ks)
    # 按章节顺序（第0章→第5章）整理，保持原有先修顺序
    ordered = sorted(enumerate(ks), key=lambda x: (x[1]['chapter'], x[1]['lesson'], x[0]))
    items = []
    for i, (_, k) in enumerate(ordered, start=1):
        ch_tag = '预' if k['chapter'] == 0 else f'C{k["chapter"]}'
        short_title = k['title'].split('：')[0]
        # 保留核心副标题关键词但不冗长
        title = f'{i:02d} [{ch_tag}] {short_title}'
        body = k['compact'].strip()
        items.append(dict(id='allk-' + k['id'], title=title, body=body, size=0, span=0, sourceId=k['id']))

    if split_idx is None:
        # 按文本+公式权重自动平衡正反两面
        weights = [len(b['title']) * 2 + len(b['body']) + b['body'].count('\n') * 28 for b in items]
        half = sum(weights) / 2
        acc = 0
        split_idx = len(items) // 2
        for i, w in enumerate(weights):
            acc += w
            if acc >= half:
                split_idx = i + 1
                break

    pages = [items[:split_idx], items[split_idx:]]
    state = dict(
        version=1,
        pages=pages,
        settings=dict(font=font, columns=2, margin=margin, layout='pack', compact=True),
        mastered=[],
        updated=None,
    )
    (DIST / 'content/all-knowledge-b5.json').write_text(
        json.dumps(state, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )
    (DIST / 'content/all-knowledge-b5.js').write_text(
        'window.B5_ALL_KNOWLEDGE_PRESET=' + json.dumps(state, ensure_ascii=False) + ';\n',
        encoding='utf-8',
    )
    print(json.dumps({
        'totalKnowledge': len(items),
        'frontCount': len(pages[0]),
        'backCount': len(pages[1]),
        'font': font,
        'margin': margin,
        'layout': 'pack',
        'compact': True,
    }, ensure_ascii=False))
    return state


def finalize_pdf():
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import RectangleObject
    layout = json.loads((ROOT / 'verification/all-knowledge/layout.json').read_text(encoding='utf-8'))
    assert layout['blocks'] == 33
    assert layout['screenOverflow'] == [] and layout['printOverflow'] == []
    assert layout['katexErrors'] == 0
    src = ROOT / 'verification/all-knowledge/candidate-all-knowledge-b5.pdf'
    reader = PdfReader(src)
    assert len(reader.pages) == 2, len(reader.pages)
    width, height = 176, 250
    writer = PdfWriter()
    for page in reader.pages:
        assert abs(float(page.mediabox.width) * 25.4 / 72 - width) < 0.35
        assert abs(float(page.mediabox.height) * 25.4 / 72 - height) < 0.35
        page.mediabox = RectangleObject([0, 0, width * 72 / 25.4, height * 72 / 25.4])
        page.cropbox = RectangleObject(page.mediabox)
        writer.add_page(page)
    writer.add_metadata({
        '/Title': '随机过程 全书33知识点 自由密排双面B5',
        '/Subject': '第0-5章全部33个知识点 · 12轨不规整拼图密排 · 10pt · 5mm边距',
    })
    out_root = ROOT.parent / 'output'
    (out_root / 'pdf').mkdir(parents=True, exist_ok=True)
    pdf_out = out_root / 'pdf/随机过程_全书33知识点_密排双面B5.pdf'
    writer.write(pdf_out)
    (DIST / 'content/all-knowledge-b5.pdf').write_bytes(pdf_out.read_bytes())
    (out_root / '随机过程_全书33知识点_密排B5_可编辑.json').write_bytes(
        (DIST / 'content/all-knowledge-b5.json').read_bytes()
    )
    final = PdfReader(pdf_out)
    dims = [[float(p.mediabox.width) * 25.4 / 72, float(p.mediabox.height) * 25.4 / 72] for p in final.pages]
    assert all(abs(w - width) < 0.00001 and abs(h - height) < 0.00001 for w, h in dims)
    assert all(len(p.extract_text()) > 500 for p in final.pages)
    print(json.dumps({'pdf': str(pdf_out), 'pages': 2, 'dimensionsMM': dims, 'blocks': 33}, ensure_ascii=False))


if __name__ == '__main__':
    import sys
    if '--finalize' in sys.argv:
        finalize_pdf()
    else:
        build()
