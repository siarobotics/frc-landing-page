# team11328.com Landing Page

Simple static landing page for **FRC Team 11328 — HELLCATS 天劫悍猫**.

## Folder Layout

- `public/` — Final static deployment assets. Point Cloudflare Pages, GitHub Pages, or Netlify directly at `public/` (no build step required).
- `work/` — Working/source assets (original exported SVGs, scripts, etc.) kept separate from deployment files.

## Notes

- **Fonts**: Subsetted to minimal `.woff2` files (~12 KB total, down from ~11.7 MB) in `public/assets/fonts/`. Full original fonts live in `work/fonts-full/`. To regenerate or add characters, edit `JOBS` in `work/subset-fonts.py` and run:
  ```bash
  uv run work/subset-fonts.py
  ```
- **Intro & Motion**: Loads from a black screen through an orbital kinetic reveal and automatically transitions into the diagonal Pantone poster backdrop, followed by a continuous ambient meteor shower (automatically paused in background tabs) and a randomly chosen hand-drawn cat doodle (`doodle-1.svg`–`doodle-3.svg`) drawing itself in the bottom-right corner.
