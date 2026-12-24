// 敵・装備・技・地下の決まり
// 敵の動き [種類, {w 予備動作の秒, r 届く距離, a 角度, d 威力, …}]
const FOE = {
  husk: { n: '亡者', hp: 1, xp: 1, sp: 2.2, m: ['man', { skin: '#8d9a86', cloth: '#5b5348', cloth2: '#3e3a34', helm: 'hood', wep: 'axe', legs: '#3e3a34', eye: '#bfe9ff' }], mv: [['slash', { w: .75, r: 2.3, d: 1 }]] },
  soldier: { n: '亡兵', hp: 1.5, xp: 1.4, sp: 2.8, m: ['man', { skin: '#8d9a86', cloth: '#3f5566', armor: 1, metal: '#6c727a', helm: 'kettle', wep: 'sword', shield: '#3f5566', eye: '#bfe9ff' }], mv: [['slash', { w: .6, r: 2.5, d: 1 }], ['slash', { w: .5, r: 2.5, d: .8, n: 2 }]] },
  archer: { n: '亡弓兵', hp: .8, xp: 1.2, sp: 2.6, far: 13, m: ['man', { skin: '#8d9a86', cloth: '#5a5a3a', cloth2: '#3e3a28', helm: 'hood', wep: 'bow', eye: '#bfe9ff' }], mv: [['shot', { w: .95, r: 17, d: .9, s: 17 }]] },
  spear: { n: '亡槍兵', hp: 1.3, xp: 1.4, sp: 2.8, m: ['man', { skin: '#8d9a86', cloth: '#7d3b2c', armor: 1, metal: '#7a746b', helm: 'kettle', wep: 'spear', eye: '#bfe9ff' }], mv: [['thrust', { w: .7, r: 3.6, d: 1.1 }]] },
  knight: { n: '黒鉄の騎士', hp: 4.2, xp: 5, sp: 2.6, big: 1, m: ['man', { h: 1.22, skin: '#2a2830', cloth: '#5b1f1a', armor: 1, metal: '#33363f', helm: 'great', wep: 'great', cape: '#5b1f1a', trim: '#8c2f24' }], mv: [['slash', { w: .85, r: 3.4, d: 1.5 }], ['slam', { w: 1.1, r: 3.2, R: 3.6, d: 1.9 }], ['charge', { w: .8, r: 9, d: 1.4, s: 11, t: .6 }]] },
  wolf: { n: '霧狼', hp: .8, xp: .9, sp: 5.2, m: ['beast', { c: '#6d7178', d: '#3c4046', l: 1.25, w: .42, leg: .62 }], mv: [['charge', { w: .55, r: 4.6, d: .8, s: 10, t: .32 }]] },
  boar: { n: '荒猪', hp: 1.7, xp: 1.3, sp: 3.4, m: ['beast', { c: '#5a4030', d: '#33241b', l: 1.35, w: .72, leg: .5, head: .46, tusk: 1, mane: '#46301f' }], mv: [['charge', { w: .8, r: 10, d: 1.2, s: 12, t: .8 }]] },
  bear: { n: '灰熊', hp: 4, xp: 4.5, sp: 3.4, big: 1, m: ['beast', { h: 1.45, c: '#4d4640', d: '#2c2723', l: 1.6, w: .95, leg: .72, head: .52 }], mv: [['slash', { w: .7, r: 3.2, d: 1.4 }], ['slam', { w: 1.05, r: 3.4, R: 3.8, d: 1.7 }], ['charge', { w: .8, r: 9, d: 1.3, s: 10, t: .7 }]] },
  bandit: { n: '野盗', hp: 1.2, xp: 1.3, sp: 3.6, m: ['man', { cloth: '#6d4a2c', cloth2: '#8c2f24', helm: 'scarf', wep: 'sword', hair: '#2c1d14' }], mv: [['slash', { w: .5, r: 2.4, d: .8, n: 2 }], ['charge', { w: .6, r: 5, d: 1, s: 9, t: .35 }]] },
  bowman: { n: '野盗の射手', hp: .85, xp: 1.2, sp: 3, far: 14, m: ['man', { cloth: '#4f5a34', cloth2: '#3e3a28', helm: 'scarf', wep: 'bow' }], mv: [['shot', { w: .8, r: 18, d: .85, s: 19 }]] },
  brute: { n: '大斧の野盗', hp: 3.4, xp: 4, sp: 2.7, big: 1, m: ['man', { h: 1.28, cloth: '#5a3a26', cloth2: '#33241b', helm: 'horn', metal: '#5b5f66', wep: 'axe', legs: '#33241b' }], mv: [['slash', { w: .8, r: 3.2, d: 1.5 }], ['slam', { w: 1.1, r: 3.2, R: 3.6, d: 1.9 }]] },
  wraith: { n: '沼の霊', hp: 1.1, xp: 1.6, sp: 2.4, far: 9, m: ['ghost', { c: '#4d6a62', d: '#2f443f', eye: '#b7ffd8' }], mv: [['fan', { w: .95, r: 13, d: .9, s: 8, n: 3, a: .5 }], ['slash', { w: .6, r: 2.4, d: 1 }]] },
  cultist: { n: '霧の司祭', hp: 1, xp: 1.7, sp: 2.2, far: 11, m: ['man', { skin: '#b9b2a4', cloth: '#3a3152', cloth2: '#241e38', robe: 1, helm: 'hood', wep: 'staff', eye: '#d6b8ff' }], mv: [['burst', { w: 1.05, r: 14, R: 2.6, d: 1.2, n: 1 }], ['fan', { w: .9, r: 13, d: .8, s: 9, n: 1, a: 0 }]] },
  golem: { n: '石人', hp: 3.6, xp: 4, sp: 1.9, big: 1, m: ['golem', { h: .95, c: '#7a5a4c', d: '#574039', e: '#ff8a3a' }], mv: [['slam', { w: 1.05, r: 3, R: 3.8, d: 1.7 }], ['slash', { w: .8, r: 3, d: 1.2 }]] },
  doctor: { n: '嘴の医師', hp: 1.3, xp: 1.8, sp: 2.8, far: 8, m: ['man', { cloth: '#1f1d24', cloth2: '#141218', robe: 1, helm: 'mask', wep: 'staff', wc: '#8fd05a' }], mv: [['burst', { w: 1, r: 12, R: 3, d: 1, n: 2 }], ['slash', { w: .55, r: 2.8, d: .9 }]] },
  garg: { n: '氷像鬼', hp: 2.2, xp: 2.6, sp: 3.6, m: ['beast', { h: 1.1, c: '#8fa7b5', d: '#5d7482', l: 1.1, w: .6, leg: .7, wing: '#b9d3df', eye: '#e8f8ff', horn: 1 }], mv: [['charge', { w: .7, r: 8, d: 1.2, s: 13, t: .5 }], ['slam', { w: .95, r: 3, R: 3.2, d: 1.3 }]] },
  guard: { n: '堕ちた近衛', hp: 2.2, xp: 2.6, sp: 3.2, m: ['man', { h: 1.06, cloth: '#2c3558', armor: 1, metal: '#9aa1aa', helm: 'great', wep: 'spear', shield: '#2c3558', cape: '#2c3558' }], mv: [['thrust', { w: .6, r: 3.6, d: 1.1 }], ['slash', { w: .55, r: 3, d: .9, n: 2 }]] },
  // ---- ボス
  B0: { n: '霧狼の王 グリム', hp: 15, xp: 22, sp: 5, boss: 1, m: ['beast', { h: 2.1, c: '#4b5058', d: '#24272c', mane: '#8f98a3', l: 1.5, w: .55, leg: .66, eye: '#bfe9ff' }], mv: [['charge', { w: .75, r: 12, d: 1.2, s: 15, t: .55 }], ['slash', { w: .6, r: 3.8, d: 1, n: 2 }], ['slam', { w: 1, r: 4.5, R: 5.5, d: 1.4 }], ['summon', { w: 1.2, r: 30, k: 'wolf', n: 2, ph: 1 }]] },
  B1: { n: '盗賊騎士 ガロ', hp: 17, xp: 24, sp: 3.8, boss: 1, m: ['man', { h: 1.35, cloth: '#8c2f24', armor: 1, metal: '#7a6a4a', helm: 'horn', wep: 'great', cape: '#8c2f24', skin: '#c98f6a' }], mv: [['slash', { w: .65, r: 4, d: 1.1, n: 3 }], ['charge', { w: .7, r: 13, d: 1.3, s: 14, t: .6 }], ['slam', { w: 1, r: 4.5, R: 5, d: 1.6 }], ['ring', { w: 1.1, r: 20, n: 10, s: 9, d: .9, ph: 1 }]] },
  B2: { n: '沼の魔女 ネリ', hp: 16, xp: 26, sp: 3, far: 9, boss: 1, m: ['ghost', { h: 1.6, c: '#5b3a5e', d: '#2d2338', eye: '#d8ffb0', wep: 'staff', wc: '#8fd05a' }], mv: [['fan', { w: .8, r: 20, d: .9, s: 11, n: 5, a: 1 }], ['burst', { w: 1, r: 20, R: 3, d: 1.2, n: 4 }], ['ring', { w: 1, r: 20, n: 14, s: 8, d: .9 }], ['summon', { w: 1.2, r: 30, k: 'wraith', n: 2, ph: 1 }], ['blink', { w: .5, r: 30 }]] },
  B3: { n: '鉄の巨人', hp: 22, xp: 30, sp: 2.4, boss: 1, m: ['golem', { h: 2.2, c: '#6b4038', d: '#43292a', e: '#ff7a2a' }], mv: [['slam', { w: 1.1, r: 6, R: 6.5, d: 1.7 }], ['slash', { w: .85, r: 6, d: 1.3 }], ['line', { w: 1, r: 18, L: 20, W: 3, d: 1.5 }], ['burst', { w: 1, r: 20, R: 3.4, d: 1.3, n: 5, ph: 1 }]] },
  B4: { n: '仮面の医師 ルカーン', hp: 20, xp: 32, sp: 3.8, boss: 1, m: ['man', { h: 1.45, cloth: '#1f1d24', cloth2: '#0f0e12', robe: 1, helm: 'mask', wep: 'staff', wc: '#8fd05a', cape: '#141218' }], mv: [['burst', { w: .9, r: 20, R: 3.4, d: 1.1, n: 4 }], ['slash', { w: .55, r: 3.8, d: 1, n: 3 }], ['fan', { w: .75, r: 20, d: .9, s: 13, n: 5, a: .8 }], ['blink', { w: .4, r: 30 }], ['summon', { w: 1.2, r: 30, k: 'doctor', n: 2, ph: 1 }]] },
  B5: { n: '霜竜 ヴェルグ', hp: 26, xp: 38, sp: 3.4, boss: 1, m: ['beast', { h: 2.6, c: '#7f9fb0', d: '#4c6675', mane: '#9dbccb', l: 1.9, w: .8, leg: .75, neck: .75, head: .5, wing: '#b9d3df', eye: '#ffd36b', horn: 1, snout: '#a9c6d3' }], mv: [['line', { w: 1, r: 20, L: 20, W: 4.5, d: 1.4 }], ['slash', { w: .75, r: 6.5, d: 1.2, n: 2 }], ['slam', { w: 1.1, r: 7, R: 8, d: 1.6 }], ['charge', { w: .9, r: 18, d: 1.4, s: 17, t: .7 }], ['burst', { w: .9, r: 24, R: 3.2, d: 1.2, n: 6, ph: 1 }]] },
  B6: { n: '近衛長 オルドリック', hp: 26, xp: 44, sp: 4.2, boss: 1, m: ['man', { h: 1.3, cloth: '#1d2f5e', armor: 1, metal: '#c3cad3', helm: 'plume', wep: 'great', cape: '#1d2f5e' }], mv: [['slash', { w: .5, r: 4, d: 1.05, n: 3 }], ['charge', { w: .55, r: 14, d: 1.3, s: 17, t: .5 }], ['line', { w: .75, r: 14, L: 16, W: 2.4, d: 1.4 }], ['slam', { w: .9, r: 4.5, R: 5.5, d: 1.6 }], ['ring', { w: .9, r: 20, n: 12, s: 11, d: 1, ph: 1 }]] },
  B7: { n: '霧の王 ロドリク', hp: 34, xp: 60, sp: 3.6, boss: 1, m: ['man', { h: 1.75, skin: '#aebfc6', hair: '#e8eef0', cloth: '#34314f', armor: 1, metal: '#8f9bb0', helm: 'crown', wep: 'great', wc: '#bfe9ff', cape: '#241e38', eye: '#bfe9ff' }], mv: [['slash', { w: .55, r: 5, d: 1.1, n: 3 }], ['ring', { w: .9, r: 24, n: 16, s: 10, d: 1 }], ['burst', { w: .85, r: 24, R: 3.4, d: 1.2, n: 5 }], ['line', { w: .8, r: 18, L: 22, W: 3, d: 1.5 }], ['slam', { w: 1, r: 6, R: 7.5, d: 1.7 }], ['blink', { w: .4, r: 30, ph: 1 }], ['summon', { w: 1.2, r: 30, k: 'guard', n: 2, ph: 1 }]] }
};
// 武器 [名前, 型, 攻撃の強さ, 値段, 刃の色, 説明]
const W0 = [15, 20, 27, 36.5, 49, 66, 89];
const TYPE = { sword: { n: '剣', dur: [.46, .46, .62], mul: [1, 1.05, 1.5], r: 2.9, a: 1.25, st: 11 }, great: { n: '大剣', dur: [.74, .74, .95], mul: [1.75, 1.8, 2.5], r: 3.6, a: 1.45, st: 19 }, spear: { n: '槍', dur: [.44, .44, .6], mul: [.9, .9, 1.45], r: 4.2, a: .5, st: 10 }, mace: { n: '戦槌', dur: [.58, .58, .8], mul: [1.3, 1.3, 2.1], r: 2.7, a: 1.1, st: 14, po: 2 } };
const WPN = {
  w0: ['見習いの剣', 'sword', 1, 0, '#aeb4bb', '鐘つき堂の棚に掛かっていた、古い剣。'], w1: ['樵の大斧剣', 'great', 1.02, 90, '#9aa1aa', '森番が使っていた、重い一振り。'], w2: ['巡礼の槍', 'spear', 1.02, 90, '#c3cad3', '間合いが長く、守りながら突ける。'],
  a0: ['谷守の剣', 'sword', 1.36, 200, '#cfd6de', '金穂の谷の自警団の剣。'], a1: ['粉挽きの槌', 'mace', 1.38, 220, '#77716a', '石臼を割るための槌。敵の体勢を崩しやすい。'], a2: ['ガロの大剣', 'great', 1.44, 0, '#b08a5a', '盗賊騎士が奪い取った、名家の剣。'],
  b0: ['沼渡りの槍', 'spear', 1.85, 420, '#9fc7b0', '湿った手でも滑らない柄を持つ。'], b1: ['銀の剣', 'sword', 1.86, 460, '#eef4f8', '霊を斬るために清められた剣。'],
  c0: ['赤鉄の槌', 'mace', 2.5, 800, '#9a4a34', '鉱夫たちが王に献じるはずだった槌。'], c1: ['赤鉄の大剣', 'great', 2.52, 880, '#b3563c', '打つほどに赤みを増す鉄。'],
  d0: ['施療院の剣', 'sword', 3.38, 1400, '#dfe6ea', '慈悲の言葉が刃に刻まれている。'], d1: ['葬送の槍', 'spear', 3.4, 1500, '#8f8aa0', '墓守が夜通し掲げた槍。'],
  e0: ['霜牙', 'sword', 4.6, 2500, '#a9e0f5', '竜の牙から削り出した、冷たい剣。'], e1: ['峰守の大剣', 'great', 4.62, 2600, '#9fb4c0', '雪崩を断つといわれた剣。'],
  f0: ['近衛の剣', 'sword', 6.2, 4200, '#f0f3f6', '王の近衛だけが帯びた剣。'], f1: ['暁の大剣', 'great', 6.5, 0, '#ffe2a0', 'オルドリックが弟子に遺した剣。'], f2: ['王都の戦槌', 'mace', 6.25, 4300, '#c3cad3', '城門を守る兵の槌。']
};
// 防具 [名前, 守り, 値段, 見た目, 説明]
const ARM = {
  r0: ['鐘つきの服', 6, 0, { cloth: '#7d3b2c', cloth2: '#4a3a30' }, '着慣れた毛織りの服。'], r1: ['革の胴着', 16, 180, { cloth: '#6d4a2c', cloth2: '#3e2a1c' }, '森の獣の革でできている。'], r2: ['鎖帷子', 28, 420, { cloth: '#2f5a4a', armor: 1, metal: '#7f858c' }, '鎖を編んだ、しなやかな鎧。'], r3: ['鉱夫頭の鎧', 41, 820, { cloth: '#8c4a2c', armor: 1, metal: '#8a5a48' }, '赤鉄の板を重ねた鎧。'],
  r4: ['施療騎士の鎧', 55, 1450, { cloth: '#e6e0d2', armor: 1, metal: '#aab2bb' }, '白い衣は、助ける者の印。'], r5: ['毛皮の峰鎧', 70, 2500, { cloth: '#5d7482', armor: 1, metal: '#9fb4c0' }, '冷たい風を通さない。'], r6: ['暁の騎士鎧', 88, 4400, { cloth: '#1d2f5e', armor: 1, metal: '#e0e5ea' }, '夜明け色に磨かれた鎧。']
};
// お守り [名前, 説明, 効き目, 値段]
const CHM = {
  c0: ['ミラの鈴', '体力の上限 +10%', { hp: .1 }], c1: ['狼の牙', '攻撃 +8%', { atk: .08 }], c2: ['麦の輪飾り', '手に入る金貨 +30%', { gold: .3 }], c3: ['水鳥の羽', '回避に使うスタミナ −30%', { dodge: .3 }], c4: ['赤鉄の輪', '受ける傷 −10%', { def: .1 }], c5: ['慈悲の印', '薬草酒の回復 +30%', { heal: .3 }], c6: ['竜の鱗', '技の威力 +25%', { skill: .25 }], c7: ['巡礼の靴', '走る速さ +10%', { spd: .1 }], c8: ['ベルナルトの数珠', '敵を倒すと体力が少し戻る', { leech: 1 }], c9: ['古い王の指輪', '攻撃 +15%、受ける傷 +10%', { atk: .15, def: -.1 }], c10: ['砂時計', 'スタミナの戻りが 25% 速い', { reg: .25 }], c11: ['鐘の舌', '祈りのたまりが 30% 速い', { fp: .3 }]
};
// 技。鐘を鳴らすたびに1つ覚える [名前, 祈りの消費, 説明]
const SKL = { s0: ['旋風斬り', 30, 'まわりの敵をまとめて斬る'], s1: ['炎の誓い', 40, '20秒のあいだ、武器に炎をまとう'], s2: ['癒やしの祈り', 45, '体力を大きく回復する'], s3: ['鉄の突進', 35, '敵を弾き飛ばしながら突き進む'], s4: ['慈悲の輪', 50, '光の輪の中で、傷を防ぎながら敵を焼く'], s5: ['氷の槍', 40, '狙った敵へ氷の槍を3本放つ'], s6: ['暁の鐘', 80, '鐘の音で、まわりのすべてを打つ'] };
// 地下 [名前, 部屋の数, 門, 色, 敵の組, ボス, 地方]
const DUN = {
  d0: { n: '古い礼拝堂の地下', r: 0, n_: 7, gates: ['clear', 'lever'], pal: ['#6b6459', '#5d574f', '#7b7569', '#6b6459'], e: [['husk', 'husk'], ['husk', 'archer'], ['wolf', 'wolf', 'husk'], ['soldier', 'husk']], boss: 'B0', tip: 'グリム' },
  d1: { n: '盗賊砦の水蔵', r: 1, n_: 8, gates: ['lever', 'clear', 'lever'], pal: ['#7a6a52', '#6b5c47', '#8f7d62', '#7a6a52'], e: [['bandit', 'bandit'], ['bandit', 'bowman'], ['brute', 'bandit'], ['bandit', 'bandit', 'bowman']], boss: 'B1' },
  d2: { n: '沈んだ修道院', r: 2, n_: 8, gates: ['fire', 'lever', 'clear'], pal: ['#4d5a52', '#424e47', '#5f7067', '#4d5a52'], e: [['wraith', 'husk'], ['cultist', 'husk', 'husk'], ['wraith', 'wraith'], ['soldier', 'cultist']], boss: 'B2' },
  d3: { n: '赤鉄の大坑道', r: 3, n_: 9, gates: ['lever', 'lever', 'clear', 'fire'], pal: ['#6d4a40', '#5e3f37', '#7f5648', '#6d4a40'], e: [['spear', 'soldier'], ['golem'], ['bandit', 'brute'], ['spear', 'spear', 'archer'], ['golem', 'husk', 'husk']], boss: 'B3' },
  d4: { n: '施療院の納骨堂', r: 4, n_: 9, gates: ['clear', 'fire', 'lever', 'clear'], pal: ['#57535f', '#4b4753', '#6a6574', '#57535f'], e: [['doctor', 'husk', 'husk'], ['doctor', 'soldier'], ['knight'], ['cultist', 'cultist', 'soldier'], ['husk', 'husk', 'husk', 'archer']], boss: 'B4' },
  d5: { n: '竜の氷窟', r: 5, n_: 9, gates: ['fire', 'lever', 'clear', 'lever'], pal: ['#8fa9b7', '#7d98a7', '#a6c0cc', '#8fa9b7'], e: [['garg'], ['garg', 'wolf', 'wolf'], ['spear', 'cultist'], ['bear'], ['garg', 'archer']], boss: 'B5' },
  d6: { n: '王城の地下廊', r: 6, n_: 10, gates: ['clear', 'lever', 'fire', 'lever', 'clear'], pal: ['#4c5068', '#42465c', '#5c617c', '#4c5068'], e: [['guard', 'guard'], ['knight'], ['guard', 'cultist'], ['doctor', 'guard', 'archer'], ['knight', 'cultist'], ['garg', 'garg']], boss: 'B6' },
  d7: { n: '沈黙の鐘楼', r: 6, n_: 8, gates: ['clear', 'fire', 'clear'], pal: ['#3b3852', '#322f47', '#514d6e', '#3b3852'], e: [['knight', 'cultist'], ['guard', 'guard', 'cultist'], ['knight', 'wraith'], ['guard', 'doctor', 'wraith']], boss: 'B7' }
};
// 小さな洞（寄り道）。奥の宝だけが目当て
[['樵の岩穴', ['wolf', 'boar']], ['密売人の穴蔵', ['bandit', 'bowman']], ['水鳥の祠', ['wraith', 'husk']], ['閉ざされた三番坑', ['golem', 'spear']], ['貧民の地下道', ['doctor', 'husk']], ['凍った祭壇', ['garg', 'archer']], ['忘れられた宝物庫', ['guard', 'cultist']]].forEach(([n, e], r) => { const b = DUN['d' + r]; DUN['x' + r] = { n, r, n_: 5, gates: [r % 2 ? 'lever' : 'clear'], extra: 1, pal: b.pal, e: [e, [e[0], e[0]], [e[1], e[1], e[0]]], end: 1 } });
const RNAME = ['リンデの古森', '金穂の谷', '沈み沼', '赤鉄山', '疫病の町サン・オルム', '白牙の峰', '王都アルヴェリア'];
