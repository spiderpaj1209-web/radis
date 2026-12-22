// Briques d'affichage communes : textes sûrs, icônes, feuilles, messages, anneau, graphiques.
import { etat } from './donnees.js';
import { deIso, isoJour, plusJours } from './calculs.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (s, d = document) => d.querySelector(s);
export const $$ = (s, d = document) => [...d.querySelectorAll(s)];

const nf = [0, 1, 2].map(n => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: n }));
export const nb = (x, dec = 0) => nf[dec].format(Math.abs(x) < 0.005 ? 0 : x);
export const uK = () => etat.reglages.unite;
export const vK = k => (uK() === 'kJ' ? k * 4.184 : k);
export const fK = k => nb(Math.round(vK(k)));
export const fKu = k => `${fK(k)} ${uK()}`;
/** Lit un nombre tapé à la française (« 72,5 »). NaN si ce n'est pas un nombre. */
export const lireNb = s => { const t = String(s ?? '').trim().replace(',', '.'); return /^\d+(\.\d+)?$|^\.\d+$/.test(t) ? Number(t) : NaN; };

export const auj = () => isoJour();
export function nomJour(d, long = false) {
  if (d === auj()) return 'Aujourd’hui'; if (d === plusJours(auj(), -1)) return 'Hier'; if (d === plusJours(auj(), 1)) return 'Demain';
  return deIso(d).toLocaleDateString('fr-FR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
}
export const heure = ms => new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

const I = {
  journal: '<path class="p" d="M7 3h12v13H7c-1 0-1.900.4-2.500 1V5.500A2.500 2.500 0 0 1 7 3Z"/><path class="p" d="M19 16v5H7a2.500 2.500 0 0 1 0-5h12Z"/><path class="t" d="M7 18.500h12"/>',
  recettes: '<path class="p" d="M7 20.500h10v-6.300a4.300 4.300 0 1 0-1.700-8.200 4 4 0 0 0-6.600 0A4.300 4.300 0 1 0 7 14.200v6.300Z"/><path class="t" d="M7.500 17.300h9"/>',
  jeune: '<circle class="p" cx="12" cy="13.700" r="7.300"/><path class="t" d="M12 13.700V9.800"/><path d="M9.800 2.800h4.400M12 3v3"/>',
  profil: '<circle class="p" cx="12" cy="12" r="9"/><circle class="t v" cx="12" cy="10" r="2.800"/><path class="t v" d="M6.500 18.300c1.200-2.400 3.200-3.300 5.500-3.300s4.300.9 5.500 3.300"/>',
  roue: '<circle cx="12" cy="12" r="3.200"/><path d="m19.400 14.200 1.500 1.200-1.900 3.300-1.800-.7a7.500 7.500 0 0 1-2 1.200l-.3 1.900h-3.800l-.3-1.900a7.500 7.500 0 0 1-2-1.200l-1.800.7-1.900-3.300 1.500-1.200a7.500 7.500 0 0 1 0-2.300L5.100 10.700 7 7.400l1.800.7a7.500 7.500 0 0 1 2-1.200l.3-1.900h3.800l.3 1.900c.7.300 1.400.7 2 1.200l1.800-.7 1.900 3.300-1.500 1.200a7.500 7.500 0 0 1 0 2.300Z" transform="translate(-1 -.1)"/>',
  camembert: '<path class="p" d="M10.500 4.500a8.300 8.300 0 1 0 9 9h-9v-9Z"/><path class="p" d="M14 3.300v6.700h6.700A7.300 7.300 0 0 0 14 3.300Z"/>',
  agenda: '<path class="p" d="M4 9.500h16V18a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18V9.500Z"/><path class="p" d="M4 7.300A2.300 2.300 0 0 1 6.300 5h11.400A2.300 2.300 0 0 1 20 7.300v.2H4v-.2Z"/><path d="M8 3v3M16 3v3"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>', retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>', trois: '<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.600"/>', lampe: '<path d="M8 3h8v4l-2 3v10a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 7V3ZM8 6.500h8M12 12.500v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', moins: '<path d="M5 12h14"/>', fermer: '<path d="m6 6 12 12M18 6 6 18"/>',
  gauche: '<path d="m15 5-7 7 7 7"/>', droite: '<path d="m9 5 7 7-7 7"/>', points: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7"/>',
  loupe: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', eclair: '<path d="M13 3 5 13.500h6L10.500 21 19 10.500h-6.500L13 3Z"/>',
  crayon: '<path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4"/>', etoile: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8L12 3.500Z"/>',
  goutte: '<path d="M12 3.500s6 6.300 6 10.700a6 6 0 0 1-12 0C6 9.800 12 3.500 12 3.500Z"/>', sport: '<path d="M3 17.500h18v-2.200c-3-.5-6-1.800-8-5.300L11 6 8.500 7.500 7 6 3 9v8.500ZM12 11.500l-2 1M13.800 13.600l-1.600 1.200"/>',
  balance: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9.500a6 6 0 0 1 8 0l-2 2.500h-4L8 9.500Z"/>', plume: '<path d="M5 19c1-7 5-13 14-14 0 7-4 12-11 12M5 19l6-7"/>',
  coche: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', corbeille: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>', panier: '<path d="M4 9h16l-1.500 10h-13L4 9ZM8 9l3-5M16 9l-3-5"/>',
  calendrier: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', feuille: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-12 14M5 21c1-5 4-8 9-10"/>',
  partage: '<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>', copie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
};
export const ic = (n, plein) => `<svg class="ic${plein ? ' plein' : ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

// ---------- messages ----------
let minuteur;
export function message(texte, annuler) {
  const t = $('#message'); clearTimeout(minuteur);
  t.innerHTML = `<span>${esc(texte)}</span>${annuler ? '<button type="button">Annuler</button>' : ''}`;
  t.classList.add('vu');
  if (annuler) $('button', t).onclick = () => { t.classList.remove('vu'); annuler(); };
  minuteur = setTimeout(() => t.classList.remove('vu'), annuler ? 5000 : 3200);
}

// ---------- feuilles (fenêtres du bas) ----------
export function feuille(titre, corps, { fermeture, classe = '' } = {}) {
  const d = document.createElement('dialog');
  d.className = 'feuille ' + classe; d.setAttribute('aria-label', titre);
  d.innerHTML = `<div class="f-tete"><h2>${esc(titre)}</h2><button type="button" class="rond" data-fermer aria-label="Fermer">${ic(/\bplein\b/.test(classe) ? 'retour' : 'fermer')}</button></div><div class="f-corps">${corps}</div>`;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fermer]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); fermeture?.(); });
  document.body.append(d); d.showModal();
  return d;
}
export const fermerFeuilles = () => $$('dialog[open]').forEach(d => d.close());
export function confirmer(titre, texte, bouton, non = 'Garder') {
  return new Promise(ok => {
    let oui = false;
    const d = feuille(titre, `<p>${esc(texte)}</p><div class="duo"><button type="button" class="btn doux" data-fermer>${esc(non)}</button><button type="button" class="btn danger" data-oui>${esc(bouton)}</button></div>`, { fermeture: () => ok(oui) });
    $('[data-oui]', d).onclick = () => { oui = true; d.close(); };
  });
}

// ---------- arc du journal (257°, ouvert en bas) et anneaux pleins ----------
export function arc(part, { trop = false } = {}) {
  const c = 2 * Math.PI * 92, a = c * 257 / 360, p = Math.max(0, Math.min(1, part)), trait = (q, k) => `<circle class="${k}" cx="100" cy="99" r="92" stroke-dasharray="${Math.max(0.01, a * q).toFixed(2)} ${c.toFixed(1)}" transform="rotate(141.500 100 99)"/>`;
  return `<svg class="arc" viewBox="0 0 200 166" aria-hidden="true">${trait(1, 'piste')}${trait(p, 'plein')}${trop ? trait(Math.min(1, Math.max(0.01, part - 1)), 'exces') : ''}</svg>`;
}
export function rond(part, { reperes = [], epais = 12 } = {}) {
  const r = 100 - epais / 2 - 1, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, part));
  return `<svg class="rondel" viewBox="0 0 200 200" aria-hidden="true"><circle class="piste" cx="100" cy="100" r="${r}" stroke-width="${epais}"/>${p > 0 ? `<circle class="plein${part > 1.1 ? ' trop' : ''}" cx="100" cy="100" r="${r}" stroke-width="${epais}" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 100 100)"/>` : ''}${reperes.map(x => { const a = x * 2 * Math.PI - Math.PI / 2; return `<circle class="repere" cx="${(100 + r * Math.cos(a)).toFixed(1)}" cy="${(100 + r * Math.sin(a)).toFixed(1)}" r="3"/>`; }).join('')}</svg>`;
}

/** Assiette dessinée d'après les vraies proportions des ingrédients. */
export function assiette(parts) {
  const total = parts.reduce((s, p) => s + p.q, 0); let a = -Math.PI / 2;
  const s = parts.map(p => {
    const b = a + p.q / total * 2 * Math.PI, g = b - a > Math.PI ? 1 : 0;
    const d = parts.length === 1 ? 'M50 21a29 29 0 1 1-.01 0Z' : `M50 50L${(50 + 29 * Math.cos(a)).toFixed(2)} ${(50 + 29 * Math.sin(a)).toFixed(2)}A29 29 0 ${g} 1 ${(50 + 29 * Math.cos(b)).toFixed(2)} ${(50 + 29 * Math.sin(b)).toFixed(2)}Z`;
    a = b; return `<path d="${d}" fill="${esc(p.c)}"/>`;
  }).join('');
  return `<svg class="assiette" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="bord"/><circle cx="50" cy="50" r="34" class="creux"/><g class="mets">${s}</g></svg>`;
}

export function jauge(nom, val, but, unite = 'g') {
  const p = but ? Math.min(100, val / but * 100) : 0;
  return `<div class="jauge"><span>${nom}</span><div class="rail" role="img" aria-label="${nom} : ${nb(val)} sur ${nb(but)} ${unite}"><div style="width:${p.toFixed(1)}%"></div></div><b>${nb(val)} / ${nb(but)} ${unite}</b></div>`;
}
/** Les quatre chiffres d'un aliment ou d'un repas : calories, glucides, protéines, lipides. */
export const quatre = t => `<div class="quatre">${[['k', uK()], ['g', 'Glucides'], ['p', 'Protéines'], ['l', 'Lipides']].map(([c, n]) => `<div><b data-v="${c}">${t ? (c === 'k' ? fK(t.k) : `${nb(t[c], 1)} g`) : ''}</b><span>${n}</span></div>`).join('')}</div>`;
export const tetePage = (titre, retour, droite = '') => `<header class="tete-page"><a class="rond" href="${retour}" aria-label="Retour">${ic('retour')}</a><h1>${esc(titre)}</h1>${droite || '<span></span>'}</header>`;

// ---------- graphiques ----------
export const largeur = () => { const l = $('#ecran')?.clientWidth || 360; return Math.round(innerWidth >= 900 ? (l - 64) / 2 - 40 : Math.max(240, Math.min(560, l - 64))); };
const arrondi = m => { const e = 10 ** Math.floor(Math.log10(m)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(x => x * e).find(x => x >= m); };
const etiquettes = (pts, w) => { const pas = Math.ceil(pts.length / Math.max(3, Math.floor(w / 38))); return (_, i) => (pts.length - 1 - i) % pas === 0; };

/** Barres : [{x:'lun.', v:1800, tip:'…'}] avec une ligne d'objectif facultative. */
export function barres(pts, { but, fmt = nb, classe = '', titre }) {
  const w = largeur(), h = 168, b = 22, g = 40, max = arrondi(Math.max(but || 0, ...pts.map(p => p.v || 0), 1) * 1.05);
  const pas = (w - g) / pts.length, l = Math.min(24, Math.max(2, pas - (pts.length > 40 ? 1 : 2))), y = v => 8 + (h - b - 8) * (1 - v / max), voir = etiquettes(pts, w);
  const corps = pts.map((p, i) => {
    const x = g + i * pas + (pas - l) / 2, haut = y(p.v || 0), base = y(0), r = Math.min(4, l / 2, base - haut);
    return `${p.v ? `<path class="barre" d="M${x} ${base}V${haut + r}q0 ${-r} ${r} ${-r}h${l - 2 * r}q${r} 0 ${r} ${r}V${base}Z"/>` : ''}<rect class="cible" x="${g + i * pas}" y="0" width="${pas}" height="${h - b}" data-tip="${esc(p.tip)}"/>${voir(p, i) ? `<text x="${g + i * pas + pas / 2}" y="${h - 5}" text-anchor="middle">${esc(p.x)}</text>` : ''}`;
  }).join('');
  return `<svg class="graphe ${classe}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titre)}">
    ${[0, max / 2, max].map(v => `<line class="grille" x1="${g}" x2="${w}" y1="${y(v)}" y2="${y(v)}"/><text x="${g - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}
    ${corps}${but ? `<line class="but" x1="${g}" x2="${w}" y1="${y(but)}" y2="${y(but)}"/>` : ''}</svg>`;
}
/** Courbe : [{t:jour, v, tip}] placée selon l'écart réel entre les dates. */
export function courbe(pts, { but, titre }) {
  const w = largeur(), h = 176, b = 22, g = 40, vals = pts.map(p => p.v).concat(but ?? []);
  let bas = Math.min(...vals), haut = Math.max(...vals); const m = Math.max(1, (haut - bas) * 0.15); bas = Math.floor(bas - m); haut = Math.ceil(haut + m);
  const t0 = pts[0].t, t1 = Math.max(pts.at(-1).t, t0 + 1), x = t => g + 8 + (w - g - 20) * (t - t0) / (t1 - t0), y = v => 8 + (h - b - 8) * (1 - (v - bas) / (haut - bas));
  const xs = pts.map(p => (pts.length === 1 ? (g + w) / 2 : x(p.t)));
  const ligne = pts.map((p, i) => `${i ? 'L' : 'M'}${xs[i].toFixed(1)} ${y(p.v).toFixed(1)}`).join('');
  const gros = pts.length <= 16;
  return `<svg class="graphe ligne" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titre)}">
    ${[bas, (bas + haut) / 2, haut].map(v => `<line class="grille" x1="${g}" x2="${w}" y1="${y(v)}" y2="${y(v)}"/><text x="${g - 6}" y="${y(v) + 4}" text-anchor="end">${nb(v, 1)}</text>`).join('')}
    ${but != null ? `<line class="but" x1="${g}" x2="${w}" y1="${y(but)}" y2="${y(but)}"/>` : ''}
    <path class="trait" d="${ligne}"/>
    ${pts.map((p, i) => { const g0 = i ? (xs[i - 1] + xs[i]) / 2 : g, d0 = i < pts.length - 1 ? (xs[i] + xs[i + 1]) / 2 : w; return `${gros || i === pts.length - 1 ? `<circle class="point" cx="${xs[i]}" cy="${y(p.v)}" r="4.500"/>` : ''}<rect class="cible" x="${g0}" y="0" width="${Math.max(1, d0 - g0)}" height="${h - b}" data-tip="${esc(p.tip)}"/>`; }).join('')}
    <text x="${pts.length === 1 ? xs[0] : g}" y="${h - 5}" ${pts.length === 1 ? 'text-anchor="middle"' : ''}>${esc(pts[0].x)}</text>${pts.length > 1 ? `<text x="${w}" y="${h - 5}" text-anchor="end">${esc(pts.at(-1).x)}</text>` : ''}</svg>`;
}
export const tableau = (tetes, lignes) => `<details class="tableau"><summary>Voir en tableau</summary><table><thead><tr>${tetes.map(t => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`;

export function bulles() {
  const b = $('#bulle');
  const montrer = e => {
    const c = e.target.closest?.('[data-tip]'); if (!c) { b.classList.remove('vu'); return; }
    b.textContent = c.dataset.tip; b.classList.add('vu');
    const r = c.getBoundingClientRect(), l = b.offsetWidth;
    b.style.left = Math.max(8, Math.min(innerWidth - l - 8, r.left + r.width / 2 - l / 2)) + 'px'; b.style.top = Math.max(8, r.top - b.offsetHeight - 4) + 'px';
  };
  document.addEventListener('pointermove', montrer); document.addEventListener('pointerdown', montrer);
  addEventListener('scroll', () => b.classList.remove('vu'), { passive: true });
}

export function telecharger(nom, texte, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texte], { type })); a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
