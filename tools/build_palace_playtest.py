"""Build the offline desktop demo directly from its versioned web files."""
import re
import zipfile
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root / 'public/demos/v118-polimento'
output = root / 'entregas/playtest-controles/Fortune-Fell.zip'
temporary = output.with_suffix('.zip.tmp')
literal = re.compile(rb'"data:image/[^"]{400,}"')

def share_duplicate_images(name, data):
    counts = Counter(literal.findall(data))
    images = {key: i for i, key in enumerate(key for key in counts if counts[key] > 1)}
    if not images:
        return data
    symbol = b'__ffEmbedded' + re.sub(rb'[^a-zA-Z0-9]', b'', name.encode())
    def replace(match):
        idx = images.get(match[0])
        return match[0] if idx is None else symbol + b'[' + str(idx).encode() + b']'
    return b'const ' + symbol + b'=[' + b','.join(images) + b'];\n' + literal.sub(replace, data)

try:
    with zipfile.ZipFile(temporary, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(p for p in source.rglob('*') if p.is_file()):
            name = path.relative_to(source).as_posix()
            data = path.read_bytes()
            archive.writestr(name, share_duplicate_images(name, data) if path.suffix == '.js' else data)
    if temporary.stat().st_size >= 100 * 1024**2:
        raise ValueError('Offline package exceeds GitHub file limit')
    temporary.replace(output)
finally:
    temporary.unlink(missing_ok=True)
