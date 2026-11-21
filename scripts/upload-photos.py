"""Converts the seeded photos to WebP and uploads them to R2 (bucket PHOTOS).

Reads seed/manifest.json (storage_key -> source path in the original site).
Converted files go to .r2-staging/ (git-ignored). Uses wrangler, so `wrangler login` must be done.
Usage: python scripts/upload-photos.py [--only-convert] [--limit N]
"""
import argparse
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(r"C:/Users/Martto/Documents/OctavioSkiaffos--postfeedback-demo-1")
STAGING = ROOT / ".r2-staging"
BUCKET = "octavio-skiaffos-photos"
MAX_SIDE = 2560
QUALITY = 85
UPLOAD_WORKERS = 6


def convert(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        im.save(dst, "WEBP", quality=QUALITY, method=6)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only-convert", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    manifest = json.loads((ROOT / "seed" / "manifest.json").read_text(encoding="utf-8"))
    items = list(manifest.items())
    if args.limit:
        items = items[: args.limit]

    # Convert sequentially (CPU-bound), upload in parallel (I/O-bound).
    failures = []
    to_upload = []
    for key, rel in items:
        local = STAGING / key
        if not local.exists():
            try:
                convert(SRC / rel, local)
            except Exception as exc:
                failures.append((key, f"convert: {exc}"))
                continue
        to_upload.append((key, local))

    if args.only_convert:
        print(f"converted: {len(to_upload)}, failures: {len(failures)}")
        return 1 if failures else 0

    def put(item):
        key, local = item
        r = subprocess.run(
            ["npx", "wrangler", "r2", "object", "put", f"{BUCKET}/{key}",
             "--file", str(local), "--content-type", "image/webp", "--remote"],
            capture_output=True, text=True, encoding="utf-8", errors="replace", shell=True,
        )
        if r.returncode != 0:
            tail = (r.stderr or r.stdout).strip().splitlines()
            return key, (tail[-1] if tail else "unknown error")
        return None

    done = 0
    with ThreadPoolExecutor(max_workers=UPLOAD_WORKERS) as pool:
        for result in pool.map(put, to_upload):
            done += 1
            if result:
                failures.append(result)
            if done % 25 == 0:
                print(f"{done}/{len(to_upload)}", flush=True)

    print(f"done: {len(items)} items, {len(failures)} failures")
    for key, reason in failures:
        print("FAIL", key, "::", str(reason).encode("ascii", "replace").decode())
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
