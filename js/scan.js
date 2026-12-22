// Lecture des codes-barres sur l'appareil (zxing-wasm, licence MIT). Aucune image n'est envoyée.
import { codeValide } from './calculs.js';
let pret;
export function preparerLecteur() {
  return pret ||= new Promise((ok, non) => {
    const s = document.createElement('script'); s.src = 'lib/zxing.js';
    s.onload = () => { const z = globalThis.ZXingWASM; z.prepareZXingModule({ overrides: { locateFile: (p, pre) => (p.endsWith('.wasm') ? new URL('lib/zxing_reader.wasm', document.baseURI).href : pre + p) } }); ok(z); };
    s.onerror = () => { pret = null; non(new Error('Lecteur indisponible')); };
    document.head.append(s);
  });
}
const toile = document.createElement('canvas');
/** source : une vidéo en cours ou un fichier photo. Renvoie le code ou null. */
export async function lireCode(source) {
  const z = await preparerLecteur(), photo = source instanceof Blob;
  const img = photo ? await createImageBitmap(source) : source, w = photo ? img.width : img.videoWidth, h = photo ? img.height : img.videoHeight;
  const k = Math.min(1, (photo ? 1600 : 960) / Math.max(w, h)); toile.width = Math.round(w * k); toile.height = Math.round(h * k);
  const c = toile.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, toile.width, toile.height);
  const r = await z.readBarcodes(c.getImageData(0, 0, toile.width, toile.height), { formats: ['EAN13', 'EAN8', 'UPCA'], tryHarder: true, maxNumberOfSymbols: 1 });
  const t = r[0]?.text?.replace(/\D/g, '') || '';
  return codeValide(t) ? t : null;
}
