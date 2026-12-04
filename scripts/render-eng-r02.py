"""Render canonical chapter Markdown exported by validate-d2r-3d.mjs."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from io import BytesIO
import re
from subprocess import check_output
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Image, KeepTogether, Paragraph, SimpleDocTemplate, Table, TableStyle

ROOT = Path(__file__).resolve().parents[1] / "Frontend/simulators"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("D2RText", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("D2RBold", str(FONTS / "DejaVuSans-Bold.ttf")))
BODY = ParagraphStyle("Body", fontName="D2RText", fontSize=10.2, leading=13.8,
                      alignment=TA_LEFT, textColor=colors.HexColor("#192b3a"), spaceAfter=6)
TITLE = ParagraphStyle("Title", parent=BODY, fontName="D2RBold", fontSize=24, leading=29,
                       textColor=colors.HexColor("#142d42"), spaceAfter=14)
HEADING = ParagraphStyle("Heading", parent=BODY, fontName="D2RBold", fontSize=14,
                         leading=18, textColor=colors.HexColor("#142d42"), spaceBefore=14, keepWithNext=True)
ITEM = ParagraphStyle("Item", parent=BODY, leftIndent=12, firstLineIndent=-9, spaceAfter=5)


def decoration(canvas, doc):
    width, height = A4
    canvas.setStrokeColor(colors.HexColor("#e88739"))
    canvas.setLineWidth(2)
    canvas.line(48, height - 42, width - 48, height - 42)
    canvas.setFillColor(colors.HexColor("#435465"))
    canvas.setFont("D2RBold", 9)
    canvas.drawString(48, height - 34, "DIGITAL2REAL  /  ENG-R02")
    canvas.setFont("D2RText", 9)
    canvas.drawRightString(width - 48, 30, f"{doc.maturity}  /  {doc.page}")


def render_table(lines):
    rows = [[cell.strip() for cell in line.strip("|").split("|")] for line in lines]
    headings, _, *data = rows
    cell_style = ParagraphStyle("Cell", parent=BODY, fontSize=8, leading=11, spaceAfter=0, splitLongWords=True)
    header_style = ParagraphStyle("HeaderCell", parent=cell_style, fontName="D2RBold")
    layout = Table(
        [[Paragraph(escape(cell), header_style if index == 0 else cell_style) for cell in row]
         for index, row in enumerate([headings, *data])],
        colWidths=[(A4[0] - 108) / len(headings)] * len(headings),
        repeatRows=1,
    )
    layout.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eaf0f4")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f5f8fa")]),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LINEBELOW", (0, 0), (-1, 0), .5, colors.HexColor("#8297a9")),
    ]))
    return layout


def render(source, maturity):
    text = source.read_text(encoding="utf-8")
    story = []
    table_lines = []
    for line in [*text.splitlines(), ""]:
        if line.startswith("|"):
            table_lines.append(line)
            continue
        if table_lines:
            story.append(render_table(table_lines))
            table_lines.clear()
        figure = re.fullmatch(r"!\[([^\]]+)\]\([^)]+\) <!-- source: ([^ ]+) -->", line)
        if figure:
            caption, asset = figure.groups()
            png = check_output(["inkscape", str((source.parent / asset).resolve()),
                                "--export-type=png", "--export-filename=-", "--export-width=1400"])
            image = Image(BytesIO(png))
            scale = min(486 / image.imageWidth, 240 / image.imageHeight)
            image.drawWidth = image.imageWidth * scale
            image.drawHeight = image.imageHeight * scale
            story.append(KeepTogether([image, Paragraph(escape(caption), BODY)]))
        elif line.startswith("# "):
            story.append(Paragraph(escape(line[2:]), TITLE))
        elif line.startswith("## "):
            story.append(Paragraph(escape(line[3:]), HEADING))
        elif line.startswith("- "):
            story.append(Paragraph("• " + escape(line[2:]), ITEM))
        elif line.strip():
            story.append(Paragraph(escape(line.strip()), BODY))
    output = source.with_suffix(".pdf")
    document = SimpleDocTemplate(str(output), pagesize=A4, topMargin=56, leftMargin=48, rightMargin=48,
                                 bottomMargin=45, title=text.splitlines()[0][2:], author="Digital2Real",
                                 invariant=True, pageCompression=True)
    document.maturity = maturity
    document.build(story, onFirstPage=decoration, onLaterPages=decoration)
    raw = output.read_bytes()
    return {"bytes": len(raw), "sha256": sha256(raw).hexdigest()}


def render_dossier(folder, maturity):
    index = {}
    for language in ("es", "en"):
        sources = sorted((folder / language).glob("*.md"))
        if [file.stem for file in sources] != [f"{i:02}" for i in range(10)]:
            raise SystemExit(f"Incomplete ENG-R02 inventory: {folder}/{language}")
        index[language] = {source.stem: render(source, maturity) for source in sources}
    (folder / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--folder", type=Path, help="Render a project dossier outside the reference machines.")
    parser.add_argument("--maturity", choices=("M0", "M1"), default="M1")
    args = parser.parse_args()
    if args.folder:
        render_dossier(args.folder, args.maturity)
    else:
        if args.maturity != "M1":
            parser.error("Use --folder when rendering an M0 dossier.")
        for machine in ("d2r-inspection-cell", "cobot"):
            render_dossier(ROOT / machine / "eng-r02", "M1")
