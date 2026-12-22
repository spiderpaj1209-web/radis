// Écran Jeûne : programme, minuteur, étapes, historique.
import { etat, sauver, nouvelId } from './donnees.js';
import * as C from './calculs.js';
import { esc, $, $$, nb, heure, nomJour, ic, message, feuille, confirmer, rond, barres } from './ui.js';
import { redessiner } from './app.js';

const prog = () => { const p = C.PROGRAMMES.find(x => x.id === etat.reglages.programme) || C.PROGRAMMES[4]; return p.id === 'libre' ? { ...p, jeune: etat.reglages.heuresLibres } : p; };
const sigle = p => (p.id === 'libre' ? `${p.jeune}:${24 - p.jeune}` : p.id);
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const quand = ms => `${nomJour(C.isoJour(new Date(ms))).toLowerCase()} à ${heure(ms)}`;
const pourChamp = ms => { const d = new Date(ms); return `${C.isoJour(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

export function rendre() {
  if (etat.profil.age < 18) return `<header class="tete-simple"><div><h1>Jeûne</h1></div></header><section class="bloc texte"><h2>Pas avant 18 ans</h2><p>Pendant la croissance, sauter des repas peut manquer à ton corps. Le minuteur est donc fermé pour ton âge. Le journal, les recettes et les statistiques marchent normalement.</p><p>Si manger te préoccupe beaucoup en ce moment, parles-en à un adulte de confiance, à l’infirmerie ou à ton médecin.</p></section>`;
  const p = prog(), a = etat.jeune.actif, s = C.etatJeune(a, Date.now()), H = etat.jeune.historique;
  const hebdo = !!p.legers;
  let haut;
  if (hebdo) {
    const choisis = etat.reglages.joursLegers.slice(0, p.legers);
    haut = `<section class="bloc"><h2>${p.legers > 1 ? 'Tes deux jours légers' : 'Ton jour léger'}</h2><p class="aide">Ces jours-là, l’objectif du journal descend à un quart (500 kcal au minimum). Évite de les coller.</p><div class="semaine">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button data-a="jourLeger" data-j="${i}" aria-pressed="${choisis.includes(i)}" aria-label="${JOURS[i]}">${JOURS[i].slice(0, 3)}</button>`).join('')}</div></section>`;
  } else haut = `<section class="jeune-haut"><div class="anneau grand" id="cadran">${cadran(s, p)}</div>
    ${a ? `<div class="duo temps"><button data-a="debutJeune"><span>Début</span><b>${quand(a.debut)}</b><i>${ic('crayon')}</i></button><div><span>Fin prévue</span><b>${quand(s.fin)}</b></div></div><button class="btn large ${s.fini ? '' : 'doux'}" data-a="arreterJeune">${s.fini ? 'Terminer le jeûne' : 'Arrêter maintenant'}</button>` : '<button class="btn large" data-a="lancerJeune">Commencer le jeûne</button>'}</section>`;
  const reussis = H.filter(x => x.fin - x.debut >= x.heures * 36e5).length, moy = H.length ? H.reduce((t, x) => t + x.fin - x.debut, 0) / H.length : 0, top = Math.max(0, ...H.map(x => x.fin - x.debut));
  return `<header class="tete-simple"><div><h1>Jeûne</h1></div></header><div class="colonnes"><div class="col-a">${haut}
    <button class="bloc programme" data-a="programmes"><span><small>Programme</small><b>${esc(sigle(p))} · ${esc(p.nom)}</b><small>${esc(p.aide)}</small></span>${ic('droite')}</button></div>
  <div class="col-b">${hebdo ? '' : `<section class="bloc"><h2>Ce qui se passe</h2><ol class="etapes">${C.ETAPES_JEUNE.map(e => { const h = s ? s.ecoule / 36e5 : -1; return `<li class="${h >= e.h ? 'fait' : ''}${s?.etape === e ? ' ici' : ''}"><b>${e.h} h</b><span><strong>${e.nom}</strong>${e.texte}</span></li>`; }).join('')}</ol><p class="source">Repères moyens : ils varient selon le dernier repas et la personne.</p></section>`}
    ${H.length ? `<section class="bloc"><h2>Tes jeûnes</h2><div class="tuiles"><div><b>${H.length}</b><span>jeûnes</span></div><div><b>${reussis}</b><span>objectifs atteints</span></div><div><b>${C.dureeCourte(moy)}</b><span>en moyenne</span></div><div><b>${C.dureeCourte(top)}</b><span>le plus long</span></div></div>
      ${barres(H.slice(-10).map(x => ({ x: new Date(x.fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' }), v: (x.fin - x.debut) / 36e5, tip: `${nomJour(C.isoJour(new Date(x.fin)))} : ${C.dureeCourte(x.fin - x.debut)}` })), { fmt: v => `${nb(v, 1)} h`, titre: 'Durée des dix derniers jeûnes' })}
      <ul class="lignes">${H.slice(-10).reverse().map(x => `<li><button class="ligne" data-a="voirJeune" data-id="${esc(x.id)}"><span class="l-nom">${C.dureeCourte(x.fin - x.debut)}<small>${quand(x.debut)}, fin ${quand(x.fin)}</small></span>${x.fin - x.debut >= x.heures * 36e5 ? `<span class="ok">${ic('coche')} ${x.heures} h</span>` : `<span class="l-k">/ ${x.heures} h</span>`}</button></li>`).join('')}</ul></section>` : ''}
    <section class="bloc texte"><p class="aide">Le jeûne n’est pas pour tout le monde. Demande d’abord un avis médical si tu es enceinte ou allaites, si tu as du diabète, un traitement, ou des antécédents de trouble alimentaire. Arrête si tu ne te sens pas bien, et bois de l’eau.</p></section></div></div>`;
}
function cadran(s, p) {
  const h = s ? s.but / 36e5 : p.jeune;
  return `${rond(s?.part || 0, { reperes: C.ETAPES_JEUNE.map(e => e.h / h).filter(x => x > 0 && x < 1) })}<div class="centre">${s ? `<small>${s.fini ? 'Objectif atteint' : s.etape.nom}</small><strong class="chrono">${C.duree(s.ecoule)}</strong><span>${s.fini ? `${C.dureeCourte(s.ecoule - s.but)} en plus` : `reste ${C.dureeCourte(s.reste)}`}</span>` : `<strong>${p.jeune} h</strong><span>de jeûne, ${24 - p.jeune} h pour manger</span>`}</div>`;
}
/** Appelé chaque seconde par app.js. */
export function battre() {
  const a = etat.jeune.actif; if (!a) return;
  $$('[data-chrono]').forEach(x => { x.textContent = C.duree(Date.now() - a.debut); });
  const z = $('#cadran'); if (z) z.innerHTML = cadran(C.etatJeune(a, Date.now()), prog());
}
function finir(fin) {
  const a = etat.jeune.actif; if (!a) return;
  etat.jeune.historique.push({ id: nouvelId(), debut: a.debut, fin, heures: a.heures }); etat.jeune.historique.sort((x, y) => x.fin - y.fin);
  etat.jeune.actif = null; sauver('jeune'); redessiner(); message(`Jeûne enregistré : ${C.dureeCourte(fin - a.debut)}`);
}
export const actions = {
  lancerJeune() { if (etat.jeune.actif || etat.profil.age < 18) return; etat.jeune.actif = { debut: Date.now(), heures: prog().jeune }; sauver('jeune'); redessiner(); message('C’est parti. Tu peux corriger l’heure de début si tu as déjà commencé.'); },
  async arreterJeune() {
    const a = etat.jeune.actif; if (!a) return; const s = C.etatJeune(a, Date.now());
    if (s.ecoule < 36e5) { if (await confirmer('Annuler ce jeûne ?', 'Il dure depuis moins d’une heure : il ne sera pas gardé dans l’historique.', 'Annuler le jeûne')) { etat.jeune.actif = null; sauver('jeune'); redessiner(); } return; }
    const f = feuille('Fin du jeûne', `<form><label class="champ">Terminé à<input type="datetime-local" name="t" value="${pourChamp(Date.now())}" min="${pourChamp(a.debut)}" max="${pourChamp(Date.now() + 6e4)}" required></label><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const t = Math.min(new Date(e.target.t.value).getTime(), Date.now()); if (!(t > a.debut)) return void ($('.erreur', f).textContent = 'La fin doit être après le début.'); f.close(); finir(t); };
  },
  debutJeune() {
    const a = etat.jeune.actif; if (!a) return;
    const f = feuille('Début du jeûne', `<form><label class="champ">Commencé à<input type="datetime-local" name="t" value="${pourChamp(a.debut)}" max="${pourChamp(Date.now())}" required></label><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
    $('form', f).onsubmit = e => { e.preventDefault(); const t = new Date(e.target.t.value).getTime(); if (!(t <= Date.now() && t > Date.now() - 48 * 36e5)) return void ($('.erreur', f).textContent = 'Choisis une heure passée, dans les 48 dernières heures.'); a.debut = t; sauver('jeune'); f.close(); redessiner(); };
  },
  programmes() {
    const f = feuille('Choisir un programme', `<div class="liste-prog">${C.PROGRAMMES.map(p => `<button data-p="${p.id}" aria-pressed="${p.id === prog().id}"><b>${p.id === 'libre' ? '? h' : p.id}</b><span><strong>${p.nom}</strong>${p.aide}</span></button>`).join('')}</div>${etat.jeune.actif ? '<p class="aide">Le jeûne en cours garde sa durée actuelle.</p>' : ''}`);
    f.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return;
      if (b.dataset.p === 'libre') {
        f.close(); const g = feuille('Ma durée de jeûne', `<form><label class="champ">Heures de jeûne (12 à 20)<input name="h" inputmode="numeric" value="${etat.reglages.heuresLibres}" required></label><p class="erreur" role="alert"></p><button class="btn large">Enregistrer</button></form>`);
        $('form', g).onsubmit = ev => { ev.preventDefault(); const h = Number(ev.target.h.value); if (!(Number.isInteger(h) && h >= 12 && h <= 20)) return void ($('.erreur', g).textContent = 'Choisis un nombre entier entre 12 et 20.'); etat.reglages.heuresLibres = h; etat.reglages.programme = 'libre'; sauver('reglages'); g.close(); redessiner(); };
        return;
      }
      etat.reglages.programme = b.dataset.p; sauver('reglages'); f.close(); redessiner(); });
  },
  jourLeger(el) {
    const n = prog().legers, j = Number(el.dataset.j); let l = etat.reglages.joursLegers.slice(0, n);
    l = l.includes(j) ? l.filter(x => x !== j) : [...l, j].slice(-n); etat.reglages.joursLegers = l; sauver('reglages'); redessiner();
  },
  voirJeune(el) {
    const x = etat.jeune.historique.find(y => y.id === el.dataset.id); if (!x) return;
    const f = feuille('Jeûne terminé', `<p>${C.dureeCourte(x.fin - x.debut)}, de ${quand(x.debut)} à ${quand(x.fin)}.</p><button class="btn doux large">Supprimer de l’historique</button>`);
    $('.btn', f).onclick = () => { etat.jeune.historique = etat.jeune.historique.filter(y => y !== x); sauver('jeune'); f.close(); redessiner(); };
  },
};
