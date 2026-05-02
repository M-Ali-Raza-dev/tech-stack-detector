import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { readFileSync, writeFileSync } from 'fs';

const SIGS = [
  ['WordPress', /wp-content|wp-includes/i, null],
  ['Shopify',   /cdn\.shopify\.com|shopify/i, /shopify/i],
  ['Wix',       /wix\.com|wixsite/i, null],
  ['Squarespace', /squarespace/i, null],
  ['Webflow',   /webflow/i, null],
  ['HubSpot',   /hs-scripts|hubspot/i, null],
  ['Drupal',    /drupal/i, /drupal/i],
  ['Joomla',    /joomla/i, null],
  ['Next.js',   /__NEXT_DATA__|_next\//i, null],
  ['Nuxt',      /__NUXT__|nuxt/i, null],
  ['React',     /react(\.production|\.development)|data-reactroot/i, null],
  ['Vue',       /vue\.js|__vue__/i, null],
  ['Angular',   /ng-app|angular\.js|ng-version/i, null],
  ['jQuery',    /jquery/i, null],
  ['Cloudflare', null, /cloudflare/i],
  ['Vercel',    null, /vercel/i],
  ['Netlify',   null, /netlify/i],
  ['AWS',       null, /amazon|aws/i],
  ['Google Tag Manager', /googletagmanager/i, null],
  ['Google Analytics', /google-analytics|gtag\(/i, null],
  ['Facebook Pixel', /connect\.facebook\.net/i, null],
];

async function detect(url) {
  if (!url) return '';
  if (!/^https?:\/\//.test(url)) url = 'https://' + url;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 10000);
    const r = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 stack-detector' } });
    clearTimeout(t);
    const html = await r.text();
    const hdrs = JSON.stringify(Object.fromEntries(r.headers));
    const hits = [];
    for (const [name, htmlRe, hdrRe] of SIGS) {
      if (htmlRe && htmlRe.test(html)) hits.push(name);
      else if (hdrRe && hdrRe.test(hdrs)) hits.push(name);
    }
    return [...new Set(hits)].join('; ');
  } catch { return 'error'; }
}

const [input='input.csv', output='output.csv', col='website'] = process.argv.slice(2);
const rows = parse(readFileSync(input), { columns: true, skip_empty_lines: true });
for (let i=0; i<rows.length; i++) {
  rows[i].tech_stack = await detect((rows[i][col]||'').toString().trim());
  console.log(`${i+1}/${rows.length} ${rows[i][col]}: ${rows[i].tech_stack}`);
}
writeFileSync(output, stringify(rows, { header: true }));
console.log(`OK detected stack for ${rows.length} sites`);