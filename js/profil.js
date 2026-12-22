// Écran Profil : carte, avancée vers l'objectif, objectifs, suivi automatique.
import { etat, sauver, lireJour } from './donnees.js';
import * as C from './calculs.js';
import { esc, $, nb, fK, fKu, auj, ic, feuille, rond } from './ui.js';
import { bilanDate, butKcal, poidsJour } from './journal.js';
import { OBJ } from './moi.js';
import { redessiner } from './app.js';
import { carte as carteCompte, connecte } from './nuage.js';

const AVATARS = ['🙂', '😎', '🤓', '🥷', '🧑‍🚀', '🧑‍🍳', '🦊', '🐱', '🐶', '🐼', '🦁', '🐸'];
export const REGIMES = { standard: ['🍗', 'Standard'], poisson: ['🐟', 'Pescétarien'], vege: ['🥚', 'Végétarien'], vegan: ['🌱', 'Vegan'] };
const DESSIN = { perdre: '📉', maintenir: '🥗', prendre: '📈', muscle: '💪', autre: '✨' };

export function rendre() {
  const p = etat.profil, r = etat.reglages, d = auj(), b = bilanDate(d), poids = poidsJour(d), g = REGIMES[p.regime] || REGIMES.standard, sem = C.semainesRestantes(p, poids);
  const ecart = poids - p.poidsDepart, but = C.vise(p.objectif) && p.age >= 18, total = p.poidsCible - p.poidsDepart, part = but && total ? Math.min(1, Math.max(0, ecart / total)) : 0;
  const phrase = Math.abs(ecart) < 0.05 ? 'C’est parti !' : `Tu as ${ecart < 0 ? 'perdu' : 'pris'} ${nb(Math.abs(ecart), 1)} kg${but && Math.sign(ecart) === Math.sign(total) ? ' !' : ''}`;
  return `<header class="tete-page"><span></span><h1>Profil</h1><a class="rond" href="#/reglages" aria-label="Réglages">${ic('roue')}</a></header>
  <div class="colonnes"><div>
  <section class="bloc moi-c" aria-label="Ma carte"><button class="r-rond" data-a="carte" aria-label="Changer ma carte">${rond(b.budget ? b.k / b.budget : 0, { epais: 14 })}<i aria-hidden="true">${esc(p.avatar || AVATARS[0])}</i></button>
    <div><h2>${esc(p.nom || 'Moi')}</h2><p class="traits"><span>🎂 ${p.age} ans</span><span>${DESSIN[p.objectif] || '✨'} ${OBJ[p.objectif][0]}</span><span>${g[0]} ${g[1]}</span></p>
    <div class="deux-c"><p><span>${b.reste < 0 ? 'Cal en trop' : 'Cal restantes'}</span><b>${fK(Math.abs(b.reste))}</b></p><p><span>Pas</span><b>${nb(C.pasDuJour(lireJour(d)))}</b></p></div></div></section>
  ${connecte() ? '' : carteCompte()}
  <section aria-labelledby="t-av"><div class="s-tete"><h2 id="t-av">Mes progrès</h2><a class="plus" href="#/progres">Analyse</a></div>
    <div class="bloc avancee"><h3>${phrase}</h3><small>${but ? part >= 1 ? 'Objectif atteint, bravo !' : sem ? `encore ${sem} semaine${sem > 1 ? 's' : ''} avant ton objectif` : 'Mets ton objectif à jour quand tu veux.' : 'Garde le cap, jour après jour.'}</small>
      ${but ? `<div class="rail" role="img" aria-label="${Math.round(part * 100)} % du chemin"><div style="width:${Math.max(5, part * 100).toFixed(1)}%"></div></div><div class="bouts"><span>${nb(poids, 1)} kg ${Math.abs(ecart) >= 0.05 ? `<i>${ecart < 0 ? '▼' : '▲'} ${nb(Math.abs(ecart), 1)} kg</i>` : ''}</span><span>${nb(p.poidsCible, 1)} kg</span></div>` : `<p class="gros">${nb(poids, 1)} kg</p>`}</div></section>
  </div><div>
  <section aria-labelledby="t-ob"><div class="s-tete"><h2 id="t-ob">Mes objectifs</h2><button class="plus" data-a="profil">Modifier</button></div>
    <ul class="objectifs"><li>Nutrition : ${g[1]}</li><li>Objectif : ${OBJ[p.objectif][0].toLowerCase()}</li><li>Poids : ${nb(but ? p.poidsCible : poids, 1)} kg</li><li>Calories : ${fKu(butKcal(d))}</li><li>Objectif de pas : ${nb(r.pasBut)}</li></ul></section>
  <section aria-labelledby="t-su"><div class="s-tete"><h2 id="t-su">Suivi automatique</h2></div>
    <a class="bloc programme" href="#/sante"><i class="l-e" aria-hidden="true">⌚</i><span><b>Apple Watch</b><small>${r.montre ? 'Branchée : calories comptées une seule fois' : 'Pas encore branchée'}</small></span>${ic('droite')}</a></section>
  ${connecte() ? carteCompte() : ''}
  </div></div>`;
}
export const actions = {
  carte() {
    const p = etat.profil, f = feuille('Ma carte', `<form><label class="champ">Prénom (facultatif)<input name="nom" maxlength="30" value="${esc(p.nom || '')}" autocomplete="off"></label><fieldset class="avatars" aria-label="Dessin">${AVATARS.map((a, i) => `<label><input type="radio" name="a" value="${a}" ${(p.avatar || AVATARS[0]) === a ? 'checked' : ''} aria-label="Dessin ${i + 1}"><span aria-hidden="true">${a}</span></label>`).join('')}</fieldset><label class="champ">Alimentation<select name="regime">${Object.entries(REGIMES).map(([v, [e, n]]) => `<option value="${v}" ${(p.regime || 'standard') === v ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select></label><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const F = e.target; Object.assign(p, { nom: F.nom.value.trim(), avatar: F.a.value || AVATARS[0], regime: F.regime.value }); sauver('profil'); f.close(); redessiner(); };
  },
};
