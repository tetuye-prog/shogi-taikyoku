// 人・獣・霊・巨人・竜の形と動き。前は +z。腕は肩、足は腰を軸に回す
const WEP = {
  sword: (c = '#cfd6de', g = '#d9a93a') => [['b', [.09, 1.15, .035], [0, .72, 0], c], ['c', [0, .06, .18, 4], [0, 1.38, 0], c], ['b', [.4, .08, .1], [0, .13, 0], g], ['c', [.04, .04, .28, 6], [0, -.03, 0], '#4a3020'], ['s', [.07, 0], [0, -.2, 0], g]],
  great: (c = '#c3cad3', g = '#8a6a34') => [['b', [.17, 1.75, .05], [0, 1.1, 0], c], ['c', [0, .11, .26, 4], [0, 2.08, 0], c], ['b', [.62, .1, .13], [0, .2, 0], g], ['c', [.05, .05, .5, 6], [0, -.05, 0], '#3d271a'], ['s', [.09, 0], [0, -.33, 0], g]],
  spear: (c = '#cfd6de') => [['c', [.04, .04, 2.5, 6], [0, .5, 0], '#6b4a2e'], ['c', [0, .11, .5, 4], [0, 1.98, 0], c], ['c', [.07, .07, .12, 6], [0, 1.7, 0], '#c8412b']],
  mace: (c = '#8b9098', g = '#d9a93a') => [['c', [.045, .05, 1.05, 6], [0, .4, 0], '#5c3f27'], ['s', [.2, 0], [0, 1.02, 0], c], ['b', [.5, .16, .1], [0, 1.02, 0], c], ['b', [.1, .16, .5], [0, 1.02, 0], c], ['c', [0, .06, .16, 5], [0, 1.24, 0], g]],
  axe: (c = '#9aa1aa') => [['c', [.05, .05, 1.5, 6], [0, .5, 0], '#4a3020'], ['b', [.5, .5, .06], [.25, 1.05, 0], c], ['b', [.14, .72, .07], [.5, 1.05, 0], '#d5dbe2']],
  bow: () => [['c', [.03, .035, .75, 5], [0, .34, .1], '#6b4a2e', [.35, 0, 0]], ['c', [.03, .035, .75, 5], [0, -.34, .1], '#6b4a2e', [-.35, 0, 0]], ['b', [.015, 1.36, .015], [0, 0, -.03], '#e6e0d2']],
  staff: (c = '#7fb6d8') => [['c', [.04, .05, 1.9, 6], [0, .45, 0], '#3d271a'], ['s', [.15, 0], [0, 1.5, 0], c], ['c', [.18, .1, .16, 5], [0, 1.36, 0], '#8a6a34']], none: () => []
};
const SHIELD = (a, b) => [['b', [.62, .78, .08], [0, .06, 0], a], ['c', [.31, .02, .34, 4], [0, -.48, 0], a, [0, PI / 4, 0]], ['b', [.12, .84, .1], [0, .04, .01], b], ['b', [.62, .12, .1], [0, .12, .01], b], ['s', [.1, 0], [0, .12, .08], '#d9dde2']];
const HELM = {
  none: (o) => [['b', [.44, .2, .44], [0, .42, -.02], o.hair], ['b', [.44, .34, .14], [0, .26, -.19], o.hair]],
  long: (o) => [['b', [.46, .2, .46], [0, .42, -.02], o.hair], ['b', [.48, .62, .16], [0, .12, -.2], o.hair], ['b', [.1, .4, .3], [.2, .2, -.05], o.hair], ['b', [.1, .4, .3], [-.2, .2, -.05], o.hair]],
  beard: (o) => [['b', [.44, .16, .44], [0, .44, -.02], o.hair], ['b', [.36, .3, .12], [0, .04, .2], o.hair]],
  hood: (o) => [['c', [.16, .36, .56, 7], [0, .3, -.04], o.cloth2], ['c', [.36, .42, .16, 7], [0, .0, -.02], o.cloth2]],
  kettle: (o) => [['c', [.12, .27, .2, 9], [0, .5, 0], o.metal], ['c', [.27, .42, .08, 9], [0, .39, 0], o.metal]],
  great: (o) => [['c', [.25, .27, .5, 8], [0, .27, 0], o.metal], ['b', [.4, .05, .08], [0, .3, .24], '#0d0b12'], ['b', [.05, .4, .05], [0, .24, .27], o.trim || '#d9a93a'], ['c', [.08, .25, .12, 8], [0, .57, 0], o.metal]],
  plume: (o) => [...HELM.great(o), ['b', [.09, .34, .62], [0, .78, -.1], o.cloth], ['b', [.08, .4, .12], [0, .5, -.38], o.cloth]],
  crown: (o) => [...HELM.long(o), ['c', [.28, .26, .12, 8], [0, .5, 0], '#d9a93a'], ...[0, 1, 2, 3, 4].map(i => ['c', [0, .05, .22, 4], [sin(i * 1.257) * .25, .65, cos(i * 1.257) * .25], '#d9a93a'])],
  mask: (o) => [['c', [.26, .26, .46, 8], [0, .27, 0], '#1c1a20'], ['c', [0, .13, .55, 6], [0, .2, .42], '#e6dcc0', [PI / 2 + .25, 0, 0]], ['s', [.07, 0], [.11, .32, .22], '#c8412b'], ['s', [.07, 0], [-.11, .32, .22], '#c8412b'], ['c', [.45, .45, .04, 10], [0, .47, 0], '#141218'], ['c', [.24, .26, .24, 9], [0, .6, 0], '#141218']],
  horn: (o) => [...HELM.great(o), ['c', [0, .08, .5, 5], [.34, .55, 0], '#e6dcc0', [0, 0, -.7]], ['c', [0, .08, .5, 5], [-.34, .55, 0], '#e6dcc0', [0, 0, .7]]],
  scarf: (o) => [['c', [.24, .3, .24, 8], [0, .46, 0], o.cloth2], ['b', [.42, .16, .12], [0, .1, .2], o.cloth2], ['b', [.14, .3, .08], [.12, .3, -.25], o.cloth2]]
};
const pivot = (g, x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); if (g) p.add(g); return p };
function humanoid(o) {
  o = { skin: '#d8a47c', cloth: '#7d3b2c', cloth2: '#4a3a30', metal: '#8d949d', hair: '#5a3a22', helm: 'none', wep: 'none', legs: '#4a3a30', ...o };
  const mat = MAT.clone(), M = (k, l) => mesh(geoK(k, () => l), mat), g = new THREE.Group(), root = pivot(null, 0, .92, 0), id = JSON.stringify(o), arm = o.armor;
  const torso = [['b', [.56, .62, .34], [0, .36, 0], arm ? o.metal : o.cloth], ['b', [.6, .16, .38], [0, .08, 0], '#3d271a'], ['b', [.14, .14, .06], [0, .08, .2], '#d9a93a'], ...(arm ? [['b', [.36, .5, .06], [0, .34, .18], o.cloth], ['s', [.2, 0], [.36, .6, 0], o.metal], ['s', [.2, 0], [-.36, .6, 0], o.metal]] : [['b', [.6, .1, .36], [0, .62, 0], o.cloth2]]), ...(o.robe ? [['c', [.3, .52, 1.0, 8], [0, -.42, 0], o.cloth]] : [['c', [.31, .4, .4, 7], [0, -.12, 0], arm ? o.cloth : o.cloth2]])];
  const body = M('t' + id, torso); root.add(body);
  const eye = o.eye || '#1c1410', head = pivot(M('h' + id, [['b', [.38, .42, .38], [0, .22, 0], o.skin], ['b', [.06, .07, .03], [.09, .25, .2], eye], ['b', [.06, .07, .03], [-.09, .25, .2], eye], ['b', [.07, .09, .07], [0, .17, .21], o.skin], ...HELM[o.helm](o)]), 0, .7, 0); root.add(head);
  const armG = s => M('a' + s + id, [['b', [.18, .38, .2], [0, -.16, 0], arm ? o.metal : o.cloth], ['b', [.15, .34, .16], [0, -.46, .03], arm ? '#5b6068' : o.skin], ['b', [.17, .15, .18], [0, -.66, .04], arm ? o.metal : o.skin]]);
  const aR = pivot(armG('r'), -.38, .58, 0), aL = pivot(armG('l'), .38, .58, 0), wr = pivot(null, 0, -.66, .06); root.add(aR, aL); aR.add(wr);
  const legG = () => M('l' + id, [['b', [.21, .46, .23], [0, -.2, 0], o.legs], ['b', [.19, .46, .21], [0, -.62, 0], arm ? o.metal : '#3d271a'], ['b', [.21, .13, .36], [0, -.86, .06], '#2c1d14']]), lR = pivot(legG(), -.15, 0, 0), lL = pivot(legG(), .15, 0, 0); root.add(lR, lL);
  const setWep = l => { wr.clear(); if (l.length) wr.add(mesh(geo(l), mat)) }; if (o.wep !== 'none') wr.add(M('w' + o.wep + (o.wc || ''), WEP[o.wep](o.wc)));
  if (o.shield) { const s = M('s' + o.shield, SHIELD(o.shield, o.sh2 || '#d9a93a')); s.position.set(.1, -.5, .12); s.rotation.y = .5; aL.add(s) }
  let cape; if (o.cape) { cape = pivot(M('c' + o.cape, [['b', [.66, 1.15, .05], [0, -.56, 0], o.cape], ['b', [.8, .3, .05], [0, -1.05, -.02], o.cape]]), 0, .62, -.2); root.add(cape) }
  g.add(root); g.scale.setScalar(o.h || 1); return { kind: 'man', g, mat, root, body, head, aR, aL, lR, lL, wr, cape, setWep, o, size: (o.h || 1) }
}
function beast(o) { // 四つ足
  const mat = MAT.clone(), g = new THREE.Group(), id = 'q' + JSON.stringify(o), M = (k, l) => mesh(geoK(id + k, () => l), mat), c = o.c, d = o.d, L = o.l || 1.3, H = o.leg || .7, W = o.w || .5, root = pivot(null, 0, H, 0);
  root.add(M('b', [['b', [W, W * 1.05, L], [0, .22, 0], c], ['b', [W * 1.15, W * 1.2, L * .42], [0, .28, L * .3], o.mane || c], ['b', [W * .8, .1, L * .9], [0, .24 + W * .52, -.04], d], ...(o.saddle ? [['b', [W * 1.1, .14, .6], [0, .3 + W * .5, 0], '#7d3b2c'], ['b', [W * 1.2, .5, .5], [0, .2, 0], '#c8412b']] : [])]));
  const hs = o.head || .36, nk = o.neck || 0, head = pivot(M('h', [...(nk ? [['b', [.28, nk, .36], [0, nk / 2 - .1, 0], c, [.35, 0, 0]], ['b', [.1, nk, .16], [0, nk / 2, -.22], d, [.35, 0, 0]]] : []), ['b', [hs, hs, hs * 1.05], [0, nk + .06, .12 + nk * .3], c], ['b', [hs * .6, hs * .5, hs * 1.1], [0, nk - .02, hs * .95 + nk * .3], o.snout || d], ['b', [.07, .06, .04], [hs * .3, nk + .13, .14 + hs * .52 + nk * .3], o.eye || '#ffcf4a'], ['b', [.07, .06, .04], [-hs * .3, nk + .13, .14 + hs * .52 + nk * .3], o.eye || '#ffcf4a'], ['c', [0, .08, .24, 4], [hs * .32, nk + hs * .62, .05 + nk * .3], d], ['c', [0, .08, .24, 4], [-hs * .32, nk + hs * .62, .05 + nk * .3], d], ...(o.tusk ? [['c', [0, .05, .3, 4], [.14, .06, .5], '#f1e4c3', [-.5, 0, -.2]], ['c', [0, .05, .3, 4], [-.14, .06, .5], '#f1e4c3', [-.5, 0, .2]]] : []), ...(o.horn ? [['c', [0, .09, .7, 5], [.15, nk + .4, -.1], '#cfe6ef', [-1, 0, -.2]], ['c', [0, .09, .7, 5], [-.15, nk + .4, -.1], '#cfe6ef', [-1, 0, .2]]] : [])]), 0, .32, L * .5); root.add(head);
  const lg = [['b', [W * .32, H * .6, W * .4], [0, -H * .24, 0], c], ['b', [W * .24, H * .55, W * .26], [0, -H * .68, 0], d], ['b', [W * .3, .1, W * .4], [0, -H + .05, .04], d]], legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => { const p = pivot(M('l', lg), a * W * .38, .05, b * L * .36); root.add(p); return p });
  const tail = pivot(M('t', o.wing ? [['c', [.05, .24, L, 6], [0, 0, -L * .5], c, [-PI / 2, 0, 0]], ['c', [0, .3, .5, 4], [0, 0, -L * 1.05], d, [-PI / 2, 0, 0]]] : [['b', [.12, .12, L * .5], [0, -.05, -L * .25], d]]), 0, .34, -L * .48); root.add(tail);
  let wings; if (o.wing) wings = [1, -1].map(s => { const p = pivot(M('w' + s, [['b', [2.2, .1, .14], [s * 1.1, 0, .2], c], ['b', [2.1, .03, 1.1], [s * 1.1, -.02, -.35], o.wing], ['b', [1.2, .03, .7], [s * 1.7, -.03, -1], o.wing, [0, s * .3, 0]]]), s * W * .45, .5, L * .15); root.add(p); return p });
  g.add(root); g.scale.setScalar(o.h || 1); return { kind: 'beast', g, mat, root, body: root, head, legs, tail, wings, H, o, size: o.h || 1 }
}
function wraith(o) { // 宙に浮く霊
  const mat = MAT.clone(); mat.transparent = true; mat.opacity = .86; const M = (k, l) => mesh(geoK('v' + JSON.stringify(o) + k, () => l), mat), g = new THREE.Group(), root = pivot(null, 0, 1.2, 0);
  root.add(M('b', [['c', [.24, .5, 1.1, 7], [0, 0, 0], o.c], ['c', [.5, .1, .7, 7], [0, -.85, -.06], o.d], ['c', [.4, .3, .2, 7], [0, .55, 0], o.d]])); const head = pivot(M('h', [['c', [.08, .36, .62, 7], [0, .25, -.05], o.c], ['s', [.24, 0], [0, .16, .06], '#0d0b12'], ['s', [.055, 0], [.09, .2, .27], o.eye], ['s', [.055, 0], [-.09, .2, .27], o.eye]]), 0, .6, 0); root.add(head);
  const A = s => M('a', [['c', [.09, .2, .7, 6], [0, -.3, 0], o.c], ['b', [.13, .2, .1], [0, -.72, 0], '#c9d3cc']]), aR = pivot(A(), -.32, .48, 0), aL = pivot(A(), .32, .48, 0), wr = pivot(o.wep ? M('w', WEP[o.wep](o.wc)) : null, 0, -.7, .04); aR.add(wr); root.add(aR, aL); g.add(root); g.scale.setScalar(o.h || 1); return { kind: 'ghost', g, mat, root, body: root, head, aR, aL, wr, o, size: o.h || 1 }
}
function golem(o) {
  const mat = MAT.clone(), M = (k, l) => mesh(geoK('g' + JSON.stringify(o) + k, () => l), mat), g = new THREE.Group(), root = pivot(null, 0, 1.05, 0), { c, d, e } = o;
  root.add(M('b', [['b', [1.3, 1.1, .85], [0, .55, 0], c], ['b', [.9, .5, .7], [0, -.05, 0], d], ['b', [.4, .4, .12], [0, .6, .42], e], ['b', [.7, .5, .7], [.62, 1.05, 0], d, [0, .3, .2]], ['b', [.7, .5, .7], [-.62, 1.05, 0], d, [0, -.3, -.2]]])); const head = pivot(M('h', [['b', [.5, .42, .5], [0, .2, .1], d], ['b', [.36, .08, .06], [0, .24, .37], e]]), 0, 1.1, 0); root.add(head);
  const A = () => M('a', [['b', [.42, .7, .42], [0, -.3, 0], c], ['b', [.56, .7, .56], [0, -.95, .04], d], ['b', [.6, .14, .6], [0, -.66, .04], e]]), aR = pivot(A(), -.85, .85, 0), aL = pivot(A(), .85, .85, 0), Lg = () => M('l', [['b', [.45, .55, .45], [0, -.3, 0], c], ['b', [.56, .5, .62], [0, -.78, .04], d]]), lR = pivot(Lg(), -.36, 0, 0), lL = pivot(Lg(), .36, 0, 0), wr = pivot(null, 0, -1.2, 0); aR.add(wr); root.add(aR, aL, lR, lL); g.add(root); g.scale.setScalar(o.h || 1); return { kind: 'golem', g, mat, root, body: root, head, aR, aL, lR, lL, wr, o, size: (o.h || 1) * 1.25 }
}
const MODEL = { man: humanoid, beast, ghost: wraith, golem };
// 姿勢。st 状態、k その状態の進み 0〜1、sp 歩く速さ、ph 歩きの位相
const R3 = (p, x = 0, y = 0, z = 0, s = 1) => { if (!p) return; p.rotation.x += (x - p.rotation.x) * s; p.rotation.y += (y - p.rotation.y) * s; p.rotation.z += (z - p.rotation.z) * s };
function pose(m, st, k, sp, ph, dt, a = {}) {
  const S = min(1, dt * 16), F = min(1, dt * 30), w = min(1, sp / 3), sw = sin(ph) * w, r = m.root, hu = m.kind !== 'beast', base = { man: .92, golem: 1.05, ghost: 1.2 }[m.kind] || m.H; let ry = base + abs(cos(ph)) * .06 * w, rx = 0, rz = 0, by = 0;
  if (hu) {
    const idle = sin(performance.now() / 700 + m.g.id) * .04, gl = m.kind === 'ghost'; if (gl) ry += sin(performance.now() / 500 + m.g.id) * .15;
    let R = [sw * .8 - .1 + idle, 0, -.12], L = [-sw * .8 - .1 - idle, 0, .12], W = [.5, 0, 0], legR = [-sw * .95], legL = [sw * .95], q = S, two = a.two; rx = w * .1 + (sp > 7 ? .14 : 0);
    if (two) { R = [-.7 + sw * .2, .3, 0]; L = [-.9 + sw * .2, -.55, .1]; W = [-.2, 0, .3] }
    if (st === 'guard') { L = [-1.35, -.5, .1]; R = [-.4, 0, -.2]; W = [.2, 0, 0]; by = .3; if (two) { R = [-1.4, .5, 0]; L = [-1.5, -.5, 0]; W = [0, 0, 1.3] } }
    else if (st === 'atk' || st === 'wind' || st === 'act') {
      const v = a.v || 0, t = st === 'wind' ? 0 : st === 'act' ? 1 : k < .32 ? 0 : k < .55 ? 1 : 2; q = t === 1 ? F : S * 1.2; const P = [[[[-2.7, 0, -.3], [-.4, 0, 0], .55], [[-.75, .1, .3], [1.5, 0, 0], -.7]], [[[-1.5, 1.2, .3], [1.4, 0, 0], -.95], [[-1.4, -1.1, -.4], [1.5, 0, 0], .9]], [[[-3, 0, 0], [-.7, 0, 0], .1], [[-.5, 0, .1], [1.45, 0, 0], -.1]], [[[-.5, 0, -.6], [1.35, 0, 0], .8], [[-1.55, 0, .15], [1.55, 0, 0], -.5]], [[[-1.6, 0, 0], [.2, 0, 0], .2], [[-1.5, 0, 0], [.2, 0, 0], .2]]][v % 5][t ? 1 : 0]; R = P[0]; W = P[1]; by = P[2]; L = two ? [R[0] + .1, -.5, 0] : [t ? .3 : -.6, 0, .4]; rx = t ? .28 : -.12; legR = [t ? -.6 : .3]; legL = [t ? .5 : -.35]
    } else if (st === 'dodge') { m.g.rotation.x = 0; rx = k * PI * 2; ry = base - sin(k * PI) * .35; R = [-1.8, 0, 0]; L = [-1.8, 0, 0]; legR = [-1.6]; legL = [-1.4]; q = F; r.rotation.x = rx }
    else if (st === 'hurt') { rx = -.35; R = [.5, 0, -.7]; L = [.5, 0, .7]; q = F } else if (st === 'drink') { L = [-2.2, -.4, 0]; rx = -.15 }
    else if (st === 'pray') { R = [-1.3, .55, 0]; L = [-1.3, -.55, 0]; W = [-1, 0, 0]; ry = base - .32; legR = [-1.3]; legL = [.5] } else if (st === 'cast') { R = [-2.9, 0, -.2]; L = [-2.7, 0, .3]; W = [0, 0, 0]; rx = -.15 }
    else if (st === 'ride') { legR = [-1.1]; legL = [-1.1]; R = [-.9, .2, 0]; L = [-.9, -.2, 0]; ry = base + .62 / m.size; rx = .1; R3(m.lR, -1.1, 0, -.4, S); R3(m.lL, -1.1, 0, .4, S) }
    else if (st === 'dead') { rx = -PI / 2 * ss(0, .35, k); ry = lerp(base, .25, ss(0, .4, k)); R = [-.4, 0, -1]; L = [-.4, 0, 1] } else if (st === 'stun') { rx = .35; R = [.2, 0, 0]; L = [.2, 0, 0]; by = sin(performance.now() / 160) * .2 }
    if (st === 'dodge') { r.position.y = ry } else { if (abs(r.rotation.x) > 3) r.rotation.x -= Math.sign(r.rotation.x) * PI * 2; r.position.y += (ry - r.position.y) * S; r.rotation.x += (rx - r.rotation.x) * q; r.rotation.y += (by - r.rotation.y) * q }
    R3(m.aR, ...R, q); R3(m.aL, ...L, q); R3(m.wr, ...W, q); if (st !== 'ride') { R3(m.lR, ...legR, 0, 0, S); R3(m.lL, ...legL, 0, 0, S) } if (m.cape) R3(m.cape, .12 + w * .5 + (sp > 7 ? .3 : 0) + sin(ph * 2) * .05, 0, 0, S); R3(m.head, st === 'talk' ? sin(performance.now() / 260) * .08 : 0, -by * .7, 0, S)
  } else {
    const g = [sw, -sw, -sw, sw]; let hx = 0, q = S; if (st === 'wind') { rx = -.18; ry = base - .16; hx = -.5 } else if (st === 'act') { rx = .12; hx = .45; q = F; g[0] = g[1] = -1.1; g[2] = g[3] = .9 } else if (st === 'hurt' || st === 'stun') { rx = -.2; hx = .5 } else if (st === 'dead') { rz = PI / 2 * ss(0, .3, k); ry = lerp(base, .3, ss(0, .3, k)) } else if (st === 'cast') { rx = -.55; hx = -.4 }
    r.position.y += (ry - r.position.y) * S; R3(r, rx, 0, rz, q); R3(m.head, hx + sin(ph) * .05, 0, 0, q); m.legs.forEach((l, i) => R3(l, g[i] * .8, 0, 0, S)); R3(m.tail, sin(performance.now() / 300) * .15, sin(performance.now() / 350) * .3, 0, S); if (m.wings) m.wings.forEach((p, i) => R3(p, 0, 0, (i ? -1 : 1) * (.35 + sin(performance.now() / 260) * (st === 'cast' || st === 'act' ? .6 : .18)), S))
  }
}
