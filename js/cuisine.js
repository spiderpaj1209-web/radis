// Recettes, mode cuisine, menus de la semaine et liste de courses.
import { etat, sauver, nouvelId } from './donnees.js';
import * as C from './calculs.js';
import { ALIMENTS, couleurDe } from './aliments.js';
import { TAGS } from './recettes.js';
import { esc, $, $$, nb, fK, fKu, uK, lireNb, auj, nomJour, ic, message, feuille, confirmer, assiette } from './ui.js';
import { toutesRecettes, recetteEnAliment, ouvrirAliment, trouver, faireEntree } from './ajout.js';
import { ajouterEntrees, butKcal } from './journal.js';
import { redessiner, aller } from './app.js';

let filtre = null, texte = '', parts = {};
const ing = r => r.ingredients.map(([ref, q, copie]) => ({ ref, q, a: copie || trouver(ref) }));
const plat = r => assiette(ing(r).filter(x => !['gras', 'boisson'].includes(x.a.cat) || r.ingredients.length < 4).sort((a, b) => b.q - a.q).map(x => ({ q: x.q, c: couleurDe(x.a) })));
const parPart = r => C.nutritionRecette(r, trouver).parPart;
const trouverRecette = id => toutesRecettes().find(r => r.id === id);
const carte = r => `<a class="carte" href="#/recette/${encodeURIComponent(r.id)}">${plat(r)}<b>${esc(r.nom)}</b><small>${fKu(parPart(r).k)} · ${r.minutes} min</small></a>`;

function grille() {
  let l = toutesRecettes();
  if (filtre === 'fav') l = l.filter(r => etat.recettesFav.includes(r.id)); else if (filtre === 'moi') l = etat.recettesPerso; else if (filtre) l = l.filter(r => r.tags.includes(filtre));
  if (texte.trim()) { const t = C.sansAccent(texte).split(/\s+/).filter(Boolean); l = l.filter(r => { const s = C.sansAccent(r.nom + ' ' + ing(r).map(x => x.a.nom).join(' ')); return t.every(m => s.includes(m)); }); }
  if (!l.length) return `<div class="vide"><p>${filtre === 'fav' ? 'Touche l’étoile d’une recette pour la garder ici.' : filtre === 'moi' ? 'Tes recettes apparaîtront ici.' : 'Aucune recette ne correspond.'}</p><button class="btn doux" data-a="creerRecette">Écrire une recette</button></div>`;
  return C.REPAS.map(x => { const m = l.filter(r => r.repas === x.id); return m.length ? `<h2 class="sous">${x.nom}</h2><div class="cartes">${m.map(carte).join('')}</div>` : ''; }).join('');
}
export function rendre() {
  filtre ??= { vege: 'vege', vegan: 'vegan' }[etat.profil.regime] || '';
  const F = [['', 'Toutes'], ['fav', 'Favorites'], ['moi', 'Les miennes'], ...Object.entries(TAGS)];
  return `<header class="tete-simple"><div><h1>Recettes</h1></div><button class="rond" data-a="creerRecette" aria-label="Écrire une recette">${ic('plus')}</button></header>
  <div class="raccourcis"><a href="#/menus">${ic('calendrier')} Menus</a><a href="#/courses">${ic('panier')} Courses${etat.courses.filter(c => !c.fait).length ? ` (${etat.courses.filter(c => !c.fait).length})` : ''}</a></div>
  <form class="recherche" data-f="rien" role="search"><label>${ic('loupe')}<input id="qr" type="search" value="${esc(texte)}" placeholder="Une recette ou un ingrédient" aria-label="Chercher une recette" autocomplete="off"></label></form>
  <div class="onglets">${F.map(([id, n]) => `<button data-a="filtreRecette" data-t="${id}" aria-pressed="${filtre === id}">${n}</button>`).join('')}</div><div id="grille">${grille()}</div>`;
}
export function apres() { const q = $('#qr'); if (q) q.oninput = () => { texte = q.value; $('#grille').innerHTML = grille(); }; }

