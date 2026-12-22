// Écran Journal : la journée, les repas, l'eau, l'activité, le poids, les notes. Et le détail d'un repas.
import { etat, jour, lireJour, sauver, nouvelId } from './donnees.js';
import * as C from './calculs.js';
import { SPORTS } from './recettes.js';
import { emojiAliment, emojiSport, HUMEURS } from './emojis.js';
import { esc, $, $$, nb, fK, fKu, uK, lireNb, auj, nomJour, ic, message, feuille, arc, rond, jauge, quatre, tetePage } from './ui.js';
import { ouvrirAliment } from './ajout.js';
import { diamants } from './progres.js';
import { actions as actionsSante } from './sante.js';
import { redessiner, aller } from './app.js';

export const poidsJour = d => C.poidsAu(etat.poids, d, etat.profil.poidsDepart);
export const butKcal = d => etat.reglages.kcalPerso || C.besoins(etat.profil, poidsJour(d)).kcal;
export const butDate = d => C.butDuJour(butKcal(d), etat.reglages, d);
export const bilanDate = d => { const poids = poidsJour(d); return C.bilan(lireJour(d), butDate(d), { poids, compterSport: etat.reglages.compterSport, inclus: C.activiteIncluse(etat.profil, poids) }); };
export let dateVue = auj();
/** Change de jour sans empiler les pages dans l'historique. */
export const glisser = n => location.replace(`#/journal/${C.plusJours(dateVue, n)}`);

const quantite = e => (e.rapide ? 'Calories rapides' : `${e.portion && !/^\d+ (g|ml)$/.test(e.portion) ? esc(e.portion) + ' · ' : ''}${nb(e.q, 1)} ${e.u || 'g'}`);
const ligneEntree = (e, repas, date) => `<li><button type="button" class="ligne" data-a="entree" data-repas="${repas}" data-date="${date}" data-id="${esc(e.id)}"><i class="l-e" aria-hidden="true">${emojiAliment(e)}</i><span class="l-nom">${esc(e.nom)}<small>${e.marque ? esc(e.marque) + ' · ' : ''}${quantite(e)}</small></span><span class="l-k">${fKu(e.n.k * e.q / 100)}</span>${ic('droite')}</button></li>`;
const section = (id, titre, lien, texte, corps) => `<section aria-labelledby="t-${id}"><div class="s-tete"><h2 id="t-${id}">${titre}</h2>${lien ? `<button class="plus" data-a="${lien}">${texte}</button>` : ''}</div>${corps}</section>`;
const auRepas = x => `${x.id === 'collations' ? 'aux' : 'au'} ${x.nom.toLowerCase()}`;
const VERRE = '<svg viewBox="0 0 36 44" aria-hidden="true"><path class="fond" d="M4 3h28l-3.500 36a3 3 0 0 1-3 2.700h-15a3 3 0 0 1-3-2.700L4 3Z"/><path class="eau" d="M5 12c5-2.500 8 2 13 0s8-2 13 0l-2.600 26.800a3 3 0 0 1-3 2.700H10.600a3 3 0 0 1-3-2.700L5 12Z"/></svg>';

