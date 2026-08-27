#!/usr/bin/env node
/**
 * Minimal G1/G3/G6/G9 checks for science-gateway static export.
 * Usage: node scripts/verify-export.mjs
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const out = join(process.cwd(), 'out');
const required = [
  'index.html',
  'results/index.html',
  'methods/index.html',
  'evidence/index.html',
  'claims/index.html',
  '.nojekyll',
];
const forbidden = ['abstract', 'cite', 'team'];
const denylist = ['PEERJ_REVIEWER_FAQ.md', 'PEERJ_PORTAL_INPUTS.txt', 'superpowers'];

let failed = 0;

for (const rel of required) {
  const p = join(out, rel);
  if (!existsSync(p)) {
    console.error(`FAIL G1: missing ${rel}`);
    failed += 1;
  }
}

for (const dir of forbidden) {
  if (existsSync(join(out, dir))) {
    console.error(`FAIL G3: forbidden route directory out/${dir}/`);
    failed += 1;
  }
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (denylist.includes(entry.name)) {
        console.error(`FAIL G9: denylist dir ${p}`);
        failed += 1;
      }
      walk(p);
    } else if (denylist.some((d) => entry.name.includes(d))) {
      console.error(`FAIL G9: denylist file ${p}`);
      failed += 1;
    }
  }
}

function collectHtml(dir, acc) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) collectHtml(p, acc);
    else if (entry.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

if (existsSync(out)) {
  walk(out);
  // G13: every page, not just the landing. A workbench path reaches an export
  // through a copied error message or a stray code sample, and those land on
  // an inner route more often than on index.html.
  for (const file of collectHtml(out, [])) {
    const body = readFileSync(file, 'utf8');
    const hit = body.match(/\/home\/[A-Za-z0-9._-]+/);
    if (hit) {
      console.error(`FAIL G13: local absolute path ${hit[0]} in ${file}`);
      failed += 1;
    }
  }
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  if (basePath) {
    // G10: media asset URLs must carry the Pages basePath (next/image
    // unoptimized does not apply it; missing prefix 404s on project Pages).
    for (const rel of required.filter((r) => r.endsWith('.html'))) {
      const html = readFileSync(join(out, rel), 'utf8');
      if (/src="\/media\//.test(html)) {
        console.error(`FAIL G10: unprefixed /media/ src in out/${rel} (expected ${basePath}/media/…)`);
        failed += 1;
      }
    }
  }
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  if (/github\.com\/PeterPonyu\/HetCLOP/i.test(html)) {
    console.error('FAIL G6: private HetCLOP Code href in index.html');
    failed += 1;
  }
  for (const label of ['Abstract', 'Cite', 'Team']) {
    if (new RegExp(`>${label}<`, 'i').test(html)) {
      console.error(`FAIL G3: journal nav label "${label}" in index.html`);
      failed += 1;
    }
  }
  if (/Get started|Try now|Launch/i.test(html)) {
    console.error('FAIL G7: product headline pattern in index.html');
    failed += 1;
  }
  if (/0\.203|unpublished results|SOTA/i.test(html)) {
    console.error('FAIL G11: unpublished result / SOTA leak in index.html');
    failed += 1;
  }
  if (/<img\b/i.test(html)) {
    console.error('FAIL G12: figure img on landing export');
    failed += 1;
  }
}

if (failed) {
  process.exit(1);
}

console.log(`verify-export: ok (${required.length} required paths)`);
