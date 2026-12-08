from pathlib import Path
import zipfile

root=Path(__file__).parent
target=root.parent/'output/随机过程复习台_离线版.zip'
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED) as archive:
    for p in (root/'dist').rglob('*'):
        if p.is_file(): archive.write(p,'随机过程复习台/'+p.relative_to(root).as_posix())
    for name in ['README.md','打开复习台.cmd']:
        archive.write(root/name,'随机过程复习台/'+name)
print('Packaged',sum(1 for p in (root/'dist').rglob('*') if p.is_file()),'application files')
