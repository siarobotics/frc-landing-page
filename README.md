# team11328.com Landing Page

Simple static landing page for **FRC Team 11328 — HELLCATS 天劫悍猫**.

## Folder Layout

- `public/` — Final static deployment assets. Point Cloudflare Pages, GitHub Pages, or Netlify directly at `public/` (no build step required).
- `work/` — Working/source assets (original exported SVGs, scripts, etc.) kept separate from deployment files.

## Notes

- **Fonts**: Full font files are currently bundled in `public/assets/fonts/`. Subsetting/converting to `.woff2` (especially `CKTKingKong.otf` for `天劫悍猫`) can be done later as an optimization pass.
- **Intro & Motion**: Loads from a black screen through an orbital kinetic reveal and automatically transitions into the diagonal Pantone poster backdrop, followed by a continuous ambient meteor shower and a randomly chosen hand-drawn cat doodle (`doodle-1.svg`–`doodle-3.svg`) drawing itself in the bottom-right corner.
