// Least Games players have no avatar of their own, so each one is given a member of the community. Somebody whose name matches one gets that one.
export function dress(P, CH) {
  const K = Object.keys(CH), used = new Set(), out = {}, us = Object.keys(P).sort((a, b) => (P[a].joinedAt || 0) - (P[b].joinedAt || 0) || (a < b ? -1 : 1)), bare = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const give = (u, k) => { used.add(k); out[u] = Object.assign({}, P[u], { ch: k }); };
  us.forEach((u) => { const n = bare(P[u].name), k = K.find((x) => !used.has(x) && bare(CH[x].name).length > 2 && (n === bare(CH[x].name) || n.includes(bare(CH[x].name)))); if (k) give(u, k); });
  us.forEach((u) => { if (out[u]) return; let h = 7; for (const c of u) h = (h * 31 + c.charCodeAt(0)) >>> 0; let k = null; for (let i = 0; i < K.length && !k; i++) { const q = K[(h + i) % K.length]; if (!used.has(q)) k = q; } give(u, k || K[h % K.length]); });
  return out;
}
