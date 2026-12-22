// Réglages (profil, objectifs, affichage, rappels, sauvegarde) et questionnaire de départ.
import { etat, sauver, exporter, importer, vider } from './donnees.js';
import * as C from './calculs.js';
import { $, $$, nb, fK, fKu, uK, lireNb, auj, ic, message, feuille, confirmer, telecharger, arc, tetePage } from './ui.js';
import { butKcal, poidsJour } from './journal.js';
import { redessiner, aller, theme } from './app.js';
import { connecte, toutRetirer } from './nuage.js';

/** Objectifs : [nom court, réponse du questionnaire]. */
export const OBJ = { perdre: ['Perdre du poids'], maintenir: ['Manger sainement', 'Manger plus sainement sans perdre de poids'], prendre: ['Prendre du poids'], muscle: ['Prendre du muscle'], autre: ['Autre'] };
const IMC_MIN = 18.5;
/** Vérifie un profil complet. Renvoie un message d'erreur ou ''. */
export function erreurProfil(p, poids) {
  if (!OBJ[p.objectif]) return 'Choisis un objectif.';
  if (!['h', 'f', 'x'].includes(p.sexe)) return 'Choisis une réponse pour le calcul.';
  if (!(p.age >= 13 && p.age <= 110)) return p.age < 13 ? 'Radis est fait à partir de 13 ans.' : 'L’âge doit être entre 13 et 110 ans.';
  if (!(p.taille >= 120 && p.taille <= 230)) return 'La taille doit être entre 120 et 230 cm.';
  if (!(poids >= 30 && poids <= 350)) return 'Le poids doit être entre 30 et 350 kg.';
  if (!C.vise(p.objectif) || p.age < 18) return '';
  if (!(p.poidsCible >= 30 && p.poidsCible <= 350)) return 'Le poids visé doit être entre 30 et 350 kg.';
  const min = Math.ceil(IMC_MIN * (p.taille / 100) ** 2 * 10) / 10;
  if (p.objectif === 'perdre') { if (poids <= min) return `À ta taille, descendre sous ${nb(poids, 1)} kg n’est pas conseillé. Choisis « Manger plus sainement ».`; if (p.poidsCible >= poids) return 'Pour perdre du poids, vise un poids plus bas que ton poids actuel.'; if (p.poidsCible < min) return `Pour ta taille, vise au moins ${nb(min, 1)} kg.`; }
  if (p.objectif !== 'perdre' && p.poidsCible <= poids) return 'Pour cet objectif, vise un poids plus haut que ton poids actuel.';
  return '';
}
const radio = (nom, liste, choisi) => liste.map(([v, t, a]) => `<label class="option"><input type="radio" name="${nom}" value="${v}" ${String(choisi) === String(v) ? 'checked' : ''}><span><b>${t}</b>${a ? `<small>${a}</small>` : ''}</span></label>`).join('');
const RYTHME = [[0.25, 'Tranquille', '250 g par semaine'], [0.5, 'Régulier', '500 g par semaine'], [0.75, 'Soutenu', '750 g par semaine']];

