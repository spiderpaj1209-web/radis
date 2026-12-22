// Écran Analyse (depuis le profil) : calories, macros, nutriments, poids, mesures, eau, badges.
import { etat, sauver } from './donnees.js';
import * as C from './calculs.js';
import { $, nb, fK, fKu, uK, vK, lireNb, auj, nomJour, ic, message, feuille, jauge, barres, courbe, tableau, tetePage } from './ui.js';
import { bilanDate, butDate, butKcal, feuillePoids, poidsJour } from './journal.js';
import { redessiner } from './app.js';

let periode = 7;
const MESURES = [['taille', 'Tour de taille', 'cm', 30, 250], ['hanches', 'Hanches', 'cm', 40, 250], ['poitrine', 'Poitrine', 'cm', 40, 250], ['bras', 'Bras', 'cm', 10, 100], ['cuisse', 'Cuisse', 'cm', 20, 150], ['graisse', 'Masse grasse', '%', 2, 75]];
const court = d => C.deIso(d).toLocaleDateString('fr-FR', periode === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'numeric' });

export function badges() {
  const J = Object.values(etat.jours), notes = J.filter(j => C.entreesDuJour(j).length).length, best = C.meilleureSerie(etat.jours), H = etat.jeune.historique.filter(x => x.fin - x.debut >= x.heures * 36e5).length;
  const eau = J.filter(j => j.eau >= etat.reglages.eauBut).length, sport = J.filter(j => j.sports?.length || j.sante?.kcal >= 300).length, varie = new Set(J.flatMap(j => C.entreesDuJour(j).map(e => e.ref)).filter(Boolean)).size;
  return [['🌱', 'Première graine', 'Noter un premier repas', notes, 1], ['🌿', 'Ça pousse', '3 jours d’affilée', best, 3], ['🔥', 'Une semaine pleine', '7 jours d’affilée', best, 7], ['🏅', 'Un mois entier', '30 jours d’affilée', best, 30], ['🏆', 'Cent jours', '100 jours d’affilée', best, 100],
    ['💧', 'Bien arrosé', 'Objectif d’eau atteint 10 fois', eau, 10], ['💪', 'Ça bouge', '10 jours avec une activité', sport, 10], ['🌈', 'Assiette variée', '50 aliments différents', varie, 50], ...(etat.profil.age >= 18 ? [['⏱️', 'Au repos', '10 jeûnes terminés', H, 10]] : []), ['🧑‍🍳', 'En cuisine', 'Écrire une recette', etat.recettesPerso.length, 1]].map(([e, ...x]) => [...x, e]);
}

/** Diamants : 10 par jour noté, 5 par objectif d'eau atteint, 50 par badge. */
export const diamants = () => Object.values(etat.jours).reduce((t, j) => t + (C.entreesDuJour(j).length ? 10 : 0) + (j.eau >= etat.reglages.eauBut ? 5 : 0), 0) + badges().filter(b => b[2] >= b[3]).length * 50;

