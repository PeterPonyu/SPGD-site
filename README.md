# SPGD-site

The page of SPGD, a training-free method for cell-type deconvolution of spatial transcriptomics.

- Page: https://peterponyu.github.io/SPGD-site/
- Code, result tables and citation: https://doi.org/10.5281/zenodo.21869990 (CC BY 4.0)

## The site

The folder `docs/` is the site: plain HTML, CSS and JavaScript, nothing to build. `.github/workflows/pages.yml` checks it and uploads it.

| File | What it is |
| --- | --- |
| `docs/index.html`, `docs/site.css` | the page |
| `docs/tissue.js` | simulates and draws a piece of colon wall and the spots on it |
| `docs/slide.js` | the lens, the flow from genes to cell types, the spot sizes, and the deconvolution by hand |
| `docs/methods/`, `evidence/`, `results/`, `claims/` | old addresses; each forwards to its section of the page |
| `docs/theme.js` | the light or dark choice, shared by all sites of peterponyu.github.io |
| `docs/fonts/` | subsets of Cooper Hewitt (renamed) and Libre Franklin with their licence |

The tissue on the page is simulated in the browser.

To see it: `python3 -m http.server 8000 -d docs`, then open http://127.0.0.1:8000/. `pages-gateway-tests/` holds the browser tests.
