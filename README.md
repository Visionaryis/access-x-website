# Access-X websites

Two static websites, each deployed as its own Netlify site from this repository.

| Folder | Live address | What it is |
|---|---|---|
| `site/` | access-x.com | Access-X website (Astro). See `site/README.md`. |
| `trust-graph-site/` | trustgraph.access-x.com | Access-X Trust Graph site (plain HTML). See `trust-graph-site/README.md`. |

Each folder has a `netlify.toml` with its build settings. In Netlify, set the site's **Base directory** to the folder name.

Every change pushed to the `main` branch republishes both sites.
