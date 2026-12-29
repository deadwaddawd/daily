// Schneller Doppeltipp darf nicht den naechsten Knopf treffen
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright')
const T={js:'text/javascript',html:'text/html',css:'text/css'}, srv=http.createServer((q,r)=>{let f=q.url.split('?')[0]; if(f=='/')f='/index.html'; try{r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(fs.readFileSync(new URL('../app'+f,import.meta.url)))}catch{r.statusCode=404;r.end()}}).listen(0)
const b=await chromium.launch(), p=await(await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(); await p.goto('http://localhost:'+srv.address().port)
let fehl=0; const ok=(x,t)=>{if(!x){fehl++;console.log('FEHLER',t)}}; const st=f=>p.evaluate(f)
await st(()=>{for(const k in raetsel.Q.TYPEN)raetsel.S.gesehen[k]=true})
// Sudoku frei bis auf ein Feld geloest, letzte Ziffer doppelt
await p.click('[data-ftyp="sudoku"]'); await p.click('[data-do="freineu"]'); await p.waitForSelector('#brett')
const z=await st(()=>{const l=raetsel.S.lauf['frei/sudoku'],q=raetsel.Q.bau('sudoku',l.p); l.e=raetsel.Q.voll('sudoku',q); let i=q.l.findIndex((x,i)=>!q.v[i]&&x>5); l.e[i]=0; raetsel.ui.sel=i; return q.l[i]})
const B=await p.locator(`[data-z="${z}"]`).boundingBox(); await p.mouse.dblclick(B.x+B.width/2,B.y+B.height/2); ok(await st(()=>raetsel.ui.blatt.join()==='ende'&&raetsel.S.lauf['frei/sudoku'].fertig),'Ergebniskarte weg')
await p.waitForTimeout(500); await p.locator('.karte [data-do="heim"]').click()
// Tipp im Kreuzwort
await st(()=>raetsel.oeffne(raetsel.Q.tagTypen?new Date().toLocaleDateString('sv'):'' ,'kreuz')); await p.waitForTimeout(300); if(await p.locator('[data-do="frei"]').count()) await p.click('[data-do="frei"]'); await p.waitForTimeout(500)
const vor=await st(()=>raetsel.ui.sel); await p.click('[data-do="tipp"]'); await p.waitForTimeout(450); const C=await p.locator('[data-do="tippzeig"]').boundingBox(); await p.mouse.dblclick(C.x+C.width/2,C.y+C.height/2); ok(await st(()=>raetsel.ui.blatt.join()==='tipp'&&raetsel.ui.tipp?.zwei),'Erklaerung weg'); ok(await st(()=>raetsel.ui.sel)!==vor,'Kreuzwort bleibt stehen')
console.log(fehl?fehl+' Fehler':'alles gut'); await b.close(); srv.close(); process.exit(fehl?1:0)