export function rendreRecette(id) {
  const r = trouverRecette(id); if (!r) return `<header class="tete-simple"><a class="rond" href="#/recettes" aria-label="Retour">${ic('gauche')}</a><div><h1>Recette introuvable</h1></div></header>`;
  const n = parPart(r), p = parts[id] ||= r.parts, fav = etat.recettesFav.includes(id);
  return `<header class="tete-simple"><button class="rond" data-a="retour" aria-label="Retour">${ic('gauche')}</button><div></div><button class="rond" data-a="favRecette" data-id="${esc(id)}" aria-pressed="${fav}" aria-label="Favori">${ic('etoile', fav)}</button></header>
  <div class="colonnes"><div class="col-a"><section class="recette-haut">${plat(r)}<h1>${esc(r.nom)}</h1><p>${r.minutes} min · ${r.tags.map(t => TAGS[t]).join(' · ') || C.REPAS.find(x => x.id === r.repas).nom}</p>
    <div class="mini-macros"><span><b>${fK(n.k)}</b> ${uK()} la part</span><span><b>${nb(n.g)}</b> g glucides</span><span><b>${nb(n.p)}</b> g protéines</span><span><b>${nb(n.l)}</b> g lipides</span></div>
    <button class="btn large" data-a="mangerRecette" data-id="${esc(id)}">Ajouter au journal</button><button class="btn doux large" data-a="cuisiner" data-id="${esc(id)}">Cuisiner pas à pas</button></section></div>
  <div class="col-b"><section class="bloc"><div class="b-tete"><h2>Ingrédients</h2><div class="pas-a-pas petit"><button class="rond" data-a="parts" data-id="${esc(id)}" data-n="-1" aria-label="Une part de moins">${ic('moins')}</button><b>${p} part${p > 1 ? 's' : ''}</b><button class="rond" data-a="parts" data-id="${esc(id)}" data-n="1" aria-label="Une part de plus">${ic('plus')}</button></div></div>
    <ul class="ingredients">${ing(r).map(x => `<li><i style="background:${esc(couleurDe(x.a))}"></i><span>${esc(x.a.nom)}</span><b>${nb(x.q * p / r.parts)} ${x.a.u || 'g'}</b></li>`).join('')}</ul><button class="btn doux large" data-a="versCourses" data-id="${esc(id)}">${ic('panier')} Mettre dans la liste de courses</button></section>
    <section class="bloc"><h2>Préparation</h2><ol class="prepa">${r.etapes.map(e => `<li>${esc(e)}</li>`).join('')}</ol></section>
    ${r.perso ? `<div class="duo"><button class="btn doux" data-a="supprRecette" data-id="${esc(id)}">Supprimer</button><button class="btn doux" data-a="creerRecette" data-id="${esc(id)}">Modifier</button></div>` : ''}</div></div>`;
}

export function versCourses(liste) {
  for (const { nom, q, u } of liste) { const deja = etat.courses.find(c => c.nom === nom && c.u === u && !c.fait && c.q); if (deja) deja.q += q; else etat.courses.push({ id: nouvelId(), nom, q, u, fait: false }); }
  sauver('courses');
}
const courseDe = (r, p) => ing(r).map(x => ({ nom: x.a.nom, q: Math.round(x.q * p / r.parts), u: x.a.u || 'g' }));

export function rendreCourses() {
  const l = [...etat.courses].sort((a, b) => a.fait - b.fait);
  return `<header class="tete-simple"><a class="rond" href="#/recettes" aria-label="Retour aux recettes">${ic('gauche')}</a><div><h1>Courses</h1></div>${l.length ? `<button class="rond" data-a="partagerCourses" aria-label="Partager la liste">${ic('partage')}</button>` : ''}</header>
  <form class="recherche" data-f="course"><label>${ic('panier')}<input name="n" maxlength="60" placeholder="Ajouter un article" aria-label="Ajouter un article" autocomplete="off"></label><button class="scan" aria-label="Ajouter">${ic('plus')}</button></form>
  <section class="bloc">${l.length ? `<ul class="courses">${l.map(c => `<li><label><input type="checkbox" data-c="${esc(c.id)}" ${c.fait ? 'checked' : ''}><span>${esc(c.nom)}</span>${c.q ? `<b>${nb(c.q)} ${esc(c.u)}</b>` : ''}</label></li>`).join('')}</ul>` : '<div class="vide"><p>La liste est vide. Ouvre une recette pour y mettre ses ingrédients d’un coup.</p></div>'}</section>
  ${l.some(c => c.fait) ? '<button class="btn doux large" data-a="viderFaits">Retirer les articles cochés</button>' : ''}`;
}
export function apresCourses() { $$('[data-c]').forEach(b => { b.onchange = () => { const c = etat.courses.find(x => x.id === b.dataset.c); c.fait = b.checked; sauver('courses'); redessiner(); }; }); }