function carteEau(j, r) {
  const but = Math.max(1, Math.ceil(r.eauBut / r.verre)), pleins = Math.min(24, Math.round(j.eau / r.verre)), n = Math.min(24, Math.max(but, pleins + 1));
  const boissons = C.entreesDuJour(j).filter(e => e.u === 'ml' && !e.rapide).reduce((t, e) => t + e.q, 0);
  return `<div class="bloc eau-c"><h3>Eau</h3><button class="aide-b" data-a="eauReglage">Objectif : ${nb(r.eauBut / 1000, 2)} l</button><p class="gros">${nb(j.eau / 1000, 2)} l</p>
    <div class="verres">${Array.from({ length: n }, (_, i) => `<button data-a="verre" data-n="${i + 1}" class="${i < pleins ? 'rempli' : ''}${i + 1 === but && i < pleins ? ' vise' : ''}" aria-pressed="${i < pleins}" aria-label="Verre ${i + 1}">${VERRE}${i + 1 === but && i < pleins ? ic('coche') : i === pleins ? ic('plus') : ''}</button>`).join('')}</div>
    <p class="aide">+ Boissons notées dans tes repas : ${nb(boissons)} ml</p></div>`;
}
function cartePas(j, r, b) {
  const s = j.sante, pas = C.pasDuJour(j), rail = `<div class="rail" role="img" aria-label="${nb(pas)} pas sur ${nb(r.pasBut)}"><div style="width:${Math.min(100, pas / r.pasBut * 100).toFixed(1)}%"></div></div>`;
  if (r.montre || s) return `<div class="bloc pas-c"><i aria-hidden="true">👟</i><div><h3>Pas</h3><small>${s ? `Apple Watch${s.heure ? `, chiffres de ${s.heure}` : ''}` : 'Apple Watch : rien reçu ce jour'}</small></div><i aria-hidden="true">⌚</i>
    ${!s && j.pas ? `<div><p class="gros">${nb(j.pas)}</p>${rail}<p class="aide">Pas notés à la main.</p></div>` : ''}${s ? `<div><p class="gros">${nb(pas)}</p>${rail}<p class="aide"><b>${fKu(s.kcal)}</b> brûlées, comptées une seule fois.${r.compterSport ? ` ${b.ajout > 0 ? `<b>${fKu(b.ajout)}</b> en plus dans ton budget.` : 'C’est déjà compris dans ton objectif.'}` : ''}</p></div>` : ''}
    <div><button class="btn" data-a="majSante">Mettre à jour</button><button class="lien" data-a="santeMain">Taper les chiffres</button></div></div>`;
  return `<div class="bloc pas-c"><i aria-hidden="true">👟</i><div><h3>Pas</h3><small>${j.pas ? `Sur un objectif de ${nb(r.pasBut)}` : 'Suivi automatique'}</small></div><i aria-hidden="true">⌚</i>
    ${j.pas ? `<div><p class="gros">${nb(j.pas)}</p>${rail}</div>` : ''}<div><a class="btn" href="#/sante">Connecter</a><button class="lien" data-a="pas">Suivre les pas à la main</button></div></div>`;
}

