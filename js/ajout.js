// Écran Ajouter : recherche avec code-barres, aliments, repas enregistrés, recettes, fiche d'un aliment.
import { etat, jour, lireJour, sauver, nouvelId } from './donnees.js';
import * as C from './calculs.js';
import { ALIMENTS, parRef } from './aliments.js';
import { RECETTES } from './recettes.js';
import { parCode, rechercher } from './produits.js';
import { emojiAliment } from './emojis.js';
import { esc, $, $$, nb, fK, fKu, uK, lireNb, auj, ic, message, feuille, quatre, tetePage } from './ui.js';
import { ajouterEntrees } from './journal.js';
import { lireCode, preparerLecteur } from './scan.js';
import { redessiner } from './app.js';

let ctx = { repas: 'dejeuner', date: auj() }, genre = 'aliments', onglet = 'frequents', texte = '', enLigne = null;
export const trouver = ref => parRef(ref) || etat.perso.find(a => a.ref === ref);
export const toutesRecettes = () => [...etat.recettesPerso, ...RECETTES];
export function recetteEnAliment(r) {
  const x = C.nutritionRecette(r, trouver);
  return { ref: r.id, nom: r.nom, marque: '', u: 'g', source: 'recette', n: x.n, portions: [{ nom: '1 part', q: Math.round(x.grammesPart) }] };
}
const portionsDe = a => { const p = [...(a.portions || [])]; if (!p.length) p.push({ nom: `100 ${a.u || 'g'}`, q: 100 }); return p; };
const enAliment = e => trouver(e.ref) || (e.ref?.startsWith('r:') && toutesRecettes().find(r => r.id === e.ref) ? recetteEnAliment(toutesRecettes().find(r => r.id === e.ref)) : { ref: e.ref, nom: e.nom, marque: e.marque, u: e.u, n: e.n, portions: e.portions, ns: e.ns, source: e.source });
export const faireEntree = (a, q, portion) => ({ id: nouvelId(), ref: a.ref, nom: a.nom, marque: a.marque || '', u: a.u || 'g', n: a.n, q, portion: portion || '', source: a.source, ns: a.ns || '', portions: a.source === 'base' ? undefined : a.portions });

/** Aliments déjà notés sur 90 jours, avec la dernière quantité utilisée. */
function historique() {
  const m = new Map(), min = C.plusJours(auj(), -90);
  for (const d of Object.keys(etat.jours).filter(d => d >= min).sort().reverse())
    for (const e of C.entreesDuJour(etat.jours[d]).reverse()) { if (e.rapide || !e.ref) continue; const x = m.get(e.ref); if (x) x.fois++; else m.set(e.ref, { a: enAliment(e), q: e.q, portion: e.portion, fois: 1 }); }
  return [...m.values()];
}

let vus = [];
function ligne(a, q, portion) {
  const p = q ? { q, nom: portion } : portionsDe(a)[0], i = vus.push({ a, q: p.q, portion: p.nom }) - 1;
  const lib = p.nom && !/^\d+ (g|ml)$/.test(p.nom) ? `${p.nom} (${nb(p.q, 1)} ${a.u || 'g'})` : `${nb(p.q, 1)} ${a.u || 'g'}`;
  return `<li class="res"><button class="ligne" data-a="voirAliment" data-i="${i}"><span class="l-nom">${esc(a.nom)}<small>${a.marque ? esc(a.marque) + ' · ' : ''}${esc(lib)}</small></span>${a.ns ? `<span class="ns ns-${a.ns}" aria-label="Nutri-Score ${a.ns.toUpperCase()}">${a.ns.toUpperCase()}</span>` : ''}<span class="l-k">${fKu(a.n.k * p.q / 100)}</span></button><button class="ajout trait" data-a="ajoutRapide" data-i="${i}" aria-label="Ajouter ${esc(a.nom)}">${ic('plus')}</button></li>`;
}
const vide = (t, b = '') => `<div class="vide"><p>${t}</p>${b}</div>`;

