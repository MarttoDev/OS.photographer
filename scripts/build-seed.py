"""Builds seed/content.sql from the original static site (read-only).

Sources: commissions.html (albumsData), editorial.html (photoList),
fashion.html (.album-group), and playground album pages (album-item / img).
Only referenced files are seeded. Output is idempotent (DELETE then INSERT).
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()

SRC = Path(r"C:/Users/Martto/Documents/OctavioSkiaffos--postfeedback-demo-1")
OUT = Path(__file__).resolve().parent.parent / "seed" / "content.sql"
MANIFEST = Path(__file__).resolve().parent.parent / "seed" / "manifest.json"

PLAYGROUND_PAGES = [
    "cy", "dk", "0_02_24", "jeremmy-button", "98", "20s", "temet",
    "archive", "nightshot", "phone", "bbyvamp",
]
IMG_RE = re.compile(r'<img[^>]*\ssrc="(optimizadas_web/[^"]+)"')


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text or "item"


def sql(value) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, int):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def read_commissions():
    html = (SRC / "commissions.html").read_text(encoding="utf-8")
    block = html[html.index("const albumsData = ["):]
    block = block[: block.index("];") + 2]
    sessions = []
    for m in re.finditer(r"title:\s*'([^']+)',\s*cover:\s*'([^']+)',\s*photos:\s*\[(.*?)\]\s*\}", block, re.S):
        title, cover, photos_raw = m.group(1), m.group(2), m.group(3)
        photos = re.findall(r"'(optimizadas_web/[^']+)'", photos_raw)
        sessions.append({"category": "commissions", "title": title.strip(), "cover": cover, "photos": photos})
    return sessions


def read_editorial():
    html = (SRC / "editorial.html").read_text(encoding="utf-8")
    block = html[html.index("const photoList = ["):]
    block = block[: block.index("];") + 2]
    photos = re.findall(r"'(optimizadas_web/[^']+)'", block)
    return [{"category": "editorial", "title": "Editorial", "cover": photos[0] if photos else None, "photos": photos}]


def read_fashion():
    html = (SRC / "fashion.html").read_text(encoding="utf-8")
    sessions = []
    for group in re.split(r'<div class="album-group"', html)[1:]:
        t = re.search(r'<h2 class="album-title">\s*(?:<br>)?\s*([^<]+?)\s*</h2>', group)
        title = t.group(1).strip() if t else "Untitled"
        photos = re.findall(r'src="(optimizadas_web/[^"]+)"', group)
        sessions.append({"category": "fashion", "title": title, "cover": photos[0] if photos else None, "photos": photos})
    return sessions


def read_playground():
    sessions = []
    for page in PLAYGROUND_PAGES:
        html = (SRC / f"{page}.html").read_text(encoding="utf-8")
        photos = IMG_RE.findall(html)
        # de-duplicate, keep order
        seen, uniq = set(), []
        for p in photos:
            if p not in seen:
                seen.add(p)
                uniq.append(p)
        sessions.append({"category": "playground", "title": page, "cover": uniq[0] if uniq else None, "photos": uniq, "page": page})
    return sessions


CATEGORIES = [
    ("commissions", "Commissions", "masonry", 0),
    ("fashion", "Fashion", "horizontal-strip", 1),
    ("playground", "Playground", "tiles-scroll", 2),
    ("editorial", "Editorial", "masonry-lightbox", 3),
]


MAX_SIDE = 2560


def stored_dims(path: Path):
    """Dimensions of the WebP that upload-photos.py stores (longest side capped)."""
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        w, h = im.size
    scale = min(1.0, MAX_SIDE / max(w, h))
    return round(w * scale), round(h * scale)


def main():
    sessions = read_commissions() + read_fashion() + read_playground() + read_editorial()
    used_slugs, lines, missing = set(), [], []
    manifest = {}
    photo_count = {}
    for cat in CATEGORIES:
        lines.append(f"INSERT INTO categories (id, slug, title, layout, position) VALUES ({sql(cat[0])}, {sql(cat[0])}, {sql(cat[1])}, {sql(cat[2])}, {cat[3]});")

    for pos, s in enumerate(sessions):
        base = slugify(s.get("page") or s["title"])
        slug, n = base, 2
        while slug in used_slugs:
            slug, n = f"{base}-{n}", n + 1
        used_slugs.add(slug)
        sid = f"s-{s['category']}-{slug}"
        cover_id = None
        photo_rows = []
        for idx, rel in enumerate(s["photos"]):
            src = SRC / rel
            if not src.exists():
                missing.append(rel)
                continue
            w, h = stored_dims(src)
            pid = f"p-{sid}-{idx:04d}"
            key = f"sessions/{slug}/{Path(rel).stem}.webp"
            manifest[key] = rel
            if s.get("cover") == rel:
                cover_id = pid
            photo_rows.append(
                f"INSERT INTO photos (id, session_id, storage_key, width, height, alt, position) VALUES "
                f"({sql(pid)}, {sql(sid)}, {sql(key)}, {w}, {h}, {sql(Path(rel).stem)}, {idx});"
            )
        photo_count[s["category"]] = photo_count.get(s["category"], 0) + len(photo_rows)
        lines.append(
            f"INSERT INTO sessions (id, category_id, slug, title, position, cover_photo_id) VALUES "
            f"({sql(sid)}, {sql(s['category'])}, {sql(slug)}, {sql(s['title'])}, {pos}, {sql(cover_id)});"
        )
        lines.extend(photo_rows)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    header = [
        "-- Generated by scripts/build-seed.py. Do not edit by hand.",
        "DELETE FROM photos;",
        "DELETE FROM sessions;",
        "DELETE FROM categories;",
    ]
    OUT.write_text("\n".join(header + lines) + "\n", encoding="utf-8")
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print("photos per category:", photo_count)
    print("sessions:", len(sessions))
    print("missing files:", len(missing), missing[:10])
    print("written:", OUT)


if __name__ == "__main__":
    sys.exit(main())
