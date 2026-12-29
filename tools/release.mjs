// Schreibt Dateiliste und Fassung in sw.js und index.html. Vor jeder Veroeffentlichung: node tools/release.mjs   (nur pruefen: --check)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { VERSION } from '../app/version.js'
const root = new URL('../app/', import.meta.url).pathname, walk = d => fs.readdirSync(root + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : [d + e.name]), pruef = process.argv[2] === '--check'
const graph = (f, da = new Set()) => { if (!da.has(f)) { da.add(f); for (const [, g] of fs.readFileSync(root + f, 'utf8').matchAll(/^(?:import|export)[^'\n]*? from '(\.[^']+)'/gm)) graph(path.posix.join(path.posix.dirname(f), g), da) } return da }
const schreib = (f, neu) => { if (fs.readFileSync(root + f, 'utf8') === neu) return; if (pruef) { console.error(f + ' ist veraltet: node tools/release.mjs'); process.exit(1) } fs.writeFileSync(root + f, neu) }
schreib('index.html', fs.readFileSync(root + 'index.html', 'utf8').replace(/<!-- <module> -->[\s\S]*<!-- <\/module> -->/, `<!-- <module> -->${[...graph('main.js')].sort().map(f => `<link rel="modulepreload" href="${f}">`).join('')}<!-- </module> -->`))
const files = walk('').filter(f => f !== 'sw.js').sort(), h = crypto.createHash('sha256'); for (const f of files) h.update(f).update(fs.readFileSync(root + f))
schreib('sw.js', fs.readFileSync(root + 'sw.js', 'utf8').replace(/\/\/ <liste>[\s\S]*\/\/ <\/liste>/, `// <liste>\nconst APP = 'raetsel-${h.digest('hex').slice(0, 10)}', NR = ${VERSION}\nconst FILES = ${JSON.stringify(['./', ...files.filter(f => f !== 'index.html')])}\n// </liste>`))
console.log(files.length, 'Dateien, Version', VERSION)
