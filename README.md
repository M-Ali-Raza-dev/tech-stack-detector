# tech-stack-detector

Inspect each website to detect its tech stack (CMS, JS framework, hosting, marketing tools) from HTML and headers.

## Install

```bash
npm install
```

## Usage

```bash
node index.js input.csv output.csv [websiteCol=website]
```

Lightweight signature-based detector (WordPress, Shopify, Wix, Webflow, HubSpot, React, Next.js, Vue, Angular, Cloudflare, Vercel, Netlify, AWS, etc.). Writes `tech_stack` column (semicolon-separated).

## License

MIT