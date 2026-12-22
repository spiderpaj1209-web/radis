// Démarrage, navigation et branchement des boutons.
import { etat, charger, siErreur } from './donnees.js';
import { $, $$, ic, message, bulles, fermerFeuilles, auj } from './ui.js';
import * as journal from './journal.js';
import * as ajout from './ajout.js';
import * as jeune from './jeune.js';
import * as cuisine from './cuisine.js';
import * as progres from './progres.js';
import * as moi from './moi.js';
import * as profil from './profil.js';
import * as sante from './sante.js';
import * as nuage from './nuage.js';

const ONGLETS = [['journal', 'Journal'], ['recettes', 'Recettes'], ['jeune', 'Jeûne'], ['profil', 'Profil']];
const ROUTES = {
  journal: { f: (d) => journal.rendre(d), o: 'journal' }, repas: { f: (r, d) => journal.rendreRepas(r, d), o: 'journal' }, ajout: { f: (r, d) => ajout.rendre(r, d), o: 'journal', apres: ajout.apres },
  jeune: { f: jeune.rendre, o: 'jeune' }, recettes: { f: cuisine.rendre, o: 'recettes', apres: cuisine.apres }, recette: { f: id => cuisine.rendreRecette(id), o: 'recettes' },
  courses: { f: cuisine.rendreCourses, o: 'recettes', apres: cuisine.apresCourses }, menus: { f: cuisine.rendreMenus, o: 'recettes' },
  progres: { f: progres.rendre, o: 'profil' }, profil: { f: profil.rendre, o: 'profil' }, reglages: { f: moi.rendre, o: 'profil', apres: moi.apres }, sante: { f: sante.rendre, o: 'profil' }, compte: { f: nuage.rendre, o: 'profil' },
};
const actions = { ...journal.actions, ...ajout.actions, ...jeune.actions, ...cuisine.actions, ...progres.actions, ...moi.actions, ...profil.actions, ...sante.actions, ...nuage.actions, retour: () => (history.length > 1 ? history.back() : aller('#/recettes')) };
const formulaires = { ...ajout.formulaires, ...cuisine.formulaires, ...moi.formulaires };

export const aller = h => { if (location.hash === h) redessiner(); else location.hash = h; };
export function theme() {
  const r = etat.reglages, d = document.documentElement, sombre = r.theme === 'sombre' || (r.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  d.dataset.theme = sombre ? 'sombre' : 'clair'; d.classList.toggle('calme', !r.animations);
  $('meta[name=theme-color]').content = sombre ? '#0E1111' : '#F9F9FB';
}
let derniere = '';
export function redessiner() {
  const e = $('#ecran'), nav = $('#nav'); $('#bulle').classList.remove('vu');
  if (!etat.profil) { nav.hidden = true; document.body.className = 'sans-nav'; e.innerHTML = moi.rendreDepart(); moi.apres(); if (derniere !== 'depart') scrollTo(0, 0); derniere = 'depart'; return; }
  const [nom, ...args] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return ''; } }),
    r = ROUTES[nom] || ROUTES.journal;
  if (nom === 'import') return sante.recevoir(args.join('/')); // lien ouvert par le raccourci iPhone
  nav.hidden = false; document.body.className = nom === 'ajout' ? 'ajoute' : '';
  $$('a', nav).forEach(a => { const la = a.dataset.o === r.o; if (la) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); $('.ic', a).classList.toggle('plein', la); });
  e.innerHTML = r.f(...(ROUTES[nom] ? args : [])); r.apres?.(); jeune.battre();
  if (derniere !== location.hash) { scrollTo(0, 0); derniere = location.hash; document.title = `${$('h1', e)?.textContent || 'Radis'} · Radis`; }
}

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  const f = actions[b.dataset.a]; if (f) { ev.preventDefault(); f(b, ev); }
});
document.addEventListener('submit', ev => { const f = formulaires[ev.target.dataset.f]; if (f) { ev.preventDefault(); f(ev.target); } });
addEventListener('hashchange', () => { fermerFeuilles(); redessiner(); });
let l = innerWidth; addEventListener('resize', () => { if (innerWidth !== l) { l = innerWidth; if (!$('dialog[open]') && location.hash.match(/progres|jeune/)) redessiner(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
// Glisser à gauche ou à droite sur le journal : jour suivant ou précédent.
let doigt = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; doigt = e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 && !$('dialog[open]') && $('.titre-jour') ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
document.addEventListener('touchend', e => { if (!doigt) return; const t = e.changedTouches[0], x = t.clientX - doigt.x, y = t.clientY - doigt.y; doigt = null; if (Math.abs(x) > 70 && Math.abs(y) < 45) journal.glisser(x < 0 ? 1 : -1); }, { passive: true });
let jourOuvert = auj();
document.addEventListener('visibilitychange', () => { if (!document.hidden && auj() !== jourOuvert) { jourOuvert = auj(); if (!$('dialog[open]')) redessiner(); } });
setInterval(jeune.battre, 1000);

$('#nav').innerHTML = `<span class="marque">Radis</span>${ONGLETS.map(([id, n]) => `<a href="#/${id}" data-o="${id}">${ic(id)}<span>${n}</span></a>`).join('')}`;
bulles();
siErreur(() => message('Impossible d’enregistrer : la mémoire du navigateur est pleine ou bloquée.'));
try { await charger(); } catch { document.body.classList.add('panne'); $('#ecran').innerHTML = '<section class="bloc texte"><h1>Mémoire bloquée</h1><p>Radis garde tes données dans le navigateur, mais celui-ci refuse (navigation privée ?). Ouvre Radis dans une fenêtre normale.</p></section>'; throw new Error('IndexedDB indisponible'); }
theme(); await nuage.demarrer(); redessiner();
if ('serviceWorker' in navigator && !/[?&]sanscache/.test(location.search)) navigator.serviceWorker.register('sw.js').catch(() => {});
