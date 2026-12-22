// Calculs purs : dates, besoins, totaux, séries, jeûne. Aucun accès à la page (testable avec Node).

// ---------- dates (toujours en heure locale) ----------
const p2 = n => String(n).padStart(2, '0');
export const isoJour = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const deIso = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j); };
export const plusJours = (s, n) => { const d = deIso(s); return isoJour(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
export const ecartJours = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const ymd = s => { const [a, m, j] = s.split('-').map(Number); return [a, m - 1, j]; };
export const dateValide = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && isoJour(deIso(s)) === s;
export const lundi = s => plusJours(s, -((deIso(s).getDay() + 6) % 7));

// ---------- repas ----------
export const REPAS = [
  { id: 'petitdej', nom: 'Petit-déjeuner', emoji: '☕' },
  { id: 'dejeuner', nom: 'Déjeuner', emoji: '🍲' },
  { id: 'diner', nom: 'Dîner', emoji: '🥗' },
  { id: 'collations', nom: 'Collations', emoji: '🍎' },
];
export const repasSelonHeure = h => (h < 10.5 ? 'petitdej' : h < 15 ? 'dejeuner' : h < 18 ? 'collations' : 'diner');

// ---------- besoins ----------
export const NIVEAUX = [
  { id: 'calme', nom: 'Plutôt assis', aide: 'Bureau, cours, voiture', f: 1.3 },
  { id: 'leger', nom: 'Un peu actif', aide: 'Debout ou à pied une partie de la journée', f: 1.45 },
  { id: 'actif', nom: 'Actif', aide: 'En mouvement presque toute la journée', f: 1.6 },
  { id: 'physique', nom: 'Très physique', aide: 'Chantier, manutention, sport tous les jours', f: 1.75 },
];
/** Objectifs qui demandent un poids à atteindre. */
export const vise = o => ['perdre', 'prendre', 'muscle'].includes(o);
export const KCAL_PAR_KG = 7700;

/** Métabolisme de base : Mifflin-St Jeor chez l'adulte, Henry/Schofield entre 10 et 17 ans. */
export function metabolisme({ sexe, age, taille }, poids) {
  if (age < 18) {
    const h = 17.686 * poids + 658.2, f = 13.384 * poids + 692.6;
    return Math.round(sexe === 'h' ? h : sexe === 'f' ? f : (h + f) / 2);
  }
  const base = 10 * poids + 6.25 * taille - 5 * age;
  return Math.round(base + (sexe === 'h' ? 5 : sexe === 'f' ? -161 : -78));
}
export const imc = (poids, taille) => poids / (taille / 100) ** 2;
export const PLANCHER = { h: 1500, f: 1200, x: 1350 };

/** Objectif du jour. Avant 18 ans on reste au maintien : pas de régime dans l'appli. */
export function besoins(profil, poids) {
  const base = metabolisme(profil, poids);
  const f = (NIVEAUX.find(n => n.id === profil.activite) || NIVEAUX[0]).f;
  const depense = Math.round(base * f);
  const mineur = profil.age < 18;
  const sens = mineur ? 0 : profil.objectif === 'perdre' ? -1 : ['prendre', 'muscle'].includes(profil.objectif) ? 1 : 0;
  const voulu = depense + sens * Math.round((profil.rythme || 0.5) * KCAL_PAR_KG / 7);
  const plancher = PLANCHER[profil.sexe] || PLANCHER.x;
  const kcal = sens < 0 ? Math.max(voulu, Math.min(plancher, depense)) : voulu;
  return { base, depense, kcal: Math.round(kcal / 10) * 10, limite: sens < 0 && voulu < plancher, mineur, sens };
}

/** Semaines avant le poids visé, avec le déficit réellement appliqué. */
export function semainesRestantes(profil, poids) {
  const b = besoins(profil, poids);
  const reste = Math.abs(poids - profil.poidsCible), parSemaine = Math.abs(b.depense - b.kcal) * 7 / KCAL_PAR_KG;
  const bonSens = b.sens < 0 ? poids > profil.poidsCible : b.sens > 0 ? poids < profil.poidsCible : false;
  return bonSens && parSemaine > 0.02 ? Math.ceil(reste / parSemaine) : null;
}

export const macrosGrammes = (kcal, m) => ({ g: Math.round(kcal * m.g / 400), p: Math.round(kcal * m.p / 400), l: Math.round(kcal * m.l / 900) });

// ---------- aliments et totaux ----------
export const CHAMPS = ['k', 'p', 'g', 'l', 'f', 's', 'sa', 'se']; // kcal, protéines, glucides, lipides, fibres, sucres, saturés, sel
export const valeurs = e => Object.fromEntries(CHAMPS.map(c => [c, (e.n[c] || 0) * e.q / 100]));
export function somme(entrees) {
  const t = Object.fromEntries(CHAMPS.map(c => [c, 0]));
  for (const e of entrees || []) { const v = valeurs(e); for (const c of CHAMPS) t[c] += v[c]; }
  return t;
}
export const entreesDuJour = jour => REPAS.flatMap(r => jour?.repas?.[r.id] || []);
export const kcalPas = (pas, poids) => Math.round((pas || 0) * 0.00055 * poids); // marche : environ 0,55 kcal par kg et par 1000 pas
export const kcalSport = (met, min, poids) => Math.max(0, Math.round((met - 1) * 3.5 * poids / 200 * min)); // en plus du repos

/** Mouvement de tous les jours déjà compris dans l'objectif : dépense, moins la digestion (10 %), moins le repos. */
export function activiteIncluse(profil, poids) { const { base, depense } = besoins(profil, poids); return Math.max(0, Math.round(depense * 0.9 - base)); }
export const pasDuJour = jour => jour?.sante?.pas ?? jour?.pas ?? 0;

/**
 * Bilan du jour, sans rien compter deux fois :
 * - avec l'Apple Watch, son total de calories actives remplace les pas et les séances faites montre au poignet ;
 * - le mouvement déjà compris dans l'objectif (« inclus ») n'est pas rajouté au budget.
 */
export function bilan(jour, but, { poids, compterSport, inclus = 0 }) {
  const t = somme(entreesDuJour(jour)), s = jour?.sante;
  const seances = (jour?.sports || []).filter(x => !s || x.montre === false).reduce((a, x) => a + x.kcal, 0);
  const mouvement = s ? s.kcal : kcalPas(jour?.pas, poids), deja = Math.min(mouvement, inclus);
  const ajout = compterSport ? seances + mouvement - deja : 0, budget = but + ajout;
  return { ...t, brule: mouvement + seances, mouvement, seances, deja, ajout, budget, reste: Math.round(budget) - Math.round(t.k) };
}

const MOIS = { jan: 1, fev: 2, feb: 2, mar: 3, avr: 4, apr: 4, mai: 5, may: 5, juin: 6, jun: 6, juil: 7, jul: 7, aou: 8, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
/** Date écrite par l'iPhone : « 2026-12-22T14:30 », « 22/12/2026 14:30 », « 22 déc. 2026 à 14:30 », « Dec 22, 2026 ». */
export function lireDate(texte) {
  const t = sansAccent(String(texte)), h = t.match(/(\d{1,2})[:h](\d{2})(?::\d{2})?\s*([ap])?\.?m?/), mois = t.match(/juin|juil|jan|fev|feb|mar|avr|apr|mai|may|jun|jul|aou|aug|sep|oct|nov|dec/)?.[0];
  let m, d = '';
  if ((m = t.match(/(\d{4})-(\d{2})-(\d{2})/))) d = m[0];
  else if ((m = t.match(/(\d{1,2})[/.](\d{1,2})[/.](\d{4})/))) d = `${m[3]}-${p2(m[2])}-${p2(m[1])}`;
  else if (mois && (m = t.match(/(\d{4})/)) && t.match(/\b(\d{1,2})(?:er)?\b(?![:h])/)) d = `${m[1]}-${p2(MOIS[mois])}-${p2(t.match(/\b(\d{1,2})(?:er)?\b(?![:h])/)[1])}`;
  if (!dateValide(d)) return null;
  return { date: d, heure: h ? `${p2(h[3] ? Number(h[1]) % 12 + (h[3] === 'p' ? 12 : 0) : h[1])}:${h[2]}` : '' };
}
/**
 * Lit le texte du raccourci iPhone : « radis;523,45;8300;22 déc. 2026 à 14:30 ». Renvoie null si ce n'est pas lui.
 * La date évite de ranger les chiffres d'hier dans la journée d'aujourd'hui.
 */
export function lireSante(texte) {
  const m = String(texte ?? '').trim().split(/[;\n]+/).map(x => x.trim());
  if (m[0]?.toLowerCase() !== 'radis' || m.length < 2) return null;
  const net = x => String(x || '').replace(/[\s\u00a0\u202f]|kcal|cal|pas|steps|count/gi, '');
  const nombre = x => { let t = net(x); const v = Math.max(t.lastIndexOf(','), t.lastIndexOf('.')); if (v >= 0) t = t.slice(0, v).replace(/[.,]/g, '') + '.' + t.slice(v + 1); return /^\d+(\.\d*)?$/.test(t) ? Number(t) : NaN; };
  const entier = x => (/^\d{1,3}([.,]\d{3})+$/.test(net(x)) ? Number(net(x).replace(/[.,]/g, '')) : nombre(x));
  const kcal = nombre(m[1]), pas = m[2] ? entier(m[2]) : 0, q = m[3] ? lireDate(m[3]) : {};
  return q && kcal >= 0 && kcal <= 10000 && pas >= 0 && pas <= 150000 ? { kcal: Math.round(kcal), pas: Math.round(pas), ...q } : null;
}

/** Jours d'affilée avec au moins un aliment noté, en finissant aujourd'hui ou hier. */
export function serie(jours, aujourdhui) {
  const plein = d => entreesDuJour(jours[d]).length > 0;
  let d = plein(aujourdhui) ? aujourdhui : plusJours(aujourdhui, -1), n = 0;
  while (plein(d)) { n++; d = plusJours(d, -1); }
  return n;
}
export function meilleureSerie(jours) {
  let max = 0, n = 0, avant = null;
  for (const d of Object.keys(jours).filter(d => entreesDuJour(jours[d]).length).sort()) {
    n = avant && ecartJours(avant, d) === 1 ? n + 1 : 1; avant = d; if (n > max) max = n;
  }
  return max;
}

/** Dernier poids connu à une date donnée. */
export function poidsAu(poids, date, defaut) {
  let r = defaut;
  for (const d of Object.keys(poids).sort()) { if (d > date) break; r = poids[d]; }
  return r;
}

// ---------- jeûne ----------
export const PROGRAMMES = [
  { id: '12:12', jeune: 12, nom: 'Nuit complète', aide: 'Pour commencer : on arrête simplement de grignoter le soir.' },
  { id: '13:11', jeune: 13, nom: 'Petit pas', aide: 'Une heure de plus que la nuit complète.' },
  { id: '14:10', jeune: 14, nom: 'Matin tardif', aide: 'Le petit-déjeuner glisse en milieu de matinée.' },
  { id: '15:9', jeune: 15, nom: 'Entre-deux', aide: 'La marche entre 14 et 16 heures.' },
  { id: '16:8', jeune: 16, nom: 'Le classique', aide: 'Deux repas et une collation dans une fenêtre de 8 heures.' },
  { id: '17:7', jeune: 17, nom: 'Classique plus', aide: 'Quand 16 heures se passent bien depuis longtemps.' },
  { id: '18:6', jeune: 18, nom: 'Fenêtre courte', aide: 'Deux repas rapprochés. Pour habitués.' },
  { id: '20:4', jeune: 20, nom: 'Fenêtre serrée', aide: 'Exigeant : difficile de manger assez en 4 heures.' },
  { id: 'libre', jeune: 16, nom: 'Ma durée', aide: 'Entre 12 et 20 heures, à toi de choisir.' },
  { id: '5:2', legers: 2, nom: 'Deux jours légers', aide: 'Cinq jours normaux, deux jours à un quart des calories.' },
  { id: '6:1', legers: 1, nom: 'Un jour léger', aide: 'Six jours normaux, un jour à un quart des calories.' },
];
export const ETAPES_JEUNE = [
  { h: 0, nom: 'Digestion', texte: 'Le corps utilise le dernier repas.' },
  { h: 4, nom: 'Retour au calme', texte: 'La glycémie et l’insuline redescendent.' },
  { h: 8, nom: 'Sur les réserves', texte: 'Le foie libère le sucre qu’il a stocké.' },
  { h: 12, nom: 'Plus de graisses', texte: 'La part d’énergie tirée des graisses augmente.' },
  { h: 16, nom: 'Relais', texte: 'Le corps fabrique davantage de cétones.' },
];
export function etatJeune(actif, maintenant) {
  if (!actif) return null;
  const ecoule = Math.max(0, maintenant - actif.debut), but = actif.heures * 36e5;
  const h = ecoule / 36e5;
  return { ecoule, but, reste: Math.max(0, but - ecoule), part: Math.min(1, ecoule / but), fini: ecoule >= but, fin: actif.debut + but, etape: ETAPES_JEUNE.filter(e => h >= e.h).at(-1) };
}
export const duree = ms => { const s = Math.floor(ms / 1000); return `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}`; };
export const dureeCourte = ms => { const m = Math.round(ms / 6e4); return m % 60 ? `${Math.floor(m / 60)} h ${p2(m % 60)}` : `${m / 60} h`; };

/** Objectif d'une date, en tenant compte des jours légers (5:2 et 6:1). */
export const estJourLeger = (reglages, date) => !!PROGRAMMES.find(p => p.id === reglages.programme)?.legers && (reglages.joursLegers || []).includes(deIso(date).getDay());
export const butDuJour = (kcal, reglages, date) => (estJourLeger(reglages, date) ? Math.max(500, Math.round(kcal * 0.025) * 10) : kcal);

// ---------- recettes ----------
export function nutritionRecette(recette, trouver) {
  const entrees = recette.ingredients.map(([ref, q, copie]) => { const a = copie || trouver(ref); if (!a) throw new Error(`Ingrédient inconnu : ${ref} (${recette.nom})`); return { n: a.n, q }; });
  const total = somme(entrees), grammes = entrees.reduce((s, e) => s + e.q, 0);
  const parPart = Object.fromEntries(CHAMPS.map(c => [c, total[c] / recette.parts]));
  const n = Object.fromEntries(CHAMPS.map(c => [c, total[c] / grammes * 100]));
  return { parPart, n, grammesPart: grammes / recette.parts };
}

/** Code-barres EAN-13, EAN-8 ou UPC-A : vérifie la clé de contrôle. */
export function codeValide(code) {
  if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return false;
  const c = [...code].map(Number), cle = c.pop();
  const s = c.reverse().reduce((t, x, i) => t + x * (i % 2 ? 1 : 3), 0);
  return (10 - s % 10) % 10 === cle;
}

export const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/Œ/g, 'oe').toLowerCase();
/** Recherche locale : tous les mots doivent être présents ; début de nom d'abord. */
export function chercher(liste, texte, max = 40) {
  const mots = sansAccent(texte).split(/[^a-z0-9%]+/).filter(Boolean).map(m => (m.length > 3 ? m.replace(/[sx]$/, '') : m));
  if (!mots.length) return [];
  const notes = [];
  for (const a of liste) {
    const nom = sansAccent(`${a.nom} ${a.marque || ''}`);
    if (!mots.every(m => nom.includes(m))) continue;
    notes.push([(nom.startsWith(mots[0]) ? 0 : nom.includes(' ' + mots[0]) ? 20 : 60) + nom.length / 10, a]);
  }
  return notes.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}
