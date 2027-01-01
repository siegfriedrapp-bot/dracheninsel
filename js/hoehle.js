/* KRISTALLHÖHLE: das Einmaleins lernen, Reihe für Reihe, vom kleinen zum großen.
   1. Sehen: die Reihe wächst als Kristallfeld  2. Üben mit Auswahl  3. Selbst rechnen gegen den Steingolem */
{
const T = THREE, V = D.V3, { P, at, netz, bake, geo, natur: N } = D, { S, I, CY, K, TO, BX } = geo, { passe, weich } = D.hilf, PI = Math.PI;
const R = n => ({ n: n + 'er-Reihe', kurz: String(n), r: n });
D.STATIONEN = [...[2, 10, 5, 4, 8, 3, 6, 9, 7].map(R), { n: 'Meisterprobe klein', kurz: 'Alle', mix: [2, 10] }, ...[11, 20, 12, 15, 13, 14, 16, 18, 19, 17].map(R), { n: 'Meisterprobe groß', kurz: 'Alle', mix: [11, 20] }];

D.golem = () => {
  const g = new T.Group(), c = '#8a7fa8', c2 = '#544a72';
  const k = netz([P(I(1), c, [0, 2.1, 0], [.2, .4, 0], [1.5, 1.45, 1.15], { flat: 1, c2 }), P(I(1), c, [0, 3.9, .15], [0, .3, 0], [.95, .8, .85], { flat: 1, c2 }), ...[-1, 1].flatMap(s => [P(I(1), c2, [s * .65, .5, 0], [s, 0, 0], [.5, .6, .55], { flat: 1 }), P(S(14), '#fff3b0', [s * .35, 4, .88], [0, 0, 0], [.2, .23, .12]), P(S(10), '#2a2140', [s * .33, 3.97, .99], [0, 0, 0], [.09, .12, .05]), P(BX(.5, .13, .2, .05), c2, [s * .36, 4.28, .88], [0, 0, s * .35])]), P(BX(.62, .16, .2, .06), '#2a2140', [0, 3.55, .86]), ...[-1, 1].map(s => P(BX(.13, .15, .1, .03), '#ffffff', [s * .17, 3.6, .97])), ...at(N.kristall(D.zuf(5), '#ff7be0'), 0, 4.4, -.1, 0, .45)]);
  const arme = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 1.55, 2.9, 0); a.add(netz([P(I(1), c, [s * .25, -.5, 0], [s, 0, 0], [.42, .6, .42], { flat: 1, c2 }), P(I(1), c, [s * .4, -1.45, .2], [0, s, 0], [.62, .62, .62], { flat: 1, c2 })])); g.add(a); return a; });
  // Panzerplatten: jede richtige Antwort sprengt welche ab
  const platten = [[-.75, 2.7, .95], [.75, 2.7, .95], [0, 2.95, 1.15], [-.85, 1.8, 1], [.85, 1.8, 1], [0, 1.95, 1.3], [-.4, 1.1, 1.05], [.45, 1.1, 1.05], [-1.5, 3.3, .1], [1.5, 3.3, .1], [0, 4.75, .1], [0, 2.4, 1.28]].map(([x, y, z], i) => { const m = netz([P(I(1), i % 2 ? '#ffb52e' : '#ff8b4a', [0, 0, 0], [i, i * 2, 0], [.5, .46, .26], { flat: 1, c2: '#b3541e' })]); m.position.set(x, y, z); g.add(m); return m; });
  g.add(k); return Object.assign(g, { kopf: k, arme, platten });
};