export function rendre(date) {
  dateVue = C.dateValide(date) ? date : auj();
  const d = dateVue, j = lireJour(d) || { repas: {}, eau: 0, sports: [], pas: 0 }, r = etat.reglages, b = bilanDate(d), m = C.macrosGrammes(b.budget, r.macros), s = C.serie(etat.jours, auj());
  const sem = Math.max(1, Math.floor(C.ecartJours(C.lundi(etat.profil.debut || auj()), C.lundi(d)) / 7) + 1), jeune = etat.jeune.actif, p = poidsJour(d), tags = j.tags || (j.humeur ? [j.humeur] : []);
  return `
  <div class="compteurs"><a href="#/progres" aria-label="${nb(diamants())} diamants gagnés"><i aria-hidden="true">💎</i>${nb(diamants())}</a><a class="${s ? '' : 'eteint'}" href="#/progres" aria-label="Série : ${s} jour${s > 1 ? 's' : ''} d’affilée"><i aria-hidden="true">🔥</i>${s}</a><a href="#/progres" aria-label="Analyse">${ic('camembert', 1)}</a><button data-a="choisirDate" aria-label="Calendrier">${ic('agenda', 1)}</button></div>
  <header class="titre-jour"><h1>${nomJour(d)}</h1><button class="rond" data-a="jour" data-n="-1" aria-label="Jour précédent">${ic('gauche')}</button><button class="rond" data-a="jour" data-n="1" aria-label="Jour suivant">${ic('droite')}</button></header>
  <p class="semaine-n">Semaine ${sem}</p>
  <div class="colonnes"><div>
  ${section('resume', 'Résumé', 'details', 'Détails', `<div class="bloc bilan">
      <div class="cote"><b>${fK(b.k)}</b><span>Mangées</span></div>
      <div class="anneau">${arc(b.budget ? b.k / b.budget : 0, { trop: b.reste < 0 })}<div class="centre"><strong>${fK(Math.abs(b.reste))}</strong><span>${b.reste < 0 ? 'En trop' : 'Restantes'}</span></div></div>
      <div class="cote"><b>${fK(b.brule)}</b><span>Brûlées</span></div>
      <div class="jauges">${jauge('Glucides', b.g, m.g)}${jauge('Protéines', b.p, m.p)}${jauge('Lipides', b.l, m.l)}</div>
      ${C.estJourLeger(r, d) ? '<p class="info">Jour léger : objectif réduit à un quart.</p>' : ''}</div>`)}
  ${jeune ? `<a class="bande" href="#/jeune">${ic('jeune')}<span>Jeûne en cours</span><b data-chrono="${jeune.debut}"></b></a>` : ''}
  ${section('repas', 'Alimentation', 'menuJour', 'Plus', `<div class="bloc repas">${C.REPAS.map(x => {
    const l = j.repas[x.id] || [], k = C.somme(l).k, but = butDate(d) * r.repartition[x.id] / 100;
    return `<div class="un-repas" data-r="${x.id}"><a class="r-nom" href="#/repas/${x.id}/${d}"><span class="r-rond">${rond(but ? k / but : 0, { epais: 16 })}<i aria-hidden="true">${x.emoji}</i></span><span class="r-txt"><h3>${x.nom} ${ic('fleche')}</h3><span>${fK(k)} / ${fKu(but)}</span>${l.length ? `<small>${l.map(e => esc(e.nom)).join(', ')}</small>` : ''}</span></a><a class="ajout" href="#/ajout/${x.id}/${d}" aria-label="Ajouter ${auRepas(x)}">${ic('plus')}</a></div>`;
  }).join('')}</div>`)}
  </div><div>
  ${section('eau', 'Suivi de la consommation d’eau', '', '', carteEau(j, r))}
  ${section('sport', 'Activité physique', 'menuActivite', 'Plus', `${cartePas(j, r, b)}
    <div class="tuiles-a"><button data-a="sport" aria-label="Ajouter une activité"><i>${ic('plus')}</i>Ajouter</button>${(j.sports || []).map(x => `<button data-a="sport" data-id="${esc(x.id)}" aria-label="${esc(x.nom)}, ${fKu(x.kcal)}"><i aria-hidden="true">${emojiSport(x.nom)}</i>${fKu(x.kcal)}${j.sante && x.montre !== false ? '<small>déjà dans la montre</small>' : ''}</button>`).join('')}</div>`)}
  ${section('poids', 'Valeurs corporelles', 'mesurer', 'Plus', `<div class="bloc poids-c"><button class="ajout trait" data-a="poidsPas" data-n="-0.1" aria-label="Moins 100 grammes">${ic('moins')}</button><div><h3>Poids</h3><small>${C.vise(etat.profil.objectif) && etat.profil.age >= 18 ? `Objectif : ${nb(etat.profil.poidsCible, 1)} kg` : etat.poids[d] ? 'Noté ce jour' : 'Dernier poids connu'}</small><button class="gros" data-a="poids">${nb(p, 1)} kg</button></div><button class="ajout trait" data-a="poidsPas" data-n="0.1" aria-label="Plus 100 grammes">${ic('plus')}</button></div>`)}
  ${section('notes', 'Notes', 'note', j.note || tags.length ? 'Modifier' : 'Ajouter', `<button class="bloc note-c" data-a="note">${tags.length ? `<span class="puces">${tags.map(t => HUMEURS.find(h => h[0] === t)).filter(Boolean).map(h => `<span class="puce">${h[1]} ${h[2]}</span>`).join('')}</span>` : ''}${j.note ? `<p>${esc(j.note)}</p>` : tags.length ? '' : '<span class="aide">Comment s’est passée ta journée ?</span>'}</button>`)}
  </div></div>`;
}

