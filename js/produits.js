// Produits de marque : Open Food Facts (base libre, licence ODbL). Lecture seule, sans compte.
// Règles du service : 15 lectures et 10 recherches par minute, jamais de recherche pendant la frappe.
import { codeValide } from './calculs.js';
const CHAMPS = 'code,product_name,product_name_fr,brands,quantity,serving_size,serving_quantity,nutriments,nutriscore_grade';
const limite = { produit: [15, []], recherche: [9, []] };

async function lire(url, type) {
  const [max, passes] = limite[type], t = Date.now();
  while (passes.length && t - passes[0] > 6e4) passes.shift();
  if (passes.length >= max) throw new Error('Doucement : le service limite le nombre de demandes. Réessaie dans une minute.');
  passes.push(t);
  let r;
  try { r = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined }); }
  catch { throw new Error(navigator.onLine === false ? 'Pas de connexion. Les aliments courants restent disponibles.' : 'Open Food Facts ne répond pas. Réessaie dans un instant.'); }
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Open Food Facts est surchargé. Réessaie dans un instant.');
  return r.json();
}

const num = (x, max) => { const v = Number(x); return Number.isFinite(v) && v >= 0 && v <= max ? v : undefined; };
/** Transforme une fiche en aliment Radis. null si les calories manquent ou sont absurdes. */
export function versAliment(p) {
  const n = p?.nutriments || {}, kj = num(n['energy-kj_100g'] ?? n.energy_100g, 4000);
  const k = num(n['energy-kcal_100g'], 950) ?? (kj !== undefined ? kj / 4.184 : undefined);
  const nom = String(p?.product_name_fr || p?.product_name || '').trim();
  if (k === undefined || !nom) return null;
  const v = c => num(n[c + '_100g'], 100) ?? 0;
  const marque = [].concat(p.brands ?? []).join(',').split(',')[0].replace(/^[a-z]{2}:/, '').trim();
  const u = /\d\s*(ml|cl|dl|l|litres?)\b/i.test(p.quantity || '') ? 'ml' : 'g';
  const q = num(p.serving_quantity, 2000), portions = [];
  if (q >= 1 && q !== 100) portions.push({ nom: '1 portion', q: Math.round(q * 10) / 10 });
  portions.push({ nom: `100 ${u}`, q: 100 });
  const total = /^\s*(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l)\b/i.exec(p.quantity || '');
  if (total) { const t = parseFloat(total[1].replace(',', '.')) * ({ kg: 1000, l: 1000, cl: 10 }[total[2].toLowerCase()] || 1); if (t > 0 && t <= 1000 && t !== q && t !== 100) portions.push({ nom: 'Le paquet entier', q: t }); }
  return {
    ref: 'o:' + p.code, code: String(p.code), nom: nom.slice(0, 90), marque: marque.slice(0, 40), u, source: 'off', portions,
    ns: /^[a-e]$/.test(p.nutriscore_grade || '') ? p.nutriscore_grade : '',
    n: { k: Math.round(k * 10) / 10, p: v('proteins'), g: v('carbohydrates'), l: v('fat'), f: v('fiber'), s: v('sugars'), sa: v('saturated-fat'), se: v('salt') },
  };
}

export async function parCode(code) {
  if (!codeValide(code)) throw new Error('Ce code-barres n’est pas complet. Vérifie les chiffres sous les barres.');
  const r = await lire(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${CHAMPS}&app_name=Radis`, 'produit');
  return r?.product ? versAliment({ ...r.product, code }) : null;
}
const memoire = new Map();
export async function rechercher(texte) {
  const q = texte.trim().replace(/[^\p{L}\p{N}%'’ -]/gu, ' ').replace(/\s+/g, ' ').slice(0, 60);
  if (q.length < 2) return [];
  if (memoire.has(q)) return memoire.get(q);
  // D'abord le classement par popularité en France, sinon le moteur de secours.
  const v1 = 'https://fr.openfoodfacts.org/cgi/search.pl?' + new URLSearchParams({ search_terms: q, search_simple: '1', action: 'process', json: '1', page_size: '30', sort_by: 'unique_scans_n', fields: CHAMPS, app_name: 'Radis' });
  const secours = 'https://search.openfoodfacts.org/search?' + new URLSearchParams({ q, langs: 'fr', page_size: '30', fields: CHAMPS });
  let fiches;
  try { fiches = (await lire(v1, 'recherche'))?.products; } catch (e) { if (navigator.onLine === false || /Doucement/.test(e.message)) throw e; }
  fiches ??= (await lire(secours, 'recherche'))?.hits || [];
  const vus = new Set();
  const l = fiches.map(versAliment).filter(a => { if (!a) return false; const c = (a.nom + a.marque + Math.round(a.n.k)).toLowerCase(); return !vus.has(c) && vus.add(c); });
  memoire.set(q, l); return l;
}