const MAXR = 10, MAXC = 20;
D.Hoehle = class extends D.Spiel {
  constructor() {
    super(); const s = this.szene; s.fog = new T.Fog('#2b2560', 22, 60); s.add(this.himmel = D.himmel('#120d33', '#3a2f86', '#1b1647', [0, .2, -1])); this.himmel.u.g.value = 0; D.licht(s, { sonne: '#ffe2c2', h1: '#a9b8ff', h2: '#5a3f86', i: 2.3, hi: 1.7, r: 12, pos: [5, 13, 11] });
    const z = D.zuf(64), t = [], boden = new T.PlaneGeometry(60, 50, 40, 34); boden.rotateX(-PI / 2); { const p = boden.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), q = p.getZ(i), a = Math.max(0, Math.hypot(x, q + 1) - 8); p.setY(i, a * .12 + Math.sin(x * 1.3) * Math.cos(q * 1.1) * .13 * Math.min(1, a)); } } t.push(P(boden, '#5c4f96', [0, 0, 0], [0, 0, 0], 1, { flat: 1, fn: (c, x, y, q) => c.offsetHSL(0, 0, Math.sin(x * 2 + q) * .025) }));
    for (let i = 0; i < 54; i++) { const a = PI * 1.02 * (i / 53) - .03, r = 15 + z() * 5, h = 5 + z() * 9; t.push(P(I(1), i % 3 ? '#4d4189' : '#62539f', [Math.cos(a) * r, h * .35, -Math.sin(a) * r + 2], [z(), z() * 6, 0], [2.6 + z() * 2, h, 2.6], { flat: 1, c2: '#2c2360' })); }
    for (let i = 0; i < 30; i++) { const x = (z() - .5) * 30, q = -3 - z() * 11, h = 1.5 + z() * 3.8; t.push(P(K(7), '#574a96', [x, 13.5 - h / 2, q], [PI, z() * 6, 0], [.5 + z() * .6, h, .5 + z() * .6], { flat: 1, c2: '#7d6cc4' })); }
    for (let i = 0; i < 20; i++) { const s2 = i % 2 ? 1 : -1, x = s2 * (6.5 + z() * 6), q = 2 - z() * 12; t.push(...at(i % 5 === 0 ? N.pilz(z) : N.kristall(z), x, .2, q, z() * 6, .8 + z() * 1.1)); }
    // Gleise mit Lore
    for (let i = 0; i < 16; i++) t.push(P(BX(1.7, .12, .32, .04), '#8a5c3c', [5.2, .08, 5 - i * 1.1])); for (const d of [-.55, .55]) t.push(P(BX(.12, .14, 18, .03), '#b9c6d6', [5.2 + d, .2, -3.5]));
    t.push(P(BX(1.5, 1, 1.9, .14), '#c96f3b', [5.2, .95, .6], [0, 0, 0], 1, { c2: '#8a4322' }), P(BX(1.6, .16, 2, .05), '#ffc531', [5.2, 1.45, .6]), ...[-1, 1].flatMap(a => [-1, 1].map(b => P(CY(1, 1, 14), '#39405c', [5.2 + a * .62, .4, .6 + b * .6], [0, 0, PI / 2], [.27, .14, .27]))), ...Array.from({ length: 9 }, (_, i) => P(new T.OctahedronGeometry(.3), ['#5ff0e0', '#ff7be0', '#ffd24a'][i % 3], [5.2 + Math.sin(i * 2.4) * .45, 1.6 + (i % 3) * .1, .6 + Math.cos(i * 2.4) * .6], [i, i, 0], 1, { flat: 1 })));
    s.add(netz(t)); const licht = [];
    [[-7, 3.6, -5], [7.5, 4.2, -6], [-4.6, 5.8, -9], [4.2, 6, -9]].forEach(([x, y, q], i) => licht.push(P(S(12), i % 2 ? '#ffd98a' : '#ffe9b0', [x, y, q], [0, 0, 0], [.3, .38, .3]))); s.add(new T.Mesh(bake(licht), D.mat.GLOW));
    for (const [x, c] of [[-7, '#ff9be8'], [7, '#5ff0e0']]) { const l = new T.PointLight(c, 60, 16); l.position.set(x, 4, -1); s.add(l); }
    this.staub = Array.from({ length: 26 }, () => { const m = new T.Mesh(S(8), D.basic({ color: D.pick(['#ffe9b0', '#a8ffe9', '#ffc0f0']) })); m.scale.setScalar(.03 + Math.random() * .03); m.o = [(Math.random() - .5) * 16, Math.random() * 8, -Math.random() * 8, Math.random() * 6]; s.add(m); return m; });
    // Kristallfeld: k Reihen mit je n Kristallen
    this.feld = new T.Group(); const tafel = netz([P(BX(1, 1, .3, .05), '#241c58', [0, 0, 0])], D.mat.VM, false); this.tafel = tafel; this.feld.add(tafel); s.add(this.feld);
    this.kr = new T.InstancedMesh(bake([P(new T.OctahedronGeometry(1), '#ffffff', [0, 0, 0], [0, 0, 0], [.72, 1, .6], { flat: 1, c2: '#b9b9d8' })]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, emissive: '#ffffff', emissiveIntensity: .12 }), MAXR * MAXC); this.kr.frustumCulled = false; this.gr = new Float32Array(MAXR * MAXC); for (let i = 0; i < MAXR * MAXC; i++) this.kr.setColorAt(i, D.farbe('#ffffff')); this.feld.add(this.kr); this.o = new T.Object3D(); this.k = 0; this.n = 7; this.feldAn = 1;
    this.golem = D.golem(); this.golem.visible = false; s.add(this.golem); this.f = D.funken(s, 240); this.probe();
  }
  probe() { this.held({ farbe: 'blau', xp: 100, art: 'eis' }); this.szene.add(this.drache); this.drache.position.set(-3.3, 0, 2.6); this.drache.rotation.y = .5; this.zeigeFeld(5, 7); this.gr.fill(1); this.hoch = 0; this.legFeld(0, 0); }
  passe(b, h) { this.hoch = b / h < .9; this.ab = passe(this.kamera, b, h, this.hoch ? 4.1 : 8, 13.5, 58); }
  zeigeFeld(k, n) { if (n !== this.n) this.gr.fill(0); this.k = k; this.n = n; this.feldAn = 1; }
  // linke Farbe: bis zur 5 oder 10, rechte Farbe: der Rest. So sieht man den Rechentrick.
  get teil() { return this.n > 10 ? 10 : this.n > 5 ? 5 : this.n; }
  legFeld(dt, t) {
    const B = this.hoch ? 7 : 11, H = this.hoch ? 5 : 5.4, lu = this.n > this.teil ? .45 : 0, c = Math.min(B / (this.n + lu), H / MAXR, .9), zz = H / MAXR, zs = c * .46, o = this.o;
    this.tafel.scale.set(this.feldAn ? (this.n + lu) * c + .5 : .001, this.feldAn ? H + .4 : .001, 1); this.tafel.position.z = -.35;
    for (let r = 0; r < MAXR; r++) for (let q = 0; q < MAXC; q++) { const i = r * MAXC + q, an = this.feldAn && r < this.k && q < this.n ? 1 : 0; if (dt) this.gr[i] = weich(this.gr[i], an, an ? 9 - q * .28 : 14, dt); const s = this.gr[i], neu = r === this.k - 1 && this.phase === 'sehen'; o.position.set((q - (this.n + lu - 1) / 2) * c + (q >= this.teil ? lu * c : 0), H / 2 - (r + .5) * zz, 0); o.rotation.y = Math.sin(t * 1.5 + q * .5 + r) * .4; o.scale.setScalar(Math.max(.0001, s * Math.min(zs, zz * .46) * (neu ? 1.12 + Math.sin(t * 7) * .07 : 1))); o.updateMatrix(); this.kr.setMatrixAt(i, o.matrix); this.kr.setColorAt(i, D.farbe(q < this.teil ? (r % 2 ? '#35c8f0' : '#62e0ff') : (r % 2 ? '#ff9a3d' : '#ffb95c'))); }
    this.kr.instanceMatrix.needsUpdate = true; this.kr.instanceColor.needsUpdate = true;
    this.platz(B, H);
  }
  // Das Kristallfeld liegt immer genau im freien Platz zwischen Aufgabe und Knöpfen, damit keine Zeile verdeckt ist
  platz(B, H) {
    const k = this.kamera, w = innerWidth, h = innerHeight, vorn = this.golem.visible, r = document.querySelector('#frage').getBoundingClientRect(), ta = document.querySelector('#tasten').getBoundingClientRect(), pi = document.querySelector('#pillen').getBoundingClientRect(), quer = h <= 520;
    const o = (this.c && r.height ? r.bottom : h * .2) + 12, u = Math.min(h * (this.hoch ? .5 : .74), quer && ta.height ? h - 12 : ta.height ? ta.top - 12 : h, pi.height ? pi.top - 12 : h), re = quer && ta.height ? ta.left - 10 : w - 12, mb = quer && ta.height ? re - 12 : Math.min(re - 12, w * (this.hoch ? 1 : .56)), mx = quer && ta.height ? (12 + re) / 2 : w / 2;
    k.updateMatrixWorld(); const v = V(mx / w * 2 - 1, 1 - (o + u) / h, .5).unproject(k).sub(k.position).normalize(), vor = k.getWorldDirection(V(0, 0, 0)), tiefe = vorn ? 8 : 15.5, px = 2 * Math.tan(k.fov * PI / 360) * tiefe / h;
    this.feld.position.copy(k.position).addScaledVector(v, tiefe / v.dot(vor)); this.feld.quaternion.copy(k.quaternion); this.feld.scale.setScalar(Math.max(.01, Math.min((u - o) * px / (H + .5), mb * px / (B + .6))));
  }
  start(ctx) {
    this.c = ctx; D.U.bend.value = 0; this.held(ctx.p); this.szene.add(this.drache); this.st = D.STATIONEN[ctx.level - 1]; Object.assign(this, { zeit: [], q: null, ein: '', phase: '', golemZ: -13, treff: 0, atem: 0, tot: 0, weg: 0 }); this.golem.visible = false; this.golem.platten.forEach(p => p.visible = true); this.golem.scale.setScalar(1); this.golem.rotation.set(0, 0, 0);
    this.gr.fill(0); ctx.ui.herzen(null); ctx.ui.ruf(this.st.n);
    if (this.st.r) { const ks = D.mix([2, 3, 4, 5, 6, 7, 8, 9]); this.ueb = D.mix([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5).map(k => [k, this.st.r]); this.kampf = ks.map(k => [k, this.st.r]); this.nach(1, () => this.sehen(0)); }
    else { const [a, b] = this.st.mix, alle = []; for (let n = a; n <= b; n++) for (let k = 2; k <= 9; k++) alle.push([k, n]); const w = []; for (let i = 0; i < 16; i++) { const x = D.gewichtet(ctx.p, alle.filter(x => !w.includes(x)), x => D.malKey(...x)); w.push(x); } this.ueb = w.slice(0, 4); this.kampf = w.slice(4); this.nach(1, () => this.ueben()); }
    this.ges = this.ueb.length + this.kampf.length; this.fertig = 0; ctx.ui.hoehe(`0 / ${this.ges}`);
  }
  // 1. Sehen
  sehen(k) {
    const n = this.st.r, u = this.c.ui; this.phase = 'sehen'; this.zeigeFeld(k, n); this.schau = k;
    if (!k) { u.frage({ s: 'Schau, wie die Reihe wächst!', t: this.st.n, w: [] }); u.hinweis(n > 10 ? 'Blau sind immer 10, Orange ist der Rest. So wird es leicht!' : n > 5 ? 'Blau sind immer 5, Orange ist der Rest.' : 'Jede Zeile ist einmal mehr.'); }
    else { const q = D.reihe(k, n); u.frage({ s: n > 10 && n < 20 ? `${k} · 10 + ${k} · ${n - 10} = ${k * 10} + ${k * (n - 10)}` : n > 5 && n < 10 ? `${k} · 5 + ${k} · ${n - 5} = ${k * 5} + ${k * (n - 5)}` : k > 1 ? `${(k - 1) * n} + ${n}` : 'Einmal', t: q.l, w: [] }); D.ton.perfekt(k); this.f.los(this.feld.localToWorld(V(0, 2.5 - (k - .5) * .5, .6)), ['#62e0ff', '#ffb95c', '#ffffff'], 10, 4, .7); }
    u.knoepfe(k < 10 ? [['Weiter', () => this.sehen(k + 1)], ['Kann ich schon', () => this.ueben(), 1]] : [['Jetzt üben!', () => this.ueben()]]);
  }
  // 2. Üben mit Auswahl, das Kristallfeld hilft
  ueben() {
    this.phase = 'ueben'; const x = this.ueb.shift(); if (!x) return this.ruf(); const q = this.q = D.reihe(...x); q.w = D.mix([q.a, ...q.o]); q.r = q.w.indexOf(q.a); this.zeigeFeld(...x);
    this.c.ui.frage({ ...q, s: `${x[0]} Zeilen mit je ${x[1]} Kristallen` }, i => { if (this.q !== q) return; this.q = null; this.c.ui.wahl(i); const ok = this.c.antwort(q, i); ok ? this.jubel() : this.ueb.push(x); this.zaehl(ok); this.nach(ok ? 1 : 3.2, () => this.ueben()); });
  }
  zaehl(ok) { if (ok) this.fertig++; this.c.ui.hoehe(`${this.fertig} / ${this.ges}`); }
  jubel() { this.drache.lache = .9; this.f.los(this.drache.position.clone().add(V(0, 2.4, .3)), D.BUNT, 24, 6, .9); }
  // 3. Selbst rechnen: jede richtige Antwort sprengt Panzerplatten vom Golem
  ruf() { this.feldAn = 0; this.golem.visible = true; this.golemZ = -13; this.phase = 'golem'; this.hp = this.hp0 = this.kampf.length; this.c.ui.frage(null); this.c.ui.ruf('Der Steingolem!'); this.c.ui.hinweis('Tippe das Ergebnis ein. Jede richtige Antwort trifft ihn!'); D.ton.boss(); this.nach(1.8, () => this.rechne()); }
  rechne() {
    const x = this.kampf[0]; if (!x) return this.sieg(); this.feldAn = 0; const q = this.q = D.reihe(...x); q.w = D.mix([q.a, ...q.o]); q.r = q.w.indexOf(q.a); this.ein = ''; this.t0 = 0; this.phase = 'rechnen'; this.c.ui.frage({ ...q, w: [] }); this.c.ui.tasten(k => this.druck(k));
  }
  druck(k) {
    if (this.phase !== 'rechnen') return; const u = this.c.ui;
    if (k === 'tipp') { this.zeigeFeld(this.q.m, this.q.n); u.einsetzen(this.q.t, this.ein, this.q.tip || `${this.q.m} Zeilen mit je ${this.q.n}`); return; }
    if (k === 'weg') this.ein = this.ein.slice(0, -1); else if (k === 'ok') { if (this.ein) this.pruefe(); return; } else if (this.ein.length < 3) this.ein += k; D.ton.klick(); u.einsetzen(this.q.t, this.ein);
  }
  pruefe() {
    const q = this.q, ok = +this.ein === q.zahl, x = this.kampf.shift(); this.phase = 'nach'; this.c.ui.tasten(null); this.c.antwort(q, ok ? q.r : -2); this.zaehl(ok);
    if (ok) { this.feldAn = 0; if (this.t0 < 4) { this.c.ui.ruf('Blitzschnell!'); this.c.bonus(3); } this.atem = .7; D.ton.turbo(); this.nach(.55, () => this.treffer()); this.nach(1.7, () => this.rechne()); }
    else { this.kampf.splice(Math.min(2, this.kampf.length), 0, x); this.zeigeFeld(q.m, q.n); this.bruell = 1; this.nach(3.6, () => this.rechne()); }
  }
  treffer() { this.treff = 1; this.hp--; D.ton.bumm(); const g = this.golem, soll = Math.round(g.platten.length * this.hp / this.hp0); g.platten.forEach((p, i) => { if (i >= soll && p.visible) { p.visible = false; this.f.los(p.getWorldPosition(V(0, 0, 0)), ['#ffb52e', '#ff8b4a', '#8a7fa8', '#ffffff'], 26, 9, 1.3); } }); }
  sieg() { this.phase = 'sieg'; this.c.ui.frage(null); this.c.ui.ruf('Golem besiegt!'); this.weg = 1; D.ton.sieg(); [0, .3, .6].forEach(k => this.nach(k, () => this.f.los(this.golem.position.clone().add(V(0, 2 + k, 1)), [...D.BUNT, '#8a7fa8'], 70, 12, 1.8))); this.c.bonus(20); this.nach(1.9, () => this.c.ende(true)); }
  tipp() { if (this.phase === 'sehen' && this.schau < 10) this.sehen(this.schau + 1); }
  taste(k) { if (/^\d$/.test(k)) { if (this.phase === 'ueben') { const b = document.querySelectorAll('#pillen .pille')[+k - 1]; b && b.click(); } else this.druck(k); } else if (k === 'Backspace') this.druck('weg'); else if (k === 'Enter' || k === ' ') this.phase === 'sehen' ? (this.schau < 10 ? this.sehen(this.schau + 1) : this.ueben()) : this.druck('ok'); }
  update(dt, t) {
    this.takt(dt); this.t0 += dt; this.himmel.position.copy(this.kamera.position); this.staub.forEach(m => m.position.set(m.o[0] + Math.sin(t * .3 + m.o[3]) * 1.2, (m.o[1] + t * .16) % 8, m.o[2]));
    const d = this.drache, k = this.kamera, G = this.golem, h = this.hoch; d.position.set(h ? -1.75 : -4.1, Math.abs(Math.sin(d.lache * PI * 2)) * .7 * d.lache, h ? 3.1 : 2.5); d.lache = Math.max(0, d.lache - dt); const k2 = this.golem.visible; d.rotation.y = weich(d.rotation.y, k2 ? 2.35 : .55, 4, dt); d.update(t);
    if (k2) { this.golemZ = weich(this.golemZ, -2.6, 1.6, dt); this.treff = Math.max(0, this.treff - dt * 1.8); this.bruell = Math.max(0, (this.bruell || 0) - dt * .7); G.position.set(h ? 1 : 2, this.weg ? G.position.y - dt * 3 : Math.abs(Math.sin(t * 2)) * .06 + (this.golemZ < -3.2 ? Math.abs(Math.sin(t * 7)) * .3 : 0), this.golemZ - this.treff * .8); G.scale.setScalar(h ? .92 : 1.12); G.rotation.set(-this.treff * .25, -.25, Math.sin(t * 45) * .05 * this.treff + Math.sin(t * 1.3) * .03); G.arme.forEach((a, i) => { a.rotation.x = -this.bruell * 2.3 + Math.sin(t * 1.6 + i * 2) * .12; }); }
    if (this.atem > 0) { this.atem -= dt; const a = d.position.clone().add(V(.5, 1.7, -.5)), b = G.position.clone().add(V(0, 2.4, 1)); for (let i = 0; i < 4; i++) { const q = Math.random(); this.f.los(a.clone().lerp(b, q).add(V((Math.random() - .5) * q, (Math.random() - .5) * q, 0)), d.atem, 1, 1.5, .8 + q * 1.6, -1); } }
    const wk = this.treff * .12; k.position.set(Math.sin(t * .4) * .25 + Math.sin(t * 50) * wk, h ? 5.2 : 4.6, 13.5 * Math.min(1.4, this.ab)); k.lookAt(0, h ? 1.9 : 2.5, -2); this.legFeld(dt, t); this.f.update(dt);
  }
};
}