/** Détail d'un repas : ses quatre chiffres et ses aliments. */
export function rendreRepas(repas, date) {
  const x = C.REPAS.find(r => r.id === repas) || C.REPAS[1], d = dateVue = C.dateValide(date) ? date : auj(), l = lireJour(d)?.repas[x.id] || [], k = C.somme(l);
  return `${tetePage(nomJour(d), `#/journal/${d}`, `<button class="rond" data-a="menuRepas" data-repas="${x.id}" aria-label="Options du repas">${ic('trois')}</button>`)}
  <h2 class="pastille"><span aria-hidden="true">${x.emoji}</span> ${x.nom}</h2><p class="plat-e" aria-hidden="true">${l.length ? [...l].sort((a, b) => b.n.k * b.q - a.n.k * a.q).slice(0, 3).map(emojiAliment).filter((e, i, t) => t.indexOf(e) === i).join('') : x.emoji}</p>
  <div class="bloc">${quatre(k)}${l.length ? `<ul class="lignes">${l.map(e => ligneEntree(e, x.id, d)).join('')}</ul>` : '<div class="vide"><p>Rien de noté pour ce repas.</p></div>'}</div>
  <a class="btn large" href="#/ajout/${x.id}/${d}">${ic('plus')} Ajouter</a>`;
}

const enregistrer = d => { sauver('jours', d); redessiner(); };
export function ajouterEntrees(repas, date, entrees, texte) {
  const l = jour(date).repas[repas], neuves = entrees.map(e => ({ ...structuredClone(e), id: nouvelId() })), ids = new Set(neuves.map(e => e.id));
  l.push(...neuves); enregistrer(date);
  message(texte || (neuves.length > 1 ? `${neuves.length} aliments ajoutés` : `${neuves[0].nom} ajouté`), () => { const j = jour(date); j.repas[repas] = j.repas[repas].filter(e => !ids.has(e.id)); enregistrer(date); });
}
function retirer(repas, date, id) {
  const l = jour(date).repas[repas], i = l.findIndex(e => e.id === id); if (i < 0) return;
  const [e] = l.splice(i, 1); enregistrer(date);
  message(`${e.nom} retiré`, () => { jour(date).repas[repas].splice(i, 0, e); enregistrer(date); });
}

export const actions = {
  jour: el => glisser(Number(el.dataset.n)),
  choisirDate() {
    const f = feuille('Calendrier', '<div data-cal></div><button class="btn doux large" data-auj>Aujourd’hui</button>'), z = $('[data-cal]', f); let m = C.deIso(dateVue); m = new Date(m.getFullYear(), m.getMonth(), 1);
    const dessiner = () => {
      const vides = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), t = auj();
      z.innerHTML = `<div class="mois-t"><button class="rond" data-m="-1" aria-label="Mois précédent">${ic('gauche')}</button><b aria-live="polite">${m.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</b><button class="rond" data-m="1" aria-label="Mois suivant">${ic('droite')}</button></div><div class="mois">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(vides)}${Array.from({ length: n }, (_, i) => { const d = C.isoJour(new Date(m.getFullYear(), m.getMonth(), i + 1)), note = C.entreesDuJour(lireJour(d)).length; return `<button data-d="${d}" class="${note ? 'note' : ''}" aria-pressed="${d === dateVue}" ${d === t ? 'aria-current="date"' : ''} aria-label="${C.deIso(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}${note ? ', noté' : ''}">${i + 1}</button>`; }).join('')}</div>`;
    };
    z.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { m = new Date(m.getFullYear(), m.getMonth() + Number(b.dataset.m), 1); dessiner(); $(`[data-m="${b.dataset.m}"]`, z).focus(); } else { f.close(); aller(`#/journal/${b.dataset.d}`); } };
    $('[data-auj]', f).onclick = () => { f.close(); aller('#/journal'); }; dessiner();
  },
  details() {
    const d = dateVue, b = bilanDate(d), j = lireJour(d), r = etat.reglages, m = C.macrosGrammes(b.budget, r.macros), s = j?.sante;
    const L = [['Objectif du jour', butDate(d)], ...(b.mouvement ? [[s ? '⌚ Mouvement vu par la montre' : '👟 Pas', b.mouvement, '+']] : []), ...(b.mouvement && r.compterSport ? [['dont déjà compris dans l’objectif', b.deja, '−']] : []), ...(b.seances ? [[s ? '🏅 Activités sans la montre' : '🏅 Activités', b.seances, '+']] : []), ['🍽️ Mangées', b.k, '−']];
    const f = feuille('Détails', `<h3>Calories</h3><div class="bloc"><table class="valeurs"><tbody>${L.map(([n, v, g = '']) => `<tr class="${n.startsWith('dont') ? 'dont' : ''}"><th scope="row">${n}</th><td>${g} ${fK(v)}</td></tr>`).join('')}<tr class="fort"><th scope="row">${b.reste < 0 ? 'En trop' : 'Restantes'}</th><td>${fKu(Math.abs(b.reste))}</td></tr></tbody></table>${r.compterSport ? '' : '<p class="aide">Les calories brûlées ne s’ajoutent pas à ton budget (réglage).</p>'}${s ? '<p class="aide">La montre remplace les pas et les activités qu’elle a déjà vues : rien n’est additionné deux fois.</p>' : ''}</div>
      <h3>Nutriments</h3><div class="bloc"><div class="jauges hautes">${jauge('Glucides', b.g, m.g)}${jauge('Protéines', b.p, m.p)}${jauge('Lipides', b.l, m.l)}</div><table class="valeurs" style="margin-top:14px"><tbody>${[['Fibres', b.f, 1], ['Sucres', b.s, 1], ['Acides gras saturés', b.sa, 1], ['Sel', b.se, 2]].map(([n, v, k]) => `<tr><th scope="row">${n}</th><td>${nb(v, k)} g</td></tr>`).join('')}</tbody></table></div><button class="btn doux large" data-a="partagerJour">${ic('partage')} Partager ma journée</button>`, { classe: 'plein' });
    return f;
  },
  menuJour() {
    const d = dateVue, h = C.plusJours(d, -1), hier = C.entreesDuJour(lireJour(h));
    const f = feuille('Alimentation', `<div class="menu"><button data-m="hier" ${hier.length ? '' : 'disabled'}>${ic('copie')} Reprendre tous les repas de la veille${hier.length ? ` (${fKu(C.somme(hier).k)})` : ''}</button><button data-a="repartition">${ic('camembert')} Répartir les calories entre les repas</button><button data-m="recettes">${ic('recettes')} Chercher une recette</button></div>`);
    f.onclick = e => {
      const b = e.target.closest('.menu button'); if (!b) return; f.close(); const m = b.dataset.m;
      if (m === 'recettes') aller('#/recettes');
      if (m === 'hier') { const x = jour(d), avant = structuredClone(x.repas); for (const r of C.REPAS) x.repas[r.id].push(...structuredClone(lireJour(h).repas[r.id] || []).map(y => ({ ...y, id: nouvelId() }))); enregistrer(d); message('Repas de la veille repris', () => { jour(d).repas = avant; enregistrer(d); }); }
    };
  },
  menuActivite() {
    const f = feuille('Activité physique', `<div class="menu"><button data-m="sante">⌚ Apple Watch</button><button data-a="pas">${ic('crayon')} Noter les pas à la main</button><button data-a="pasReglage">${ic('coche')} Objectif de pas</button><button data-a="sport">${ic('plus')} Ajouter une activité</button></div>`);
    f.onclick = e => { const b = e.target.closest('.menu button'); if (!b) return; f.close(); if (b.dataset.m) aller('#/sante'); };
  },
  entree(el) {
    const { repas, date, id } = el.dataset, e = lireJour(date)?.repas[repas].find(x => x.id === id); if (!e) return;
    ouvrirAliment(e, { repas, date, entree: e, supprimer: () => retirer(repas, date, id) });
  },
  verre(el) { const j = jour(dateVue), n = Number(el.dataset.n), v = etat.reglages.verre; j.eau = Math.round(j.eau / v) === n ? (n - 1) * v : n * v; enregistrer(dateVue); },
  menuRepas(el) {
    const repas = el.dataset.repas, d = dateVue, l = lireJour(d)?.repas[repas] || [], hier = lireJour(C.plusJours(d, -1))?.repas[repas] || [], nom = C.REPAS.find(r => r.id === repas).nom;
    const f = feuille(nom, `<div class="menu"><button data-m="hier" ${hier.length ? '' : 'disabled'}>${ic('copie')} Reprendre celui de la veille${hier.length ? ` (${fKu(C.somme(hier).k)})` : ''}</button><button data-m="modele" ${l.length ? '' : 'disabled'}>${ic('etoile')} Enregistrer comme repas type</button><button data-m="vider" ${l.length ? '' : 'disabled'}>${ic('corbeille')} Vider ce repas</button></div>`);
    f.onclick = e => {
      const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return; f.close();
      if (m === 'hier') ajouterEntrees(repas, d, hier, 'Repas de la veille repris');
      if (m === 'vider') { const avant = [...l]; jour(d).repas[repas] = []; enregistrer(d); message(`${nom} vidé`, () => { jour(d).repas[repas] = avant; enregistrer(d); }); }
      if (m === 'modele') {
        const g = feuille('Repas type', `<form><label class="champ">Nom du repas<input name="n" maxlength="50" required placeholder="Mon ${nom.toLowerCase()} habituel"></label><button class="btn large">Enregistrer</button></form>`);
        $('form', g).onsubmit = ev => { ev.preventDefault(); const n = ev.target.n.value.trim(); if (!n) return; etat.modeles.unshift({ id: nouvelId(), nom: n, entrees: structuredClone(l) }); sauver('modeles'); g.close(); message('Repas type enregistré'); };
      }
    };
  },
  sport(el) {
    const d = dateVue, deja = lireJour(d)?.sports.find(x => x.id === el.dataset.id), p = poidsJour(d);
    const f = feuille(deja ? 'Modifier l’activité' : 'Ajouter une activité', `<form><label class="champ">Activité<select name="s">${SPORTS.map(s => `<option value="${s.id}" ${deja?.sport === s.id ? 'selected' : ''}>${s.nom}</option>`).join('')}<option value="autre" ${deja?.sport === 'autre' ? 'selected' : ''}>Autre (je connais les calories)</option></select></label>
      <label class="champ" data-autre hidden>Nom<input name="n" maxlength="50" value="${deja?.sport === 'autre' ? esc(deja.nom) : ''}"></label>
      <div class="duo"><label class="champ">Durée (min)<input name="m" inputmode="numeric" value="${deja?.min || 30}" required></label><label class="champ">Brûlé (kcal)<input name="k" inputmode="numeric" value="${deja?.kcal ?? ''}"></label></div><p class="aide">Estimation pour ${nb(p, 1)} kg, en plus de ce que le corps dépense au repos. Tu peux corriger le chiffre.</p>${etat.reglages.montre ? `<label class="coche"><input type="checkbox" name="w" ${deja?.montre === false ? '' : 'checked'}><span>J’avais ma montre : ne pas la compter une deuxième fois</span></label>` : ''}<p class="erreur" role="alert"></p>
      <div class="duo">${deja ? '<button type="button" class="btn doux" data-sup>Supprimer</button>' : ''}<button class="btn">${deja ? 'Enregistrer' : 'Ajouter'}</button></div></form>`);
    const F = $('form', f), maj = () => { const s = SPORTS.find(x => x.id === F.s.value), m = lireNb(F.m.value); $('[data-autre]', F).hidden = !!s; if (s && m > 0) F.k.value = C.kcalSport(s.met, m, p); };
    F.s.onchange = maj; F.m.oninput = maj; if (!deja) maj(); else $('[data-autre]', F).hidden = deja.sport !== 'autre';
    F.onsubmit = e => {
      e.preventDefault(); const m = lireNb(F.m.value), k = lireNb(F.k.value), s = SPORTS.find(x => x.id === F.s.value);
      if (!(m >= 1 && m <= 1440)) return void ($('.erreur', F).textContent = 'La durée doit être entre 1 et 1440 minutes.');
      if (!(k >= 0 && k <= 8000)) return void ($('.erreur', F).textContent = 'Indique les calories brûlées (0 à 8000).');
      const j = jour(d), x = { id: deja?.id || nouvelId(), sport: s?.id || 'autre', nom: s?.nom || F.n.value.trim() || 'Activité', min: m, kcal: Math.round(k), ...(F.w ? { montre: F.w.checked } : {}) };
      if (deja) j.sports[j.sports.indexOf(deja)] = x; else j.sports.push(x);
      f.close(); enregistrer(d);
    };
    if (deja) $('[data-sup]', F).onclick = () => { const j = jour(d); j.sports = j.sports.filter(x => x !== deja); f.close(); enregistrer(d); };
  },
  pas() {
    if (lireJour(dateVue)?.sante) return actionsSante.santeMain(); // la montre a déjà donné les pas de ce jour
    const d = dateVue, f = feuille('Pas du jour', `<form><label class="champ">Nombre de pas<input name="p" inputmode="numeric" value="${lireJour(d)?.pas || ''}" placeholder="8000"></label><p class="aide">À recopier depuis ton téléphone. Les premiers pas de la journée sont déjà compris dans ton objectif. Ne note pas en plus la marche dans tes activités, sinon elle compte deux fois.</p><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const v = e.target.p.value.trim() ? lireNb(e.target.p.value.replace(/\s/g, '')) : 0; if (!(v >= 0 && v <= 100000)) return void ($('.erreur', f).textContent = 'Entre un nombre de pas entre 0 et 100 000.'); jour(d).pas = Math.round(v); f.close(); enregistrer(d); };
  },
  poids() { feuillePoids(dateVue); },
  poidsPas(el) { const d = dateVue; if (d > auj()) return message('Ce jour n’est pas encore arrivé'); etat.poids[d] = Math.round(Math.min(400, Math.max(25, poidsJour(d) + Number(el.dataset.n))) * 10) / 10; sauver('poids'); redessiner(); $(`[data-a=poidsPas][data-n="${el.dataset.n}"]`)?.focus({ preventScroll: true }); },
  note() {
    const d = dateVue, j = lireJour(d) || {}, tags = j.tags || (j.humeur ? [j.humeur] : []);
    const f = feuille('Notes', `<form><label class="champ">${nomJour(d, true)}<textarea name="n" rows="6" maxlength="512" placeholder="Ajoute tes notes ici…">${esc(j.note)}</textarea></label><p class="aide compte-c"></p><fieldset class="puces" aria-label="Étiquettes">${HUMEURS.map(([id, e, n]) => `<label><input type="checkbox" name="t" value="${id}" ${tags.includes(id) ? 'checked' : ''}><span>${e} ${n}</span></label>`).join('')}</fieldset><button class="btn large" style="margin-top:20px">Enregistrer</button></form>`, { classe: 'plein' });
    const F = $('form', f), maj = () => { $('.compte-c', F).textContent = `${F.n.value.length}/512`; }; F.n.oninput = maj; maj();
    F.onsubmit = e => { e.preventDefault(); const x = jour(d); x.note = F.n.value.trim(); x.tags = $$('[name=t]:checked', F).map(t => t.value); x.humeur = ''; f.close(); enregistrer(d); };
  },
  async partagerJour() {
    const d = dateVue, b = bilanDate(d), t = `${nomJour(d, true)} sur Radis\n${fKu(b.k)} mangées, ${fKu(b.brule)} brûlées\nGlucides ${nb(b.g)} g, protéines ${nb(b.p)} g, lipides ${nb(b.l)} g\nEau ${nb((lireJour(d)?.eau || 0) / 1000, 2)} L`;
    try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); message('Résumé copié : colle-le où tu veux'); } } catch (e) { if (e.name !== 'AbortError') message('Partage impossible sur cet appareil'); }
  },
};

export function feuillePoids(date) {
  const d = date, v = poidsJour(d);
  const f = feuille('Poids', `<form><label class="champ">Date<input type="date" name="d" value="${d}" max="${auj()}" required></label><div class="pas-a-pas"><button type="button" class="rond" data-p="-0.1" aria-label="Moins 100 grammes">${ic('moins')}</button><label><input name="p" inputmode="decimal" value="${nb(v, 1)}" aria-label="Poids en kilos"><span>kg</span></label><button type="button" class="rond" data-p="0.1" aria-label="Plus 100 grammes">${ic('plus')}</button></div><p class="erreur" role="alert"></p><div class="duo">${etat.poids[d] ? '<button type="button" class="btn doux" data-sup>Effacer</button>' : ''}<button class="btn">Enregistrer</button></div></form>`);
  const F = $('form', f);
  $$('[data-p]', F).forEach(b => { b.onclick = () => { F.p.value = nb(Math.max(0, (lireNb(F.p.value) || v) + Number(b.dataset.p)), 1); }; });
  F.onsubmit = e => { e.preventDefault(); const p = lireNb(F.p.value), j = F.d.value; if (!(p >= 25 && p <= 400)) return void ($('.erreur', F).textContent = 'Le poids doit être entre 25 et 400 kg.'); if (!C.dateValide(j) || j > auj()) return void ($('.erreur', F).textContent = 'Choisis une date passée ou aujourd’hui.'); etat.poids[j] = Math.round(p * 10) / 10; sauver('poids'); f.close(); redessiner(); message('Poids enregistré'); };
  if (etat.poids[d]) $('[data-sup]', F).onclick = () => { delete etat.poids[d]; sauver('poids'); f.close(); redessiner(); };
}
