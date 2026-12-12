from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
root = Path(__file__).resolve().parents[1]
ext = root / 'extension'
manifest = json.loads((ext / 'manifest.json').read_text())
out = root / 'dist' / f"persian-reader-{manifest['version']}-store.zip"
out.parent.mkdir(exist_ok=True)
with ZipFile(out, 'w', ZIP_DEFLATED) as z:
    for p in sorted(ext.rglob('*')):
        if p.is_file(): z.write(p, p.relative_to(ext))
print(out)
