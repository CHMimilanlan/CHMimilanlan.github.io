"""Import original photographs as color-correct, metadata-free web assets."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import hashlib
from io import BytesIO
import json
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parents[1]
CATEGORIES = json.loads((ROOT / 'data/photography-categories.json').read_text(encoding='utf-8'))
CATEGORY_IDS = {item['id'] for item in CATEGORIES} | {'Unsorted'}


def file_digest(file):
    digest = hashlib.sha256()
    with file.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def capture_date(image):
    exif = image.getexif()
    try:
        details = exif.get_ifd(34665)
    except (KeyError, ValueError, TypeError, SyntaxError):
        details = {}
    value = details.get(36867) or exif.get(36867)
    if not isinstance(value, str):
        return ''
    try:
        date = datetime.strptime(value[:19], '%Y:%m:%d %H:%M:%S').date()
        return date.isoformat() if 1990 <= date.year <= datetime.now().year else ''
    except ValueError:
        return ''


def web_image(original):
    image = ImageOps.exif_transpose(original)
    profile = original.info.get('icc_profile')
    warning = ''
    if profile:
        try:
            image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(BytesIO(profile)),
                                              ImageCms.createProfile('sRGB'), outputMode='RGB')
        except (ImageCms.PyCMSError, OSError, ValueError) as error:
            warning = f'Could not convert embedded color profile: {error}'
            image = image.convert('RGB')
    else:
        image = image.convert('RGB')
    image.info.clear()
    return image, warning


def save_webp(image, target, quality, method):
    temporary = target.with_name('.' + target.name + '.part')
    try:
        image.save(temporary, 'WEBP', quality=quality, method=method,
                   icc_profile=b'', exif=b'', xmp=b'')
        temporary.replace(target)
    finally:
        temporary.unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--category', choices=sorted(CATEGORY_IDS), default=None)
    parser.add_argument('--location', default='')
    parser.add_argument('--catalog', type=Path, help='Optional filename-to-title/category/alt JSON')
    parser.add_argument('--workers', type=int, default=2)
    args = parser.parse_args()
    source = args.folder.resolve()
    destination = ROOT / 'assets/photography'
    if not source.is_dir():
        parser.error('The photograph folder does not exist.')
    if source == ROOT or source in ROOT.parents or source == destination or destination in source.parents:
        parser.error('Choose a source folder outside the generated asset directory.')
    if not 1 <= args.workers <= 4:
        parser.error('Use between 1 and 4 image workers.')
    try:
        ImageCms.createProfile('sRGB')
    except (ImportError, OSError) as error:
        parser.error(f'Pillow needs LittleCMS color-management support: {error}')
    catalog = json.loads(args.catalog.read_text(encoding='utf-8')) if args.catalog else {}
    files = sorted((p for p in source.rglob('*') if p.is_file() and not p.is_symlink()
                    and p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp', '.avif'}),
                   key=lambda p: p.relative_to(source).as_posix().lower())
    if args.catalog:
        missing = [p.name for p in files if p.relative_to(source).as_posix() not in catalog]
        if missing:
            parser.error(f'Catalog is missing {len(missing)} photographs: {missing[:3]}')
    destination.mkdir(parents=True, exist_ok=True)
    manifest = ROOT / 'data/photographs.json'
    photos = json.loads(manifest.read_text(encoding='utf-8'))
    known = {photo['id'] for photo in photos}
    jobs, duplicates, failures, records = [], [], [], []
    for file in files:
        digest = file_digest(file)
        identifier = 'photo-' + digest[:14]
        if identifier in known:
            duplicates.append({'source': str(file), 'id': identifier})
            continue
        known.add(identifier)
        entry = catalog.get(file.relative_to(source).as_posix(), {})
        category = args.category or entry.get('category') or (file.parent.name if file.parent.name in CATEGORY_IDS else 'Unsorted')
        if category not in CATEGORY_IDS:
            parser.error(f'Unknown category for {file.name}: {category}')
        jobs.append((file, identifier, category, entry, digest))
    print(f'Preparing {len(jobs)} photographs; {len(duplicates)} already imported or exact duplicates.', flush=True)

    def process(job):
        file, identifier, category, entry, digest = job
        try:
            with Image.open(file) as original:
                date = capture_date(original)
                image, warning = web_image(original)
                image.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
                save_webp(image, destination / f'{identifier}.webp', 85, 5)
                width, height = image.size
                thumb = image.copy()
                thumb.thumbnail((960, 1280), Image.Resampling.LANCZOS)
                save_webp(thumb, destination / f'{identifier}-thumb.webp', 80, 4)
                thumbnail_width, thumbnail_height = thumb.size
            title = entry.get('title') or file.stem.replace('_', ' ').replace('-', ' ')
            photo = {'id': identifier, 'title': title, 'alt': entry.get('alt') or title,
                     'src': f'assets/photography/{identifier}.webp',
                     'thumbnail': f'assets/photography/{identifier}-thumb.webp',
                     'width': width, 'height': height,
                     'thumbnailWidth': thumbnail_width, 'thumbnailHeight': thumbnail_height,
                     'category': category, 'location': entry.get('location', args.location),
                     'caption': entry.get('caption', ''), 'date': date}
            return photo, {'source': str(file), 'sha256': digest, 'id': identifier,
                           'category': category, 'colorWarning': warning}, None
        except Exception as error:
            return None, None, {'source': str(file), 'error': str(error)}

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        for number, (photo, record, error) in enumerate(pool.map(process, jobs), 1):
            if error:
                failures.append(error)
                print(f'Skipped {error["source"]}: {error["error"]}', flush=True)
            else:
                photos.append(photo)
                records.append(record)
            if number % 10 == 0 or number == len(jobs):
                print(f'Processed {number}/{len(jobs)} photographs.', flush=True)
    temporary = manifest.with_suffix('.json.tmp')
    temporary.write_text(json.dumps(photos, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    temporary.replace(manifest)
    audit = ROOT / 'research/photography-import.json'
    audit.parent.mkdir(exist_ok=True)
    audit.write_text(json.dumps({'source': str(source), 'sourceCount': len(files), 'imported': records,
                                 'duplicates': duplicates, 'failures': failures},
                                ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    size = sum(p.stat().st_size for p in destination.glob('*.webp'))
    print(f'Imported {len(records)} photographs. Categories: {dict(Counter(p["category"] for p in photos))}')
    print(f'Full images and thumbnails: {size / 1024 / 1024:.1f} MB. Originals unchanged.')
    warnings = [r for r in records if r['colorWarning']]
    if warnings:
        print(f'{len(warnings)} color profile warnings recorded in the private import report.')
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
