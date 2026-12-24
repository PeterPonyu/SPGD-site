# Tests of the page

Playwright opens https://peterponyu.github.io/SPGD-site/ and checks that

- the page and its old addresses open, and all links that matter are there;
- no local paths are on the page, and the DOI is the one of the archive;
- the drawing works by keyboard, has a text alternative, and the page does not scroll sideways on a phone.

```bash
cd pages-gateway-tests
npm ci
npx playwright install chromium
npm test
SITE_URL=http://127.0.0.1:8000/ npm test   # a local copy
```
