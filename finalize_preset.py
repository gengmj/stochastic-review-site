"""把浏览器同源排版的候选PDF规范成精确ISO B5，打包交付文件。"""
from pathlib import Path
import json
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
import zipfile

root=Path(__file__).parent
output=root.parent/'output'
pdf=output/'pdf/随机过程_双面B5_真题音频重点.pdf'
reader=PdfReader(root/'verification/preset/candidate.pdf')
assert len(reader.pages)==2
writer=PdfWriter()
for page in reader.pages:
    # Chromium的物理单位有不足0.11mm的取整差；只裁去白边，不缩放字体。
    page.mediabox=RectangleObject([0,0,176*72/25.4,250*72/25.4])
    page.cropbox=RectangleObject([0,0,176*72/25.4,250*72/25.4])
    writer.add_page(page)
writer.add_metadata({'/Title':'随机过程 双面B5 真题与音频重点','/Subject':'10pt正文 双栏 18个可编辑模块对应打印版'})
writer.write(pdf)
(root/'dist/content/exam-core-b5.pdf').write_bytes(pdf.read_bytes())
editable=output/'随机过程_双面B5_真题重点_可编辑.json'
editable.write_bytes((root/'dist/content/exam-core-b5.json').read_bytes())
with zipfile.ZipFile(output/'随机过程复习台_离线版.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for p in (root/'dist').rglob('*'):
        if p.is_file(): archive.write(p,'随机过程复习台/'+p.relative_to(root).as_posix())
    for name in ['README.md','打开复习台.cmd']:
        archive.write(root/name,'随机过程复习台/'+name)
print(json.dumps({'pdf':str(pdf),'editable':str(editable),'pages':2,'font_pt':10,'columns':2},ensure_ascii=False))
