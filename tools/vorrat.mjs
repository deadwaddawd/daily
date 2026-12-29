// Baut app/kreise.js aus den Ausgaben von tools/kreise.mjs: node tools/vorrat.mjs <datei6> <datei7> <datei8>. Nur hinten anhaengen, gespeicherte Raetsel merken sich ihre Nummer
import fs from 'node:fs'
const D = process.argv.slice(2).map(f => [...new Set(fs.readFileSync(f, 'utf8').trim().split('\n'))].filter(z => /^\d\|[0-9a-z]*\|[0-9a-zRLUD ]+$/.test(z)).slice(0, 200))
fs.writeFileSync(new URL('../app/kreise.js', import.meta.url), `// Vorrat an Schaltkreisen: Seite | Sperrfelder | Wege. Gerechnet von tools/kreise.mjs, jeder hat genau eine Loesung\nexport const KREISE = { leicht: ${JSON.stringify(D[0])},\nmittel: ${JSON.stringify(D[1])},\nschwer: ${JSON.stringify(D[2])} }\n`); console.log(D.map(d => d.length))
