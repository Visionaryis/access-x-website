# Trust Graph site

A small static website for the Access-X Trust Graph, in the chosen design direction: Style B "Research Lab" (white paper layout, serif headings, thin rules, numbered sections, captioned figures) with Style D "Electric Poster" (electric-blue opening screens, big type, near-black bands). It leads with the data and the frontier AI; Access-X appears as "an Access-X lab", in a short colophon and in the footer.

Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser, or upload the folder to any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages).

## Files

| File | What it is |
|---|---|
| `index.html` | Home: blue opening screen, abstract, contents, thesis, about this work |
| `data.html` | 1 Counts vs. weighs, 2 The data (Table 1, Figures 1 and 2) |
| `model.html` | 3 How AI weighs relevance, 4 The scoring model (interactive Figure 3) |
| `lab.html` | 5 The lab architecture |
| `research.html` | 6 Research program (Table 2) |
| `applications.html` | 7 Applications |
| `white-paper.html` | White-paper request form |
| `css/site.css` | All styles. Colours and fonts are set once at the top, in `:root` |
| `js/site.js` | The scoring-model explorer and the form. Explorer values are in `MIXES` |
| `img/` | Figure 1 and the favicon |

## Adding a page

1. Copy the inner page closest to what you need (for example `lab.html`) and rename it.
2. Change the `<title>`, the description, and the blue opening block (`kick`, `h1`, `sub`).
3. Write the body with `section.paper` (white) or `section.band` (dark). Inside each, `div.w.s` gives the left label column (`p.slab`, with an optional big number in `span.nl`) and the content column (`div.sbody`).
4. Add the page to the `<nav class="nav">` list in the header of **every** page (the header is copied into each file), and mark the current page with `aria-current="page"`.
5. Point the "Next" strip at the bottom of the page before it to your new page.

Useful building blocks, all in `css/site.css`: `.lead` (serif intro paragraph), `figure.fig` + `figcaption` (numbered figures and tables), `.tbl` (ruled table), `.pair` (two-column comparison), `.lab-layers` (numbered list on dark), `.apps-detail` (card row), `.eq` (equation line), `.b.b-blue` (button).

## Before going public

- The form posts to the Access-X Formspree endpoint (`action` on the form in `white-paper.html`). Swap it if requests should go elsewhere. It keeps a required consent checkbox, a "Referred by" field and a spam trap.
- Footer links point to `https://access-x.com` (home, privacy, terms). Check they match the live Access-X site.
- The footer disclaimer is the Access-X draft text; replace it only with counsel-approved wording.
- Keep off the site: financial projections, pricing, fee mechanics, partner names, track record figures, and anything else on the Access-X "keep off" list in `Access-X Website/CLAUDE.md`.
