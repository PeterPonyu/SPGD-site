# SPGD-site

Public site leaf for a spatial spot-composition object: the cell-type mix
inside each spatial spot, across openST, MERFISH, and STARmap substrates.

- Live: https://peterponyu.github.io/SPGD-site/
- Repository: https://github.com/PeterPonyu/SPGD-site
- Software archive: https://doi.org/10.5281/zenodo.21869991
- Sibling leaf (SPGT, the TME companion): https://peterponyu.github.io/SPGT-site/

This is not a published article and has no article DOI. The archive above is
the software; the manuscript is under review.

## What is deployed

The deployed artifact is a static HTML export of a Next.js app. There is no
server and no API: GitHub Pages serves the exported directory as files. Five
routes are exported, one page each.

| Route | Page | What it says |
| --- | --- | --- |
| `/` | Home | The object: spot-level composition, and the axes it moves along |
| `/results/` | Mix | Composition across platform, compartment, and donor — maps are not served |
| `/methods/` | Protocol | How composition is estimated under a zero-tuning budget |
| `/evidence/` | Substrates | Platform, compartment, and donor as axes, not a rank table |
| `/claims/` | Limits | Falsifiers for the object; no numeric locks live here |

## Repository layout

```
src/app/            one directory per route, plus layout.tsx and globals.css
src/lib/site.ts     every string that names the object, the URLs, and the badges
scripts/post-export.mjs     writes .nojekyll so Pages serves _next/
scripts/verify-export.mjs   fails the build on a leak or an over-claim
scripts/site-configs.mjs    shared config used when scaffolding a leaf
scripts/scaffold-portal.mjs generates a new leaf from those configs
.github/workflows/pages.yml builds on push to main and deploys this leaf only
```

`src/lib/site.ts` is the single place where the object is named, including the
badge row: `Code` and `Article DOI` are deliberately disabled there with the
reason recorded, so the site cannot advertise a link that does not resolve.

## Build and verify locally

```bash
NEXT_PUBLIC_BASE_PATH=/SPGD-site npm ci && npm run build && npm run verify
```

`npm run build` writes `out/`. `npm run verify` then reads the export and exits
nonzero on any of the following, each of which has reached a public page here
before:

- a missing route or a missing `.nojekyll`
- a journal route or nav label (`abstract`, `cite`, `team`)
- a submission-process file (`PEERJ_*`, `superpowers`) copied into the export
- a `/media/` asset URL without the Pages basePath, which 404s on project Pages
- a local absolute path such as `/home/<user>/...`, checked on every page
- a product headline (`Get started`, `Try now`, `Launch`)
- an unpublished numeric result or a SOTA claim
- a figure `<img>` on the landing export

CI runs the same three commands, so a push that fails verification does not
deploy.

## What this repository deliberately does not contain

No figures, no numeric results, no locked constants, no materials table, no
manuscript PDF, no cover letter, and no journal skin. The method workbench that
produces those lives elsewhere and is not mirrored here.
