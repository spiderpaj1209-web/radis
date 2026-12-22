// Compte Radis : les mêmes données sur tous les appareils. Stockage chez Firebase (Google), base en Europe.
// Chaque clé de l'appareil (« profil », « jour:2026-12-22 »…) est un document que seul le compte connecté peut lire.
import { siSauve, lireCles, ecrireCle, vider, estCle, siAutreOnglet } from './donnees.js';
import { fusion, egal, normal } from './fusion.js';
import { $, $$, esc, ic, message, feuille, confirmer, tetePage } from './ui.js';
import { redessiner, aller, theme } from './app.js';

// Identifiants publics du projet : ils n'ouvrent rien, ce sont les règles de la base qui protègent (outils/firestore.rules).
const CLE = 'AIzaSyBlGiJyK4kAtdcpXQYceso-dr88_5wLKB4', DOCS = 'projects/radis-620c8/databases/(default)/documents', BASE = `https://firestore.googleapis.com/v1/${DOCS}`, AUTH = 'https://identitytoolkit.googleapis.com/v1/accounts:';

// ---------- petite mémoire à part : compte, dernière version commune, clés à envoyer ----------
let db = null, compte = null, sale = new Map(), bases = new Map(), coup = 0; // coup avance à chaque enregistrement fait ici
const ouvrir = () => new Promise((ok, non) => { const r = indexedDB.open('radis-nuage', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const ecrire = f => new Promise((ok, non) => { const t = db.transaction('kv', 'readwrite'); f(t.objectStore('kv')); t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error); });
async function relire() {
  const n = coup;
  const s = db.transaction('kv').objectStore('kv'), p = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
  const [k, v] = await Promise.all([p(s.getAllKeys()), p(s.getAll())]); if (n !== coup) return relire(); // un enregistrement vient de passer : on relit avec lui
  compte = null; sale = new Map(); bases = new Map();
  k.forEach((c, i) => { if (c === 'compte') compte = v[i]; else if (c.startsWith('sale:')) sale.set(c.slice(5), v[i]); else if (c.startsWith('base:')) bases.set(c.slice(5), v[i]); });
}

// ---------- appels ----------
const erreur = (code, plus) => Object.assign(new Error(code), { code, ...plus });
async function appel(url, corps, { entetes = {}, forme = false } = {}) {
  let r; try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': forme ? 'application/x-www-form-urlencoded' : 'application/json', ...entetes }, body: forme ? new URLSearchParams(corps) : JSON.stringify(corps), signal: AbortSignal.timeout?.(20000) }); } catch { throw erreur('RESEAU'); }
  const j = await r.json().catch(() => null), e = (Array.isArray(j) ? j[0] : j)?.error;
  if (!r.ok || e || !j) throw erreur(String(e?.message || r.status).split(' ')[0], { statut: e?.status, http: r.status });
  return j;
}
let jeton = null;
const PERIME = ['INVALID_REFRESH_TOKEN', 'TOKEN_EXPIRED', 'USER_DISABLED', 'USER_NOT_FOUND'];
async function jetonFrais() {
  if (jeton && Date.now() < jeton.fin) return jeton.id;
  try {
    const j = await appel(`https://securetoken.googleapis.com/v1/token?key=${CLE}`, { grant_type: 'refresh_token', refresh_token: compte.jeton }, { forme: true });
    jeton = { id: j.id_token, fin: Date.now() + (j.expires_in - 120) * 1000 }; compte.jeton = j.refresh_token; await ecrire(s => s.put(compte, 'compte')); return jeton.id;
  } catch (e) { if (PERIME.includes(e.code)) { compte.perime = true; await ecrire(s => s.put(compte, 'compte')); } throw e; }
}
const baseDonnees = async (chemin, corps) => appel(BASE + chemin, corps, { entetes: { Authorization: `Bearer ${await jetonFrais()}` } });

/** Tout ce qui a changé en ligne depuis la dernière fois (avec 10 s de marge). */
async function tirer() {
  const docs = []; let depart = compte.depuis ? { values: [{ timestampValue: new Date(Date.parse(compte.depuis) - 10000).toISOString() }], before: true } : undefined;
  for (;;) {
    const r = await baseDonnees(`/users/${compte.uid}:runQuery`, { structuredQuery: { from: [{ collectionId: 'kv' }], orderBy: [{ field: { fieldPath: 't' }, direction: 'ASCENDING' }, { field: { fieldPath: '__name__' }, direction: 'ASCENDING' }], limit: 300, ...(depart && { startAt: depart }) } });
    const l = r.filter(x => x.document).map(x => x.document); docs.push(...l); if (l.length < 300) break;
    const d = l.at(-1); depart = { values: [{ timestampValue: d.fields.t.timestampValue }, { referenceValue: d.name }], before: false };
  }
  return docs.map(d => ({ c: d.name.split('/').pop(), v: d.fields.v.stringValue === undefined ? undefined : JSON.parse(d.fields.v.stringValue), m: Number(d.fields.m.integerValue), t: d.fields.t.timestampValue, u: d.updateTime })).filter(d => estCle(d.c));
}
/** Range les nouveautés sur l'appareil. L'état d'abord, la base ensuite : une coupure entre les deux ne perd rien. */
async function ranger(docs) {
  if (!docs.length) return;
  for (;;) {
    const n = coup, ici = await lireCles(docs.map(d => d.c)); if ($('dialog[open]')) throw erreur('OCCUPE'); if (n !== coup) continue;
    const E = [], notes = [];
    for (const d of docs) {
      const b = bases.get(d.c), i = normal(ici.get(d.c)), r = fusion(b?.v, i, d.v, !!b && (sale.get(d.c) || 0) > d.m);
      if (!egal(r, i)) { E.push(ecrireCle(d.c, r === undefined ? undefined : structuredClone(r))); aMontrer = true; }
      bases.set(d.c, { v: d.v, u: d.u }); if (egal(r, d.v)) sale.delete(d.c); else if (!sale.has(d.c)) sale.set(d.c, Date.now());
      if (!(compte.depuis > d.t)) compte.depuis = d.t; notes.push(d.c);
    }
    await Promise.all(E); await noter(notes); return;
  }
}
const noter = cles => ecrire(s => { for (const c of cles) { if (bases.has(c)) s.put(bases.get(c), 'base:' + c); if (sale.has(c)) s.put(sale.get(c), 'sale:' + c); else s.delete('sale:' + c); } s.put(compte, 'compte'); });
async function pousser() {
  const ici = await lireCles([...sale.keys()]), L = [...sale].map(([c, m]) => ({ c, m, v: normal(ici.get(c)), b: bases.get(c) })), rien = L.filter(x => egal(x.v, x.b?.v));
  for (const x of rien) sale.delete(x.c); if (rien.length) await noter(rien.map(x => x.c));
  const envoi = L.filter(x => !rien.includes(x));
  for (let i = 0; i < envoi.length; i += 100) {
    const lot = envoi.slice(i, i + 100), r = await baseDonnees(':commit', { writes: lot.map(({ c, m, v, b }) => ({
      update: { name: `${DOCS}/users/${compte.uid}/kv/${c}`, fields: { v: v === undefined ? { nullValue: null } : { stringValue: JSON.stringify(v) }, m: { integerValue: String(m) } } },
      updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: b ? { updateTime: b.u } : { exists: false } })) });
    lot.forEach((x, k) => { bases.set(x.c, { v: x.v, u: r.writeResults[k].updateTime }); if (sale.get(x.c) === x.m) sale.delete(x.c); }); await noter(lot.map(x => x.c));
  }
}

// ---------- quand synchroniser ----------
let enCours = null, encore = false, minuterie, aMontrer = false, etatS = '';
const CONFLIT = ['ALREADY_EXISTS', 'FAILED_PRECONDITION', 'ABORTED'], verrou = f => (navigator.locks ? navigator.locks.request('radis-nuage', { signal: AbortSignal.timeout?.(25000) }, f) : f());
async function tour() {
  await relire(); if (!compte || compte.perime) return;
  for (let essai = 0; ; essai++) try { await ranger(await tirer()); await pousser(); compte.vu = Date.now(); await ecrire(s => s.put(compte, 'compte')); return; } catch (e) {
    if (!CONFLIT.includes(e.statut) || essai > 4) throw e; if (essai) compte.depuis = null; // un autre appareil vient d'écrire : on relit puis on recommence
  }
}
export function synchroniser() {
  if (!compte || compte.perime) return Promise.resolve(false); if (enCours) { encore = true; return enCours; }
  clearTimeout(minuterie); etatS = 'encours'; afficher();
  enCours = verrou(tour).then(() => { etatS = ''; return true; }, e => { etatS = e.code === 'OCCUPE' ? '' : e.code === 'RESEAU' ? 'horsligne' : 'erreur'; if (e.code === 'OCCUPE') planifier(2500); if (compte?.perime) message('Ta connexion a expiré : reconnecte-toi dans Profil'); return false; })
    .finally(() => { enCours = null; montrer(); afficher(); if (encore) { encore = false; planifier(300); } });
  return enCours;
}
const planifier = ms => { clearTimeout(minuterie); minuterie = setTimeout(synchroniser, ms); };
/** Redessine l'écran avec les nouveautés, sauf pendant une saisie. */
function montrer() {
  if (!aMontrer || $('dialog[open]') || document.activeElement?.closest?.('#ecran input, #ecran textarea')) return;
  aMontrer = false; theme(); redessiner();
}
const afficher = () => { if (!$('dialog[open]')) $$('[data-etat-nuage]').forEach(e => { e.textContent = etatTexte(); }); };
siSauve(c => { coup++; if (!compte) return; sale.set(c, Math.max(Date.now(), (sale.get(c) || 0) + 1)); ecrire(s => s.put(sale.get(c), 'sale:' + c)).catch(() => {}); afficher(); planifier(1200); });
siAutreOnglet(() => { aMontrer = true; montrer(); });
export async function demarrer() {
  try { db = await ouvrir(); await relire(); } catch { return; }
  if (!compte) return;
  const ici = await lireCles();
  for (const [c, v] of ici) if (!sale.has(c) && !egal(normal(v), bases.get(c)?.v)) sale.set(c, Date.now()); // filet : un changement jamais marqué
  for (const [c, b] of bases) if (b.v !== undefined && !sale.has(c) && !ici.has(c)) await ecrireCle(c, structuredClone(b.v)); // filet : une valeur perdue par le navigateur
  await noter([...sale.keys()]); synchroniser();
}
addEventListener('online', () => synchroniser()); addEventListener('focusout', () => setTimeout(montrer, 60));
document.addEventListener('visibilitychange', () => { if (!document.hidden || sale.size) synchroniser(); });
setInterval(() => { if (!document.hidden) { montrer(); if (navigator.onLine) synchroniser(); } }, 30000);

// ---------- écrans ----------
export const connecte = () => !!compte;
export function etatTexte() {
  if (!compte) return 'Retrouve tes données sur tous tes appareils'; if (compte.perime) return 'Connexion expirée : reconnecte-toi';
  const n = sale.size, x = n > 1 ? 's' : '';
  if (etatS === 'horsligne' || !navigator.onLine) return n ? `Hors connexion, ${n} changement${x} à envoyer` : 'Hors connexion';
  if (etatS === 'erreur') return 'Le service ne répond pas, Radis réessaiera'; return n ? 'Envoi en cours…' : compte.vu ? 'À jour sur tous tes appareils' : 'Première synchronisation…';
}
export const carte = () => `<section aria-labelledby="t-co"><div class="s-tete"><h2 id="t-co">Mon compte</h2></div><${compte ? 'a href="#/compte"' : 'button data-a="connexion"'} class="bloc programme"><i class="l-e" aria-hidden="true">☁️</i><span><b>${compte ? esc(compte.email) : 'Se connecter'}</b><small data-etat-nuage>${etatTexte()}</small></span>${ic('droite')}</${compte ? 'a' : 'button'}></section>`;
export function rendre() {
  if (!compte) return `${tetePage('Mon compte', '#/profil')}${carte()}`;
  return `${tetePage('Mon compte', '#/profil')}<section class="bloc texte"><h2>${esc(compte.email)}</h2><p data-etat-nuage role="status">${etatTexte()}</p>${compte.perime ? '<button class="btn large" data-a="connexion">Me reconnecter</button>' : '<button class="btn large" data-a="synchro">Synchroniser maintenant</button>'}</section>
  <section class="bloc texte"><h2>Sur un autre appareil</h2><p>Ouvre Radis, touche « J’ai déjà un compte » et connecte-toi avec le même e-mail et le même mot de passe.</p><p class="aide">Tes repas et ton poids sont gardés chez Google (Firebase), sur des serveurs en Europe. Seul ton compte peut les lire dans Radis.</p></section>
  <button class="lien danger" data-a="deconnexion">Se déconnecter de cet appareil</button>`;
}
const MOTS = { EMAIL_EXISTS: 'Cet e-mail a déjà un compte : choisis « Se connecter ».', INVALID_LOGIN_CREDENTIALS: 'E-mail ou mot de passe incorrect.', INVALID_PASSWORD: 'E-mail ou mot de passe incorrect.', EMAIL_NOT_FOUND: 'E-mail ou mot de passe incorrect.', INVALID_EMAIL: 'Cet e-mail n’est pas valide.', MISSING_EMAIL: 'Écris ton e-mail.', WEAK_PASSWORD: 'Choisis un mot de passe plus long.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Trop d’essais. Attends quelques minutes.', USER_DISABLED: 'Ce compte est désactivé.', OPERATION_NOT_ALLOWED: 'La création de compte est fermée.', ADMIN_ONLY_OPERATION: 'La création de compte est fermée.', RESEAU: 'Pas de connexion internet.' };
const enClair = e => MOTS[e.code] || 'Ça n’a pas marché. Réessaie dans un instant.';
function connexion(creer) {
  const f = feuille(creer ? 'Créer mon compte' : 'Se connecter', `<div class="segment" role="group" aria-label="Compte"><button type="button" data-m="1" aria-pressed="${creer}">Créer un compte</button><button type="button" data-m="" aria-pressed="${!creer}">Se connecter</button></div><form><label class="champ">E-mail<input name="e" type="email" autocomplete="username" autocapitalize="none" value="${esc(compte?.email || '')}" required></label><label class="champ">Mot de passe<input name="p" type="password" autocomplete="${creer ? 'new-password' : 'current-password'}" required></label><p class="aide">${creer ? 'Au moins 8 caractères. Ce que tu as déjà noté ici sera envoyé dans ton compte.' : 'Le même e-mail et le même mot de passe que sur ton autre appareil.'}</p><p class="erreur" role="alert"></p><button class="btn large">${creer ? 'Créer mon compte' : 'Se connecter'}</button>${creer ? '' : '<button type="button" class="lien" data-oubli>Mot de passe oublié</button>'}</form>`, { classe: 'plein' });
  const F = $('form', f), dire = t => { $('.erreur', f).textContent = t; }, b = $('.btn', F);
  $$('[data-m]', f).forEach(x => { x.onclick = () => { if (!!x.dataset.m !== creer) { const e = F.e.value; f.close(); $('input[name=e]', connexion(!!x.dataset.m)).value = e; } }; });
  if (!creer) $('[data-oubli]', F).onclick = async () => { const e = F.e.value.trim(); if (!F.e.checkValidity()) return dire('Écris d’abord ton e-mail.'); try { await appel(`${AUTH}sendOobCode?key=${CLE}`, { requestType: 'PASSWORD_RESET', email: e }, { entetes: { 'X-Firebase-Locale': 'fr' } }); dire('Si ce compte existe, un e-mail vient de partir. Regarde aussi les indésirables.'); } catch (x) { dire(enClair(x)); } };
  F.noValidate = true;
  F.onsubmit = async ev => {
    ev.preventDefault(); const email = F.e.value.trim(), password = F.p.value; dire(''); if (!email || !F.e.checkValidity()) return dire('Cet e-mail n’est pas valide.'); if (creer ? password.length < 8 : !password) return dire(creer ? 'Le mot de passe doit faire au moins 8 caractères.' : 'Écris ton mot de passe.');
    b.disabled = true;
    try {
      const j = await appel(`${AUTH}${creer ? 'signUp' : 'signInWithPassword'}?key=${CLE}`, { email, password, returnSecureToken: true });
      if (compte && compte.uid !== j.localId) return dire(`Cet appareil est lié à ${compte.email}. Déconnecte-le d’abord.`);
      await relier(j); f.close(); const ok = await synchroniser(); message(ok ? 'Connecté : tes données te suivent partout' : 'Connecté. Tes données partiront dès que possible'); redessiner();
    } catch (e) { dire(enClair(e)); } finally { b.disabled = false; }
  };
  return f;
}
async function relier(j) {
  jeton = { id: j.idToken, fin: Date.now() + (j.expiresIn - 120) * 1000 }; const neuf = !compte;
  compte = { ...(compte || { depuis: null, vu: 0 }), uid: j.localId, email: j.email, jeton: j.refreshToken, perime: false };
  if (neuf) { sale = new Map(); bases = new Map(); for (const c of (await lireCles()).keys()) sale.set(c, Date.now()); }
  await ecrire(s => { if (neuf) s.clear(); s.put(compte, 'compte'); for (const [c, m] of sale) s.put(m, 'sale:' + c); });
}
/** Après « Tout effacer » : les autres appareils et la copie en ligne se vident aussi. */
export async function toutRetirer() { if (!compte) return; for (const c of bases.keys()) sale.set(c, Date.now()); await noter([...bases.keys()]); await synchroniser(); }
export const actions = {
  connexion: () => { connexion(!compte); }, dejaCompte: () => { connexion(false); },
  async synchro() { message(await synchroniser() ? 'Tout est à jour' : etatTexte()); redessiner(); },
  async deconnexion() {
    if (!await confirmer('Se déconnecter ?', 'Tes données restent dans ton compte. Elles seront retirées de cet appareil.', 'Me déconnecter', 'Annuler')) return;
    await synchroniser(); if (sale.size && !await confirmer('Des changements ne sont pas envoyés', 'Si tu te déconnectes maintenant, ils seront perdus. Avec internet, Radis les enverra avant.', 'Continuer quand même', 'Attendre')) return;
    await verrou(async () => { compte = null; jeton = null; sale = new Map(); bases = new Map(); await ecrire(s => s.clear()); await vider(); }); theme(); aller('#/'); redessiner();
  },
};
