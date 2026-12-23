# The two Access-X websites

- `site-2027/`: the current website (plain HTML, no build step).
- `site/`: the first website, December 2026 (Astro). Kept as it was. Also tagged `website-december-2026`.

## Swap between them
On GitHub: Actions, "Deploy site to GitHub Pages", Run workflow, choose `site` or `site-2027`.
That lasts until the next push that changes a website. To make it permanent, change `site-2027` in the `SITE` line of `.github/workflows/deploy-pages.yml` to `site` and push.
