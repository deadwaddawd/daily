import { FARBEN } from './farben.js'
import { VERSION, VERSIONS } from './version.js'
import * as Q from './raetsel.js'
import { BRETT, NR, NC, ZEICHEN } from './bretter.js'
import { tipp } from './tipp.js'
import { sichern, lesen, einspielen } from './sichern.js'
import { SYMBOLE, sauber, nameVon, symbolVon, alsText, anwenden, link, ausLink, fest, apfel, uhrPlatz } from './symbol.js'
import * as ton from './sound.js'
const { TYPEN, ARTEN } = Q, IDS = Object.keys(TYPEN), KEY = 'raetsel.v1', $ = s => document.querySelector(s), app = $('#app'), seite = $('#seite'), blatt = $('#blatt')
// ---------- Stand ----------
const frisch = () => ({ v: 1, set: { farbe: 'gruen', fehler: true, notiz: true, uhr: true, ton: false, vib: true, zahl: true, rand: true }, tage: {}, lauf: {}, erg: [], gesehen: {}, frei: { typ: 'sudoku', art: 'mittel', gross: 6 } })
const ganz = x => Number.isFinite(x) && x >= 0 ? x : 0, tagOk = d => /^\d{4}-\d\d-\d\d$/.test(d)
function laufOk(k, x) {
  try {
    const [d, t] = k.split('/'); if (!(d === 'frei' || tagOk(d)) || t !== x.typ || !TYPEN[t] || !ARTEN[x.art]) return null; const q = Q.bau(t, x.p), n = q.w * q.h; let e = x.e
    if (!Array.isArray(e)) return null; if (t === 'kreise') { if (e.length !== q.wege.length || !e.every(m => Array.isArray(m) && m.every(i => Number.isInteger(i) && i >= 0 && i < n))) return null } else if (e.length !== n || !e.every(v => v === null || Number.isInteger(v) && v >= 0 && v <= 9)) return null
    return { typ: t, art: x.art, p: x.p, e, n: Array.isArray(x.n) && x.n.length === n ? x.n.map(v => v & 1023) : Array(n).fill(0), z: ganz(x.z), t: ganz(x.t), fertig: !!x.fertig, um: ganz(x.um) }
  } catch (e) { return null }
}
function laden() {
  const f = frisch(); try {
    const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v !== 1) return f; for (const k in f.set) if (typeof d.set?.[k] === typeof f.set[k]) f.set[k] = d.set[k]; if (!FARBEN[f.set.farbe]) f.set.farbe = 'gruen'; f.set.zeichen = symbolVon(d.set || {}); f.set.titel = sauber(d.set?.titel)
    for (const [k, t] of Object.entries(d.tage || {})) if (tagOk(k)) { f.tage[k] = {}; for (const i of IDS) if (t?.[i]) f.tage[k][i] = { z: ganz(t[i].z), t: ganz(t[i].t), a: ARTEN[t[i].a] ? t[i].a : 'leicht' } }
    for (const [k, x] of Object.entries(d.lauf || {})) { const y = laufOk(k, x || {}); if (y) f.lauf[k] = y }
    if (Array.isArray(d.erg)) f.erg = d.erg.filter(e => Array.isArray(e) && TYPEN[e[0]] && ARTEN[e[1]]).map(e => [e[0], e[1], ganz(e[2]), ganz(e[3]), ganz(e[4])]).slice(-3000)
    for (const i of IDS) if (d.gesehen?.[i]) f.gesehen[i] = true; if (TYPEN[d.frei?.typ]) f.frei.typ = d.frei.typ; if (ARTEN[d.frei?.art]) f.frei.art = d.frei.art; if ([5, 6, 8].includes(d.frei?.gross)) f.frei.gross = d.frei.gross
  } catch (e) { console.error(e) } return f
}
const S = laden(); { const l = ausLink(); if (l) Object.assign(S.set, l) }
let zu = false; const speichern = () => { if (zu) return; const alt = Object.entries(S.lauf).sort((a, b) => b[1].um - a[1].um).slice(50); for (const [k] of alt) if (!k.startsWith('frei')) delete S.lauf[k]; try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem('raetsel.farbe', FARBEN[S.set.farbe].bg) } catch (e) { ui.warn = 'Der Speicher ist voll oder gesperrt. Dein Stand bleibt nur bis zum Schließen.' } }
const z2 = x => String(x).padStart(2, '0'), iso = d => `${d.getFullYear()}-${z2(d.getMonth() + 1)}-${z2(d.getDate())}`, heute = () => iso(new Date()), datum = d => new Date(+d.slice(0, 4), d.slice(5, 7) - 1, +d.slice(8), 12), lang = d => datum(d).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }), zeit = s => `${s / 60 | 0}:${z2(s % 60)}`
const ERSTER = '2026-12-01'
const ui = { tab: 0, spiel: null, blatt: [], sel: -1, notiz: false, modus: 1, griff: -1, undo: [], tipp: null, vor: {}, warn: '', text: '' }
// ---------- Raetsel holen ----------
let arb, nr = 0; const warten = new Map()
try { arb = new Worker(new URL('./arbeit.js', import.meta.url), { type: 'module' }); arb.onmessage = e => { const w = warten.get(e.data.id); warten.delete(e.data.id); if (w) e.data.p ? w.ok(e.data.p) : w.ok(Q.neu(...w.a)) }; arb.onerror = () => { arb = null; for (const w of warten.values()) w.ok(Q.neu(...w.a)); warten.clear() } } catch (e) { arb = null }
const mach = (...a) => new Promise(ok => { if (!arb || a[0] === 'nono' || a[0] === 'kreise') return setTimeout(() => ok(Q.neu(...a))); const id = ++nr; warten.set(id, { ok, a }); arb.postMessage({ id, a }) })
const art = (d, t) => S.lauf[`${d}/${t}`]?.art || S.tage[d]?.[t]?.a || Q.artVon(d, t)
function hol(d, t) { const k = `${d}/${t}`; if (S.lauf[k]) return Promise.resolve(S.lauf[k].p); ui.vor[k] ??= mach(t, art(d, t), d).then(p => { ui.vor[k].p = p; return p }); return ui.vor[k] }
const vorhanden = (d, t) => S.lauf[`${d}/${t}`]?.p || ui.vor[`${d}/${t}`]?.p
async function vorschau() { const d = heute(); for (const t of IDS) if (!vorhanden(d, t)) { await hol(d, t); if (!ui.spiel && !ui.blatt.length) zeichne() } }
const lauf = () => S.lauf[ui.spiel], bau = () => Q.bau(lauf().typ, lauf().p)
function auf(k, x) { S.lauf[k] ??= x; Object.assign(ui, { spiel: k, sel: -1, notiz: false, modus: 1, griff: -1, undo: [], tipp: null, text: '', blatt: [], spaet: Date.now() }); S.lauf[k].um = Date.now(); weiter(); if (!S.gesehen[S.lauf[k].typ]) { S.gesehen[S.lauf[k].typ] = true; ui.blatt = ['regeln'] } speichern(); zeichne(); wach() }
async function oeffne(d, t) { if (ui.holt) return; ui.holt = true; if (!vorhanden(d, t)) { ui.blatt = ['warten']; zeichne() } const p = await hol(d, t); ui.holt = false; const q = Q.bau(t, p), da = S.tage[d]?.[t]; auf(`${d}/${t}`, { typ: t, art: art(d, t), p, e: da ? Q.voll(t, q) : Q.leer(t, q), n: Array(q.w * q.h).fill(0), z: da?.z || 0, t: da?.t || 0, fertig: !!da }) }
async function freiNeu() { if (ui.holt) return; ui.holt = true; const { typ, art: a, gross } = S.frei, k = 'frei/' + typ; ui.blatt = ['warten']; zeichne(); const p = await mach(typ, a, null, typ === 'tectonic' ? gross : 0, S.lauf[k]?.p.i); ui.holt = false; const q = Q.bau(typ, p); delete S.lauf[k]; auf(k, { typ, art: a, p, e: Q.leer(typ, q), n: Array(q.w * q.h).fill(0), z: 0, t: 0, fertig: false }) }
// ---------- Uhr und Bildschirm ----------
let seit = 0; const laeuft = () => ui.spiel && !lauf().fertig && !ui.blatt.length && document.visibilityState === 'visible'
const weiter = () => { seit = performance.now() }
setInterval(() => { if (!laeuft()) return weiter(); const j = performance.now(); if (j - seit < 1000) return; const n = Math.min(5, (j - seit) / 1000 | 0); seit += n * 1000; if (j - seit > 5000) seit = j; const l = lauf(); l.z += n; if (l.z % 10 < n) speichern(); const u = $('#uhr'); if (u) u.textContent = zeit(l.z); if (Date.now() - ui.spaet > 18e4 && wache) schlaf() }, 250)
let wache = null; async function wach() { if (wache || !navigator.wakeLock || !ui.spiel || lauf().fertig) return; try { const w = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (wache === w) wache = null }); wache = w } catch (e) { /* dann eben nicht */ } }
const schlaf = () => { wache?.release().catch(() => {}); wache = null }
// ---------- Spielen ----------
const kopie = e => e.map(m => Array.isArray(m) ? m.slice() : m), merk = () => { const l = lauf(); ui.undo.push({ e: kopie(l.e), n: l.n.slice() }); if (ui.undo.length > 300) ui.undo.shift() }
function danach() {
  const l = lauf(), q = bau(); l.um = Date.now(); ui.text = ''
  if (Q.geloest(l.typ, q, l.e)) {
    l.fertig = true; ui.sel = -1; ui.griff = -1; const [d] = ui.spiel.split('/'); if (d !== 'frei') (S.tage[d] ??= {})[l.typ] = { z: l.z, t: l.t, a: l.art }; if (l.typ === 'nono') l.e = l.e.map(v => v === 1 ? 1 : 0)
    ui.schnitt = schnitt(l.typ, l.art); S.erg.push([l.typ, l.art, l.z, l.t, Date.now()]); schlaf(); ton.play('gewonnen'); ton.buzz([30, 60, 30]); ui.blatt = ['ende']
  } else if (l.typ === 'kreise') { const n = l.e.filter((m, i) => Q.verbunden(q, m, i)).length, f = q.w * q.h - q.X.length - q.wege.reduce((a, m, i) => a + Math.max(l.e[i].length + (l.e[i].length && !Q.verbunden(q, l.e[i], i) ? 1 : 0), 2), 0); ui.text = n === q.wege.length ? `Alle verbunden, aber ${f} ${f === 1 ? 'Feld ist' : 'Felder sind'} noch frei` : '' }
  else if (l.typ !== 'nono' && l.e.every((x, i) => x || q.v[i])) ui.text = 'Voll, aber etwas stimmt noch nicht'
  speichern()
}
function zahl(d) {
  const l = lauf(), q = bau(), i = ui.sel; if (l.fertig || i < 0 || q.v[i] || d > q.n) return
  if (ui.notiz && d) { if (l.e[i]) return; merk(); l.n[i] ^= 1 << d } else {
    if (!d && !l.e[i] && !l.n[i]) return; merk(); if (!d) { if (l.e[i]) l.e[i] = 0; else l.n[i] = 0 } else l.e[i] = l.e[i] === d ? 0 : d
    if (d && l.e[i] && S.set.notiz) { l.n[i] = 0; nachbarn(q, i).forEach(j => { l.n[j] &= ~(1 << d) }) }
  }
  ton.play('karte'); ton.buzz(8); danach(); zeichne()
}
const nachbarn = (q, i) => q.nb ? q.nb[i] : [...Array(81).keys()].filter(j => j !== i && (j % 9 === i % 9 || (j / 9 | 0) === (i / 9 | 0) || ((j / 27 | 0) === (i / 27 | 0) && (j % 9 / 3 | 0) === (i % 9 / 3 | 0))))
// Finger auf dem Brett. Nonogramm und Schaltkreise werden gewischt
let zug = null
function feld(e) { const r = $('#brett svg').getBoundingClientRect(), { typ } = lauf(), q = bau(); let x, y; if (typ === 'nono') { const g = (NR + 10 * NC + 2) / r.width; x = Math.floor(((e.clientX - r.left) * g - NR) / NC); y = Math.floor(((e.clientY - r.top) * g - NR) / NC) } else { x = Math.floor((e.clientX - r.left) / r.width * q.w); y = Math.floor((e.clientY - r.top) / r.height * q.h) } return { x, y, i: x >= 0 && y >= 0 && x < q.w && y < q.h ? y * q.w + x : -1 } }
function schritt(q, e, c, i) { // Leitung c um ein Feld nach i verlaengern oder zurueckziehen
  const m = e[c], a = m.at(-1), da = m.indexOf(i); if (da >= 0) { m.length = da + 1; return true } if (Q.verbunden(q, m, c)) return false
  if (Math.abs(a % q.w - i % q.w) + Math.abs((a / q.w | 0) - (i / q.w | 0)) !== 1 || q.X.includes(i) || (q.ende[i] >= 0 && q.ende[i] !== c)) return false
  e.forEach((n, k) => { if (k !== c) { const j = n.indexOf(i); if (j >= 0) n.length = j < 2 ? 0 : j } }); m.push(i); return true
}
function runter(e) {
  if (!ui.spiel || ui.blatt.length || lauf().fertig || (e.pointerType === 'mouse' && e.button)) return; const l = lauf(), q = bau(), f = feld(e), i = f.i; ui.spaet = Date.now(); wach(); if (i < 0) return; e.preventDefault()
  if (l.typ === 'sudoku' || l.typ === 'tectonic') { ui.sel = ui.sel === i ? -1 : i; return zeichne() }
  if (l.typ === 'nono') { const s = l.e[i], v = s === null ? ui.modus : null; zug = { id: e.pointerId, s, v, x: f.x, y: f.y, lx: f.x, ly: f.y, achse: 0 }; merk(); l.e[i] = v; ton.play('karte'); brett() } else {
    let c = q.ende[i], m; if (c < 0) c = l.e.findIndex(n => n.includes(i)); if (c < 0) return; merk(); m = l.e[c]; if (q.ende[i] >= 0) { l.e[c] = [i] } else m.length = m.indexOf(i) + 1; ui.griff = c; zug = { id: e.pointerId, c }; brett() }
  try { $('#brett').setPointerCapture(e.pointerId) } catch (x) { /* egal */ }
}
function bewegt(e) {
  if (!zug || e.pointerId !== zug.id) return; const l = lauf(), q = bau(); let neu = false
  for (const p of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const f = feld(p)
    if (l.typ === 'nono') { if (!zug.achse) { if (f.x === zug.x && f.y === zug.y) continue; zug.achse = Math.abs(f.x - zug.x) >= Math.abs(f.y - zug.y) ? 1 : 2 } const w = zug.achse === 1, a = w ? zug.lx : zug.ly, z = Math.max(0, Math.min(9, w ? f.x : f.y)); for (let k = a; ; k += Math.sign(z - a)) { const i = w ? zug.y * 10 + k : k * 10 + zug.x; if (l.e[i] === zug.s) { l.e[i] = zug.v; neu = true } if (k === z) break } if (w) zug.lx = z; else zug.ly = z } else if (f.i >= 0) {
      for (let k = 0; k < 20; k++) { const a = l.e[zug.c].at(-1), dx = f.x - a % q.w, dy = f.y - (a / q.w | 0); if (!dx && !dy) break; const wege = [Math.sign(dx), Math.sign(dy) * q.w].filter(x => x); if (Math.abs(dy) > Math.abs(dx)) wege.reverse(); if (l.e[zug.c].includes(f.i)) wege.unshift(f.i - a); if (!wege.some(s => schritt(q, l.e, zug.c, a + s))) break; neu = true } } }
  if (neu) { ton.buzz(5); brett() }
}
function hoch(e) { if (!zug || e.pointerId !== zug.id) return; const l = lauf(), a = ui.undo.at(-1); if (l.typ === 'kreise' && l.e[zug.c].length < 2) l.e[zug.c] = []; zug = null; ui.griff = -1; if (a && JSON.stringify(a.e) === JSON.stringify(l.e)) ui.undo.pop(); danach(); zeichne() }
function zurueck() { const u = ui.undo.pop(), l = lauf(); if (!u || l.fertig) return; l.e = u.e; l.n = u.n; ui.text = ''; speichern(); zeichne() }
// ---------- Masse ----------
let M = {}; const melder = document.createElement('i'); melder.style.cssText = 'position:absolute;visibility:hidden;width:env(safe-area-inset-left,0px);height:env(safe-area-inset-top,0px)'; app.append(melder)
function messen() { const W = innerWidth, H = innerHeight, quer = W > H * 1.05, g = melder.getBoundingClientRect(), t = g.height + uhrPlatz(g.height, !quer, !S.set.rand); app.style.setProperty('--top', t + 'px'); app.dataset.quer = quer ? 1 : 0; M = { W, H, quer, t, l: g.width } }
function brettGroesse(typ) { const { W, H, quer, t, l } = M; return Math.floor(quer ? Math.min(H - t - 28, (W - 2 * Math.max(l, 14)) * .56, 720) : Math.min(W - 24, 620, H - t - (typ === 'sudoku' || typ === 'tectonic' ? 262 : 250))) }
// ---------- Bausteine ----------
const IC = { stat: '<path d="M6 19v-6M12 19V5M18 19v-9"/>', set: '<path d="M4 8h8M18 8h2M4 16h2M12 16h8"/><circle cx="15" cy="8" r="2.5"/><circle cx="9" cy="16" r="2.5"/>', kal: '<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M4 10.5h16M8.500 3.500v4M15.500 3.500v4"/>', zur: '<path d="M8 6L3.500 10.500 8 15"/><path d="M4 10.500h10a5.500 5.500 0 010 11h-3"/>', weg: '<path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5"/>', stift: '<path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z"/>', tipp: '<path d="M9 17.500a6.500 6.500 0 116 0V19H9zM10 22h4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', hak: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', voll: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>', links: '<path d="M15 5l-7 7 7 7"/>', rechts: '<path d="M9 6l6 6-6 6"/>' }
const I = (k, s = 24) => `<svg class="i" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IC[k]}</svg>`, btn = (d, t, m = '') => `<button class="btn ${m}" data-do="${d}">${t}</button>`, ico = (d, k, t) => `<button class="ic" data-do="${d}" aria-label="${t}">${I(k, 26)}</button>`
const kopf = t => `<div class="zu"><h2>${t}</h2><button class="gx" data-do="zu" aria-label="Schließen">${I('x')}</button></div>`, pf = (d, t, x, r = '') => `<button class="row" ${d}><span>${t}<small>${x}</small></span>${r ? `<em>${r}</em>` : ''}${I('rechts')}</button>`, tg = (k, t, x) => `<button class="row" data-tg="${k}" role="switch" aria-checked="${S.set[k]}"><span>${t}<small>${x}</small></span><i class="tg ${S.set[k] ? 'an' : ''}"></i></button>`, seg = (a, v, k) => `<div class="seg">${a.map(([x, t]) => `<button data-seg="${k}:${x}" class="${x === v ? 'on' : ''}" aria-pressed="${x === v}">${t}</button>`).join('')}</div>`
const werk = a => `<div class="werk">${a.map(([d, k, t, an, aus]) => `<button data-do="${d}" class="${an ? 'an' : ''}" ${aus ? 'disabled' : ''} ${d === 'notiz' ? `aria-pressed="${!!an}"` : ''}>${I(k)}<small>${t}</small></button>`).join('')}</div>`
const bild = (l, s, o) => BRETT[l.typ](Q.bau(l.typ, l.p), s, { e: l.e, n: l.n, zahl: S.set.zahl, ...o })
const tabs = () => `<div class="oben"><div class="tabs" role="tablist">${['Heute', 'Frei'].map((t, i) => `<button role="tab" aria-selected="${ui.tab === i}" class="${ui.tab === i ? 'on' : ''}" data-tab="${i}">${t}</button>`).join('')}</div><div class="ics">${ico('kal', 'kal', 'Kalender')}${ico('stat', 'stat', 'Statistik')}${ico('prefs', 'set', 'Einstellungen')}</div></div>`
// ---------- Seiten ----------
function kachelGroesse() { const { W, H, quer, t, l } = M; return Math.floor(quer ? Math.min((H - t - 40) / 2 - 66, (W * .56) / 2 - 40, 230) : Math.min((Math.min(W, 620) - 36) / 2 - 26, (H - t - 206) / 2 - 80, 240)) }
function seiteHeute() {
  const d = heute(), da = IDS.map(t => S.tage[d]?.[t]), n = da.filter(x => x).length, g = kachelGroesse()
  const k = IDS.map((t, i) => { const l = S.lauf[`${d}/${t}`], p = vorhanden(d, t), an = l && !l.fertig && (t === 'kreise' ? l.e.some(m => m.length) : l.e.some(x => x !== null && x) || l.n.some(x => x)); return `<button class="kachel ${da[i] ? 'ok' : ''}" data-tag="${d}/${t}">${p ? bild(l || { typ: t, p, e: da[i] ? Q.voll(t, Q.bau(t, p)) : undefined }, g, { n: [], zahl: S.set.zahl }) : `<i class="platz" style="width:${g}px;height:${g}px"></i>`}<b>${TYPEN[t]}</b><small>${da[i] ? I('hak', 17) + zeit(da[i].z) : an ? 'Angefangen' : ARTEN[art(d, t)]}</small></button>` }).join('')
  return `<div class="st"><div class="lks">${tabs()}<div class="dat"><h1>${lang(d)}</h1><p>${n === 4 ? 'Alle vier gelöst' : n ? `${n} von 4 gelöst` : 'Vier Rätsel für heute'}</p><div class="pkt" aria-hidden="true">${IDS.map((_, i) => `<i class="${i < n ? 'an' : ''}"></i>`).join('')}</div></div></div><div class="vier">${k}</div><button class="fuss ${ui.frischer ? 'neu' : ''}" data-do="${ui.frischer ? 'update' : 'ueber'}">${ui.frischer ? 'Neue Version laden' : `Über die App, Version ${VERSION}`}</button></div>`
}
const BSP = { sudoku: 0, tectonic: 0, nono: 0, kreise: 0 }
function beispiel(t, s, o) { const p = BSP[t] ||= t === 'sudoku' ? { v: '400065002200009640678432001025000804040208050806000270300651428062800007000320005', l: '439165782251789643678432591725916834943278156816543279397651428562894317184327965' } : t === 'tectonic' ? Q.neu('tectonic', 'leicht', 'regel', 5) : t === 'nono' ? { i: 0, m: 0 } : { a: 'leicht', i: 3, m: 0 }; return BRETT[t](Q.bau(t, p), s, { ...o(Q.bau(t, p)) }) }
function seiteFrei() {
  const f = S.frei, l = S.lauf['frei/' + f.typ], offen = l && !l.fertig
  return `<div class="st"><div class="lks">${tabs()}<div class="dat"><h1>So viele du willst</h1><p>Neue Rätsel, ohne Datum</p></div><div class="wahl4">${IDS.map(t => `<button data-ftyp="${t}" aria-pressed="${t === f.typ}" class="${t === f.typ ? 'on' : ''}">${beispiel(t, 48, q => t === 'nono' ? { rein: 1, e: q.l } : {})}<b>${TYPEN[t]}</b></button>`).join('')}</div></div><div class="rts"><div class="lab">Stärke</div>${seg(Object.entries(ARTEN), f.art, 'art')}${f.typ === 'tectonic' ? `<div class="lab">Größe</div>${seg([[5, '5 × 5'], [6, '6 × 6'], [8, '8 × 8']], f.gross, 'gross')}` : ''}<div class="${offen ? 'two' : ''} knopf">${offen ? btn('freineu', 'Neues Rätsel') + btn('freiweiter', 'Weiterspielen', 'm') : btn('freineu', f.typ === 'kreise' ? 'Neue Schaltkreise' : `Neues ${TYPEN[f.typ]}`, 'm')}</div></div></div>`
}
function brettHtml() { const l = lauf(), q = bau(), g = brettGroesse(l.typ), rot = S.set.fehler && !l.fertig ? Q.falsch(l.typ, q, l.e) : [], z = ui.tipp && ui.blatt.at(-1) === 'tipp' ? ui.tipp.jetzt : {}; return bild(l, g, { sel: ui.sel, griff: ui.griff, rot, ...z }) }
const brett = () => { const b = $('#brett'); if (b) b.innerHTML = brettHtml() }
function unten() {
  const l = lauf(), q = bau(), z = l.typ === 'sudoku' || l.typ === 'tectonic', rueck = ['zurueck', 'zur', 'Zurück', 0, !ui.undo.length], rat = ['tipp', 'tipp', 'Tipp']
  if (l.fertig) return `<p class="hin">Gelöst in ${zeit(l.z)}${l.t ? `, ${l.t} ${l.t === 1 ? 'Tipp' : 'Tipps'}` : ''}</p>${btn('heim', 'Zu den Rätseln', 'm')}`
  const hin = ui.text ? `<p class="hin" role="status">${ui.text}</p>` : ''
  if (z) { const rest = l.typ === 'sudoku' && [...Array(9)].map((_, d) => 9 - q.v.filter((x, i) => (x || l.e[i]) === d + 1).length); return hin + werk([rueck, ['loesch', 'weg', 'Löschen'], ['notiz', 'stift', 'Notizen', ui.notiz], rat]) + `<div class="zahlen z${q.n}">${[...Array(q.n)].map((_, i) => `<button data-z="${i + 1}" class="${rest && rest[i] < 1 ? 'alle' : ''}"><b>${i + 1}</b>${rest ? `<small>${Math.max(0, rest[i])}</small>` : ''}</button>`).join('')}</div>` }
  if (l.typ === 'nono') return werk([rueck, rat]) + `<div class="seg gross"><button data-seg="modus:1" class="${ui.modus ? 'on' : ''}" aria-pressed="${!!ui.modus}">${I('voll', 22)}Ausmalen</button><button data-seg="modus:0" class="${ui.modus ? '' : 'on'}" aria-pressed="${!ui.modus}">${I('x', 22)}Ankreuzen</button></div>`
  const n = l.e.filter((m, i) => Q.verbunden(q, m, i)).length; return (hin || `<p class="hin">${n} von ${q.wege.length} verbunden</p>`) + werk([rueck, rat])
}
function seiteSpiel() { const l = lauf(), [d] = ui.spiel.split('/'); return `<div class="sp ${l.typ}"><div class="kopf"><button data-do="heim" aria-label="Zur Startseite">${I('links')}</button><div><b>${TYPEN[l.typ]}</b><small>${d === 'frei' || d === heute() ? ARTEN[l.art] : datum(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}${S.set.uhr ? ` · <span id="uhr">${zeit(l.z)}</span>` : ''}</small></div><button class="menu" data-do="menu" aria-label="Menü"><i></i><i></i></button></div><div id="brett">${brettHtml()}</div><div class="unten">${unten()}</div></div>` }
// ---------- Fenster ----------
const schnitt = (t, a) => { const e = S.erg.filter(e => e[0] === t && (!a || e[1] === a) && !e[3]).slice(-20); return e.length ? Math.round(e.reduce((x, y) => x + y[2], 0) / e.length) : 0 }
const REGELN = {
  sudoku: [q => ({ haus: [30, 31, 32, 39, 40, 41, 48, 49, 50] }), 'In jeder Zeile, jeder Spalte und jedem dicken Block steht jede Zahl von 1 bis 9 genau einmal.', 'Tipp auf ein Feld und dann auf eine Zahl. Unter den Zahlen steht, wie oft sie noch fehlen.', 'Mit „Notizen“ merkst du dir, was in einem Feld noch möglich ist.'],
  tectonic: [q => ({ e: Q.voll('tectonic', q), haus: q.H.find(h => h.length === 5) }), 'Jede umrandete Gruppe enthält die Zahlen ab 1. Fünf Felder heißt 1 bis 5, vier Felder heißt 1 bis 4.', 'Gleiche Zahlen berühren sich nie, auch nicht über Eck.', 'Es gibt immer genau eine Lösung. Raten ist nie nötig.'],
  nono: [q => ({ e: q.l.map((x, i) => i > 39 && i < 70 ? x : null), zz: 4 }), 'Die Zahlen am Rand sagen, wie viele Felder am Stück ausgemalt sind. Eine 7 heißt: sieben nebeneinander.', 'Zwischen zwei Zahlen bleibt mindestens ein Feld leer. Wisch über mehrere Felder, um sie auf einmal auszumalen.', 'Mit „Ankreuzen“ markierst du Felder, die sicher leer sind. Am Ende siehst du ein Bild.'],
  kreise: [q => ({ e: q.wege.map((m, i) => i < 2 ? m : []) }), 'Verbinde gleiche Farben. Zieh dafür mit dem Finger von Punkt zu Punkt, auch um Ecken.', 'Leitungen kreuzen sich nie. Durch leere Kästchen führt kein Weg.', 'Am Ende ist jedes andere Feld belegt.']
}
const karte = (x, frei) => `<div class="schleier ${frei ? 'klar' : ''}" data-do="${frei ? '' : 'zu'}"></div><div class="karte" role="dialog">${x}</div>`, voll = (t, x, u = '') => `<div class="fenster" role="dialog" aria-label="${t}">${kopf(t)}${x}${u}</div>`
const FENSTER = {
  warten: () => karte('<p>Einen Moment, das Rätsel entsteht.</p>', 1),
  menu: () => `<div class="schleier" data-do="zu"></div><div class="pop">${[['regeln', 'So geht’s'], ...(lauf().fertig ? [] : [['vorn', 'Von vorn anfangen']]), ['prefs', 'Einstellungen'], ['heim', 'Startseite']].map(([d, t]) => `<button data-do="${d}">${t}</button>`).join('')}</div>`,
  vorn: () => karte(`<h2>Von vorn anfangen?</h2><p>Alles Eingetragene verschwindet. Die Uhr läuft weiter.</p><div class="two">${btn('zu', 'Abbrechen')}${btn('vornja', 'Leeren', 'm')}</div>`),
  regeln: () => { const t = lauf().typ, [o, ...r] = REGELN[t]; return voll(`So geht ${TYPEN[t]}`.replace('geht Schalt', 'gehen Schalt'), `<div class="rg"><div class="mitt">${beispiel(t, Math.min(250, M.H * .34), o)}</div><div>${r.map((x, i) => `<p><b>${i + 1}.</b> ${x}</p>`).join('')}</div></div>`) },
  tipp: () => { const t = ui.tipp; return karte(t.fehler ? `<h2>${t.h1}</h2><p>${t.t1}</p><div class="two">${btn('zu', 'Selbst suchen')}${btn('tippweg', 'Entfernen', 'm')}</div>` : t.zwei ? `<h2>${t.h2}</h2><p>${t.t2}</p>${btn('zu', 'Weiter', 'm')}` : `<h2>${t.h1}</h2><p>${t.t1}</p><div class="two">${btn('zu', 'Schließen')}${btn('tippzeig', 'Zeigen', 'm')}</div>`, 1) },
  ende: () => {
    const l = lauf(), q = bau(), [d] = ui.spiel.split('/'), frei = d === 'frei', offen = frei ? [] : IDS.filter(t => !S.tage[d]?.[t]), s = ui.schnitt, x = `Gelöst in ${zeit(l.z)}, ${l.t ? `${l.t} ${l.t === 1 ? 'Tipp' : 'Tipps'}` : 'ohne Tipp'}.${s ? ` Dein Schnitt ist ${zeit(s)}.` : ''}`, alle = !frei && !offen.length
    return karte((l.typ === 'nono' ? `<div class="fertig">${BRETT.nono(q, 96, { rein: 1, e: q.l })}<div><h2>${q.name}</h2><p>${x}</p></div></div>` : `<h2>${alle ? 'Alle vier geschafft' : 'Geschafft'}</h2><p>${x}</p>`) + (alle ? `<div class="vz">${IDS.map(t => `<div>${TYPEN[t]}<b>${zeit(S.tage[d][t].z)}</b></div>`).join('')}</div>` : offen.length ? `<p class="dim">Noch offen: ${offen.map(t => TYPEN[t]).join(', ')}</p>` : '') + `<div class="two">${btn('heim', 'Startseite')}${frei ? btn('freineu', 'Noch eins', 'm') : alle ? btn('zufrei', 'Frei spielen', 'm') : btn('naechst', 'Weiter', 'm')}</div>`, l.typ === 'nono')
  },
  kal: () => {
    const h = heute(), m = ui.monat ||= h.slice(0, 7), [j, mo] = m.split('-').map(Number), n = new Date(j, mo, 0).getDate(), vor = (new Date(j, mo - 1, 1).getDay() + 6) % 7, w = ui.tag ||= h
    const t = [...Array(n)].map((_, i) => { const d = `${m}-${z2(i + 1)}`, k = IDS.map(t => S.tage[d]?.[t]), a = k.filter(x => x).length, da = d <= h && d >= ERSTER; return `<button class="tag ${d === w ? 'an' : ''} ${a === 4 ? 'alle' : ''}" ${da ? `data-kal="${d}"` : 'disabled'} aria-label="${lang(d)}, ${a} von 4 gelöst"><b>${i + 1}</b><span>${da ? k.map((_, q) => `<i class="${q < a ? 'an' : ''}"></i>`).join('') : ''}</span></button>` }).join('')
    return voll(datum(m + '-01').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }), `<div class="zwei"><div><div class="monat"><button data-do="monz" ${m <= ERSTER.slice(0, 7) ? 'disabled' : ''} aria-label="Voriger Monat">${I('links')}</button><button data-do="monv" ${m >= h.slice(0, 7) ? 'disabled' : ''} aria-label="Nächster Monat">${I('rechts')}</button></div><div class="kal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<small>${x}</small>`).join('')}${vor ? `<i style="grid-column:span ${vor}"></i>` : ''}${t}</div></div><div class="ausw"><b>${lang(w)}</b>${IDS.map(t => pf(`data-tag="${w}/${t}"`, TYPEN[t], ARTEN[art(w, t)], S.tage[w]?.[t] ? zeit(S.tage[w][t].z) : S.lauf[`${w}/${t}`] ? 'Angefangen' : w === h ? 'Offen' : 'Nachholen')).join('')}</div></div>`)
  },
  stat: () => {
    const E = S.erg, tage = Object.values(S.tage).filter(t => IDS.every(i => t[i])).length, st = ui.stat || (E.length ? E.at(-1)[0] : 'sudoku'), a = ui.sart || (E.filter(e => e[0] === st).at(-1)?.[1] || 'leicht'), z = E.filter(e => e[0] === st && e[1] === a).slice(-12).map(e => e[2])
    const hi = Math.max(...z, 60) * 1.12, lo = Math.min(...z) * .85, X = i => 46 + i * (290 / Math.max(1, z.length - 1)), Y = v => 128 - (v - lo) / (hi - lo) * 104, g = [0, 1, 2].map(k => lo + (hi - lo) * (k * .4 + .1))
    const kurve = z.length > 1 ? `<svg class="kurve" viewBox="0 0 350 140" role="img" aria-label="Zeiten der letzten ${z.length}">${g.map(v => `<path d="M46 ${Y(v)}H340" stroke="var(--ln)"/><text x="38" y="${Y(v) + 4.5}" text-anchor="end" font-size="13" fill="var(--dim)">${zeit(Math.round(v))}</text>`).join('')}<path d="M${z.map((v, i) => X(i) + ' ' + Y(v)).join('L')}" fill="none" stroke="var(--a)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${X(z.length - 1)}" cy="${Y(z.at(-1))}" r="5" fill="var(--a)"/><text x="${X(z.length - 1) + 4}" y="${Y(z.at(-1)) - 12}" text-anchor="end" font-size="14" font-weight="600" fill="var(--ink)">${zeit(z.at(-1))}</text></svg>` : `<p class="dim leer">Ab zwei gelösten Rätseln siehst du hier deine Zeiten.</p>`
    return voll('Statistik', `<div class="zwei"><div><div class="gz"><div><b>${E.length}</b><small>Rätsel gelöst</small></div><div><b>${tage}</b><small>Tage komplett</small></div><div><b>${E.length ? Math.round(E.filter(e => !e[3]).length / E.length * 100) + ' %' : '–'}</b><small>ohne Tipp</small></div></div><div class="stz kopfz"><b></b><span>Gelöst</span><span>Schnitt</span></div>${IDS.map(t => `<button class="stz ${t === st ? 'on' : ''}" data-stat="${t}" aria-pressed="${t === st}"><b>${TYPEN[t]}</b><span>${E.filter(e => e[0] === t).length}</span><span>${schnitt(t) ? zeit(schnitt(t)) : '–'}</span></button>`).join('')}</div><div><div class="lab">${TYPEN[st]}, die letzten Zeiten</div>${seg(Object.entries(ARTEN), a, 'sart')}${kurve}</div></div>`)
  },
  prefs: () => voll('Einstellungen', pf('data-do="looks"', 'Aussehen', 'Farbe der App') + pf('data-do="symbol"', 'Symbol und Name', 'So liegt die App auf dem Startbildschirm') + tg('fehler', 'Fehler zeigen', 'Falsches wird rot') + tg('notiz', 'Notizen aufräumen', 'Überholte Notizen verschwinden') + tg('uhr', 'Uhr zeigen', 'Die Zeit läuft sonst unsichtbar mit') + tg('ton', 'Töne', 'Leise Klicks') + tg('vib', 'Vibration', 'Kurz beim Eintragen, nicht auf dem iPhone') + (apfel() && fest() ? tg('rand', 'Platz für die Uhr', 'Abstand oben, falls die Uhr verdeckt ist') : '') + (ui.spiel ? '' : pf('data-do="sichern"', 'Stand sichern', 'Als Datei aufheben oder wieder laden'))),
  looks: () => voll('Aussehen', `<div class="lab">Farbe</div><div class="farb">${Object.entries(FARBEN).map(([k, f]) => `<button data-farbe="${k}" aria-pressed="${k === S.set.farbe}" class="${k === S.set.farbe ? 'on' : ''}"><span style="${vars(f)};background:var(--bg)">${beispiel('tectonic', 74, () => ({}))}</span><b>${f.name}</b></button>`).join('')}</div><div class="lab">Schaltkreise</div>${tg('zahl', 'Zahlen in den Punkten', 'Hilft, wenn Farben ähnlich wirken')}`),
  symbol: () => { const da = fest(); return voll('Symbol und Name', `<div class="lab">Symbol</div><div class="farb sym">${Object.keys(SYMBOLE).map(k => `<button data-symbol="${k}" aria-label="${SYMBOLE[k][0]}" aria-pressed="${k === symbolVon(S.set)}" class="${k === symbolVon(S.set) ? 'on' : ''}"><svg viewBox="0 0 100 100" style="border-radius:23%">${ZEICHEN[k]}</svg></button>`).join('')}</div><div class="lab">Name</div><input id="titel" class="feld" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="Daily Logik" value="${alsText(S.set.titel || '')}" aria-label="Name der App"><p class="dim klein">${da ? 'Ein neues Symbol gilt erst, wenn du die App neu hinzufügst. Kopiere dafür den Link und öffne ihn im Browser.' : apfel() ? 'Tipp in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“.' : 'Füg die App über das Menü deines Browsers zum Startbildschirm hinzu.'}</p>${da ? btn('kopier', 'Link kopieren') : ''}<p role="status" class="klein">${ui.linkda || ''}</p>`) },
  sichern: () => voll('Stand sichern', `<div class="rg eins"><p>Gelöste Rätsel, Zeiten und Einstellungen liegen nur auf diesem Gerät. Als Datei kannst du sie aufheben oder mitnehmen.</p>${btn('sichere', 'Datei speichern', 'm')}<label class="btn datei">Datei laden<input type="file" id="datei" aria-label="Datei laden"></label><p role="status">${ui.sicher || ''}</p><p class="dim klein">Auf dem iPhone wählst du beim Speichern „In Dateien sichern“.</p></div>`),
  laden: () => karte(`<h2>Diesen Stand laden?</h2><p>${ui.stand.d ? `Vom ${new Date(ui.stand.d).toLocaleDateString('de-DE')}, ` : ''}${ui.stand.geloest} gelöste Rätsel. Er ersetzt alles, was jetzt auf diesem Gerät gespeichert ist.</p><div class="two">${btn('zu', 'Abbrechen')}${btn('einspielen', 'Laden', 'm')}</div>`),
  ueber: () => voll('Über die App', `<div class="rg eins"><p>Jeden Tag vier Rätsel, für alle dieselben. Sie entstehen auf deinem Gerät, auch ohne Internet.</p><p class="dim">Keine Werbung, keine Anmeldung, keine Münzen.</p></div>${ui.frischer ? `<div class="rg eins">${btn('update', 'Neue Version laden', 'm')}</div>` : ''}${pf('data-do="neuig"', 'Was ist neu?', `Version ${VERSION}`)}<a class="row" href="LICENSES.txt" target="_blank" rel="noopener"><span>Lizenzen<small>Schrift Figtree</small></span>${I('rechts')}</a>`),
  neuig: () => voll('Was ist neu?', `<div class="rg eins">${VERSIONS.slice(0, 3).map(([n, d, t]) => `<div><b>Version ${n}</b> <small>${d}</small><p>${t.join('<br>')}</p></div>`).join('')}</div>`)
}
// ---------- Zeichnen ----------
const vars = f => Object.entries(f).filter(([k]) => k !== 'name').map(([k, v]) => `--${k}:${v}`).join(';')
let letzt = ''
function zeichne() {
  const f = FARBEN[S.set.farbe]; document.documentElement.style.cssText = vars(f) + `;background-color:${f.bg}`; $('meta[name=theme-color]').content = f.bg; messen()
  const h = ui.spiel ? seiteSpiel() : ui.tab ? seiteFrei() : seiteHeute(), s = seite.firstElementChild?.scrollTop || 0; seite.innerHTML = (ui.warn ? `<p class="warn">${ui.warn}</p>` : '') + h; if (seite.firstElementChild) seite.firstElementChild.scrollTop = s
  const b = ui.blatt.at(-1); blatt.hidden = !b; const o = blatt.querySelector('.fenster')?.scrollTop || 0; blatt.innerHTML = b ? FENSTER[b]() : ''; if (b === letzt) { const x = blatt.querySelector('.fenster'); if (x) x.scrollTop = o } seite.inert = !!b; letzt = b
}
const zeig = b => { ui.blatt.push(b) }
const DO = {
  '': () => {}, zu: () => { ui.blatt.pop(); ui.tipp = null }, heim: () => { ui.spiel = null; ui.blatt = []; schlaf(); vorschau() }, menu: () => zeig('menu'), vorn: () => zeig('vorn'), regeln: () => zeig('regeln'), prefs: () => zeig('prefs'), looks: () => zeig('looks'), symbol: () => { ui.linkda = ''; zeig('symbol') }, ueber: () => { zeig('ueber'); nachsehen() }, neuig: () => zeig('neuig'), kal: () => { ui.monat = heute().slice(0, 7); ui.tag = heute(); zeig('kal') }, stat: () => { ui.stat = ui.sart = null; zeig('stat') },
  vornja: () => { const l = lauf(), q = bau(); merk(); l.e = Q.leer(l.typ, q); l.n.fill(0); ui.blatt = []; ui.text = ''; speichern() }, zurueck, loesch: () => zahl(0), notiz: () => { ui.notiz = !ui.notiz },
  tipp: () => { const l = lauf(), t = tipp(l.typ, bau(), l.e); if (!t.fehler) l.t++; t.jetzt = t.zeig; ui.tipp = t; ui.sel = -1; speichern(); zeig('tipp') },
  tippzeig: () => { const l = lauf(), t = ui.tipp; merk(); t.tu(l.e); if (t.zeig2.sel >= 0) { l.n[t.zeig2.sel] = 0; if (S.set.notiz) nachbarn(bau(), t.zeig2.sel).forEach(j => { l.n[j] &= ~(1 << l.e[t.zeig2.sel]) }) } t.jetzt = t.zeig2; t.zwei = true; danach() }, tippweg: () => { const l = lauf(); merk(); ui.tipp.fehler.forEach(i => { l.e[i] = l.typ === 'nono' ? null : 0 }); ui.blatt.pop(); ui.tipp = null; ui.text = ''; speichern() },
  naechst: () => { const [d] = ui.spiel.split('/'), t = IDS.find(t => !S.tage[d]?.[t]); oeffne(d, t) }, zufrei: () => { DO.heim(); ui.tab = 1 }, freineu: () => { if (ui.spiel) S.frei.typ = lauf().typ; freiNeu() }, freiweiter: () => auf('frei/' + S.frei.typ),
  monz: () => monat(-1), monv: () => monat(1), sichern: () => { ui.sicher = ''; zeig('sichern') }, sichere: async () => { let r; try { r = await sichern(VERSION) } catch (e) { r = null } ui.sicher = r === 'abgebrochen' ? '' : r ? 'Datei erstellt.' : 'Das hat nicht geklappt.'; zeichne() },
  einspielen: () => { zu = einspielen(ui.stand.stand); if (zu) location.reload(); else { ui.blatt.pop(); ui.sicher = 'Der Stand passt nicht in den Speicher. Es bleibt alles, wie es war.' } },
  kopier: async () => { const l = link(S.set); try { await navigator.clipboard.writeText(l); ui.linkda = 'Link kopiert.' } catch (e) { ui.linkda = `Bitte von Hand kopieren: ${alsText(l)}` } zeichne() }, update: () => aktualisieren()
}
const monat = n => { const [j, m] = ui.monat.split('-').map(Number), d = new Date(j, m - 1 + n, 1, 12); ui.monat = iso(d).slice(0, 7); const h = heute(); ui.tag = ui.monat === h.slice(0, 7) ? h : iso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)) }
app.addEventListener('click', e => {
  const b = e.target.closest('button,[data-do]'); if (!b || b.disabled) return; const d = b.dataset; ui.spaet = Date.now(); ton.setSound({ sound: S.set.ton, buzz: S.set.vib }); ton.wakeSound()
  if (d.do !== undefined) { DO[d.do]?.() } else if (d.tab) { ui.tab = +d.tab } else if (d.tag) { const [t, x] = d.tag.split('/'); return void oeffne(t, x) } else if (d.z) return zahl(+d.z)
  else if (d.tg) { S.set[d.tg] = !S.set[d.tg]; ton.setSound({ sound: S.set.ton, buzz: S.set.vib }); speichern() } else if (d.seg) { const [k, v] = d.seg.split(':'); if (k === 'modus') ui.modus = +v; else if (k === 'sart') { ui.stat ||= S.erg.at(-1)?.[0]; ui.sart = v } else { S.frei[k] = k === 'gross' ? +v : v; speichern() } }
  else if (d.ftyp) { S.frei.typ = d.ftyp; speichern() } else if (d.farbe) { S.set.farbe = d.farbe; speichern(); anwenden(S.set) } else if (d.symbol) { S.set.zeichen = d.symbol; speichern(); anwenden(S.set) } else if (d.kal) ui.tag = d.kal; else if (d.stat) { ui.stat = d.stat; ui.sart = null } else return
  zeichne()
})
app.addEventListener('pointerdown', e => { if (e.target.closest('#brett')) runter(e) }); addEventListener('pointermove', bewegt); addEventListener('pointerup', hoch); addEventListener('pointercancel', hoch)
app.addEventListener('input', e => { if (e.target.id === 'titel') { S.set.titel = sauber(e.target.value); speichern(); anwenden(S.set) } })
app.addEventListener('change', async e => { if (e.target.id !== 'datei') return; const f = e.target.files[0]; if (!f) return; ui.stand = f.size < 2e7 ? lesen(await f.text()) : null; if (ui.stand) zeig('laden'); else ui.sicher = 'Das ist keine Datei mit einem gesicherten Stand.'; zeichne() })
addEventListener('keydown', e => {
  if (e.target.id === 'titel') return; if (e.key === 'Escape' && ui.blatt.length && ui.blatt.at(-1) !== 'warten') { DO.zu(); return zeichne() } if (!ui.spiel || ui.blatt.length || e.metaKey) return; if (e.key === 'z' && e.ctrlKey) return zurueck(); if (e.ctrlKey) return; const { typ } = lauf(), q = bau(); if (typ !== 'sudoku' && typ !== 'tectonic') return
  const p = { ArrowUp: -q.w, ArrowDown: q.w, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (p) { e.preventDefault(); const n = q.w * q.h; ui.sel = ui.sel < 0 ? 0 : (ui.sel + p + n) % n; zeichne() } else if (/^[1-9]$/.test(e.key)) zahl(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') zahl(0); else if (e.key === 'n') { ui.notiz = !ui.notiz; zeichne() }
})
// Zurueck-Taste: erst Fenster, dann Raetsel schliessen
const halt = () => { try { history.pushState({ r: 1 }, '') } catch (e) { /* egal */ } }
addEventListener('popstate', () => { if (!ui.spiel && !ui.blatt.length) return history.back(); if (ui.blatt.length) { if (ui.blatt.at(-1) === 'ende') DO.heim(); else DO.zu() } else DO.heim(); halt(); zeichne() })
let tag = heute(); document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') { speichern(); return ton.hushSound() } weiter(); if (ui.spiel) wach(); if (tag !== heute()) { tag = heute(); if (!ui.spiel) { zeichne(); vorschau() } } nachsehen() })
addEventListener('pagehide', speichern); addEventListener('online', nachsehen); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (document.activeElement?.id !== 'titel' && !zug) zeichne() }, 60) })
// ---------- Offline und neue Fassungen ----------
const darf = () => window.isSecureContext && window === window.top && navigator.serviceWorker && !window.RAETSEL_OHNE_SW
// sw.js liegt nie im Offline-Speicher, daher kommt die Nummer frisch vom Server
async function nachsehen() { if (!darf()) return; try { const n = +(await (await fetch('sw.js', { cache: 'no-store' })).text()).match(/NR = (\d+)/)[1], neu = n > VERSION; if (neu !== !!ui.frischer) { ui.frischer = neu; if (ui.blatt.at(-1) === 'ueber' || (!ui.spiel && !ui.blatt.length)) zeichne() } } catch (e) { /* offline */ } }
async function aktualisieren() { speichern(); setTimeout(() => location.reload(), 12000); try { const r = await navigator.serviceWorker.getRegistration(); if (!r) return location.reload(); navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); await r.update(); const w = r.waiting || r.installing; if (!w) return location.reload(); if (w.state === 'installed') w.postMessage('jetzt'); else w.addEventListener('statechange', () => w.state === 'installed' && w.postMessage('jetzt')) } catch (e) { location.reload() } }
anwenden(S.set); ton.setSound({ sound: S.set.ton, buzz: S.set.vib }); halt(); zeichne(); vorschau()
if (darf()) navigator.serviceWorker.register('./sw.js').then(nachsehen).catch(() => {})
window.raetsel = { S, ui, Q }
