// Zeichnet die Symbole: node tools/symbole.mjs
import { createRequire } from 'node:module'; import { ZEICHEN } from '../app/bretter.js'
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), b = await chromium.launch(), out = new URL('../app/icons/', import.meta.url).pathname
for (const [n, x] of Object.entries(ZEICHEN)) for (const g of [192, 512]) { const p = await b.newPage({ viewport: { width: g, height: g } }); await p.setContent(`<body style="margin:0"><svg viewBox="0 0 100 100" width="${g}" height="${g}" style="display:block;font-family:sans-serif">${x}</svg>`); await p.screenshot({ path: `${out}${n}-${g}.png` }); await p.close() }
await b.close()
