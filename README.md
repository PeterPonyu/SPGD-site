# SPGD-site

The public page of SPGD, a method that estimates how much of each cell type lies in a spot of a spatial transcriptomics slide.

- Page: https://peterponyu.github.io/SPGD-site/
- Code and result tables: https://doi.org/10.5281/zenodo.21869990 (CC BY 4.0)

SPGD has no article yet. Please cite the archive.

## The site

The folder `docs/` is the site: plain HTML, CSS and JavaScript, nothing to build. `.github/workflows/pages.yml` checks it and uploads it.

| File | What it is |
| --- | --- |
| `docs/index.html`, `docs/site.css` | the page |
| `docs/tissue.js` | computes and draws a made-up piece of colon wall and the spots on it |
| `docs/slide.js` | the lens, the flow from genes to cell types, the spot sizes, and the sum to be undone by hand |
| `docs/methods/`, `evidence/`, `results/`, `claims/` | old addresses; each forwards to its section of the page |
| `docs/theme.js` | the light or dark choice, shared by all sites of peterponyu.github.io |
| `docs/fonts/` | subsets of Cooper Hewitt (renamed) and Libre Franklin with their licence |

All pictures on the page are computed in the browser from random numbers. They are drawings, not data.

To see it: `python3 -m http.server 8000 -d docs`, then open http://127.0.0.1:8000/. `pages-gateway-tests/` holds the browser tests.
