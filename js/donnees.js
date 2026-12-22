// Mémoire de l'appli : tout est enregistré sur l'appareil (IndexedDB). Avec un compte, nuage.js en garde une copie en ligne.
const DEPART = () => ({
  profil: null,
  reglages: {
    repartition: { petitdej: 25, dejeuner: 35, diner: 30, collations: 10 }, macros: { g: 50, p: 20, l: 30 },
    unite: 'kcal', theme: 'auto', animations: true, eauBut: 2000, verre: 250, kcalPerso: null, compterSport: true,
    programme: '16:8', heuresLibres: 16, joursLegers: [1, 4], pasBut: 10000, montre: false,
  },
  jours: {}, poids: {}, mesures: {}, perso: [], modeles: [], favoris: [], jeune: { actif: null, historique: [] },
  courses: [], plan: {}, recettesPerso: [], recettesFav: [],
});
export const etat = DEPART();
const SECTIONS = Object.keys(etat);

let base = null;
const ouvrir = () => new Promise((ok, non) => {
  const r = indexedDB.open('radis', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
});
const transaction = (mode, f) => new Promise((ok, non) => {
  const t = base.transaction('kv', mode); const r = f(t.objectStore('kv'));
  t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => non(t.error);
});

function fusionner(section, v) {
  const d = DEPART()[section];
  return d && !Array.isArray(d) && typeof d === 'object' && v && typeof v === 'object' ? { ...d, ...v } : v ?? d;
}

export async function charger() {
  base = await ouvrir();
  const cles = await transaction('readonly', s => s.getAllKeys()), vals = await transaction('readonly', s => s.getAll());
  cles.forEach((c, i) => poser(c, vals[i]));
}

// ---------- clés (« profil », « jour:2026-12-22 ») : utilisées par la synchronisation et entre onglets ----------
export const estCle = c => /^jour:\d{4}-\d{2}-\d{2}$/.test(c) || (c !== 'jours' && SECTIONS.includes(c));
const poser = (c, v) => {
  if (!estCle(c)) return;
  if (!c.startsWith('jour:')) etat[c] = v === undefined ? DEPART()[c] : fusionner(c, v);
  else if (v === undefined) delete etat.jours[c.slice(5)]; else etat.jours[c.slice(5)] = v;
};
/** Valeurs enregistrées des clés demandées (toutes sans argument). */
export async function lireCles(voulues) {
  const [cles, vals] = await Promise.all([transaction('readonly', s => s.getAllKeys()), transaction('readonly', s => s.getAll())]), v = voulues && new Set(voulues);
  return new Map(cles.map((c, i) => [c, vals[i]]).filter(([c]) => estCle(c) && (!v || v.has(c))));
}
/** Écrit une valeur venue d'un autre appareil, sans la renvoyer. */
export function ecrireCle(c, v) { poser(c, v); return transaction('readwrite', s => (v === undefined ? s.delete(c) : s.put(v, c))).then(() => canal?.postMessage([c])); }
const crochets = []; export const siSauve = f => crochets.push(f);
const canal = globalThis.BroadcastChannel && globalThis.document ? new BroadcastChannel('radis') : null;
export const siAutreOnglet = f => { if (canal) canal.onmessage = async e => { const m = await lireCles(e.data); for (const c of e.data) poser(c, m.get(c)); f(); }; };
const surErreur = [];
export const siErreur = f => surErreur.push(f);
export async function sauver(section, cle) {
  const c = section === 'jours' ? 'jour:' + cle : section, t = transaction('readwrite', s => s.put(section === 'jours' ? etat.jours[cle] : etat[section], c));
  crochets.forEach(f => f(c)); // après le début de l'écriture : qui relit ensuite voit déjà la nouvelle valeur
  try { await t; canal?.postMessage([c]); } catch (e) { surErreur.forEach(f => f(e)); }
}

export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function jour(date) {
  return etat.jours[date] ||= { repas: { petitdej: [], dejeuner: [], diner: [], collations: [] }, eau: 0, sports: [], pas: 0, note: '', humeur: '' };
}
export const lireJour = date => etat.jours[date];

// ---------- sauvegarde dans un fichier ----------
export const exporter = () => JSON.stringify({ appli: 'radis', version: 1, date: new Date().toISOString(), donnees: etat });

const nombre = (x, min, max) => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
const objet = x => !!x && typeof x === 'object' && !Array.isArray(x);
export function verifierSauvegarde(texte) {
  let s; try { s = JSON.parse(texte); } catch { throw new Error('Ce fichier n’est pas une sauvegarde Radis.'); }
  const d = s?.donnees;
  if (s?.appli !== 'radis' || !objet(d) || !objet(d.jours) || !objet(d.poids)) throw new Error('Ce fichier n’est pas une sauvegarde Radis.');
  if (d.profil && !(nombre(d.profil.taille, 80, 260) && nombre(d.profil.age, 10, 120))) throw new Error('Le profil de cette sauvegarde est abîmé.');
  for (const [k, j] of Object.entries(d.jours)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !objet(j?.repas)) throw new Error('Une journée de cette sauvegarde est abîmée.');
    if (j.sante && !(nombre(j.sante.kcal, 0, 1e4) && nombre(j.sante.pas, 0, 15e4))) throw new Error('Une journée de cette sauvegarde est abîmée.');
    for (const l of Object.values(j.repas)) if (!Array.isArray(l) || l.some(e => !objet(e.n) || !nombre(e.q, 0, 1e5) || typeof e.nom !== 'string')) throw new Error('Un repas de cette sauvegarde est abîmé.');
  }
  for (const c of SECTIONS) if (Array.isArray(DEPART()[c]) && d[c] !== undefined && !Array.isArray(d[c])) throw new Error('Cette sauvegarde est abîmée.');
  return d;
}
export async function importer(texte) {
  const d = verifierSauvegarde(texte), n = DEPART(), avant = await lireCles();
  for (const c of SECTIONS) if (d[c] !== undefined) n[c] = c === 'jours' ? d.jours : fusionner(c, d[c]);
  const E = [...SECTIONS.filter(c => c !== 'jours').map(c => [c, n[c]]), ...Object.entries(n.jours).map(([k, j]) => ['jour:' + k, j])];
  await transaction('readwrite', s => { s.clear(); for (const [c, v] of E) s.put(v, c); }); // en une fois : tout ou rien
  Object.assign(etat, n); const cles = [...new Set([...avant.keys(), ...E.map(e => e[0])])]; cles.forEach(c => crochets.forEach(f => f(c))); canal?.postMessage(cles);
}
export async function vider() {
  const cles = [...(await lireCles()).keys()]; await transaction('readwrite', s => s.clear());
  Object.assign(etat, DEPART()); canal?.postMessage(cles);
}
