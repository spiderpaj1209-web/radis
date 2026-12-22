// Fusion à trois : « base » est la dernière version commune, « ici » cet appareil, « la » la version en ligne.
// Rien n'est écrasé : deux repas notés le même jour sur deux appareils restent tous les deux.
const liste = Array.isArray, objet = x => !!x && typeof x === 'object' && !liste(x);
export const normal = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
export function egal(a, b) {
  if (a === b) return true;
  if (liste(a)) return liste(b) && a.length === b.length && a.every((x, i) => egal(x, b[i]));
  if (!objet(a) || !objet(b)) return false;
  const k = Object.keys(a); return k.length === Object.keys(b).length && k.every(x => Object.hasOwn(b, x) && egal(a[x], b[x]));
}
const cleDe = x => (objet(x) ? String(x.id ?? x.ref ?? JSON.stringify(x)) : JSON.stringify(x));
function listes(base, ici, la, iciRecent) {
  const M = l => { const n = {}; return new Map(l.map(x => { const k = cleDe(x), i = n[k] = (n[k] || 0) + 1; return [`${k}#${i}`, x]; })); }, // deux entrées identiques restent deux
    b = M(base), i = M(ici), a = M(la), r = [], tete = [];
  const garder = (k, ou) => { const v = fusion(b.get(k), i.get(k), a.get(k), iciRecent); if (v !== undefined) ou.push(v); };
  for (const k of a.keys()) garder(k, r);
  let commun = ![...i.keys()].some(k => a.has(k));
  for (const k of i.keys()) if (a.has(k)) commun = true; else garder(k, commun ? r : tete); // les listes « le plus récent d'abord » gardent leur ordre
  const l = [...tete, ...r]; return l.length && l.every(x => x?.fin) ? l.sort((x, y) => x.fin - y.fin) : l;
}
/** undefined veut dire « n'existe pas ». iciRecent tranche seulement quand la même valeur a changé des deux côtés. */
export function fusion(base, ici, la, iciRecent = false) {
  if (egal(ici, la) || egal(base, ici)) return la;
  if (egal(base, la)) return ici;
  if (liste(ici) && liste(la)) return listes(liste(base) ? base : [], ici, la, iciRecent);
  if (objet(ici) && objet(la)) {
    const b = objet(base) ? base : {}, r = {};
    for (const k of new Set([...Object.keys(la), ...Object.keys(ici)])) { const v = fusion(b[k], ici[k], la[k], iciRecent); if (v !== undefined) r[k] = v; }
    return r;
  }
  return iciRecent ? ici : la;
}
