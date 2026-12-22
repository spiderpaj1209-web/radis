// Mémoire de l'appli : tout reste sur l'appareil (IndexedDB), rien ne part sur un serveur.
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
  cles.forEach((c, i) => {
    if (c.startsWith('jour:')) etat.jours[c.slice(5)] = vals[i];
    else if (SECTIONS.includes(c)) etat[c] = fusionner(c, vals[i]);
  });
}
const surErreur = [];
export const siErreur = f => surErreur.push(f);
export async function sauver(section, cle) {
  try {
    if (section === 'jours') await transaction('readwrite', s => s.put(etat.jours[cle], 'jour:' + cle));
    else await transaction('readwrite', s => s.put(etat[section], section));
  } catch (e) { surErreur.forEach(f => f(e)); }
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
  const d = verifierSauvegarde(texte);
  await vider();
  for (const c of SECTIONS) if (d[c] !== undefined) etat[c] = c === 'jours' ? d.jours : fusionner(c, d[c]);
  for (const c of SECTIONS) if (c !== 'jours') await sauver(c);
  for (const k of Object.keys(etat.jours)) await sauver('jours', k);
}
export async function vider() {
  await transaction('readwrite', s => s.clear());
  Object.assign(etat, DEPART());
}