// ---------- questionnaire de départ ----------
let q = { etape: 0, p: { rythme: 0.5 }, poids: '' };
const etapes = () => ['objectif', 'sexe', 'age', 'taille', 'poids', ...(C.vise(q.p.objectif) && !(q.p.age < 18) ? ['cible', 'rythme'] : []), 'activite', 'plan'];
const enorme = (nom, label, unite, v, mode = 'decimal') => `<label class="enorme"><input name="${nom}" inputmode="${mode}" value="${v}" aria-label="${label}" autocomplete="off" required><span>${unite}</span></label>`;
/** Trajet prévu entre le poids de départ et le poids visé. */
function trajet(a, b, fin) {
  const y0 = a > b ? 26 : 96, y1 = a > b ? 96 : 26;
  return `<svg class="graphe" viewBox="0 0 340 140" width="340" height="140" role="img" aria-label="De ${nb(a, 1)} à ${nb(b, 1)} kg"><line class="grille" x1="0" x2="340" y1="116" y2="116"/><path class="trait" style="stroke:var(--accent);stroke-width:4" d="M34 ${y0}C120 ${y0} 170 ${y1} 300 ${y1}"/><circle class="point" style="fill:var(--accent)" cx="34" cy="${y0}" r="7"/><circle class="point" style="fill:var(--accent)" cx="300" cy="${y1}" r="7"/><text x="34" y="${y0 - 12}" text-anchor="middle">${nb(a, 1)} kg</text><text x="300" y="${y1 - 12}" text-anchor="middle">${nb(b, 1)} kg</text><text x="10" y="134">Aujourd’hui</text><text x="336" y="134" text-anchor="end">${fin}</text></svg>`;
}
export function rendreDepart() {
  const E = etapes(), e = E[q.etape], p = q.p; let h = '';
  if (e === 'objectif') h = `<h1>Quel est ton objectif principal ?</h1><p>Gratuit et sans pub.</p>${radio('objectif', Object.entries(OBJ).map(([v, t]) => [v, t[1] || t[0]]), p.objectif)}`;
  if (e === 'sexe') h = `<h1>Quel est ton sexe ?</h1><p>Le corps ne dépense pas la même énergie.</p>${radio('sexe', [['f', 'Femme'], ['h', 'Homme'], ['x', 'Je préfère une moyenne']], p.sexe)}`;
  if (e === 'age') h = `<h1>Quel âge as-tu ?</h1><p>Il sert à calculer tes besoins.</p>${enorme('age', 'Âge', 'ans', p.age || '', 'numeric')}`;
  if (e === 'taille') h = `<h1>Combien mesures-tu ?</h1><p>Tes réponses restent sur ton appareil.</p>${enorme('taille', 'Taille (cm)', 'cm', p.taille || '', 'numeric')}`;
  if (e === 'poids') h = `<h1>Quel est ton poids actuel ?</h1><p>Une estimation suffit pour commencer.</p>${enorme('poids', 'Poids (kg)', 'kg', q.poids ? nb(q.poids, 1) : '')}`;
  if (e === 'cible') h = `<h1>Quel poids veux-tu atteindre ?</h1><p>Aujourd’hui, tu pèses ${nb(q.poids, 1)} kg.</p>${enorme('poidsCible', 'Poids visé (kg)', 'kg', p.poidsCible ? nb(p.poidsCible, 1) : '')}`;
  if (e === 'rythme') h = `<h1>À quel rythme ?</h1><p>Plus c’est doux, plus c’est facile à tenir.</p>${radio('rythme', RYTHME, p.rythme)}`;
  if (e === 'activite') h = `<h1>Comment se passent tes journées ?</h1><p>Sans compter le sport : il se note dans le journal ou vient de ta montre.</p>${radio('activite', C.NIVEAUX.map(n => [n.id, n.nom, n.aide]), p.activite)}`;
  if (e === 'plan') {
    const b = C.besoins(p, q.poids), m = C.macrosGrammes(b.kcal, macrosDe(p)), s = C.semainesRestantes(p, q.poids), fin = s && C.deIso(C.plusJours(auj(), s * 7));
    h = `<div class="plan">${s ? `<h1>Objectif : <em>${nb(p.poidsCible, 1)} kg</em> vers le <em>${fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</em></h1>${trajet(q.poids, p.poidsCible, fin.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }))}` : '<h1>Ton plan est prêt</h1>'}<p>${b.mineur && C.vise(p.objectif) ? 'Avant 18 ans, Radis vise l’équilibre et ne propose pas de régime : ton corps grandit encore. Pour changer de poids, vois ça avec ton médecin.' : s ? '' : 'De quoi garder ton équilibre actuel.'}${b.limite ? 'L’objectif s’arrête à un minimum raisonnable, donc le rythme sera un peu plus lent.' : ''}</p>
    <div class="anneau">${arc(1)}<div class="centre"><strong>${fK(b.kcal)}</strong><span>${uK()} par jour</span></div></div><div class="tuiles"><div><b>${m.g} g</b><span>glucides</span></div><div><b>${m.p} g</b><span>protéines</span></div><div><b>${m.l} g</b><span>lipides</span></div></div><p class="aide">C’est une estimation, pas un avis médical. Si tu es enceinte, malade ou suivi·e pour ton alimentation, demande à un professionnel.</p></div>`;
  }
  return `<form class="depart" data-f="depart" novalidate><div class="d-tete">${q.etape ? `<button type="button" class="rond" data-a="departRetour" aria-label="Question précédente">${ic('retour')}</button>` : '<span></span>'}<div class="avance" role="progressbar" aria-label="Étape" aria-valuemin="1" aria-valuemax="${E.length}" aria-valuenow="${q.etape + 1}"><i style="width:${(q.etape + 1) / E.length * 100}%"></i></div></div><div class="d-corps">${h}</div><p class="erreur" role="alert"></p><button class="btn large">${e === 'plan' ? 'Ouvrir mon journal' : 'Suivant'}</button>${e === 'objectif' ? '<button type="button" class="lien" data-a="dejaCompte">J’ai déjà un compte</button><label class="lien discret">J’ai déjà une sauvegarde<input type="file" accept=".json,application/json" data-import class="cache"></label>' : ''}</form>`;
}
const macrosDe = p => (p.objectif === 'muscle' && !(p.age < 18) ? { g: 45, p: 25, l: 30 } : etat.reglages.macros);
const formDepart = async F => {
  const E = etapes(), e = E[q.etape], p = q.p, err = t => { $('.erreur', F).textContent = t; }, v = Object.fromEntries(new FormData(F));
  if (e === 'objectif') { if (!v.objectif) return err('Choisis un objectif.'); p.objectif = v.objectif; }
  if (e === 'sexe') { if (!v.sexe) return err('Choisis une réponse pour le calcul.'); p.sexe = v.sexe; }
  if (e === 'age') { p.age = Math.floor(lireNb(v.age)); if (!(p.age >= 13 && p.age <= 110)) return err(p.age < 13 ? 'Radis est fait à partir de 13 ans.' : 'L’âge doit être entre 13 et 110 ans.'); }
  if (e === 'taille') { p.taille = lireNb(v.taille); if (!(p.taille >= 120 && p.taille <= 230)) return err('La taille doit être entre 120 et 230 cm.'); }
  if (e === 'poids') { q.poids = lireNb(v.poids); const x = erreurProfil({ ...p, objectif: 'maintenir' }, q.poids); if (x) return err(x); if (p.objectif === 'perdre' && p.age >= 18 && C.imc(q.poids, p.taille) <= IMC_MIN) { p.objectif = 'maintenir'; message('À ta taille, perdre du poids n’est pas conseillé : Radis garde ton poids actuel.'); } }
  if (e === 'cible') { p.poidsCible = lireNb(v.poidsCible); const x = erreurProfil(p, q.poids); if (x) return err(x); if (p.objectif === 'muscle') p.rythme = 0.25; }
  if (e === 'rythme') p.rythme = Number(v.rythme) || 0.5;
  if (e === 'activite') { if (!v.activite) return err('Choisis ce qui te ressemble le plus.'); p.activite = v.activite; }
  if (e !== 'plan') { q.etape++; redessiner(); $('.enorme input')?.focus({ preventScroll: true }); return; }
  etat.reglages.macros = macrosDe(p); etat.profil = { ...p, poidsCible: p.poidsCible || q.poids, poidsDepart: q.poids, debut: auj() }; etat.poids[auj()] = q.poids;
  await sauver('reglages'); await sauver('profil'); await sauver('poids'); navigator.storage?.persist?.(); q = { etape: 0, p: { rythme: 0.5 }, poids: '' }; aller('#/journal'); redessiner();
};

