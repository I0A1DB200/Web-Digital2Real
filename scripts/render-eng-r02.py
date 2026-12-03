"""Render canonical chapter Markdown exported by validate-d2r-3d.mjs."""
from hashlib import sha256
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parents[1] / "Frontend/simulators"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
pdfmetrics.registerFont(TTFont("D2RText", str(FONTS / "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("D2RBold", str(FONTS / "DejaVuSans-Bold.ttf")))
BODY = ParagraphStyle("Body", fontName="D2RText", fontSize=10.5, leading=15,
                      alignment=TA_LEFT, textColor=colors.HexColor("#192b3a"), spaceAfter=8)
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
    canvas.drawRightString(width - 48, 30, f"M1  /  {doc.page}")


def render(source):
    text = source.read_text(encoding="utf-8")
    story = []
    for line in text.splitlines():
        if line.startswith("# "):
            story.append(Paragraph(escape(line[2:]), TITLE))
        elif line.startswith("## "):
            story.append(Paragraph(escape(line[3:]), HEADING))
        elif line.startswith("- "):
            story.append(Paragraph("• " + escape(line[2:]), ITEM))
        elif line.strip():
            story.append(Paragraph(escape(line.strip()), BODY))
        else:
            story.append(Spacer(1, 3))
    output = source.with_suffix(".pdf")
    SimpleDocTemplate(str(output), pagesize=A4, topMargin=60, leftMargin=48, rightMargin=48,
                      bottomMargin=48, title=text.splitlines()[0][2:], author="Digital2Real",
                      invariant=True, pageCompression=True).build(story, onFirstPage=decoration, onLaterPages=decoration)
    raw = output.read_bytes()
    return {"bytes": len(raw), "sha256": sha256(raw).hexdigest()}


for machine in ("d2r-inspection-cell", "cobot"):
    folder = ROOT / machine / "eng-r02"
    index = {}
    for language in ("es", "en"):
        sources = sorted((folder / language).glob("*.md"))
        if [file.stem for file in sources] != [f"{i:02}" for i in range(10)]:
            raise SystemExit(f"Incomplete ENG-R02 inventory: {machine}/{language}")
        index[language] = {source.stem: render(source) for source in sources}
    (folder / "index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
