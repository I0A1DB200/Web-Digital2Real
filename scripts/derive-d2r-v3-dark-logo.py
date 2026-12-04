"""Derive transparent, warm-ivory header variants from the supplied V3 PNGs.

The originals remain unchanged. The orange artwork keeps its source RGB values
away from anti-aliased edges; this script does not redraw any letterform.
"""

from pathlib import Path
from PIL import Image


BRAND = Path(__file__).resolve().parents[1] / "Frontend" / "assets" / "brand"
PAPER = (232, 223, 207)  # #E8DFCF, warm paper on the existing dark header.
FILES = (
    ("d2r-v3-logo.png", "d2r-v3-header-dark.png", (995, 610)),
    ("d2r-v3-mark.png", "d2r-v3-mark-dark.png", (615, 340)),
)


def clipped(value):
    return max(0, min(255, round(value)))


def pixel(r, g, b):
    # The approved PNG has a near-white matte. Hue separates its orange ribbon
    # from the charcoal lettering; luminance supplies subpixel edge coverage.
    orange = r > g + 5 and g > b + 3 and r > b + 15
    if orange:
        alpha = 1.0 if b <= 80 else min(1.0, max(0.0, (255 - b) / 225))
        if alpha < 0.02:
            return (0, 0, 0, 0)
        if alpha == 1:
            return (r, g, b, 255)
        rgb = tuple(clipped((channel - (1 - alpha) * 254) / alpha) for channel in (r, g, b))
        return (*rgb, clipped(alpha * 255))

    luminance = (r + g + b) / 3
    alpha = min(1.0, max(0.0, (254 - luminance) / 214))
    if alpha < 0.02:
        return (0, 0, 0, 0)
    return (*PAPER, clipped(alpha * 255))


def main():
    for source_name, output_name, expected_size in FILES:
        source = Image.open(BRAND / source_name).convert("RGB")
        if source.size != expected_size:
            raise ValueError(f"Unexpected source size for {source_name}: {source.size}")
        output = Image.new("RGBA", source.size)
        output.putdata([pixel(*rgb) for rgb in source.get_flattened_data()])
        output.save(BRAND / output_name, optimize=True)
        print(f"{source_name} -> {output_name}")


if __name__ == "__main__":
    main()
