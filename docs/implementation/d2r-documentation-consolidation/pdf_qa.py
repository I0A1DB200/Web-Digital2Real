"""Check PDF inventory, extractability, page bounds and render a visual index."""
from hashlib import sha256
import json
from pathlib import Path
import sys

import fitz
from PIL import Image, ImageDraw

folder, destination = map(Path, sys.argv[1:])
destination.mkdir(parents=True, exist_ok=True)
manifest = json.loads((folder / "index.json").read_text())
for lang in ("es", "en"):
    pages = []
    assert len(manifest[lang]) == 10
    for name, metadata in sorted(manifest[lang].items()):
        path = folder / lang / f"{name}.pdf"
        raw = path.read_bytes()
        assert len(raw) == metadata["bytes"] and sha256(raw).hexdigest() == metadata["sha256"]
        title = path.with_suffix(".md").read_text().splitlines()[0][2:]
        with fitz.open(path) as document:
            assert title in " ".join(document[0].get_text().split()), path
            for index, page in enumerate(document, start=1):
                content = page.get_text()
                assert "ENG-R02" in content and len(content.strip()) > 60 and "\ufffd" not in content, path
                for x0, y0, x1, y1, *_ in page.get_text("blocks"):
                    assert x0 >= 40 and x1 <= page.rect.width - 39 and 12 < y0 < y1 < page.rect.height - 12, path
                raster = page.get_pixmap(matrix=fitz.Matrix(.27, .27), alpha=False)
                pages.append((f"{name} · {index}", Image.frombytes("RGB", (raster.width, raster.height), raster.samples)))
    columns = 5
    width, height = 172, 245
    sheet = Image.new("RGB", (columns * width, ((len(pages) + columns - 1) // columns) * height), "#d8dee5")
    labels = ImageDraw.Draw(sheet)
    for position, (label, raster) in enumerate(pages):
        x, y = position % columns * width, position // columns * height
        sheet.paste(raster, (x + 5, y + 15))
        labels.text((x + 6, y + 2), label, fill="#23374a")
    sheet.save(destination / f"{folder.parent.name}-{lang}.png")
    print(f"{folder.parent.name} {lang}: 10 PDF, {len(pages)} pages", flush=True)
