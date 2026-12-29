// Schwere Raetsel entstehen nebenher, damit nichts ruckelt
import { neu } from './raetsel.js'
onmessage = e => { const { id, a } = e.data; try { postMessage({ id, p: neu(...a) }) } catch (x) { postMessage({ id, x: String(x) }) } }