function liste() {
  vus = [];
  if (texte.trim()) {
    const perso = C.chercher([...etat.perso, ...etat.favoris.filter(f => f.source === 'off')], texte, 10), rec = C.chercher(toutesRecettes(), texte, 5).map(recetteEnAliment), base = C.chercher(ALIMENTS, texte, 25);
    const loc = [...perso, ...base, ...rec];
    let h = loc.length ? `<ul class="lignes">${loc.map(a => ligne(a)).join('')}</ul>` : '';
    if (enLigne?.q === texte.trim()) h += enLigne.attente ? '<p class="attente" role="status">Recherche des produits de marque…</p>' : enLigne.erreur ? vide(esc(enLigne.erreur), '<button class="btn doux" data-a="marques">Réessayer</button>') : enLigne.l.length ? `<h2 class="sous">Produits de marque</h2><ul class="lignes">${enLigne.l.map(a => ligne(a)).join('')}</ul><p class="source">Source : <a href="https://fr.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, licence ODbL</p>` : vide('Aucun produit de marque trouvé avec ces mots.', '<button class="btn doux" data-a="creer">Créer cet aliment</button>');
    else h += `<button class="btn doux large" data-a="marques">${ic('loupe')} Chercher dans les produits de marque</button>`;
    return h;
  }
  if (genre === 'recettes') return `<ul class="lignes">${toutesRecettes().filter(r => r.repas === ctx.repas || r.perso).map(r => ligne(recetteEnAliment(r))).join('')}</ul>`;
  if (genre === 'repas') return etat.modeles.length ? modeles() : vide('Enregistre un repas que tu manges souvent, tu le rajouteras en une fois. Dans le journal, ouvre le repas, touche les trois points, puis « Enregistrer comme repas type ».');
  if (onglet === 'recents' || onglet === 'frequents') {
    const l = historique(); if (onglet === 'frequents') l.sort((a, b) => b.fois - a.fois);
    if (l.length) return `<ul class="lignes">${l.slice(0, 50).map(x => ligne(x.a, x.q, x.portion)).join('')}</ul>`;
    const idees = { petitdej: ['Flocons d’avoine', 'Banane', 'Yaourt nature', 'Pain complet', 'Œuf entier', 'Café noir'], collations: ['Pomme', 'Amandes', 'Yaourt nature', 'Clémentine', 'Chocolat noir 70 %'] }[ctx.repas] || ['Poulet, blanc cuit', 'Riz blanc cuit', 'Pâtes cuites', 'Haricots verts', 'Tomate', 'Huile d’olive'];
    return `<h2 class="sous">Pour commencer</h2><ul class="lignes">${idees.map(n => ligne(ALIMENTS.find(a => a.nom === n))).join('')}</ul>`;
  }
  const f = etat.favoris.length ? `<ul class="lignes">${etat.favoris.map(a => ligne(a)).join('')}</ul>` : vide('Touche « Favori » sur la fiche d’un aliment pour le retrouver ici.');
  return `${f}<h2 class="sous">Créés par toi</h2>${etat.perso.length ? `<ul class="lignes">${etat.perso.map(a => ligne(a)).join('')}</ul>` : ''}<button class="btn doux large" data-a="creer">Créer un aliment</button>`;
}
const modeles = () => `<ul class="lignes">${etat.modeles.map(m => `<li class="res"><button class="ligne" data-a="voirModele" data-id="${esc(m.id)}"><span class="l-nom">${esc(m.nom)}<small>${m.entrees.map(e => esc(e.nom)).join(', ')}</small></span><span class="l-k">${fKu(C.somme(m.entrees).k)}</span></button><button class="ajout trait" data-a="ajoutModele" data-id="${esc(m.id)}" aria-label="Ajouter ${esc(m.nom)}">${ic('plus')}</button></li>`).join('')}</ul>`;
const QUESTION = { petitdej: 'Qu’as-tu mangé au petit-déjeuner ?', dejeuner: 'Qu’as-tu mangé au déjeuner ?', diner: 'Qu’as-tu mangé au dîner ?', collations: 'Qu’as-tu mangé en collation ?' };

