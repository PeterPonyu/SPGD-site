# Tests of the page

Playwright opens https://peterponyu.github.io/SPGD-site/ and checks that

- the page and its old addresses open, and all links that matter are there;
- nothing is on the page that must stay out: results, pictures of results, local paths, private repositories, other DOIs than the archive;
- the drawing works by keyboard, has a text, and the page does not scroll sideways on a phone.

```bash
cd pages-gateway-tests
npm ci
npx playwright install chromium
npm test
SITE_URL=http://127.0.0.1:8000/ npm test   # a local copy
```
