// Apple Watch : un seul total de calories actives par jour, jamais additionné aux pas ni aux séances déjà vues par la montre.
import { etat, jour, lireJour, sauver } from './donnees.js';
import * as C from './calculs.js';
import { $, nb, fKu, lireNb, auj, nomJour, ic, message, feuille, confirmer, tetePage } from './ui.js';
import { bilanDate, dateVue } from './journal.js';
import { redessiner, aller } from './app.js';

/** Remplace les chiffres de la montre pour un jour (jamais d'addition). */
function noter(date, { kcal, pas, heure = '' }) {
  const j = jour(date), avant = j.sante, montre = etat.reglages.montre;
  j.sante = { kcal, pas, heure }; etat.reglages.montre = true; sauver('jours', date); sauver('reglages'); redessiner();
  message(`${nomJour(date)} : ${fKu(kcal)} et ${nb(pas)} pas`, () => { const x = jour(date); if (avant) x.sante = avant; else delete x.sante; etat.reglages.montre = montre; sauver('jours', date); sauver('reglages'); redessiner(); });
}
function lireTexte(t) {
  const x = C.lireSante(t); if (!x) return false;
  const d = x.date || auj(); if (d > auj()) return false;
  noter(d, x); return true;
}
/** Lien « #/import/radis;523;8300;date » ouvert par le raccourci. */
export function recevoir(t) { history.replaceState(null, '', '#/journal'); redessiner(); if (!lireTexte(t)) message('Les chiffres du raccourci sont illisibles'); }

function main(aide = '') {
  const d = dateVue > auj() ? auj() : dateVue, s = lireJour(d)?.sante;
  const f = feuille('Chiffres de la montre', `<form><p class="aide">${aide || `Pour ${nomJour(d, true).toLowerCase()}. Ouvre l’app Forme sur ton iPhone et recopie le chiffre de l’anneau Bouger.`}</p><label class="champ">Calories actives (kcal)<input name="k" inputmode="decimal" value="${s?.kcal ?? ''}" required></label><label class="champ">Pas (facultatif)<input name="p" inputmode="numeric" value="${s?.pas || ''}"></label><p class="erreur" role="alert"></p><div class="duo">${s ? '<button type="button" class="btn doux" data-sup>Effacer</button>' : ''}<button class="btn">Enregistrer</button></div></form>`), F = $('form', f);
  F.onsubmit = e => {
    e.preventDefault(); const net = x => lireNb(x.replace(/\s/g, '')), k = net(F.k.value), p = F.p.value.trim() ? net(F.p.value) : 0;
    if (!(k >= 0 && k <= 10000)) return void ($('.erreur', F).textContent = 'Les calories doivent être entre 0 et 10 000.');
    if (!(p >= 0 && p <= 150000)) return void ($('.erreur', F).textContent = 'Les pas doivent être entre 0 et 150 000.');
    f.close(); noter(d, { kcal: Math.round(k), pas: Math.round(p) });
  };
  if (s) $('[data-sup]', F).onclick = () => { delete jour(d).sante; sauver('jours', d); f.close(); redessiner(); };
}

export function rendre() {
  const on = etat.reglages.montre, d = auj(), s = lireJour(d)?.sante, b = bilanDate(d);
  return `${tetePage('Apple Watch', '#/profil')}
  <section class="bloc texte"><h2>Comptée une seule fois</h2><p>Radis prend <b>un seul chiffre par jour</b> : les calories actives de ta montre. Il remplace les pas et les activités faites montre au poignet. Le mouvement déjà prévu dans ton objectif n’est pas rajouté.</p></section>
  ${on ? `<section class="bloc"><h2>Aujourd’hui</h2>${s ? `<div class="tuiles"><div><b>${fKu(s.kcal)}</b><span>brûlées</span></div><div><b>${fKu(b.ajout)}</b><span>en plus dans ton budget</span></div><div><b>${nb(s.pas)}</b><span>pas</span></div></div>` : '<p class="aide">Rien reçu pour aujourd’hui.</p>'}<button class="btn large" data-a="majSante">Mettre à jour</button></section>` : ''}
  <section class="bloc texte"><h2>Le plus simple : à la main</h2><p>Sur ton iPhone, ouvre l’app Forme. Le chiffre de l’anneau Bouger, c’est tes calories actives du jour. Recopie-le le soir.</p><button class="btn ${on ? 'doux ' : ''}large" data-a="santeMain">Taper les chiffres</button></section>
  <section class="bloc"><h2>Avec un raccourci iPhone</h2><p class="aide">À faire une seule fois, dans l’app Raccourcis. Les noms peuvent changer un peu selon ta version d’iOS.</p><ol class="marches">
    <li><span>Touche + pour créer un raccourci. Ajoute l’action qui <b>recherche des échantillons de santé</b>.</span></li>
    <li><span>Règle-la sur <b>Énergie active</b>, date de début : <b>aujourd’hui</b>, et ajoute le filtre <b>Source : ton Apple Watch</b>. C’est ce filtre qui évite d’additionner la montre et l’iPhone.</span></li>
    <li><span>Ajoute l’action qui <b>calcule des statistiques</b>, sur <b>Somme</b>.</span></li>
    <li><span>Refais ces deux étapes avec les <b>Pas</b>, avec le même filtre.</span></li>
    <li><span>Ajoute une action <b>Texte</b> avec les deux sommes et la date du jour :<code>radis;[somme énergie];[somme pas];[Date actuelle]</code></span></li>
    <li><span>Ajoute <b>Copier dans le presse-papiers</b>. Lance le raccourci, reviens ici, touche <b>Mettre à jour</b>.</span></li></ol>
    <p class="aide">Vérifie la première fois : le chiffre doit être celui de l’anneau Bouger. S’il est nettement plus haut, le filtre Source manque.</p><button class="btn doux large" data-a="majSante">Mettre à jour</button></section>
  ${on ? '<button class="lien danger" data-a="couperMontre">Ne plus utiliser la montre</button>' : ''}`;
}
export const actions = {
  async majSante() {
    let t = null; try { t = await navigator.clipboard.readText(); } catch { /* refusé ou absent */ }
    if (t === null) return main('Radis n’a pas pu lire le presse-papiers. Tape les chiffres ici.');
    if (!lireTexte(t)) main('Pas de chiffres de la montre à coller. Lance d’abord le raccourci, ou recopie le chiffre de l’anneau Bouger (app Forme).');
  },
  santeMain: () => main(),
  async couperMontre() {
    if (!await confirmer('Ne plus utiliser la montre ?', 'Les jours passés gardent leurs chiffres. À partir d’aujourd’hui, tu noteras tes pas à la main.', 'Arrêter')) return;
    etat.reglages.montre = false; if (lireJour(auj())) { delete jour(auj()).sante; sauver('jours', auj()); } sauver('reglages'); aller('#/profil'); redessiner();
  },
};
