# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "fonttools>=4.50",
#   "brotli>=1.1",
# ]
# ///
"""
Subset team11328.com landing-page fonts from work/fonts-full/ into
minimal WOFF2 files in public/assets/fonts/.

Usage:
    uv run work/subset-fonts.py
"""

from pathlib import Path
from fontTools.subset import main as pyftsubset_main

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "work" / "fonts-full"
OUT_DIR = ROOT / "public" / "assets" / "fonts"

JOBS = [
    {
        "src": "Ethnocentric-Rg-It.otf",
        "out": "Ethnocentric-Rg-It.woff2",
        "text": "0123456789",
    },
    {
        "src": "Ethnocentric-Rg.otf",
        "out": "Ethnocentric-Rg.woff2",
        "text": "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ",
    },
    {
        "src": "CKTKingKong.otf",
        "out": "CKTKingKong.woff2",
        "text": "天劫悍猫",
    },
    {
        "src": "Roboto-Regular.ttf",
        "out": "Roboto-Regular.woff2",
        "unicodes": "U+0020-007E,U+00B7",
    },
]


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total_before = 0
    total_after = 0

    for job in JOBS:
        src = SRC_DIR / job["src"]
        out = OUT_DIR / job["out"]
        if not src.exists():
            raise FileNotFoundError(f"Missing source font: {src}")

        args = [
            str(src),
            f"--output-file={out}",
            "--flavor=woff2",
            "--layout-features=kern",
            "--no-hinting",
            "--desubroutinize",
        ]
        if "text" in job:
            args.append(f"--text={job['text']}")
        if "unicodes" in job:
            args.append(f"--unicodes={job['unicodes']}")

        pyftsubset_main(args)

        before = src.stat().st_size
        after = out.stat().st_size
        total_before += before
        total_after += after
        print(
            f"{job['src']:28s} {before/1024:7.1f} KB -> {job['out']:26s} {after/1024:6.2f} KB"
        )

    print("-" * 76)
    print(
        f"Total subsetted fonts:       {total_before/1024:7.1f} KB -> {total_after/1024:6.2f} KB "
        f"({(1 - total_after / total_before) * 100:.2f}% reduction)"
    )


if __name__ == "__main__":
    main()
