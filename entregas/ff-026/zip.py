from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import sys
root=Path('public/demos/v168')
files=sorted(p for p in root.rglob('*') if p.is_file())
assert len(files)==398
with ZipFile(sys.argv[1],'w') as out:
    for file in files:
        item=ZipInfo(file.relative_to(root).as_posix())
        item.external_attr=0o100644<<16
        out.writestr(item,file.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=6)
with ZipFile(sys.argv[1]) as out:
    assert out.testzip() is None
