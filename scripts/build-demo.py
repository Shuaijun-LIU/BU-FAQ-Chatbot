"""Build a standalone GitHub Pages tree in a new or empty directory."""
import argparse
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
parser.add_argument("--source-commit", help="Full Git commit for the public source link")
args = parser.parse_args()
if args.source_commit and not re.fullmatch(r"[0-9a-f]{40}", args.source_commit):
    parser.error("--source-commit requires a full Git commit SHA")
output = args.output.resolve()
if output.exists() and any(output.iterdir()):
    parser.error("Choose a new or empty output directory")

faq = ROOT / "data/BU_MET_FAQs.json"
rows = json.loads(faq.read_text())
if not rows or any(not isinstance(row.get(key), str) or not row[key].strip()
                   for row in rows for key in ("module", "question", "answer")):
    raise ValueError("Invalid FAQ record")

shutil.copytree(ROOT / "demo", output, dirs_exist_ok=True)
for filename in ("css/home.css", "css/chat.css", "images/bu-logo.gif",
                 "images/bot-icon.png", "images/user-icon.png", "images/send-icon.png"):
    target = output / filename
    target.parent.mkdir(exist_ok=True)
    shutil.copy2(ROOT / "public" / filename, target)
(output / "data").mkdir()
shutil.copy2(faq, output / "data" / faq.name)
for filename in ("LICENSE", "NOTICE"):
    shutil.copy2(ROOT / filename, output / filename)

if args.source_commit:
    source_link = 'href="https://github.com/Shuaijun-LIU/BU-FAQ-Chatbot'
    for filename in ("index.html", "chat.html", "campus.html"):
        page = output / filename
        html = page.read_text(encoding="utf-8")
        page.write_text(
            html.replace(source_link + '"', f'{source_link}/tree/{args.source_commit}"'),
            encoding="utf-8"
        )
(output / ".nojekyll").touch()
print(f"Built {len(rows)} FAQs and the student demo at {output}")
