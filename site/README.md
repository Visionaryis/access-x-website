# Access-X website

Astro static site. Standing rules for copy and design are in `../CLAUDE.md`.

## Run locally

Node.js lives in `~/.local/node` on this machine.

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## Where things live

- `src/config/site.ts`: brand name, nav, links, form endpoint and footer disclaimer. Change the brand spelling here only.
- `public/brand/`: logo wordmarks (one for dark, one for light), taken from `access-x-logo-pack.zip` with the viewBox cropped to the artwork. `public/favicon.svg` is the pack's dark icon.
- `public/overview/`: illustrations cropped from pages 1–4 of `Access-X_Overview_v63.pdf` (page 5, the P&L, is never used). Styled with the `.art` class in `global.css`.
- `src/styles/tokens.css`: colors and fonts. Placeholder values until the brand palette is final.
- `src/pages/`: one file per page.
- `src/components/Pending.astro`: the yellow "pending" badges marking open decisions. Search for `<Pending` to list everything still open before launch.

## Before launch

- Final colors and fonts in `tokens.css`
- Form endpoint, booking link, survey link, LinkedIn URL and contact email in `site.ts`
- Counsel-approved Attribution & Compliance copy, privacy policy and terms
- Approved team bios and regions served for About
- Analytics provider (slot is in `src/layouts/Base.astro`)
