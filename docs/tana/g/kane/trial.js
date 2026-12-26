// 鐘の試し：鐘を鳴らした地方の鐘楼で、波になって来る影と戦う腕だめし。波をこえるたびに祝福を1つ選ぶ
// 記録は G.tr = {地方の番号: いちばん先の波}。ごほうびは、4・8・12波を初めてこえたとき。倒れても金貨は減らない
{
  Object.assign(CHM, {
    c12: ['試しの小鈴', '攻撃 +10%、体力の上限 +5%', { atk: .1, hp: .05 }], c13: ['七つ音の輪', '攻撃 +12%、受ける傷 −8%、祈りのたまり +20%', { atk: .12, def: .08, fp: .2 }]
  });
  const BL = {
    atk: ['火の祝福', '攻撃 +14%', { atk: .14 }], hp: ['大地の祝福', '体力の上限 +15%、体力も戻る', { hp: .15 }], def: ['石の祝福', '受ける傷 −9%', { def: .09 }], sk: ['星の祝福', '技の威力 +30%', { skill: .3 }],
    reg: ['風の祝福', 'スタミナの戻り +25%、走る速さ +6%', { reg: .25, spd: .06 }], fp: ['祈りの祝福', '祈りのたまり +45%', { fp: .45 }], leech: ['つゆの祝福', '敵を倒すと、体力がもう少し戻る', { leech: 1, heal: .15 }], pot: ['薬草の祝福', '薬草酒が2本ふえ、体力がすべて戻る', {}]
  };
  const EL = ['片羽の影', '鐘守の影', '名を忘れた影', '百年の影', '夜明け前の影'], kinds = () => [...new Set(R.packs.flatMap(p => p.filter(k => typeof k === 'string' && FOE[k] && !FOE[k].boss)))];
  const best = () => Object.values(G.tr || {}).reduce((a, b) => a + b, 0), pick = a => a[floor(Math.random() * a.length)], alive = () => foes.filter(f => f.tr && !f.dead).length;
  function wave() {
    const t = TR; if (!t || t.W !== W) return; t.n++; const n = t.n, L = kinds().sort((a, b) => FOE[a].hp - FOE[b].hp), big = L.filter(k => FOE[k].big), sm = L.filter(k => !FOE[k].big), el = n % 4 === 0, c = min(6, 2 + floor(n / 2)), l = [];
    if (el) { l.push({ k: pick(big.length ? big : L.slice(-1)), nm: EL[min(4, n / 4 - 1)] }); for (let i = 0; i < min(3, n / 4); i++) l.push({ k: sm[0] }) } else for (let i = 0; i < c; i++) l.push({ k: i === 0 && n > 5 && big.length && n % 2 ? pick(big) : pick(sm.length ? sm : L) });
    l.forEach((o, i) => { const a = i / l.length * 6.28 + n, q = { x: t.x + sin(a) * 10, z: t.z + cos(a) * 10 }; W.push(q, .9); const f = spawn({ ...o, ...q, tier: t.t0 + (n - 1) * .2 + max(0, n - 4) * .3, q: { q: { key: 'tr', i: 0 } } }); f.tr = 1; f.aware = 1; if (o.nm) f.hp = f.max = f.max * .7; FX.burst(f.x, f.y + 1, f.z, '#cfd8e8', 16) });
    t.on = 1; SND.play('horn'); UI.toast(`鐘の試し　第${n}波／12`, el ? `${EL[min(4, n / 4 - 1)]}があらわれた` : `影が ${l.length} 体`); UI.quest()
  }
  function clear() { for (const f of foes) if (f.tr && !f.dead) { f.hp = 0; f.dead = 1; f.st = 'dead'; f.t = 0; cancel(f) } for (const h of haz) h.t = -9; for (const s of shots) if (!s.mine) s.life = -1; if (lockT && lockT.dead) lockT = null }
  function finish(why) {
    const t = TR; if (!t) return; TR = null; clear(); const n = t.done, r = G.reg, was = (G.tr ||= {})[r] || 0, rw = []; if (n > was) G.tr[r] = n; inFight = 0;
    const pay = { o: 0, g: round(n * 14 * 1.42 ** (r + .5)) }; for (const m of [4, 8, 12]) if (was < m && n >= m) { pay.o += 2 + r; pay.g += round(LOOT(r) * m / 4) } G.ore += pay.o; if (pay.g) gain(0, pay.g);
    for (const [c, k] of [['c12', 10], ['c13', 40]]) if (best() >= k && !G.cown.includes(c)) { G.cown.push(c); rw.push(`お守り「${CHM[c][0]}」`) }
    P.hp = maxHP(); P.sta = maxST(); P.st = 'free'; P.inv = 2; P.sk = P.sk0 = P.dash = null; P.fire = P.ward = 0; G.pot = max(G.pot, t.pot); store(); UI.quest(); SND.play(n > was ? 'quest' : 'chime');
    UI.say([`|${why}`, `|こえた波は <${n}>。${n > was ? 'この地での、いちばんの記録。' : `この地での記録は ${was}。`}${pay.g ? `金貨 ${pay.g}${pay.o ? `、鉄鉱 ${pay.o}` : ''}` : ''}${rw.length ? '、' + rw.join('、') : ''}${pay.g ? 'を手に入れた。' : ''}`.replace(/[<>]/g, '')])
  }
  function cleared() {
    const t = TR; t.on = 0; t.done = t.n; P.hp = min(maxHP(), P.hp + maxHP() * .12); SND.play('chime'); UI.quest();
    if (t.n >= 12) return later(1.3, () => TR === t && finish('十二の波をこえた。影たちはひとりずつ名を告げ、朝の光のほうへ歩いていった。')); later(1.1, () => { if (TR !== t) return; const ks = Object.keys(BL).filter(k => k === 'pot' || t.got.filter(g => g === k).length < { leech: 1, atk: 4 }[k] || !{ leech: 1, atk: 4 }[k] && t.got.filter(g => g === k).length < 3).sort(() => Math.random() - .5).slice(0, 3), end = t.n % 4 === 0, opt = ks.map(k => [`${BL[k][0]}：${BL[k][1]}`, [], 'tr_' + k]); if (end) opt.push(['ここまでにして、鐘楼を降りる', [], 'tr_end']);
      UI.say([['?', `第${t.n}波をこえた。鐘が、ひとつ祝福をくれる。`, opt]], c => { for (const k in G.fl) if (k.startsWith('tr_')) delete G.fl[k]; if (TR !== t) return; c = (c || 'tr_' + ks[0]).slice(3); if (c === 'end') return finish('鐘の余韻のなかで、影たちは一礼して消えた。'); const m0 = maxHP(); for (const k in BL[c][2]) t.b[k] = (t.b[k] || 0) + BL[c][2][k]; if (c === 'hp') P.hp += maxHP() - m0 + maxHP() * .15; if (c === 'pot') { G.pot += 2; P.hp = maxHP() } P.hp = min(P.hp, maxHP()); t.got.push(c); later(.8, () => TR === t && wave()) }) })
  }
  // 鐘楼の近くで、いちばん開けた所を探す（塔や家のそばだと、視点がふさがる）
  function field() { const [bx, bz] = W.bellAt; let b = null, bs = 1e9; for (const d of [24, 32, 40, 50, 62]) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = bx + sin(a) * d, z = bz + cos(a) * d; let s = d * .05; if (abs(x) > 165 || abs(z) > 165) continue; for (const r of [0, 4, 8, 12]) for (let j = 0; j < 12; j++) { const u = j / 12 * 6.283; if (W.blocked(x + sin(u) * r, z + cos(u) * r)) s += r > 8 ? .5 : 1.5 } s += abs(W.ground(x + 8, z) - W.ground(x - 8, z)) * .2 + abs(W.ground(x, z + 8) - W.ground(x, z - 8)) * .2; if (s < bs) { bs = s; b = [x, z] } } return b || [bx, bz + 14] }
  function begin2() {
    if (inFight > 0) return UI.note('敵が近くにいる'); const b = (G.tr || {})[G.reg] || 0;
    UI.say(['|鐘楼の石段に、うっすらと人影が並んでいる。鐘の音に、まだ残っている影たちだ。', ['?', `「鐘の試し」。近くの野で、波になって来る影と戦い、祝福を選びながら、十二の波に挑みます。倒れても、何も失いません。${b ? `この地での記録は ${b} 波。` : '4波、8波、12波を初めてこえると、よい物が手に入ります。'}`, [['挑む', [], 'tr_ok'], ['今はやめておく', [], 'tr_no']]]], c => { delete G.fl.tr_ok; delete G.fl.tr_no; if (c !== 'tr_ok') return; if (P.ride) dismount(); const [x, z] = field(); UI.fade(() => { P.x = x; P.z = z; W.push(P, .5); P.y = W.ground(P.x, P.z); P.ry = 0; TR = { n: 0, done: 0, b: {}, got: [], on: 0, W, x, z, t0: min(G.reg + .45, max(G.reg - .2, 0) + G.lv * .01), pot: G.pot }; G.pot = max(G.pot, min(G.potN, 3)); P.hp = maxHP(); TR.pot = G.pot; later(.9, wave) }) })
  }
  // 倒れたときは、ふだんの「倒れた」を通さずに終える
  const die0 = die; die = function () { if (TR) { P.hp = 1; return finish('ひざをついたとき、影たちの手が、そっと肩を支えた。') } die0() };
  const qt = Q.tick, tg = Q.target, cw = clearWorld;
  clearWorld = function () { TR = null; cw() };
  Q.tick = function (dt) {
    qt.call(Q, dt); if (!W.out) return; if (W.bellAt && rung(G.reg) && W.trI !== 1) { W.trI = 1; add({ x: W.bellAt[0], z: W.bellAt[1], label: '鐘の試しに挑む', r: 3.6, trial: 1, f: begin2 }) }
    if (!TR) return; if (TR.on && !alive()) cleared(); else if (hypot(P.x - TR.x, P.z - TR.z) > 40) finish('ずっと遠くへ離れると、影たちは霧のなかへ帰っていった。')
  };
  Q.target = function (m) { if (!TR) { const t = tg.call(Q, m); return t } const f = foes.filter(f => f.tr && !f.dead).sort((a, b) => dst(a, P) - dst(b, P))[0]; return { x: f ? f.x : TR.x, z: f ? f.z : TR.z, name: '鐘の試し', text: TR.on ? `第${TR.n}波／12　のこり ${alive()}` : '次の波にそなえる' } };
  const kd = Q.killed; Q.killed = function (f) { kd.call(Q, f); if (f.tr) UI.quest() };
  self.TRIAL = { BL, wave, finish, begin: begin2, field, best, html: () => { const L = REG.map((x, r) => rung(r) ? `<div class="it"><div><b>${RNAME[r]}の鐘楼</b><small>${(G.tr || {})[r] ? `記録 ${G.tr[r]}波／12${G.tr[r] >= 12 ? '　★' : ''}` : 'まだ挑んでいない'}</small></div></div>` : '').join(''); return `<h3>鐘の試し</h3><p class="sm">鐘を鳴らした地の鐘楼で挑めます。記録の合計 ${best()}波${best() < 10 ? '（10波で、お守りがひとつ）' : best() < 40 ? '（40波で、お守りがもうひとつ）' : ''}</p>${L || '<p class="sm">最初の鐘を鳴らすと、挑めるようになります。</p>'}` } };
}