export function rendre() {
  const t = auj(), J = Array.from({ length: periode }, (_, i) => C.plusJours(t, i - periode + 1)), r = etat.reglages;
  const D = J.map(d => ({ d, b: bilanDate(d), but: butDate(d), note: C.entreesDuJour(etat.jours[d]).length > 0, eau: etat.jours[d]?.eau || 0 })), N = D.filter(x => x.note), moy = c => (N.length ? N.reduce((s, x) => s + x.b[c], 0) / N.length : 0);
  const but = butKcal(t), m = C.macrosGrammes(but, r.macros), dans = N.filter(x => Math.abs(x.b.k - x.b.budget) <= x.b.budget * 0.1).length;
  const debut = C.plusJours(t, -(periode === 7 ? 30 : periode)), W = Object.keys(etat.poids).filter(d => d >= debut).sort(), P = etat.profil, actuel = poidsJour(t), ecart = actuel - P.poidsDepart, sem = C.semainesRestantes(P, actuel);
  const dm = Object.keys(etat.mesures).sort(), k = moy('k'), B = badges(), gagnes = B.filter(b => b[2] >= b[3]).length;
  // Repères adultes : fibres 30 g (Anses), sucres 100 g hors lactose (Anses), saturés 12 % de l'énergie (Anses), sel 5 g (OMS).
  const rep = [['Fibres', moy('f'), 30, 1], ['Sucres', moy('s'), 100, 0], ['Acides gras saturés', moy('sa'), Math.round(but * 0.12 / 9), 0], ['Sel', moy('se'), 5, 0]];
  return `${tetePage('Analyse', '#/profil')}
  <div class="segment" role="group" aria-label="Période">${[[7, '7 jours'], [30, '30 jours'], [90, '3 mois']].map(([n, l]) => `<button data-a="periode" data-n="${n}" aria-pressed="${periode === n}">${l}</button>`).join('')}</div>
  <div class="tuiles bloc"><div><b>${N.length ? fK(k) : '–'}</b><span>${uK()} en moyenne</span></div><div><b>${N.length}</b><span>jour${N.length > 1 ? 's' : ''} noté${N.length > 1 ? 's' : ''}</span></div><div><b>${N.length ? dans : '–'}</b><span>dans l’objectif (± 10 %)</span></div><div><b>${C.serie(etat.jours, t)}</b><span>d’affilée, record ${C.meilleureSerie(etat.jours)}</span></div></div>
  <div class="colonnes egales"><section class="bloc"><h2>Calories</h2>${N.length ? barres(D.map(x => ({ x: court(x.d), v: vK(x.b.k), tip: `${nomJour(x.d)} : ${x.note ? fKu(x.b.k) : 'rien de noté'}` })), { but: vK(but), titre: `Calories mangées sur ${periode} jours, objectif ${fKu(but)}` }) + `<p class="legende"><i class="trait-but"></i> Objectif : ${fKu(but)}</p>` + tableau(['Jour', 'Mangé', 'Brûlé', 'Reste'], N.map(x => [nomJour(x.d), fKu(x.b.k), fKu(x.b.brule), fKu(x.b.reste)]).reverse()) : '<div class="vide"><p>Note un premier repas et la courbe commence ici.</p><a class="btn doux" href="#/journal">Ouvrir le journal</a></div>'}</section>
  <section class="bloc"><div class="b-tete"><h2>Poids</h2><button class="ajout" data-a="noterPoids" aria-label="Noter mon poids">${ic('plus')}</button></div>
    ${W.length ? courbe(W.map(d => ({ t: C.deIso(d).getTime(), v: etat.poids[d], x: C.deIso(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), tip: `${nomJour(d)} : ${nb(etat.poids[d], 1)} kg` })), { but: !C.vise(P.objectif) || P.age < 18 ? null : P.poidsCible, titre: 'Évolution du poids' }) : ''}
    <div class="tuiles"><div><b>${nb(actuel, 1)} kg</b><span>actuel</span></div><div><b>${ecart > 0 ? '+' : ecart < 0 ? '−' : ''}${nb(Math.abs(ecart), 1)} kg</b><span>depuis le début</span></div>${C.vise(P.objectif) && P.age >= 18 ? `<div><b>${nb(P.poidsCible, 1)} kg</b><span>${sem ? `visé, vers ${C.deIso(C.plusJours(t, sem * 7)).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}` : 'visé'}</span></div>` : ''}${P.age >= 18 ? `<div><b>${nb(C.imc(actuel, P.taille), 1)}</b><span>IMC</span></div>` : ''}</div>${W.length > 1 ? tableau(['Jour', 'Poids'], W.map(d => [nomJour(d), `${nb(etat.poids[d], 1)} kg`]).reverse()) : ''}</section>
  <section class="bloc"><h2>Macros, moyenne par jour</h2>${N.length ? `<div class="jauges hautes">${jauge('Glucides', moy('g'), m.g)}${jauge('Protéines', moy('p'), m.p)}${jauge('Lipides', moy('l'), m.l)}</div>` : '<p class="aide">Pas encore de données sur cette période.</p>'}</section>
  <section class="bloc"><h2>Nutriments, moyenne par jour</h2>${N.length ? `<ul class="nutri">${rep.map(([n, v, max, mini]) => { const ok = mini ? v >= max : v <= max; return `<li><span>${n}</span><b>${nb(v, 1)} g</b><small class="${ok ? 'ok' : 'attention'}">${ok ? ic('coche') : ic(mini ? 'plus' : 'moins')} ${mini ? 'au moins' : 'au plus'} ${max} g</small></li>`; }).join('')}</ul><p class="source">Repères pour un adulte (Anses, OMS). Le repère des sucres ne compte pas ceux du lait, ce chiffre si.</p>` : '<p class="aide">Pas encore de données sur cette période.</p>'}</section>
  <section class="bloc"><h2>Eau</h2>${D.some(x => x.eau) ? barres(D.map(x => ({ x: court(x.d), v: x.eau / 1000, tip: `${nomJour(x.d)} : ${nb(x.eau / 1000, 2)} L` })), { but: r.eauBut / 1000, fmt: v => nb(v, 1), classe: 'eau', titre: 'Eau bue par jour, en litres' }) + `<p class="legende"><i class="trait-but"></i> Objectif : ${nb(r.eauBut / 1000, 2)} L</p>` : '<p class="aide">Touche les verres du journal pour suivre l’eau.</p>'}</section>
  <section class="bloc"><div class="b-tete"><h2>Mesures</h2><button class="ajout" data-a="mesurer" aria-label="Ajouter des mesures">${ic('plus')}</button></div>${dm.length ? `<ul class="nutri">${MESURES.map(([id, n, u]) => { const l = dm.filter(d => etat.mesures[d][id] != null); if (!l.length) return ''; const a = etat.mesures[l[0]][id], z = etat.mesures[l.at(-1)][id], e = z - a; return `<li><span>${n}</span><b>${nb(z, 1)} ${u}</b><small>${l.length > 1 ? `${e > 0 ? '+' : e < 0 ? '−' : ''}${nb(Math.abs(e), 1)} ${u}` : nomJour(l[0])}</small></li>`; }).join('')}</ul>` : '<p class="aide">Tour de taille, hanches, bras… parfois plus parlant que la balance.</p>'}</section></div>
  <section class="bloc"><div class="b-tete"><h2>Badges</h2><b class="chiffre">${gagnes} <i>/ ${B.length}</i></b></div><ul class="badges">${B.map(([n, a, v, max, e]) => `<li class="${v >= max ? 'gagne' : ''}"><i aria-hidden="true"><span>${e}</span></i><b>${n}</b><small>${v >= max ? a : `${a} (${Math.min(v, max)}/${max})`}</small></li>`).join('')}</ul></section>`;
}
export const actions = {
  periode(el) { periode = Number(el.dataset.n); redessiner(); },
  noterPoids: () => feuillePoids(auj()),
  mesurer() {
    const d = auj(), a = etat.mesures[d] || {};
    const f = feuille('Mesures du jour', `<form>${MESURES.map(([id, n, u], i) => `${i % 2 ? '' : '<div class="duo">'}<label class="champ">${n} (${u})<input name="${id}" inputmode="decimal" value="${a[id] != null ? nb(a[id], 1) : ''}"></label>${i % 2 ? '</div>' : ''}`).join('')}<p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => {
      e.preventDefault(); const x = {}; for (const [id, n, u, min, max] of MESURES) { const v = e.target[id].value.trim(); if (!v) continue; x[id] = lireNb(v); if (!(x[id] >= min && x[id] <= max)) return void ($('.erreur', f).textContent = `${n} : entre ${min} et ${max} ${u}.`); }
      if (Object.keys(x).length) etat.mesures[d] = x; else delete etat.mesures[d]; sauver('mesures'); f.close(); redessiner(); message('Mesures enregistrées');
    };
  },
};