// ---------- menus de la semaine ----------
let semaine = 0;
const PLANS = { equilibre: ['Équilibré', () => true], vege: ['Végétarien', r => r.tags.includes('vege')], proteine: ['Protéiné', r => r.tags.includes('proteine') || r.repas === 'collations'], peuglucides: ['Peu de glucides', r => r.tags.includes('peuglucides') || r.repas === 'collations'] };
/** Nombre de parts, par demi-part, pour approcher la cible du repas. */
const partsPour = (r, cible) => Math.min(2.5, Math.max(0.5, Math.round(cible / parPart(r).k * 2) / 2));
export function composer(jours, style, but, repartition, recettes) {
  const plan = {}, garde = PLANS[style][1];
  const tas = Object.fromEntries(C.REPAS.map(x => { const tout = recettes.filter(r => r.repas === x.id), l = tout.filter(garde); const m = (l.length >= 2 ? l : tout).map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(y => y[1]); return [x.id, m]; }));
  jours.forEach((d, i) => { plan[d] = {}; for (const x of C.REPAS) { const r = tas[x.id][i % tas[x.id].length]; plan[d][x.id] = { r: r.id, p: partsPour(r, but * repartition[x.id] / 100) }; } });
  return plan;
}
const joursSemaine = () => { const l = C.plusJours(C.lundi(auj()), semaine * 7); return Array.from({ length: 7 }, (_, i) => C.plusJours(l, i)); };
export function rendreMenus() {
  const J = joursSemaine(), a = J.some(d => etat.plan[d]);
  return `<header class="tete-simple"><a class="rond" href="#/recettes" aria-label="Retour aux recettes">${ic('gauche')}</a><div><h1>Menus</h1><p>Semaine du ${C.deIso(J[0]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</p></div><button class="rond" data-a="semaine" data-n="-1" aria-label="Semaine précédente">${ic('gauche')}</button><button class="rond" data-a="semaine" data-n="1" aria-label="Semaine suivante">${ic('droite')}</button></header>
  <section class="bloc"><h2>${a ? 'Refaire la semaine' : 'Composer la semaine'}</h2><p class="aide">Radis choisit des recettes et ajuste les parts pour viser ${fKu(butKcal(auj()))} par jour.</p><div class="boutons">${Object.entries(PLANS).map(([id, [n]]) => `<button class="btn doux" data-a="composer" data-s="${id}">${n}</button>`).join('')}</div>${a ? `<button class="btn large" data-a="menusCourses">${ic('panier')} Toute la semaine dans la liste de courses</button>` : ''}</section>
  ${J.map(d => { const p = etat.plan[d]; if (!p) return ''; const l = C.REPAS.map(x => ({ x, m: p[x.id], r: p[x.id] && trouverRecette(p[x.id].r) })).filter(y => y.r); return `<section class="bloc"><div class="b-tete"><h2>${nomJour(d, true)}</h2><b class="chiffre">${fKu(l.reduce((s, y) => s + parPart(y.r).k * y.m.p, 0))}</b></div><ul class="lignes">${l.map(y => `<li class="res"><a class="ligne" href="#/recette/${encodeURIComponent(y.r.id)}">${plat(y.r)}<span class="l-nom">${esc(y.r.nom)}<small>${y.x.nom} · ${nb(y.m.p, 1)} part${y.m.p >= 2 ? 's' : ''}</small></span></a><button class="ajout pale" data-a="changerPlat" data-d="${d}" data-r="${y.x.id}" aria-label="Changer ce plat"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9a7.500 7.500 0 0 1 13.500-1.500M19 4v4h-4M19 15A7.500 7.500 0 0 1 5.500 16.500M5 20v-4h4"/></svg></button></li>`).join('')}</ul><button class="btn doux large" data-a="mangerMenu" data-d="${d}">Mettre dans le journal</button></section>`; }).join('')}`;
}

function modeCuisine(r) {
  let i = 0, verrou; const p = parts[r.id] || r.parts;
  const f = feuille(r.nom, '<div class="etape-c" aria-live="polite"></div><div class="duo"><button class="btn doux" data-av>Précédent</button><button class="btn" data-ap></button></div>', { classe: 'cuisine', fermeture: () => verrou?.release?.() });
  const E = [`<h3>Prépare tes ingrédients</h3><ul class="ingredients">${ing(r).map(x => `<li><i style="background:${esc(couleurDe(x.a))}"></i><span>${esc(x.a.nom)}</span><b>${nb(x.q * p / r.parts)} ${x.a.u || 'g'}</b></li>`).join('')}</ul>`, ...r.etapes.map((e, n) => `<small>Étape ${n + 1} sur ${r.etapes.length}</small><p>${esc(e)}</p>`)];
  const maj = () => { $('.etape-c', f).innerHTML = E[i]; $('[data-av]', f).disabled = !i; $('[data-ap]', f).textContent = i === E.length - 1 ? 'C’est prêt' : 'Suivant'; };
  $('[data-av]', f).onclick = () => { i--; maj(); };
  $('[data-ap]', f).onclick = () => { if (i < E.length - 1) { i++; maj(); } else { f.close(); actions.mangerRecette({ dataset: { id: r.id } }); } };
  maj(); navigator.wakeLock?.request('screen').then(v => { if (f.isConnected) verrou = v; else v.release(); }).catch(() => {});
}

