# team11328.com Landing Page

Simple static landing page for **FRC Team 11328 — HELLCATS 天劫悍猫**.

## Folder Layout

- `public/` — Final static deployment assets. Point Cloudflare Pages, GitHub Pages, or Netlify directly at `public/` (no build step required).
- `work/` — Working/source assets (original exported SVGs, scripts, etc.) kept separate from deployment files.

## Notes

- **TBA Icon**: `public/assets/svg/tba-lamp.svg` currently contains a clean geometric lamp SVG. You can overwrite it directly with the official `https://www.thebluealliance.com/images/tba_lamp.svg` anytime.
- **Fonts**: Full font files are currently bundled in `public/assets/fonts/`. Subsetting/converting to `.woff2` (especially `CKTKingKong.otf` for `天劫悍猫`) can be done later as an optimization pass.
- **Easter Eggs**:
  - The Saturn-cat mascot's eyes follow your cursor and occasionally blink.
  - Click the mascot 3 times (or use the bottom-right `ORBITAL` / `POSTER` pill) to toggle **Poster Overdrive Mode**.
  - Click empty background space to spawn orbital sparks, or type `11328` / `meow` on the keyboard.
