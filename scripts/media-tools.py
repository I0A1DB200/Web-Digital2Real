#!/usr/bin/env python3
"""Deterministic D2R media production helpers; not part of the Engine or frontend.

Requires existing Pillow; SVG export additionally requires an installed Inkscape.
No network access, services, model generation or content/rights approval is performed.

Examples:
  python scripts/media-tools.py edit source.png variant.png --spec edits.json
  python scripts/media-tools.py render-svg circuit.svg circuit.png
  python scripts/media-tools.py contact-sheet --output qa.png asset-*.png
  python scripts/media-tools.py validate package --manifest MANIFEST.json --strict
  python scripts/media-tools.py pack package package.zip --prefix EE0038_Codex

Edit specification: {"edits":[{"rect":[10,20,130,70],"fill":"#161616",
"text":"24.0","font_size":28,"text_color":"#eeeeee","align":"center",
"padding":4}]}. Rectangles use exclusive right/bottom bounds. A region may instead
specify "image":"relative-patch.png" and "fit":"contain" (or "cover"/"stretch").
Text is drawn only inside its region and rejected if it does not fit. Only lossless
PNG/WebP outputs are accepted for edits; decoded pixels outside region unions are
checked exactly. The source is never overwritten. Audit records retain parent and
variant hashes, edit regions, font hashes and pixel verification, not QA approval.

Package manifests contain "files":[{"file":"ASSETS/a.png","sha256":"..."}].
Paths are relative to the manifest's directory. The manifest excludes itself from
its hash inventory; archive SHA-256 is emitted externally. ZIP validation checks
CRC, unsafe paths, duplicate entries, symlinks, existence and every declared hash.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import zipfile

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps, __version__ as pillow_version


def sha256_bytes(value):
    return hashlib.sha256(value).hexdigest()


def sha256_file(path):
    digest = hashlib.sha256()
    with Path(path).open('rb') as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def write_json(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def same_file(left, right):
    left, right = Path(left), Path(right)
    return left.resolve() == right.resolve() or (left.exists() and right.exists() and left.samefile(right))


def output_guard(source, output):
    source, output = Path(source), Path(output)
    if same_file(source, output):
        raise ValueError('Source and output must differ; originals cannot be overwritten.')
    output.parent.mkdir(parents=True, exist_ok=True)


def safe_relative(value):
    if not isinstance(value, str) or not value or '\\' in value or '\x00' in value:
        raise ValueError(f'Invalid package path: {value!r}')
    path = PurePosixPath(value)
    if path.is_absolute() or '..' in path.parts or ':' in value or value.startswith('./'):
        raise ValueError(f'Unsafe package path: {value!r}')
    if not path.parts or str(path) != value.rstrip('/'):
        raise ValueError(f'Non-canonical package path: {value!r}')
    return path


def load_font(value, size, base):
    if not isinstance(size, int) or isinstance(size, bool) or size < 1:
        raise ValueError('font_size must be a positive integer.')
    name = value or 'DejaVuSans.ttf'
    if '/' in name or '\\' in name:
        candidate = Path(name)
        name = str(candidate if candidate.is_absolute() else base / candidate)
    font = ImageFont.truetype(name, size)
    font_path = Path(font.path)
    return font, {'file': str(font_path.resolve()), 'sha256': sha256_file(font_path), 'size': size}


def edit_image(source, output, spec_file, audit_file=None):
    source, output, spec_file = Path(source), Path(output), Path(spec_file)
    output_guard(source, output)
    if same_file(output, spec_file):
        raise ValueError('Output must not overwrite edit specification.')
    if output.suffix.lower() not in ['.png', '.webp']:
        raise ValueError('Localized edits require PNG or lossless WebP output.')
    audit_file = Path(audit_file) if audit_file else output.with_suffix(output.suffix + '.audit.json')
    if any(same_file(audit_file, value) for value in [source, output, spec_file]):
        raise ValueError('Audit must not overwrite source, output or edit specification.')
    source_hash = sha256_file(source)
    spec = json.loads(spec_file.read_text(encoding='utf-8'))
    if not isinstance(spec, dict):
        raise ValueError('Edit specification must be a JSON object.')
    edits = spec.get('edits')
    if not isinstance(edits, list) or not edits:
        raise ValueError('Edit specification requires a non-empty edits array.')
    with Image.open(source) as image:
        original_mode = image.mode
        original = image.convert('RGBA')
    result = original.copy()
    mask = Image.new('L', original.size, 0)
    regions = []
    for entry in edits:
        if not isinstance(entry, dict):
            raise ValueError('Each edit must be an object.')
        rect = entry.get('rect')
        if not isinstance(rect, list) or len(rect) != 4 or any(type(x) is not int for x in rect):
            raise ValueError('Each rect must contain four integer coordinates.')
        left, top, right, bottom = rect
        if not (0 <= left < right <= result.width and 0 <= top < bottom <= result.height):
            raise ValueError(f'Edit rectangle outside image: {rect}')
        patch = result.crop(rect)
        draw = ImageDraw.Draw(patch)
        if entry.get('fill') is not None:
            draw.rectangle((0, 0, patch.width, patch.height), fill=entry['fill'])
        region = {'rect': rect}
        if 'image' in entry:
            patch_path = spec_file.parent / entry['image']
            if any(same_file(patch_path, value) for value in [output, audit_file]):
                raise ValueError('Output/audit cannot overwrite a patch source.')
            with Image.open(patch_path) as overlay:
                overlay = overlay.convert('RGBA')
                fit = entry.get('fit', 'contain')
                if fit == 'contain':
                    overlay = ImageOps.contain(overlay, patch.size, Image.Resampling.LANCZOS)
                elif fit == 'cover':
                    overlay = ImageOps.fit(overlay, patch.size, Image.Resampling.LANCZOS)
                elif fit == 'stretch':
                    overlay = overlay.resize(patch.size, Image.Resampling.LANCZOS)
                else:
                    raise ValueError(f'Unknown image fit: {fit}')
                patch.alpha_composite(overlay, ((patch.width-overlay.width)//2, (patch.height-overlay.height)//2))
            region['patch_source'] = {'file': str(patch_path.resolve()), 'sha256': sha256_file(patch_path)}
        if 'text' in entry:
            text = entry['text']
            if not isinstance(text, str):
                raise ValueError('text must be a string.')
            font, font_record = load_font(entry.get('font'), entry.get('font_size', 24), spec_file.parent)
            if any(same_file(font_record['file'], value) for value in [output, audit_file]):
                raise ValueError('Output/audit cannot overwrite a font source.')
            draw = ImageDraw.Draw(patch)
            padding = entry.get('padding', 4)
            if type(padding) is not int or padding < 0:
                raise ValueError('padding must be a non-negative integer.')
            align = entry.get('align', 'center')
            if align not in ['left', 'center', 'right']:
                raise ValueError('align must be left, center or right.')
            box = draw.multiline_textbbox((0, 0), text, font=font, align=align)
            width, height = box[2]-box[0], box[3]-box[1]
            if width > patch.width-2*padding or height > patch.height-2*padding:
                raise ValueError(f'Text does not fit inside edit rectangle: {rect}')
            x = {'left': padding, 'center': (patch.width-width)/2, 'right': patch.width-padding-width}[align]
            y = (patch.height-height)/2
            draw.multiline_text((x-box[0], y-box[1]), text, font=font, align=align,
                                fill=entry.get('text_color', '#ffffff'))
            region.update({'text': text, 'font': font_record})
        result.paste(patch, (left, top))
        ImageDraw.Draw(mask).rectangle((left, top, right-1, bottom-1), fill=255)
        regions.append(region)
    with tempfile.TemporaryDirectory(prefix='d2r-media-') as temp:
        candidate = Path(temp) / ('variant' + output.suffix.lower())
        options = {'lossless': True, 'exact': True} if output.suffix.lower() == '.webp' else {}
        result.save(candidate, **options)
        with Image.open(candidate) as decoded:
            difference = ImageChops.difference(original, decoded.convert('RGBA'))
            outside = Image.composite(difference, Image.new('RGBA', original.size), ImageOps.invert(mask))
            # RGBA getbbox() alone may ignore changed RGB channels under equal alpha.
            if any(channel.getbbox() for channel in outside.split()):
                raise ValueError('Pixel verification failed outside declared edit rectangles.')
        if sha256_file(source) != source_hash:
            raise ValueError('Source changed during production.')
        shutil.copyfile(candidate, output)
    record = {'method': 'deterministic localized Pillow edit', 'pillow_version': pillow_version,
              'source': str(source.resolve()), 'source_sha256': source_hash,
              'source_mode': original_mode, 'output': str(output.resolve()),
              'output_sha256': sha256_file(output), 'dimensions': list(original.size),
              'outside_regions_unchanged': True, 'edits': regions,
              'technical_approval': 'not_inferred', 'rights_approval': 'not_inferred'}
    write_json(audit_file, record)
    return record


def render_svg(source, output, width=None):
    source, output = Path(source), Path(output)
    output_guard(source, output)
    if output.suffix.lower() != '.png':
        raise ValueError('SVG runtime export requires PNG output.')
    if width is not None and width < 1:
        raise ValueError('Export width must be positive.')
    command = ['inkscape', str(source), '--export-type=png', '--export-filename=' + str(output)]
    if width is not None:
        command.append('--export-width=' + str(width))
    subprocess.run(command, check=True, capture_output=True)
    with Image.open(output) as image:
        dimensions = list(image.size)
    return {'source_sha256': sha256_file(source), 'output_sha256': sha256_file(output),
            'dimensions': dimensions, 'method': 'deterministic SVG rasterized by Inkscape'}


def contact_sheet(files, output, columns=3, thumb_width=480, thumb_height=320, gap=16):
    output = Path(output)
    if not files or min(columns, thumb_width, thumb_height) < 1 or gap < 0:
        raise ValueError('Contact sheet requires files and positive dimensions/columns.')
    if any(same_file(output, file) for file in files):
        raise ValueError('Contact sheet must not overwrite an input.')
    label_height = 30
    rows = (len(files)+columns-1)//columns
    sheet = Image.new('RGB', (columns*(thumb_width+gap)+gap, rows*(thumb_height+label_height+gap)+gap), '#e9ebed')
    draw = ImageDraw.Draw(sheet)
    for index, file in enumerate(files):
        x = gap+(index % columns)*(thumb_width+gap)
        y = gap+(index // columns)*(thumb_height+label_height+gap)
        with Image.open(file) as image:
            thumb = ImageOps.contain(image.convert('RGB'), (thumb_width, thumb_height), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x+(thumb_width-thumb.width)//2, y+label_height+(thumb_height-thumb.height)//2))
        draw.text((x, y), Path(file).name, fill='#173144')
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output)
    return {'output': str(output.resolve()), 'images': len(files), 'sha256': sha256_file(output)}


def check_manifest(manifest, read, available, strict=False, manifest_name='MANIFEST.json'):
    if not isinstance(manifest, dict):
        raise ValueError('Manifest must be a JSON object.')
    entries = manifest.get('files')
    if not isinstance(entries, list) or not entries:
        raise ValueError('Manifest requires a non-empty files array.')
    declared = set()
    for entry in entries:
        if not isinstance(entry, dict):
            raise ValueError('Each manifest file must be an object.')
        name = str(safe_relative(entry.get('file')))
        digest = entry.get('sha256')
        if not isinstance(digest, str) or not re.fullmatch(r'[a-fA-F0-9]{64}', digest):
            raise ValueError(f'Invalid SHA-256 for {name}')
        if name in declared:
            raise ValueError(f'Duplicate manifest file: {name}')
        declared.add(name)
        if name not in available:
            raise ValueError(f'Missing declared file: {name}')
        if sha256_bytes(read(name)) != digest.lower():
            raise ValueError(f'SHA-256 mismatch: {name}')
    if strict:
        extra = available-declared-{manifest_name}
        if extra:
            raise ValueError('Undeclared package files: ' + ', '.join(sorted(extra)))
    return {'validated_files': len(declared), 'strict': strict, 'status': 'PASS'}


def validate_package(location, manifest_name='MANIFEST.json', strict=False):
    location = Path(location)
    safe_relative(manifest_name)
    if location.is_dir():
        container = location.resolve()
        root = (container / manifest_name).parent.resolve()
        if not root.is_relative_to(container):
            raise ValueError('Manifest directory escapes package root.')
        manifest_basename = PurePosixPath(manifest_name).name
        if strict and any(file.is_file() and not file.resolve().is_relative_to(root)
                          for file in container.rglob('*')):
            raise ValueError('Files exist outside the manifest package root.')
        files = {file.relative_to(root).as_posix() for file in root.rglob('*') if file.is_file()}
        def read(name):
            path = root / name
            if not path.resolve().is_relative_to(root) or path.is_symlink():
                raise ValueError(f'Package path escapes root or is a symlink: {name}')
            return path.read_bytes()
        manifest = json.loads(read(manifest_basename).decode('utf-8'))
        return check_manifest(manifest, read, files, strict, manifest_basename)
    with zipfile.ZipFile(location) as archive:
        seen = set()
        for item in archive.infolist():
            name = str(safe_relative(item.filename))
            if name in seen:
                raise ValueError(f'Duplicate ZIP member: {name}')
            if stat.S_ISLNK(item.external_attr >> 16):
                raise ValueError(f'ZIP symlink is not allowed: {name}')
            seen.add(name)
        if archive.testzip() is not None:
            raise ValueError('ZIP CRC check failed.')
        if manifest_name not in seen:
            candidates = [name for name in seen if PurePosixPath(name).name == manifest_name]
            if len(candidates) != 1:
                raise ValueError('Manifest was not found uniquely in ZIP.')
            manifest_name = candidates[0]
        prefix = str(PurePosixPath(manifest_name).parent)
        prefix = '' if prefix == '.' else prefix + '/'
        available = {item.filename[len(prefix):] for item in archive.infolist()
                     if not item.is_dir() and item.filename.startswith(prefix)}
        if strict and any(not item.is_dir() and not item.filename.startswith(prefix) for item in archive.infolist()):
            raise ValueError('ZIP contains files outside the manifest package root.')
        read = lambda name: archive.read(prefix+name)
        manifest = json.loads(archive.read(manifest_name).decode('utf-8'))
        result = check_manifest(manifest, read, available, strict, PurePosixPath(manifest_name).name)
    return {**result, 'zip_crc': 'PASS', 'zip_sha256': sha256_file(location)}


def pack_package(root, output, manifest_name='MANIFEST.json', prefix='', strict=False):
    root, output = Path(root).resolve(), Path(output)
    if output.resolve().is_relative_to(root):
        raise ValueError('ZIP output must be outside the package root.')
    if prefix:
        prefix = str(safe_relative(prefix)).rstrip('/')+'/'
    validate_package(root, manifest_name, strict)
    files = sorted(path for path in root.rglob('*') if path.is_file())
    if any(same_file(output, file) for file in files):
        raise ValueError('ZIP output must not overwrite a package source through an alias.')
    if any(path.is_symlink() for path in root.rglob('*')):
        raise ValueError('Package cannot contain symlinks.')
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for file in files:
            name = prefix+file.relative_to(root).as_posix()
            safe_relative(name)
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, file.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    result = validate_package(output, prefix+manifest_name, strict)
    return {**result, 'output': str(output.resolve()), 'bytes': output.stat().st_size}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest='command', required=True)
    edit = commands.add_parser('edit', help='Localized lossless edits with outside-region pixel proof')
    edit.add_argument('source'); edit.add_argument('output'); edit.add_argument('--spec', required=True); edit.add_argument('--audit')
    render = commands.add_parser('render-svg', help='Rasterize a deterministic SVG using installed Inkscape')
    render.add_argument('source'); render.add_argument('output'); render.add_argument('--width', type=int)
    sheet = commands.add_parser('contact-sheet', help='Create QA thumbnails without changing originals')
    sheet.add_argument('files', nargs='+'); sheet.add_argument('--output', required=True)
    sheet.add_argument('--columns', type=int, default=3); sheet.add_argument('--thumb-width', type=int, default=480)
    sheet.add_argument('--thumb-height', type=int, default=320); sheet.add_argument('--gap', type=int, default=16)
    validate = commands.add_parser('validate', help='Check declared package members, SHA-256 and ZIP CRC')
    validate.add_argument('location'); validate.add_argument('--manifest', default='MANIFEST.json'); validate.add_argument('--strict', action='store_true')
    pack = commands.add_parser('pack', help='Create a deterministic archive and verify it')
    pack.add_argument('root'); pack.add_argument('output'); pack.add_argument('--manifest', default='MANIFEST.json')
    pack.add_argument('--prefix', default=''); pack.add_argument('--strict', action='store_true')
    args = parser.parse_args()
    try:
        if args.command == 'edit': result = edit_image(args.source, args.output, args.spec, args.audit)
        elif args.command == 'render-svg': result = render_svg(args.source, args.output, args.width)
        elif args.command == 'contact-sheet': result = contact_sheet(args.files, args.output, args.columns, args.thumb_width, args.thumb_height, args.gap)
        elif args.command == 'validate': result = validate_package(args.location, args.manifest, args.strict)
        else: result = pack_package(args.root, args.output, args.manifest, args.prefix, args.strict)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except (ValueError, OSError, KeyError, TypeError, zipfile.BadZipFile, subprocess.CalledProcessError) as error:
        print(f'Media tooling failed: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