function formRecette(r) {
  let L = r ? structuredClone(r.ingredients) : [];
  const f = feuille(r ? 'Modifier la recette' : 'Écrire une recette', `<form><label class="champ">Nom<input name="nom" maxlength="80" required value="${esc(r?.nom)}"></label><div class="trio"><label class="champ">Repas<select name="repas">${C.REPAS.map(x => `<option value="${x.id}" ${r?.repas === x.id ? 'selected' : ''}>${x.nom}</option>`).join('')}</select></label><label class="champ">Parts<input name="parts" inputmode="numeric" value="${r?.parts || 2}" required></label><label class="champ">Minutes<input name="min" inputmode="numeric" value="${r?.minutes || 20}" required></label></div>
    <fieldset class="ing-form"><legend>Ingrédients</legend><ul></ul><label class="champ">Ajouter un ingrédient<input name="ci" autocomplete="off" placeholder="Riz, tomate, œuf…"></label><div class="propos"></div></fieldset><label class="champ">Préparation, une étape par ligne<textarea name="et" rows="5" maxlength="4000">${esc(r?.etapes.join('\n'))}</textarea></label><p class="total-r"></p><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
  const F = $('form', f), ul = $('ul', F), total = () => { const n = lireNb(F.parts.value) || 1; $('.total-r', F).textContent = L.length ? `Environ ${fKu(C.somme(L.map(([, q, a]) => ({ n: a.n, q }))).k / n)} par part` : ''; };
  const maj = () => { ul.innerHTML = L.map(([, q, a], i) => `<li><span>${esc(a.nom)}</span><input inputmode="decimal" value="${nb(q, 1).replace(/\s/g, '')}" data-i="${i}" aria-label="Quantité de ${esc(a.nom)}"><small>${a.u || 'g'}</small><button type="button" class="rond" data-x="${i}" aria-label="Retirer ${esc(a.nom)}">${ic('fermer')}</button></li>`).join(''); total(); };
  L = L.map(([ref, q, a]) => [ref, q, a || trouver(ref)]);
  ul.oninput = e => { const v = lireNb(e.target.value); if (v > 0) { L[e.target.dataset.i][1] = v; total(); } };
  ul.onclick = e => { const b = e.target.closest('[data-x]'); if (b) { L.splice(b.dataset.x, 1); maj(); } };
  F.parts.oninput = total;
  let P = []; F.ci.oninput = () => { P = C.chercher([...etat.perso, ...etat.favoris.filter(a => a.source === 'off'), ...ALIMENTS], F.ci.value, 6); $('.propos', F).innerHTML = P.map((a, i) => `<button type="button" data-i="${i}">${esc(a.nom)}<small>${fKu(a.n.k)} / 100 ${a.u}</small></button>`).join(''); };
  F.ci.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('.propos button', F)?.click(); } };
  $('.propos', F).onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const a = P[b.dataset.i]; L.push([a.ref, a.portions?.[0]?.q || 100, { nom: a.nom, n: a.n, u: a.u, cat: a.cat || 'plat' }]); F.ci.value = ''; $('.propos', F).innerHTML = ''; maj(); F.ci.focus(); };
  maj();
  F.onsubmit = e => {
    e.preventDefault(); const err = t => { $('.erreur', F).textContent = t; }, pa = lireNb(F.parts.value), mi = lireNb(F.min.value), nom = F.nom.value.trim();
    if (!nom) return err('Donne un nom à la recette.'); if (!L.length) return err('Ajoute au moins un ingrédient.'); if (!(pa >= 1 && pa <= 50)) return err('Le nombre de parts doit être entre 1 et 50.'); if (!(mi >= 0 && mi <= 1440)) return err('La durée n’est pas valide.');
    if ($$('[data-i]', ul).some(x => !(lireNb(x.value) > 0 && lireNb(x.value) <= 20000))) return err('Vérifie les quantités des ingrédients.');
    const x = { id: r?.id || 'r:moi-' + nouvelId(), perso: true, nom, repas: F.repas.value, tags: [], minutes: mi, parts: Math.round(pa), ingredients: L, etapes: F.et.value.split('\n').map(s => s.trim()).filter(Boolean) };
    if (r) etat.recettesPerso = etat.recettesPerso.map(y => (y.id === r.id ? x : y)); else etat.recettesPerso.unshift(x);
    delete parts[x.id]; sauver('recettesPerso'); f.close(); if (r) redessiner(); else aller(`#/recette/${encodeURIComponent(x.id)}`); message('Recette enregistrée');
  };
}