// ---------- écran Réglages ----------
const rang = (a, t, v) => `<li><button class="ligne" data-a="${a}"><span class="l-nom">${t}</span><span class="l-k long">${v}</span>${ic('droite')}</button></li>`;
const inter = (id, t, v, aide = '') => `<li><label class="ligne"><span class="l-nom">${t}${aide ? `<small>${aide}</small>` : ''}</span><input type="checkbox" class="inter" data-reglage="${id}" ${v ? 'checked' : ''}></label></li>`;
export function rendre() {
  const p = etat.profil, r = etat.reglages;
  return `${tetePage('Réglages', '#/profil')}<div class="colonnes egales">
  <section class="bloc"><h2>Objectif</h2><ul class="lignes"><li><a class="ligne" href="#/sante"><span class="l-nom">Apple Watch</span><span class="l-k long">${r.montre ? 'Branchée' : 'Pas branchée'}</span>${ic('droite')}</a></li>${rang('profil', 'Profil', OBJ[p.objectif][0])}${rang('kcal', 'Calories par jour', `${fKu(butKcal(auj()))}${r.kcalPerso ? ' (choisi)' : ''}`)}${rang('macros', 'Macros', `${r.macros.g} / ${r.macros.p} / ${r.macros.l} %`)}${rang('repartition', 'Répartition des repas', C.REPAS.map(x => r.repartition[x.id]).join(' / ') + ' %')}${rang('eauReglage', 'Eau', `${nb(r.eauBut / 1000, 2)} L, verre de ${r.verre} ml`)}${rang('pasReglage', 'Pas par jour', nb(r.pasBut))}${inter('compterSport', 'Ajouter les calories brûlées', r.compterSport, 'Elles agrandissent ton budget du jour')}</ul></section>
  <section class="bloc"><h2>Affichage</h2><div class="segment" role="group" aria-label="Thème">${[['auto', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(([v, t]) => `<button data-a="theme" data-v="${v}" aria-pressed="${r.theme === v}">${t}</button>`).join('')}</div><div class="segment" role="group" aria-label="Unité d’énergie">${['kcal', 'kJ'].map(v => `<button data-a="unite" data-v="${v}" aria-pressed="${r.unite === v}">${v}</button>`).join('')}</div><ul class="lignes">${inter('animations', 'Animations', r.animations)}</ul></section>
  <section class="bloc"><h2>Rappels</h2><p class="aide">Radis crée un fichier de rappels quotidiens pour l’agenda de ton téléphone. Ils sonnent même quand l’appli est fermée.</p><button class="btn doux large" data-a="rappels">${ic('calendrier')} Choisir mes rappels</button></section>
  <section class="bloc"><h2>Mes données</h2><p class="aide">${connecte() ? 'Tes données sont dans ton compte. Tu peux aussi en garder un fichier.' : 'Sans compte, tout est sur cet appareil seulement. Connecte-toi (Profil, Mon compte) pour les retrouver partout.'}</p><div class="duo"><button class="btn doux" data-a="exporter">Sauvegarder</button><label class="btn doux">Restaurer<input type="file" accept=".json,application/json" data-import class="cache"></label></div><button class="lien danger" data-a="toutEffacer">Tout effacer</button></section>
  <section class="bloc texte"><h2>À propos</h2><p>Radis est gratuit et sans pub. Le compte est facultatif : il sert à retrouver tes données partout. Les produits de marque viennent d’<a href="https://fr.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a>, base libre sous licence ODbL : seuls les mots cherchés et les codes scannés leur sont envoyés. Avec un compte, tes données sont gardées chez Google (Firebase), en Europe. Les autres valeurs sont des moyennes.</p><p>Radis donne des repères, pas un avis médical.</p></section></div>`;
}
export function apres() {
  $$('[data-reglage]').forEach(b => { b.onchange = () => { etat.reglages[b.dataset.reglage] = b.checked; sauver('reglages'); theme(); }; });
  $$('[data-import]').forEach(b => { b.onchange = async () => {
    const x = b.files[0]; b.value = ''; if (!x) return; const t = await x.text();
    if (etat.profil && !await confirmer('Remplacer mes données ?', 'La sauvegarde prendra la place de tout ce qui est sur cet appareil.', 'Remplacer')) return;
    try { await importer(t); theme(); aller('#/journal'); redessiner(); message('Sauvegarde restaurée'); } catch (e) { message(e.message); }
  }; });
}
/** Feuille avec plusieurs pourcentages qui doivent faire 100. */
function pourcents(titre, aide, L, valeurs, fini) {
  const f = feuille(titre, `<form><p class="aide">${aide}</p>${L.map(([id, n]) => `<label class="champ pc">${n}<input name="${id}" inputmode="numeric" value="${valeurs[id]}"><span>%</span></label>`).join('')}<p class="total" aria-live="polite"></p><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`), F = $('form', f);
  const lire = () => Object.fromEntries(L.map(([id]) => [id, lireNb(F[id].value)])), t = () => Object.values(lire()).reduce((a, b) => a + b, 0), maj = () => { const x = t(); $('.total', F).textContent = Number.isNaN(x) ? '' : `Total : ${nb(x)} %`; };
  F.oninput = maj; maj();
  F.onsubmit = e => { e.preventDefault(); const v = lire(); if (Object.values(v).some(x => !(x >= 0 && x <= 100) || x % 1)) return void ($('.erreur', F).textContent = 'Mets des nombres entiers entre 0 et 100.'); if (t() !== 100) return void ($('.erreur', F).textContent = `Le total doit faire 100 % (il fait ${nb(t())} %).`); f.close(); fini(v); sauver('reglages'); redessiner(); };
}
const unSeul = (titre, aide, champs, fini) => { const f = feuille(titre, `<form>${aide ? `<p class="aide">${aide}</p>` : ''}${champs.map(([n, t, v]) => `<label class="champ">${t}<input name="${n}" inputmode="decimal" value="${v}"></label>`).join('')}<p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`), F = $('form', f); F.onsubmit = e => { e.preventDefault(); const x = fini(Object.fromEntries(champs.map(([n]) => [n, F[n].value.trim() ? lireNb(F[n].value) : null]))); if (x) return void ($('.erreur', F).textContent = x); sauver('reglages'); f.close(); redessiner(); }; };

