"""Fetch open-source font files for a self-contained static site (one-time setup)."""
import re
from pathlib import Path
import requests

directory = Path(__file__).resolve().parents[1] / 'assets' / 'fonts'
directory.mkdir(parents=True, exist_ok=True)
session = requests.Session()
session.headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
fonts = [
    ('Manrope:wght@200..800', 'manrope-latin.woff2', 'manrope'),
    ('IBM+Plex+Mono', 'ibm-plex-mono-latin.woff2', 'ibmplexmono'),
]
for query, filename, folder in fonts:
    response = session.get('https://fonts.googleapis.com/css2?family=' + query + '&display=swap', timeout=(12, 30))
    response.raise_for_status()
    urls = re.findall(r'url\((https://fonts.gstatic.com/[^)]+)\)', response.text)
    if not urls:
        raise RuntimeError('Google Fonts returned no font file.')
    response = session.get(urls[-1], timeout=(12, 30))
    response.raise_for_status()
    if response.content[:4] != b'wOF2':
        raise RuntimeError('Expected a WOFF2 font. No file was replaced.')
    (directory / filename).write_bytes(response.content)
    license_file = directory / (folder + '-OFL.txt')
    if not license_file.exists():
        license_response = session.get(f'https://raw.githubusercontent.com/google/fonts/main/ofl/{folder}/OFL.txt', timeout=(12, 30))
        license_response.raise_for_status()
        license_file.write_text(license_response.text, encoding='utf-8')
    print(f'Saved {filename}: {len(response.content)} bytes', flush=True)