export const actions = {
  filtreRecette(el) { filtre = el.dataset.t; $$('.onglets button').forEach(b => b.setAttribute('aria-pressed', b === el)); $('#grille').innerHTML = grille(); },
  favRecette(el) { const id = el.dataset.id; etat.recettesFav = etat.recettesFav.includes(id) ? etat.recettesFav.filter(x => x !== id) : [id, ...etat.recettesFav]; sauver('recettesFav'); redessiner(); },
  parts(el) { const r = trouverRecette(el.dataset.id); parts[r.id] = Math.min(20, Math.max(1, (parts[r.id] || r.parts) + Number(el.dataset.n))); redessiner(); },
  mangerRecette(el) { const r = trouverRecette(el.dataset.id); ouvrirAliment(recetteEnAliment(r), { repas: r.repas, date: auj() }); },
  cuisiner(el) { modeCuisine(trouverRecette(el.dataset.id)); },
  versCourses(el) { const r = trouverRecette(el.dataset.id); versCourses(courseDe(r, parts[r.id] || r.parts)); message('Ingrédients ajoutés à la liste de courses'); },
  creerRecette(el) { formRecette(etat.recettesPerso.find(r => r.id === el.dataset.id)); },
  async supprRecette(el) { const id = el.dataset.id, r = trouverRecette(id); if (!await confirmer('Supprimer cette recette ?', `« ${r.nom} » disparaîtra de tes recettes. Ton journal ne change pas.`, 'Supprimer')) return; etat.recettesPerso = etat.recettesPerso.filter(x => x.id !== id); etat.recettesFav = etat.recettesFav.filter(x => x !== id); sauver('recettesPerso'); sauver('recettesFav'); aller('#/recettes'); },
  viderFaits() { const avant = etat.courses; etat.courses = avant.filter(c => !c.fait); sauver('courses'); redessiner(); message('Articles cochés retirés', () => { etat.courses = avant; sauver('courses'); redessiner(); }); },
  async partagerCourses() { const t = 'Courses\n' + etat.courses.filter(c => !c.fait).map(c => `- ${c.nom}${c.q ? ` : ${nb(c.q)} ${c.u}` : ''}`).join('\n'); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); message('Liste copiée : colle-la où tu veux'); } } catch (e) { if (e.name !== 'AbortError') message('Partage impossible sur cet appareil'); } },
  semaine(el) { semaine = Math.max(-4, Math.min(8, semaine + Number(el.dataset.n))); redessiner(); },
  composer(el) { const J = joursSemaine(), avant = etat.plan; etat.plan = { ...avant, ...composer(J, el.dataset.s, butKcal(auj()), etat.reglages.repartition, toutesRecettes()) }; sauver('plan'); redessiner(); message('Semaine composée', () => { etat.plan = avant; sauver('plan'); redessiner(); }); },
  changerPlat(el) { const { d, r } = el.dataset, m = etat.plan[d][r], l = toutesRecettes().filter(x => x.repas === r), i = l.findIndex(x => x.id === m.r), n = l[(i + 1) % l.length]; etat.plan[d][r] = { r: n.id, p: partsPour(n, butKcal(auj()) * etat.reglages.repartition[r] / 100) }; sauver('plan'); redessiner(); },
  menusCourses() { for (const d of joursSemaine()) for (const m of Object.values(etat.plan[d] || {})) { const r = trouverRecette(m.r); if (r) versCourses(courseDe(r, m.p)); } message('Courses de la semaine ajoutées'); },
  mangerMenu(el) {
    const d = el.dataset.d; for (const [rp, m] of Object.entries(etat.plan[d])) { const r = trouverRecette(m.r); if (!r) continue; const a = recetteEnAliment(r); ajouterEntrees(rp, d, [faireEntree(a, Math.round(a.portions[0].q * m.p), `${nb(m.p, 1)} × 1 part`)]); }
    aller(`#/journal/${d}`); message('Menu ajouté au journal');
  },
};
export const formulaires = {
  rien: () => document.activeElement?.blur(),
  course(F) { const n = F.n.value.trim(); if (!n) return; etat.courses.push({ id: nouvelId(), nom: n, q: 0, u: '', fait: false }); sauver('courses'); redessiner(); $('form.recherche input').focus(); },
};