export function rendre(repas, date) {
  const r = C.REPAS.some(x => x.id === repas) ? repas : 'dejeuner', d = C.dateValide(date) ? date : auj();
  if (r !== ctx.repas || d !== ctx.date) { texte = ''; enLigne = null; genre = 'aliments'; onglet = 'frequents'; }
  ctx = { repas: r, date: d };
  const l = lireJour(d)?.repas[r] || [], plein = texte.trim();
  return `${tetePage(C.REPAS.find(x => x.id === r).nom, `#/journal/${d}`, `<button class="rond" data-a="menuAjout" aria-label="Plus d’options">${ic('trois')}</button>`)}
  <form class="recherche" data-f="chercher" role="search"><div class="cadre">${ic('loupe')}<input id="q" type="search" value="${esc(texte)}" placeholder="${QUESTION[r]}" aria-label="Chercher un aliment" autocomplete="off" enterkeyhint="search"><button type="button" class="scan" data-a="scan" aria-label="Scanner un code-barres">${ic('scan')}</button></div></form>
  <div id="choix" ${plein ? 'hidden' : ''}><div class="trois" role="group" aria-label="Que veux-tu ajouter ?">${[['aliments', '🥕', 'Aliments'], ['repas', '🍱', 'Repas'], ['recettes', '🧑‍🍳', 'Recettes']].map(([id, e, n]) => `<button data-a="genre" data-g="${id}" aria-pressed="${id === genre}"><i aria-hidden="true">${e}</i>${n}</button>`).join('')}</div>
  <div class="souligne" role="tablist" ${genre === 'aliments' ? '' : 'hidden'}>${[['frequents', 'Fréquents'], ['recents', 'Récents'], ['favoris', 'Favoris']].map(([id, n]) => `<button role="tab" aria-selected="${id === onglet}" data-a="onglet" data-o="${id}">${n}</button>`).join('')}</div></div>
  <section id="resultats" aria-live="polite">${liste()}</section>
  <div class="bas-ajout"><div><output aria-label="${l.length} aliment${l.length > 1 ? 's' : ''} dans ce repas">${l.length}</output><a class="btn" href="#/journal/${d}">Terminé</a></div><nav aria-label="Façons d’ajouter"><button data-a="scan">${ic('scan')}Code-barres</button><button data-a="versRecherche" aria-current="true">${ic('loupe')}Recherche</button></nav></div>`;
}
const majListe = () => { const z = $('#resultats'); if (z) { z.innerHTML = liste(); $('#choix').hidden = !!texte.trim(); } };
export function apres() { const q = $('#q'); q.oninput = () => { texte = q.value; majListe(); }; }

async function marques() {
  const q = texte.trim(); if (q.length < 2) return message('Écris au moins deux lettres.');
  if (enLigne?.q === q && (enLigne.attente || enLigne.l?.length)) return;
  const moi = enLigne = { q, attente: true, l: [] }; majListe();
  try { moi.l = await rechercher(q); } catch (e) { moi.erreur = e.message; }
  moi.attente = false; if (enLigne === moi) majListe();
}

const LIGNES_N = [['g', 'Glucides'], ['s', 'dont sucres'], ['p', 'Protéines'], ['l', 'Lipides'], ['sa', 'dont saturés'], ['f', 'Fibres'], ['se', 'Sel']];
/** Fiche d'un aliment : quantité, valeurs, favori. Sert à ajouter comme à modifier. */
export function ouvrirAliment(a0, { repas = ctx.repas, date = ctx.date, entree, q, portion, supprimer } = {}) {
  if (entree?.rapide) return ouvrirRapide({ repas, date, entree, supprimer });
  const a = entree ? { ...enAliment(entree), n: entree.n, nom: entree.nom } : a0, u = a.u || 'g', P = portionsDe(a), unites = [...P.filter(p => !/^\d+ (g|ml)$/.test(p.nom)), { nom: u === 'ml' ? 'millilitres' : 'grammes', q: 1 }];
  const qte = entree?.q ?? q ?? P[0].q, nomP = (entree ? entree.portion : portion ?? P[0].nom) || '';
  let iu = unites.findIndex(x => nomP.endsWith(x.nom)); if (iu < 0) iu = unites.length - 1;
  const fav = () => etat.favoris.some(f => f.ref === a.ref);
  const f = feuille(a.nom, `<p class="plat-e" aria-hidden="true">${emojiAliment(a)}</p>${a.marque || a.ns ? `<div class="fiche-marque">${a.marque ? `<span>${esc(a.marque)}</span>` : ''}${a.ns ? `<span class="ns ns-${a.ns}">Nutri-Score ${a.ns.toUpperCase()}</span>` : ''}</div>` : ''}${a.ref ? `<button type="button" class="fav" aria-pressed="${fav()}">${ic('etoile')} Favori</button>` : ''}
    <form><div class="bloc">${quatre()}<div class="duo qte"><label class="champ">Quantité<input name="q" inputmode="decimal" value="${nb(qte / unites[iu].q, 2).replace(/\s/g, '')}" required></label><label class="champ">Unité<select name="u">${unites.map((x, i) => `<option value="${i}" ${i === iu ? 'selected' : ''}>${esc(x.q === 1 ? x.nom : `${x.nom} (${nb(x.q, 1)} ${u})`)}</option>`).join('')}</select></label></div>
    <label class="champ">Repas<select name="r">${C.REPAS.map(r => `<option value="${r.id}" ${r.id === repas ? 'selected' : ''}>${r.nom}</option>`).join('')}</select></label><p class="erreur" role="alert"></p>
    <div class="duo">${entree ? '<button type="button" class="btn doux" data-sup>Supprimer</button>' : ''}<button class="btn">${entree ? 'Enregistrer' : 'Ajouter'}</button></div></div>
    <h3>Valeurs nutritionnelles</h3><div class="bloc"><table class="valeurs" style="margin:0"><tbody><tr><th scope="row">Calories</th><td data-v="k" data-long></td></tr>${LIGNES_N.map(([c, n]) => `<tr class="${n.startsWith('dont') ? 'dont' : ''}"><th scope="row">${n}</th><td data-v="${c}"></td></tr>`).join('')}</tbody></table></div>
    ${a.source === 'off' ? `<p class="source">Fiche <a href="https://fr.openfoodfacts.org/produit/${esc(a.code || a.ref.slice(2))}" target="_blank" rel="noopener">Open Food Facts</a>, remplie par des bénévoles : vérifie avec l’étiquette.</p>` : a.source === 'base' ? '<p class="source">Valeurs moyennes, à titre indicatif.</p>' : ''}${a.source === 'perso' && !entree ? '<button type="button" class="lien" data-suppr-perso>Supprimer cet aliment de ma liste</button>' : ''}</form>`, { classe: 'plein' });
  const F = $('form', f), lire = () => lireNb(F.q.value) * unites[F.u.value].q;
  const maj = () => { const g = lire(), ok = g > 0 && g <= 10000; $$('[data-v]', f).forEach(z => { const c = z.dataset.v, x = (a.n[c] || 0) * g / 100; z.textContent = !ok ? '–' : c === 'k' ? ('long' in z.dataset ? fKu(x) : fK(x)) : `${nb(x, c === 'se' ? 2 : 1)} g`; }); };
  F.q.oninput = maj;
  F.u.onchange = () => { const x = unites[F.u.value]; F.q.value = x.q === 1 ? 100 : 1; maj(); };
  maj();
  const bf = $('.fav', f);
  if (bf) bf.onclick = () => { if (fav()) etat.favoris = etat.favoris.filter(x => x.ref !== a.ref); else etat.favoris.unshift(a); sauver('favoris'); bf.setAttribute('aria-pressed', fav()); };
  F.onsubmit = e => {
    e.preventDefault(); const g = lire(); if (!(g > 0 && g <= 10000)) return void ($('.erreur', f).textContent = 'Entre une quantité entre 0 et 10 000.');
    const x = unites[F.u.value], n = lireNb(F.q.value), lib = x.q === 1 ? '' : n === 1 ? x.nom : `${nb(n, 2)} × ${x.nom}`, rp = F.r.value; f.close();
    if (!entree) return ajouterEntrees(rp, date, [faireEntree(a, g, lib)]);
    const j = jour(date), neuf = { ...entree, q: g, portion: lib };
    if (rp === repas) j.repas[repas] = j.repas[repas].map(y => (y.id === entree.id ? neuf : y)); else { j.repas[repas] = j.repas[repas].filter(y => y.id !== entree.id); j.repas[rp].push(neuf); }
    sauver('jours', date); redessiner();
  };
  if (entree) $('[data-sup]', f).onclick = () => { f.close(); supprimer(); };
  const sp = $('[data-suppr-perso]', f); if (sp) sp.onclick = () => { etat.perso = etat.perso.filter(x => x.ref !== a.ref); etat.favoris = etat.favoris.filter(x => x.ref !== a.ref); sauver('perso'); sauver('favoris'); f.close(); redessiner(); message('Aliment supprimé de ta liste. Ton journal ne change pas.'); };
}

function ouvrirRapide({ repas = ctx.repas, date = ctx.date, entree, supprimer } = {}) {
  const n = entree?.n, v = c => (n?.[c] ? nb(n[c], 1).replace(/\s/g, '') : '');
  const f = feuille('Calories rapides', `<form><label class="champ">Nom (facultatif)<input name="nom" maxlength="60" value="${entree ? esc(entree.nom) : ''}" placeholder="Restaurant, part de gâteau…"></label><label class="champ">Calories (kcal)<input name="k" inputmode="decimal" value="${v('k')}" required></label><div class="trio"><label class="champ">Glucides (g)<input name="g" inputmode="decimal" value="${v('g')}"></label><label class="champ">Protéines (g)<input name="p" inputmode="decimal" value="${v('p')}"></label><label class="champ">Lipides (g)<input name="l" inputmode="decimal" value="${v('l')}"></label></div><p class="erreur" role="alert"></p><div class="duo">${entree ? '<button type="button" class="btn doux" data-sup>Supprimer</button>' : ''}<button class="btn">${entree ? 'Enregistrer' : 'Ajouter'}</button></div></form>`);
  const F = $('form', f);
  F.onsubmit = e => {
    e.preventDefault(); const x = {};
    for (const c of ['k', 'g', 'p', 'l']) { x[c] = F[c].value.trim() ? lireNb(F[c].value) : 0; if (!(x[c] >= 0 && x[c] <= (c === 'k' ? 10000 : 1000))) return void ($('.erreur', f).textContent = 'Vérifie les nombres : un des champs n’est pas valide.'); }
    if (!x.k) return void ($('.erreur', f).textContent = 'Indique les calories.');
    const neuf = { id: entree?.id || nouvelId(), nom: F.nom.value.trim() || 'Calories rapides', rapide: true, q: 100, u: 'g', n: x, portion: '' }; f.close();
    if (!entree) return ajouterEntrees(repas, date, [neuf]);
    const j = jour(date); j.repas[repas] = j.repas[repas].map(y => (y.id === entree.id ? neuf : y)); sauver('jours', date); redessiner();
  };
  if (entree) $('[data-sup]', f).onclick = () => { f.close(); supprimer(); };
}

function ouvrirCreation(code) {
  const c = (n, l, r) => `<label class="champ">${l}<input name="${n}" inputmode="decimal" ${r ? 'required' : ''}></label>`;
  const f = feuille('Créer un aliment', `<form>${code ? `<p class="aide">Code-barres ${esc(code)} : au prochain scan, il sera reconnu.</p>` : ''}<label class="champ">Nom<input name="nom" maxlength="80" required value="${esc(code ? '' : texte.trim())}"></label><div class="duo"><label class="champ">Marque (facultatif)<input name="marque" maxlength="40"></label><label class="champ">Valeurs pour<select name="u"><option value="g">100 g</option><option value="ml">100 ml</option></select></label></div>
    <div class="duo">${c('k', 'Calories (kcal)', 1)}${c('l', 'Lipides (g)')}</div><div class="duo">${c('sa', 'dont saturés (g)')}${c('g', 'Glucides (g)')}</div><div class="duo">${c('s', 'dont sucres (g)')}${c('f', 'Fibres (g)')}</div><div class="duo">${c('p', 'Protéines (g)')}${c('se', 'Sel (g)')}</div><div class="duo">${c('pq', 'Une portion pèse')}<label class="champ">Nom de la portion<input name="pn" maxlength="30" placeholder="1 part"></label></div><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
  const F = $('form', f), non = t => { $('.erreur', f).textContent = t; };
  F.onsubmit = e => {
    e.preventDefault(); const n = {};
    for (const x of C.CHAMPS) { n[x] = F[x].value.trim() ? lireNb(F[x].value) : 0; if (!(n[x] >= 0 && n[x] <= (x === 'k' ? 950 : 100))) return non('Vérifie les nombres : pour 100 g, au maximum 950 kcal et 100 g par ligne.'); }
    if (n.s > n.g || n.sa > n.l) return non('Le « dont » ne peut pas dépasser la ligne du dessus.');
    if (n.g + n.p + n.l > 101) return non('Glucides, protéines et lipides dépassent 100 g au total.');
    const pq = F.pq.value.trim() ? lireNb(F.pq.value) : 0; if (!(pq >= 0 && pq <= 5000)) return non('Le poids de la portion n’est pas valide.');
    const nom = F.nom.value.trim(); if (!nom) return non('Donne un nom à cet aliment.');
    const a = { ref: 'p:' + nouvelId(), code: code || '', nom, marque: F.marque.value.trim(), u: F.u.value, source: 'perso', n, portions: [...(pq ? [{ nom: F.pn.value.trim() || '1 portion', q: pq }] : []), { nom: `100 ${F.u.value}`, q: 100 }] };
    etat.perso.unshift(a); sauver('perso'); f.close(); redessiner(); ouvrirAliment(a);
  };
}