export const actions = {
  departRetour() { q.etape = Math.max(0, q.etape - 1); redessiner(); },
  profil() {
    const p = etat.profil, w = poidsJour(auj());
    const f = feuille('Profil', `<form><label class="champ">Objectif<select name="objectif">${Object.entries(OBJ).map(([v, t]) => `<option value="${v}" ${p.objectif === v ? 'selected' : ''}>${t[0]}</option>`).join('')}</select></label><div class="duo"><label class="champ">Sexe (calcul)<select name="sexe">${[['f', 'Femme'], ['h', 'Homme'], ['x', 'Moyenne']].map(([v, t]) => `<option value="${v}" ${p.sexe === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="champ">Âge<input name="age" inputmode="numeric" value="${p.age}"></label></div><div class="duo"><label class="champ">Taille (cm)<input name="taille" inputmode="numeric" value="${p.taille}"></label><label class="champ">Poids visé (kg)<input name="poidsCible" inputmode="decimal" value="${nb(p.poidsCible, 1)}"></label></div><label class="champ">Rythme<select name="rythme">${RYTHME.map(([v, t, a]) => `<option value="${v}" ${p.rythme === v ? 'selected' : ''}>${t} (${a})</option>`).join('')}</select></label><label class="champ">Activité, sans le sport<select name="activite">${C.NIVEAUX.map(n => `<option value="${n.id}" ${p.activite === n.id ? 'selected' : ''}>${n.nom}</option>`).join('')}</select></label><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), x = { ...p, ...v, age: Math.floor(lireNb(v.age)), taille: lireNb(v.taille), poidsCible: lireNb(v.poidsCible), rythme: Number(v.rythme) }, m = erreurProfil(x, w); if (m) return void ($('.erreur', f).textContent = m); if (!(x.poidsCible > 0)) x.poidsCible = w; if (x.age < 18 && etat.jeune.actif) { etat.jeune.actif = null; sauver('jeune'); } etat.profil = x; sauver('profil'); f.close(); redessiner(); message('Profil enregistré'); };
  },
  kcal() {
    const b = C.besoins(etat.profil, poidsJour(auj()));
    unSeul('Calories par jour', `Calcul de Radis : ${nb(b.kcal)} kcal (dépense estimée ${nb(b.depense)} kcal). Laisse vide pour suivre ce calcul, qui s’adapte à ton poids.`, [['k', 'Mon objectif (kcal)', etat.reglages.kcalPerso || '']], v => { if (v.k === null) { etat.reglages.kcalPerso = null; return ''; } const min = b.mineur ? Math.round(b.depense * 0.95) : C.PLANCHER[etat.profil.sexe]; if (!(v.k >= min && v.k <= 8000)) return `Choisis entre ${nb(min)} et 8 000 kcal. Plus bas, il faut un suivi médical.`; etat.reglages.kcalPerso = Math.round(v.k); return ''; });
  },
  macros: () => pourcents('Macros', 'Part des calories de la journée. Repère courant : 50 / 20 / 30.', [['g', 'Glucides'], ['p', 'Protéines'], ['l', 'Lipides']], etat.reglages.macros, v => { etat.reglages.macros = v; }),
  repartition: () => pourcents('Répartition des repas', 'Part des calories conseillée pour chaque repas.', C.REPAS.map(r => [r.id, r.nom]), etat.reglages.repartition, v => { etat.reglages.repartition = v; }),
  eauReglage: () => unSeul('Eau', '', [['b', 'Objectif par jour (ml)', etat.reglages.eauBut], ['v', 'Taille d’un verre (ml)', etat.reglages.verre]], v => { if (!(v.b >= 250 && v.b <= 6000)) return 'L’objectif doit être entre 250 et 6000 ml.'; if (!(v.v >= 50 && v.v <= 1500)) return 'Le verre doit être entre 50 et 1500 ml.'; etat.reglages.eauBut = Math.round(v.b); etat.reglages.verre = Math.round(v.v); return ''; }),
  pasReglage: () => unSeul('Pas par jour', '', [['p', 'Objectif', etat.reglages.pasBut]], v => { if (!(v.p >= 500 && v.p <= 60000)) return 'Choisis entre 500 et 60 000 pas.'; etat.reglages.pasBut = Math.round(v.p); return ''; }),
  theme(el) { etat.reglages.theme = el.dataset.v; sauver('reglages'); theme(); redessiner(); },
  unite(el) { etat.reglages.unite = el.dataset.v; sauver('reglages'); redessiner(); },
  exporter() { telecharger(`radis-${auj()}.json`, exporter(), 'application/json'); message('Sauvegarde créée : range le fichier en lieu sûr'); },
  async toutEffacer() { if (!await confirmer('Tout effacer ?', `Ton journal, ton poids et tes recettes seront supprimés de cet appareil${connecte() ? ', de ton compte et de tous tes autres appareils' : ''}, sans retour possible. Fais d’abord une sauvegarde si tu veux les garder.`, 'Tout effacer')) return; await vider(); toutRetirer(); theme(); aller('#/'); redessiner(); },
  rappels() {
    const L = [['petitdej', 'Noter le petit-déjeuner', '08:30', 1], ['dejeuner', 'Noter le déjeuner', '13:00', 1], ['diner', 'Noter le dîner', '20:00', 1], ['eau', 'Boire un verre d’eau', '16:00', 0], ['poids', 'Me peser (le lundi)', '07:30', 0], ...(etat.profil.age >= 18 ? [['jeune', 'Commencer le jeûne', '20:30', 0]] : [])];
    const f = feuille('Mes rappels', `<form>${L.map(([id, n, h, o]) => `<div class="rappel"><label><input type="checkbox" name="${id}" ${o ? 'checked' : ''}> ${n}</label><input type="time" name="h-${id}" value="${h}" aria-label="Heure : ${n}"></div>`).join('')}<p class="aide">Ouvre ensuite le fichier : l’agenda propose de tout ajouter. Pour les arrêter, supprime-les dans l’agenda.</p><p class="erreur" role="alert"></p><button class="btn large">Créer les rappels</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const F = e.target, c = L.filter(([id]) => F[id].checked && F['h-' + id].value); if (!c.length) return void ($('.erreur', f).textContent = 'Coche au moins un rappel.'); telecharger('rappels-radis.ics', agenda(c.map(([id, n]) => ({ id, nom: n.replace(' (le lundi)', ''), heure: F['h-' + id].value, lundi: id === 'poids' }))), 'text/calendar'); f.close(); message('Rappels créés : ouvre le fichier pour les ajouter'); };
  },
};
export function agenda(l) {
  const j = auj(), dt = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Radis//Rappels//FR', ...l.flatMap(r => ['BEGIN:VEVENT', `UID:radis-${r.id}@radis.local`, `DTSTAMP:${dt}`, `DTSTART:${(r.lundi ? C.plusJours(C.lundi(j), 7) : j).replace(/-/g, '')}T${r.heure.replace(':', '')}00`, 'DURATION:PT5M', `RRULE:FREQ=${r.lundi ? 'WEEKLY;BYDAY=MO' : 'DAILY'}`, `SUMMARY:${r.nom}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${r.nom}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n');
}
export const formulaires = { depart: formDepart };
