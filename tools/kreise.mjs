// Rechnet den Vorrat an Schaltkreisen vor: node tools/kreise.mjs <seite> <farben> <sperrfelder> <anfang> <sekunden> >> datei
import { kreise } from '../app/gen.js'
const [w, anz, sp, ab, sek] = process.argv.slice(2).map(Number), t0 = Date.now(), R = { 1: 'R', [-1]: 'L', [w]: 'D', [-w]: 'U' }
for (let i = ab; Date.now() - t0 < sek * 1000; i++) { const k = kreise(`v${w}-${i}`, w, w, anz, sp); console.log([w, k.X.sort((a, b) => a - b).map(x => x.toString(36).padStart(2, '0')).join(''), k.W.map(t => t[0].toString(36).padStart(2, '0') + t.slice(1).map((q, j) => R[q - t[j]]).join('')).join(' ')].join('|')) }