async function surCode(code) {
  const mien = etat.perso.find(a => a.code === code); if (mien) return ouvrirAliment(mien);
  const f = feuille('Produit scanné', '<p class="attente" role="status">Recherche du produit…</p>'); let ouvert = true; f.addEventListener('close', () => { ouvert = false; });
  try {
    const a = await parCode(code); if (!ouvert) return; f.close();
    if (a) return ouvrirAliment(a);
    const g = feuille('Produit inconnu', `<p>Le code ${esc(code)} n’est pas dans la base, ou ses calories manquent. Recopie l’étiquette une fois : Radis s’en souviendra.</p><button class="btn large">Créer cet aliment</button>`);
    $('.btn', g).onclick = () => { g.close(); ouvrirCreation(code); };
  } catch (e) { if (!ouvert) return; f.close(); const g = feuille('Recherche impossible', `<p>${esc(e.message)}</p><button class="btn large">Réessayer</button>`); $('.btn', g).onclick = () => { g.close(); surCode(code); }; }
}

export const actions = {
  onglet(el) { onglet = el.dataset.o; $$('.souligne button').forEach(b => b.setAttribute('aria-selected', b === el)); majListe(); },
  genre(el) { genre = el.dataset.g; $$('.trois button').forEach(b => b.setAttribute('aria-pressed', b === el)); $('.souligne').hidden = genre !== 'aliments'; majListe(); },
  versRecherche() { const q = $('#q'); scrollTo(0, 0); q.focus(); },
  menuAjout() { const f = feuille('Plus d’options', `<div class="menu"><button data-a="rapide">${ic('eclair')} Calories rapides</button><button data-a="creer">${ic('crayon')} Créer un aliment</button><button data-a="scan">${ic('scan')} Scanner un code-barres</button></div>`); f.onclick = e => { if (e.target.closest('.menu button')) f.close(); }; },
  marques,
  voirAliment(el) { const x = vus[el.dataset.i]; if (x) ouvrirAliment(x.a, { q: x.q, portion: x.portion }); },
  ajoutRapide(el) { const x = vus[el.dataset.i]; if (x) ajouterEntrees(ctx.repas, ctx.date, [faireEntree(x.a, x.q, x.portion)]); },
  ajoutModele(el) { const m = etat.modeles.find(x => x.id === el.dataset.id); if (m) ajouterEntrees(ctx.repas, ctx.date, m.entrees, `${m.nom} ajouté`); },
  voirModele(el) {
    const m = etat.modeles.find(x => x.id === el.dataset.id); if (!m) return;
    const f = feuille(m.nom, `<ul class="lignes">${m.entrees.map(e => `<li class="ligne"><span class="l-nom">${esc(e.nom)}<small>${nb(e.q, 1)} ${e.u}</small></span><span class="l-k">${fK(e.n.k * e.q / 100)}</span></li>`).join('')}</ul><div class="duo"><button class="btn doux" data-s>Supprimer</button><button class="btn" data-o>Ajouter</button></div>`);
    $('[data-s]', f).onclick = () => { etat.modeles = etat.modeles.filter(x => x !== m); sauver('modeles'); f.close(); redessiner(); };
    $('[data-o]', f).onclick = () => { f.close(); ajouterEntrees(ctx.repas, ctx.date, m.entrees, `${m.nom} ajouté`); };
  },
  rapide: () => ouvrirRapide(), creer: () => ouvrirCreation(),
  scan() {
    preparerLecteur();
    const f = feuille('Scanner un produit', `<div class="camera"><video playsinline muted autoplay></video><div class="viseur"></div></div><p class="cam-etat" role="status">Ouverture de la caméra…</p><form class="code"><label class="champ">Ou tape les chiffres<input name="c" inputmode="numeric" maxlength="13" autocomplete="off"></label><button class="btn">Chercher</button></form><label class="btn large">Lire une photo du code-barres<input type="file" accept="image/*" class="cache"></label><p class="erreur" role="alert"></p>`, { fermeture: () => arreter(), classe: 'scanner plein' });
    $('[data-fermer]', f).innerHTML = ic('fermer');
    const etatCam = $('.cam-etat', f), err = $('.erreur', f), video = $('video', f); let flux, actif = true;
    const arreter = () => { actif = false; flux?.getTracks().forEach(t => t.stop()); };
    const trouve = c => { if (!actif) return; navigator.vibrate?.(60); f.close(); surCode(c); };
    $('.code', f).onsubmit = e => { e.preventDefault(); const c = e.target.c.value.replace(/\D/g, ''); if (C.codeValide(c)) trouve(c); else err.textContent = 'Ce code n’est pas valide : il faut 8, 12 ou 13 chiffres.'; };
    $('input[type=file]', f).onchange = async e => { const x = e.target.files[0]; if (!x) return; err.textContent = 'Lecture de la photo…'; const c = await lireCode(x).catch(() => null); if (c) trouve(c); else err.textContent = 'Pas de code lisible sur cette photo. Essaie plus près, bien à plat.'; e.target.value = ''; };
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) { etatCam.textContent = 'La caméra demande une adresse sécurisée (https). Tape le code ou utilise une photo.'; return; }
      try { flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); } catch { etatCam.textContent = 'Caméra non autorisée ou absente. Tape le code ou utilise une photo.'; return; }
      if (!actif) return flux.getTracks().forEach(t => t.stop());
      video.srcObject = flux; await video.play().catch(() => {}); etatCam.textContent = 'Passe un code-barres devant l’écran pour le scanner';
      const piste = flux.getVideoTracks()[0]; if (piste?.getCapabilities?.().torch) { let on = false; const l = document.createElement('button'); l.type = 'button'; l.className = 'rond lampe'; l.setAttribute('aria-label', 'Lampe'); l.innerHTML = ic('lampe'); l.onclick = () => { on = !on; piste.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {}); l.setAttribute('aria-pressed', on); }; $('.f-tete', f).append(l); }
      while (actif) { if (video.videoWidth) { const c = await lireCode(video).catch(() => null); if (c) return trouve(c); } await new Promise(r => setTimeout(r, 180)); }
    })();
  },
};
export const formulaires = { chercher: () => { $('#q').blur(); marques(); } };
