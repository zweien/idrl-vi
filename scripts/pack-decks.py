"""Distribute the skill and current sample templates, excluding historic assets and user files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

root = Path(__file__).resolve().parents[1]
skill = root / 'skills/idrl-deck-craft'
plan = json.loads((root / 'assets/brand/reuse-manifest.json').read_text(encoding='utf8'))
out = root / 'output/deck-kit/idrl-deck-kit.zip'
out.parent.mkdir(exist_ok=True)
with ZipFile(out, 'w', compression=ZIP_DEFLATED) as bundle:
    for name in ['LICENSE', 'README.md', 'SKILL.md', 'DEPENDENCIES.md', 'requirements.txt']:
        bundle.write(skill / name, skill.name + '/' + name)
    for folder in ['assets', 'references', 'scripts', 'examples']:
        for f in sorted((skill / folder).rglob('*')):
            if f.is_file() and '__pycache__' not in f.parts and f.suffix in {
                '.json', '.svg', '.png', '.html', '.pptx', '.md', '.py', '.ps1', '.mjs'
            }:
                bundle.write(f, f.relative_to(skill.parent))
    for key in ['presentation','workPresentation']:
        ppt = root / plan[key]
        for f in [ppt, root / plan[key+'Preview'], ppt.parent / 'notes.md', ppt.parent / 'README.md']:
            bundle.write(f, f.relative_to(root / 'output'))
    bundle.write(root / 'output/research-template/illustrative-data.json','research-template/illustrative-data.json')
with ZipFile(out) as bundle:
    if bundle.testzip() is not None:
        raise ValueError('Corrupt ZIP')
print(out)
