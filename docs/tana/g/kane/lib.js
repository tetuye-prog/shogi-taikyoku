// 共通の道具：数学、乱数、部品から形を組み立てる geo()
const { sin, cos, abs, min, max, hypot, floor, sqrt, atan2, PI, round } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const wrap = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI };
const turn = (a, b, s) => a + clamp(wrap(b - a), -s, s); // 向きを s だけ近づける
const rng = s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295 };
function noise(x, y, s) { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) }
const fbm = (x, y, s) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 7) * .3 + noise(x * 4.3, y * 4.3, s + 13) * .15;
const strSeed = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) & 0xffffff, 7);

// 部品 [種類, 寸法, 位置, 色, 回転]。b=箱 c=円柱[上半径,下半径,高さ,角数] s=球 p=三角屋根[幅,高さ,奥行]
const PRIM = {};
function prim(t, d) {
  const k = t + d; if (PRIM[k]) return PRIM[k]; let g;
  if (t === 'b') g = new THREE.BoxGeometry(...d);
  else if (t === 'c') g = new THREE.CylinderGeometry(d[0], d[1], d[2], d[3] || 7);
  else if (t === 's') g = new THREE.IcosahedronGeometry(d[0], d[1] || 0);
  else { const [w, h, l] = [d[0] / 2, d[1], d[2] / 2], P = [[-w, 0, l], [w, 0, l], [0, h, l], [-w, 0, -l], [w, 0, -l], [0, h, -l]], F = [0, 1, 2, 4, 3, 5, 1, 4, 5, 1, 5, 2, 3, 0, 2, 3, 2, 5, 3, 4, 1, 3, 1, 0]; g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap(i => P[i]), 3)) }
  if (g.index) g = g.toNonIndexed(); return PRIM[k] = g.attributes.position.array;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
class Bag { // たくさんの部品を1つの形にまとめる
  constructor() { this.pos = []; this.col = [] }
  add(list, x = 0, y = 0, z = 0, ry = 0, sc = 1) {
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sc, sc, sc));
    for (const [t, d, p = [0, 0, 0], c = '#888', r] of list) {
      _e.set(...(r || [0, 0, 0])); _m.compose(_p.set(...p), _q.setFromEuler(_e), _s.set(1, 1, 1)).premultiply(M); const a = prim(t, d); _c.set(c);
      for (let i = 0; i < a.length; i += 3) { _p.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(_m); this.pos.push(_p.x, _p.y, _p.z); const v = i % 9 ? this.v : (this.v = .93 + hash(this.pos.length, i, 3) * .14); this.col.push(_c.r * v, _c.g * v, _c.b * v) }
    } return this
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.computeVertexNormals(); return g }
}
const geo = l => new Bag().add(l).geo(), GEO = {};
const geoK = (k, f) => GEO[k] ||= geo(f());
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const mesh = (g, m = MAT, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = sh; return o };
const el = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
