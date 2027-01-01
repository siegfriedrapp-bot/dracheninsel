/* Die Insel und die drei Spiele. Jedes hat: szene, kamera, start(), update(dt,t), passe(b,h), tipp(x,y), wisch(r), taste(k) */
{
const T = THREE, V = D.V3, { P, at, netz, bake, geo, natur: N } = D, { S, I, CY, K, TO, BX } = geo;
const PI = Math.PI, weich = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WEG = ['#ff5a3c', '#ffb800', '#8b5cf6'];
D.WEG = WEG;
// Kamera so einstellen, dass auf jedem Bildschirm die Breite b in Entfernung d sichtbar ist
const passe = (k, w, h, b, d, hoch = 74) => { k.aspect = w / h; k.fov = clamp(2 * Math.atan(b / d / k.aspect) * 180 / PI, 42, hoch); k.updateProjectionMatrix(); return Math.max(1, b / (Math.tan(k.fov * PI / 360) * k.aspect) / d); };
const wolken = (szene, n, bereich, seed = 5) => { const z = D.zuf(seed), g = bake(N.wolke(z)), m = new T.InstancedMesh(g, D.mat.WK, n), o = new T.Object3D(), L = Array.from({ length: n }, () => bereich(z)); m.frustumCulled = false; m.setz = t => { L.forEach((w, i) => { o.position.set(((w[0] + t * w[4] + 90) % 180 + 180) % 180 - 90, w[1], w[2]); o.scale.setScalar(w[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; m.setz(0); szene.add(m); return m; };

// INSEL ---------------------------------------------------------------------------
D.Insel = class {
  constructor() {
    const s = this.szene = new T.Scene(); this.kamera = new T.PerspectiveCamera(45, 1, .1, 700); s.fog = new T.Fog('#bdeaf2', 70, 200);
    s.add(this.himmel = D.himmel('#1f9fd6', '#a9ecf0', '#ffe3b3', [-.5, .28, -.9])); this.licht = D.licht(s, { r: 13, i: 2.7, hi: 1.9 }).d;
    const z = D.zuf(31); this.boden = D.insel(9.2, 7); s.add(this.boden);
    const g = [], frei = (x, q) => Math.hypot(x, q - 1.2) > 2.2 && Math.hypot(x + 5.9, q - 4.9) > 1.5 && Math.hypot(x - 2.2, q - 6.3) > 1.7;
    for (let i = 0; i < 330; i++) { const a = i * 2.4, r = Math.sqrt((i + 20) / 352) * 8.9, x = Math.cos(a) * r, q = Math.sin(a) * r; if (frei(x, q)) g.push(...at(N.gras(z, i % 3 ? '#8be05f' : '#b4ec6b'), x, -.02, q, i, .8 + z() * .6)); }
    // Blumenbeete in Gruppen
    [[-3.2, 7.2, '#ff5c8a'], [4.6, 5.6, '#ffc531'], [-7.2, -.1, '#ffffff'], [7.4, 2.9, '#b07bff'], [-1.9, -6.2, '#ff7a45'], [2.9, 3.6, '#ff5c8a'], [-2.9, 1.1, '#ffc531'], [6.1, -3.1, '#ffffff'], [.3, 8, '#b07bff']].forEach(([x, q, c]) => { for (let i = 0; i < 9; i++) g.push(...at(N.blume(z, i % 4 ? c : '#ffffff'), x + Math.cos(i * 2.4) * Math.sqrt(i) * .24, 0, q + Math.sin(i * 2.4) * Math.sqrt(i) * .2, i, .75 + z() * .35)); });
    // Steinwege vom Drachenplatz aus
    [[-4.2, -3], [4.2, -3.3], [-5.6, 1.9], [6.2, .7], [0, -3.6], [1.2, 5]].forEach(([x, q]) => { const l = Math.hypot(x, q - 1.2), n = Math.floor((l - 1.9) / .62); for (let i = 0; i < n; i++) { const k = (1.9 + i * .62) / l, b = Math.sin(i * .9) * .16; g.push(P(CY(1, 1, 8), i % 2 ? '#efe0bd' : '#dcc79d', [x * k + b, .02, 1.2 + (q - 1.2) * k + b], [0, i, 0], [.3 + z() * .08, .07, .25], { flat: 1 })); } });
    // Quelle mit Bach, der als Wasserfall über den Rand stürzt
    g.push(...at(N.fels(z, '#a9b6c2'), -5.2, 0, 4.1, 1, 1.25), ...at(N.fels(z, '#93a1ad'), -4.9, 0, 5.1, 3, .7), ...at(N.fels(z, '#a9b6c2'), -6.4, 0, 4.1, 2, .8), P(CY(1, 1, 20), '#47cbe8', [-5.7, .05, 4.9], [0, 0, 0], [.95, .06, .8]), P(BX(1.05, .06, 2, .02), '#47cbe8', [-6.3, .045, 5.6], [0, -.82, 0]));
    for (let i = 0; i < 12; i++) { const a = .55 + i * .5, x = Math.cos(a) * 8.1, q = Math.sin(a) * 8.1; if (frei(x, q) && i % 2) g.push(...at(N.busch(z), x, 0, q, i, .75)); }
    g.push(...at(N.palme(z), -7.9, -.05, 3, .8, 1.05), ...at(N.fels(z), 7.9, -.05, 1.9, 0, 1), ...at(N.baum(z, '#3fae55'), -2.9, 0, -7, 0, 1.1), ...at(N.baum(z, '#ff9ec6'), 3, 0, -7.1, 1, 1.05), ...at(N.baum(z, '#7ed05a'), 6.4, 0, -5.4, 1, .8), ...at(N.baum(z, '#ff9ec6'), -7.3, 0, -4, 1, .85));
    g.push(P(CY(1, 1.08, 30), '#f3dba6', [0, .05, 1.2], [0, 0, 0], [1.75, .14, 1.75]), P(TO(.06, 30), '#e2b877', [0, .12, 1.2], [PI / 2, 0, 0], [1.45, 1.45, 1]), ...Array.from({ length: 12 }, (_, i) => P(S(10), i % 2 ? '#ffffff' : '#ffd24a', [Math.cos(i * .5236) * 1.72, .12, 1.2 + Math.sin(i * .5236) * 1.72], [0, 0, 0], .13)));
    s.add(netz(g));
    // Wasserfall: fallende Streifen
    this.fall = Array.from({ length: 16 }, (_, i) => { const m = new T.Mesh(S(8), D.basic({ color: i % 3 ? '#8fe6f7' : '#ffffff', transparent: true, opacity: .85 })); s.add(m); return m; });
    this.schmetter = ['#ff5c8a', '#ffc531', '#7fb7ff', '#b07bff'].map(c => { const m = new T.Group(), f = new T.Mesh(new T.CircleGeometry(.16, 10), D.basic({ color: c, side: T.DoubleSide })), h = f.clone(); f.position.x = .14; h.position.x = -.14; const a = new T.Group(), b = new T.Group(); a.add(f); b.add(h); m.add(a, b); m.a = a; m.b = b; s.add(m); return m; });
    this.voegel = Array.from({ length: 6 }, () => { const m = netz([P(S(8), '#ffffff', [0, 0, 0], [0, 0, 0], [.12, .11, .32]), P(K(5), '#ff9b3d', [0, 0, .36], [PI / 2, 0, 0], [.05, .14, .05])], D.mat.WK, false), fl = [-1, 1].map(q => { const a = new T.Group(); a.add(netz([P(S(8), '#eaf4ff', [q * .36, 0, 0], [0, 0, 0], [.38, .03, .15])], D.mat.WK, false)); m.add(a); return a; }); m.fl = fl; s.add(m); return m; });
    this.w = wolken(s, 24, z => [z() * 180 - 90, -13 + z() * 9, 14 - z() * 70, 1.5 + z() * 2.4, .5 + z() * .7]); this.w2 = wolken(s, 12, z => [z() * 180 - 90, 15 + z() * 16, -50 - z() * 40, 1.4 + z() * 2.2, .5 + z() * .5], 15);
    this.f = D.funken(s); this.dinge = {}; this.laender = {}; this.ort = D.LAENDER[0]; this.mitte = V(0, 0, 0); this.ziel = this.winkel = 0; this.neu = null; this.huepf = 0; this.weit = 0;
  }
  leer() { Object.values(this.dinge).forEach(d => this.szene.remove(d)); this.dinge = {}; if (this.burg) this.szene.remove(this.burg); this.burg = null; if (this.drache) this.szene.remove(this.drache); this.drache = null; (this.paar || []).forEach(d => this.szene.remove(d)); this.paar = null; Object.values(this.laender).forEach(l => this.szene.remove(l.o)); this.laender = {}; this.neu = null; }
  baue(p) { D.LAENDER.slice(1).forEach(l => this.land(l, p.land.includes(l.id))); p.dinge.forEach(id => this.stelle(id)); this.bau(p.burg); }
  land(l, offen) {
    const alt = this.laender[l.id]; if (alt) this.szene.remove(alt.o); const o = new T.Group(); o.add(offen ? D.insel(l.r, 5 + l.r * 10 + l.n.length, l.f) : D.gesperrt(l)); if (offen) o.add(D.baueLand(l)); o.position.set(...l.pos); const aussen = new T.Group(); aussen.add(o); if (offen && this.p?.land.includes(l.von)) aussen.add(D.bruecke(D.land(l.von), l)); this.szene.add(aussen); this.laender[l.id] = { o: aussen, offen, g: o.children[0] };
  }
  bau(st, neu) { if (this.burg) this.szene.remove(this.burg); this.burg = null; if (!st) return; const o = D.burg(st); o.position.set(0, 6, -29.4); this.szene.add(this.burg = o); if (neu) { this.neu = { o, t: 0, p: V(0, 8.5, -27) }; D.ton.bau(); } }
  zeige(p, ort = 'heim') { this.p = p; this.leer(); this.stufe = D.stufe(p.xp); this.drache = D.drache(p.farbe, this.stufe, p.art); this.szene.add(this.drache); this.baue(p); this.geh(ort, 1); }
  geh(id, sofort) { this.ort = D.land(id); this.winkel = this.ziel = 0; if (sofort) { this.mitte.set(...this.ort.pos); this.platz(this.drache.position); } else D.ton.wusch(); }
  platz(v) { const o = this.ort; return v.set(o.pos[0], o.pos[1] + .12, o.pos[2] + o.dz); }
  zeigePaar(ps) {
    this.leer(); this.p = null; this.ort = D.LAENDER[0]; this.mitte.set(0, 0, 0);
    this.paar = ps.map((p, i) => { const d = D.drache(p.farbe, Math.max(1, D.stufe(p.xp)), p.art); d.position.set(i ? 1.45 : -1.45, .12, 2.1); d.rotation.y = i ? -.28 : .28; d.scale.multiplyScalar(i ? 1.16 : 1.02); this.szene.add(d); return d; });
    this.p = { land: ['heim', 'burgland'] }; this.land(D.land('burgland'), true); this.bau(5); ['apfel', 'muehle', 'pilz', 'ballon', 'teich'].forEach(id => this.stelle(id)); this.winkel = this.ziel = 0; this.p = null;
  }
  stelle(id, neu) { const d = D.DINGE.find(x => x.id === id); if (!d || this.dinge[id]) return; const o = d.b(), l = D.land(d.land), g = new T.Group(); g.add(o); g.position.set(l.pos[0] + d.x, l.pos[1], l.pos[2] + d.z); o.position.y = d.y || 0; o.rotation.y = d.r || 0; this.szene.add(g); this.dinge[id] = g; g.kind0 = o; if (neu) { this.neu = { o: g, t: 0, p: g.position.clone().add(V(0, (d.y || 0) + 1.4, 0)) }; this.ziel = -Math.atan2(d.x, d.z) * .75; D.ton.bau(); } }
  start() { D.U.bend.value = 0; }
  passe(b, h) { this.hoch = b / h < .8; this.ab = passe(this.kamera, b, h, this.hoch ? 6.2 : 9.4, 21, 50); }
  ziehe(dx) { this.ziel += dx * .006; }
  tipp() { if (this.drache) { this.huepf = 1; D.ton.quiek(); this.f.los(this.drache.position.clone().add(V(0, 2.4, .5)), ['#ff7bac', '#ff5a3c', '#ffd24a'], 12, 4, .9, 5); } }
  update(dt, t) {
    const o = this.ort, c = this.mitte; c.x = weich(c.x, o.pos[0], 2.6, dt); c.y = weich(c.y, o.pos[1], 2.6, dt); c.z = weich(c.z, o.pos[2], 2.6, dt);
    this.w.setz(t); this.w2.setz(t); this.winkel = weich(this.winkel, this.ziel, 5, dt); this.licht.position.set(c.x + 9, c.y + 16, c.z + 8); this.licht.target.position.copy(c);
    const e = (this.paar ? 22 : 23.5) * this.ab, a = this.winkel + Math.sin(t * .15) * .07; this.kamera.position.set(c.x + Math.sin(a) * -e, c.y + 7.4 * (this.hoch ? 1.1 : 1), c.z + Math.cos(a) * e); this.kamera.lookAt(c.x, c.y + (this.paar ? (this.hoch ? 1.6 : 1.6) : this.hoch ? .2 : -1.1), c.z); this.himmel.position.copy(this.kamera.position);
    const nacht = o.id === 'stern' ? 1 : 0, sch = o.id === 'schnee'; this.himmel.mische(nacht ? ['#1b1157', '#7a4cc0', '#ffa3c4'] : sch ? ['#3f86d6', '#d2ecff', '#ffe9dc'] : ['#1f9fd6', '#a9ecf0', '#ffe3b3'], dt * 2); this.himmel.u.st.value = weich(this.himmel.u.st.value, nacht, 2, dt); this.himmel.u.g.value = weich(this.himmel.u.g.value, nacht ? .3 : 1, 2, dt); this.szene.fog.color.lerp(D.farbe(nacht ? '#8f68c8' : '#bdeaf2'), dt * 2);
    for (const g of Object.values(this.dinge)) g.kind0.anim && g.kind0.anim(g.kind0, t); for (const l of Object.values(this.laender)) l.g.anim && l.g.anim(l.g, t); this.burg?.anim?.(this.burg, t);
    this.fall.forEach((m, i) => { const k = (t * .55 + i / 16) % 1; m.position.set(-7.05 - k * .9 + Math.sin(i * 5) * .32, .05 - k * k * 9, 6.3 + k * .8 + Math.cos(i * 7) * .32); m.scale.set(.2, .45 + k * .7, .2).multiplyScalar(1 - k * .45); });
    this.schmetter.forEach((m, i) => { m.position.set(c.x + Math.sin(t * .35 + i * 1.7) * 5, c.y + 1.2 + Math.sin(t * 1.3 + i) * .5, c.z + 3.2 + Math.cos(t * .42 + i * 2.1) * 3); m.rotation.set(-.9, t * .4 + i, 0); m.a.rotation.y = Math.sin(t * 15 + i) * 1; m.b.rotation.y = -m.a.rotation.y; });
    this.voegel.forEach((m, i) => { const w = t * .16 + (i < 3 ? 0 : 3) + [0, .07, .07][i % 3], r = 19 + (i % 3 === 1 ? 1.6 : 0); m.position.set(c.x + Math.cos(w) * r, c.y + 7 + Math.sin(t + i) * .3, c.z - 8 + Math.sin(w) * r * .7); m.rotation.y = -w; m.fl.forEach((f, q) => f.rotation.z = (q ? 1 : -1) * Math.sin(t * 7 + i) * .5); });
    this.huepf = Math.max(0, this.huepf - dt * 1.1);
    const d = this.drache; if (d) { const z = this.platz(this.pl ||= V(0, 0, 0)), weg = Math.hypot(z.x - d.position.x, z.z - d.position.z); if (weg > .25) { d.flug = 1; d.rotation.y = Math.atan2(z.x - d.position.x, z.z - d.position.z); d.position.x = weich(d.position.x, z.x, 3.2, dt); d.position.z = weich(d.position.z, z.z, 3.2, dt); d.position.y = weich(d.position.y, z.y + Math.min(3, weg * .4), 4, dt); } else { d.flug = 0; d.rotation.y = weich(d.rotation.y, 0, 8, dt); d.lache = this.huepf; d.position.set(z.x, weich(d.position.y, z.y + Math.abs(Math.sin(this.huepf * PI * 2)) * .9 * this.huepf, 14, dt), z.z); } d.update(t); }
    this.paar?.forEach((d, i) => { d.update(t + i * 1.7); });
    if (this.neu) { const n = this.neu; n.t += dt * 1.1; const k = Math.min(1, n.t); n.o.scale.setScalar(Math.max(.01, 1 - Math.pow(2, -9 * k) * Math.cos(k * 15))); if (!n.f && n.t > .15) { n.f = 1; this.f.los(n.p, D.BUNT, 70, 9, 1.2); } if (k === 1) { n.o.scale.setScalar(1); this.neu = null; } }
    this.f.update(dt);
  }
};

// Gemeinsames für alle Spiele ------------------------------------------------------
class Spiel {
  constructor() { this.szene = new T.Scene(); this.kamera = new T.PerspectiveCamera(60, 1, .1, 700); this.zeit = []; }
  nach(s, f) { this.zeit.push([s, f]); }
  takt(dt) { for (let i = this.zeit.length - 1; i >= 0; i--) if ((this.zeit[i][0] -= dt) <= 0) this.zeit.splice(i, 1)[0][1](); }
  held(p) { if (this.drache) this.drache.parent.remove(this.drache); this.drache = D.drache(p.farbe, D.stufe(p.xp), p.art); return this.drache; }
  tipp() { } wisch() { } taste() { } ziehe() { }
}

D.Spiel = Spiel; D.hilf = { passe, weich, clamp };

// 1. DRACHENFLUG --------------------------------------------------------------------
const BIOME = [
  { n: 'Blumental', a: '#1f9fd6', b: '#b6eef0', c: '#d9f5d8', nebel: '#b9ecea', st: 0, g: ['#5fc656', '#95e066', '#3ba25a'], fluss: '#35bfe0', p: z => z() < .55 ? N.baum(z) : z() < .6 ? N.busch(z) : N.blume(z), gr: [1.5, 2.6] },
  { n: 'Rote Schlucht', a: '#f2784b', b: '#ffd59b', c: '#ffe7bf', nebel: '#ffd3a0', st: 0, g: ['#ec9a55', '#f8c27a', '#cc6a3f'], fluss: '#3fc4c9', p: z => z() < .5 ? N.tafelberg(z) : z() < .7 ? N.kaktus() : N.fels(z, '#c9653f'), gr: [1.1, 1.8] },
  { n: 'Schneeland', a: '#3f7fd0', b: '#cfe9ff', c: '#f3fbff', nebel: '#d3eaff', st: 0, g: ['#eef8ff', '#ffffff', '#a9cdec'], fluss: '#7fd6f2', p: z => z() < .75 ? N.tanne(z, 1) : N.fels(z, '#9fb6cc'), gr: [1.5, 2.7] },
  { n: 'Kristallnacht', a: '#150c45', b: '#6b3fb0', c: '#ff8fc0', nebel: '#6d44ac', st: 1, g: ['#4b3596', '#6a4fc0', '#33226e'], fluss: '#5ff0e0', p: z => z() < .5 ? N.kristall(z) : N.pilz(z), gr: [1.5, 2.5] },
  { n: 'Zuckerland', a: '#ff8fc4', b: '#ffe3f1', c: '#fff6d8', nebel: '#ffdcec', st: 0, g: ['#ffb3d4', '#fff0c9', '#9be8d8'], fluss: '#9a5b3c', p: z => z() < .55 ? N.lolli(z) : N.muffin(z), gr: [1.3, 2.3] },
  { n: 'Vulkanland', a: '#2a1030', b: '#b8402a', c: '#ffb04a', nebel: '#a53f30', st: .4, g: ['#57404f', '#6e4f58', '#35253a'], fluss: '#ff7a1f', p: z => N.lavafels(z), gr: [1.3, 2.8] },
];
const LANG = 64, SPUR = 2.9, TIEF = -128;
const baueStueck = (b, seed) => {
  const z = D.zuf(seed), g = new T.PlaneGeometry(130, LANG, 52, 16); g.rotateX(-PI / 2); const p = g.attributes.position, h = (x, zz) => { const a = Math.abs(x), w = zz / LANG * 2 * PI; if (a < 5) return -1.1; const e = clamp((a - 5) / 1.5, 0, 1) * 1.1 - 1.1, k = Math.max(0, a - 13); return e + k * .26 * (1 + .55 * Math.sin(w + x * .22) + .35 * Math.sin(w * 2 - x * .35)); };
  for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i)));
  const A = D.farbe(b.g[0]), B = D.farbe(b.g[1]), C2 = D.farbe(b.g[2]);
  const teile = [P(g, b.g[0], [0, 0, 0], [0, 0, 0], 1, { flat: 1, fn: (c, x, y, zz) => { c.copy(A).lerp(B, clamp(.5 + .5 * Math.sin(x * .8 + zz * .4), 0, 1)).lerp(C2, clamp((Math.abs(x) - 12) / 34, 0, .85)); if (Math.abs(x) < 6 && y < -.5) c.set('#ead9a4'); } })];
  const f = new T.PlaneGeometry(11.6, LANG, 1, 16); f.rotateX(-PI / 2); teile.push(P(f, b.fluss, [0, -.55, 0]));
  for (let i = 0; i < 9; i++) { const q = new T.PlaneGeometry(.16 + z() * .25, 3 + z() * 6); q.rotateX(-PI / 2); teile.push(P(q, '#ffffff', [z() * 9 - 4.5, -.47, (z() - .5) * (LANG - 8)], [0, 0, 0], 1, { c2: b.fluss })); }
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (7.6 + Math.pow(z(), 1.4) * 34), zz = (i / 34 - .5) * LANG + z(); teile.push(...at(b.p(z), x, h(x, zz) - .1, zz, z() * 6, b.gr[0] + z() * (b.gr[1] - b.gr[0]) * clamp((Math.abs(x) - 6) / 9, .25, 1))); }
  for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, x = s * (6.7 + z() * 2), zz = (i / 14 - .5) * LANG; teile.push(...at(b.st ? N.kristall(z) : b === BIOME[2] ? N.fels(z, '#cfe2f2') : b === BIOME[1] ? N.fels(z, '#d98250') : N.blume(z), x, -.15, zz, z() * 6, b.st ? .6 : b === BIOME[0] ? 1.9 : .8)); }
  return bake(teile);
};
D.Flug = class extends Spiel {
  constructor() {
    super(); const s = this.szene; s.fog = new T.Fog('#b9ecea', 55, 165); s.add(this.himmel = D.himmel(BIOME[0].a, BIOME[0].b, BIOME[0].c, [.25, .3, -1])); this.licht = D.licht(s, { r: 15, pos: [8, 17, 7] }); this.licht.d.target.position.set(0, 0, -5);
    this.formen = BIOME.map(() => null); this.stuecke = Array.from({ length: 4 }, (_, i) => { const m = new T.Mesh(this.form(0, i), D.mat.VM); m.receiveShadow = true; m.frustumCulled = false; m.position.z = 20 - i * LANG; s.add(m); return m; });
    this.w = wolken(s, 14, z => [z() * 180 - 90, 13 + z() * 16, -60 - z() * 70, 1.6 + z() * 2, .8]);
    const kg = bake([P(new T.OctahedronGeometry(.42), '#4ff0e6', [0, 0, 0], [0, 0, 0], [.8, 1.15, .8], { flat: 1, c2: '#1a9fe0' })]); this.kristalle = Array.from({ length: 70 }, () => { const m = new T.Mesh(kg, D.mat.VM); m.castShadow = true; m.visible = false; s.add(m); return m; });
    const wg = bake([...at(N.wolke(D.zuf(4)), 0, 0, 0, 0, .62).map(t => ({ ...t, c: D.farbe('#566184'), c2: D.farbe('#2f3658') })), ...[-1, 1].flatMap(q => [P(S(12), '#fff', [q * .36, .12, .78], [0, 0, 0], [.2, .22, .1]), P(S(8), '#1c2433', [q * .32, .08, .87], [0, 0, 0], [.09, .11, .05]), P(BX(.42, .1, .1, .04), '#1c2433', [q * .36, .38, .86], [0, 0, q * .42])]), P(K(3), '#ffd83d', [-.35, -.85, .1], [PI, 0, .2], [.2, .75, .06]), P(K(3), '#ffd83d', [.4, -.8, .1], [PI, 0, -.2], [.18, .65, .06])]);
    const fg = bake([...[0, 1, 2, 3].map(i => P(CY(.86, 1, 8), i % 2 ? '#8a94a8' : '#a5afc0', [Math.sin(i) * .1, -.3 + i * 1.15, 0], [0, i * .4, 0], [1.1 - i * .15, 1.2, 1.1 - i * .15], { flat: 1 })), P(S(12), '#62c95a', [0, 4.2, 0], [0, 0, 0], [.72, .25, .72])]);
    const bg = bake([P(I(2), '#ffb52e', [0, 0, 0], [0, 0, 0], .72, { c2: '#ff3d1f', flat: 1 }), ...[0, 1, 2].map(i => P(K(7), ['#ff5a1f', '#ff8b2b', '#ffe26b'][i], [0, 0, -.9 - i * .1], [-PI / 2, 0, 0], [.66 - i * .17, 2.4 - i * .5, .66 - i * .17]))]);
    this.hindernis = Array.from({ length: 48 }, (_, i) => { const m = new T.Mesh([wg, fg, bg][i % 3], i % 3 === 2 ? D.mat.GLOW : D.mat.VM); m.castShadow = true; m.visible = false; m.art = i % 3; s.add(m); return m; });
    this.linien = new T.InstancedMesh(new T.BoxGeometry(.035, .035, 5), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 }), 30); this.linien.frustumCulled = false; this.lp = Array.from({ length: 30 }, (_, i) => [(i % 2 ? 1 : -1) * (4.6 + Math.random() * 6), 1 + Math.random() * 7, -Math.random() * 90]); s.add(this.linien);
    this.tor = new T.Group(); this.boegen = WEG.map((c, i) => { const g = new T.Group(); g.position.x = (i - 1) * SPUR; const d = D.farbe(c).clone().offsetHSL(0, 0, -.1);
      g.add(netz([P(TO(.12, 30, PI), c, [0, 2.1, 0], [0, 0, 0], [1.27, 1.27, 1.6]), ...[-1, 1].flatMap(q => [P(CY(1, 1, 14), c, [q * 1.27, .7, 0], [0, 0, 0], [.16, 2.9, .2], { c2: d }), P(S(14), '#fff3c9', [q * 1.27, 2.1, .05], [0, 0, 0], .2), P(CY(1, 1, 14), '#fff3c9', [q * 1.27, -.4, 0], [0, 0, 0], [.28, .4, .3])])]));
      const film = new T.Mesh(new T.CircleGeometry(1.2, 28), D.basic({ color: c, transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false })); film.position.y = 1.9; film.scale.y = 1.25; g.add(film); const sch = D.schild(2.7, 1.25); sch.position.set(0, 4.15, .1); g.add(sch); g.schild = sch; g.film = film; this.tor.add(g); return g; });
    this.tor.visible = false; s.add(this.tor);
    this.f = D.funken(s, 220); this.probe();
  }
  form(b, i) { const l = this.formen[b] ||= [baueStueck(BIOME[b], 11 + b * 7), baueStueck(BIOME[b], 1234 + b * 31)]; return l[i % 2]; }
  passe(b, h) { const hoch = b / h < .9; this.ab = passe(this.kamera, b, h, hoch ? 4.75 : 7.6, hoch ? 10.5 : 10, 70); this.hoch = hoch; }
  probe() { // Standbild für die Vorschau
    this.held({ farbe: 'rot', xp: 100 }); this.szene.add(this.drache); this.drache.rotation.y = PI; this.drache.flug = 1; this.drache.position.set(.3, 2, 0); this.drache.update(.35); this.tor.visible = true; this.tor.position.z = -14; ['42', '56', '48'].forEach((x, i) => this.boegen[i].schild.text(x, WEG[i])); this.kristalle.slice(0, 5).forEach((k, i) => { k.visible = true; k.position.set(0, 2, -3 - i * 2); }); this.ab = 1;
  }
  start(ctx) {
    this.c = ctx; D.U.bend.value = .0014; this.held(ctx.p); this.szene.add(this.drache); Object.assign(this.drache, { flug: 1 }); this.drache.rotation.y = PI; this.drache.scale.multiplyScalar(.92);
    Object.assign(this, { spur: 1, x: 0, herzen: 3, L: ctx.level, gut: 0, ziel: Math.min(14, 6 + Math.floor(ctx.level / 2)), v: 12, weg: 0, phase: 'los', reihen: 5, naechste: 10, unv: 0, turbo: 0, schub: 0, biom: (ctx.level - 1) % BIOME.length, torNr: 0, q: null, zeit: [], tot: 0, siegt: 0, letzteSpur: 1 }); { const B = BIOME[this.biom]; this.himmel.mische([B.a, B.b, B.c], 1); this.szene.fog.color.set(B.nebel); this.himmel.u.st.value = B.st; }
    this.kristalle.forEach(k => k.visible = false); this.hindernis.forEach(k => k.visible = false); this.tor.visible = false; this.stuecke.forEach((m, i) => { m.geometry = this.form(this.biom, i); m.position.z = 20 - i * LANG; });
    ctx.ui.herzen(3); ctx.ui.hoehe(`0 / ${this.ziel}`); ctx.ui.ruf('Level ' + ctx.level); ctx.ui.hinweis('Wische oder tippe nach links und rechts!');
  }
  setz(liste, x, y, z) { const o = liste.find(k => !k.visible); if (o) { o.visible = true; o.position.set(x, y, z); o.scale.setScalar(1); o.weg = 0; } return o; }
  reihe() {
    const L = this.L, frei = clamp(this.letzteSpur + D.pick([-1, 1, 1, -1, 0]), 0, 2); this.letzteSpur = frei; const zu = D.mix([0, 1, 2].filter(i => i !== frei)), beide = Math.random() < .35 + L * .07;
    if (this.turbo <= 0) zu.slice(0, beide ? 2 : 1).forEach(i => {
      let art = Math.random() < .5 ? 1 : 0; if (L >= 2 && Math.random() < .16 + L * .025) art = 2; const o = this.setz(this.hindernis.filter(h => h.art === art), (i - 1) * SPUR, art === 1 ? 0 : 2, TIEF); if (!o) return; o.x0 = (i - 1) * SPUR; o.x1 = o.x0; o.ph = Math.random() * 6; o.rotation.set(0, 0, 0);
      // Wolken pendeln ab Level 3 zwischen den beiden gefährlichen Spuren
      if (!beide && art === 0 && L >= 3) o.x1 = (zu[1] - 1) * SPUR;
    });
    for (let i = 0; i < 3; i++) this.setz(this.kristalle, (frei - 1) * SPUR, 2, TIEF - i * 2.2);
  }
  lenke(i) { i = clamp(i, 0, 2); if (i !== this.spur) { this.spur = i; D.ton.wusch(); } this.c.ui.wahl(i); }
  wisch(r) { if (r === 'l') this.lenke(this.spur - 1); if (r === 'r') this.lenke(this.spur + 1); if (r === 'h') this.gas(); }
  tipp(x) { this.lenke(x < .34 ? 0 : x > .66 ? 2 : 1); }
  waehle(i) { if (this.spur === i) this.gas(); this.lenke(i); }
  gas() { if (this.phase === 'frage' && !this.schub) { this.schub = 1; D.ton.turbo(); } }
  taste(k) { if (k === 'ArrowLeft' || k === 'a') this.lenke(this.spur - 1); if (k === 'ArrowRight' || k === 'd') this.lenke(this.spur + 1); if (k === 'ArrowUp' || k === ' ' || k === 'w') this.gas(); if ('123'.includes(k)) this.lenke(+k - 1); }
  treffer() { if (this.unv > 0 || this.turbo > 0 || this.tot || this.siegt) return; this.c.s.patzer++; this.herzen--; this.unv = 1.6; this.wackel = .5; D.ton.autsch(); this.c.ui.herzen(this.herzen, 1); this.f.los(this.drache.position, ['#566184', '#ffd83d', '#ffffff'], 18, 6); if (this.herzen <= 0) this.ende(); }
  sieg() { this.siegt = 1; this.phase = 'sieg'; this.c.ui.ruf('Geschafft!'); D.ton.sieg(); [0, .3, .6, .9].forEach(k => this.nach(k, () => this.f.los(V(this.x + D.Z(-3, 3), 3 + k * 2, -3), D.BUNT, 50, 11, 1.4))); this.nach(1.9, () => this.c.ende(true)); }
  ende() { if (this.tot || this.siegt) return; this.tot = 1; this.c.ui.frage(null); this.nach(1.5, () => this.c.ende()); }
  frage() { const q = this.q = this.c.frage(), k2 = this.c.p.klasse === 2, sek = Math.max(q.lang ? 4.2 : k2 ? 3.2 : 2.8, ((q.lang ? 7.4 : k2 ? 6.2 : 5.1) - (this.L - 1) * .18 - this.torNr * .05) / this.c.tempo); this.phase = 'frage'; this.schub = 0; this.tor.visible = true; this.tor.position.z = -Math.max(75, this.tempo * sek); this.torV = -this.tor.position.z / sek; if (this.L >= 4) for (let n = 0; n < (this.L >= 8 ? 2 : 1); n++) { const o = this.setz(this.hindernis.filter(h => h.art === 0), D.Z(-1, 1) * SPUR, 2, this.tor.position.z * (.5 + n * .2)); if (o) o.x0 = o.x1 = o.position.x; } this.boegen.forEach((b, i) => { b.schild.text(q.w[i], WEG[i]); b.film.material.opacity = .34; b.scale.setScalar(1); }); this.c.ui.frage(q, i => this.waehle(i)); this.c.ui.wahl(this.spur); if (this.torNr === 0) this.c.ui.hinweis('Flieg durch das richtige Tor! Bist du sicher? Wische nach oben für Turbo.'); }
  durch() {
    const i = this.spur, q = this.q, ok = this.c.antwort(q, i), p = this.drache.position; this.torNr++; this.phase = 'nach'; this.q = null;
    if (ok) { this.gut++; this.c.ui.hoehe(`${this.gut} / ${this.ziel}`); this.f.los(p, D.BUNT, 46, 10, 1.1); if (this.c.s.kombo % 5 === 0) { this.turbo = 4.5; D.ton.turbo(); this.c.ui.ruf('Drachenfeuer!'); if (this.herzen < 3) { this.herzen++; this.c.ui.herzen(this.herzen); } } this.nach(.9, () => this.c.ui.frage(null)); }
    else { this.boegen[q.r].scale.setScalar(1.15); this.herzen--; this.wackel = .4; this.c.ui.herzen(this.herzen, 1); this.f.los(p, ['#8793a8', '#5a6580'], 20, 5); this.langsam = 2.6; if (this.herzen <= 0) this.nach(1.2, () => this.ende()); }
    if (this.gut >= this.ziel) { this.nach(.7, () => this.sieg()); return; }
    this.nach(ok ? .35 : 2.6, () => { this.phase = 'los'; this.reihen = D.Z(6, 8) + Math.min(5, Math.floor(this.L / 2)); this.naechste = this.weg + 4; });
    if (this.torNr % 5 === 0) { this.biom = (this.biom + 1) % BIOME.length; this.c.ui.ruf(BIOME[this.biom].n); }
  }
  update(dt, t) {
    this.takt(dt); const d = this.drache; this.himmel.position.set(this.kamera.position.x, 0, this.kamera.position.z);
    if (this.turbo > 0) this.turbo -= dt; if (this.unv > 0) this.unv -= dt; if (this.langsam > 0) this.langsam -= dt; if (this.wackel > 0) this.wackel -= dt;
    this.tempo = Math.min(46, (21 + (this.L - 1) * 1.5 + this.torNr * .5) * this.c.tempo);
    const grund = this.phase === 'frage' ? this.torV * (this.schub ? 3.2 : 1) : this.tempo * (this.turbo > 0 ? 1.7 : 1) * (this.langsam > 0 ? .4 : 1); this.v = weich(this.v || grund, this.tot ? 3 : grund, 5, dt); const w = this.v * dt; this.weg += w;
    for (const m of this.stuecke) { m.position.z += w; if (m.position.z > LANG * .75) { m.position.z -= LANG * 4; m.geometry = this.form(this.biom, this.nr = (this.nr || 0) + 1); } }
    const B = BIOME[this.biom]; this.himmel.mische([B.a, B.b, B.c], dt * .7); this.himmel.u.st.value = weich(this.himmel.u.st.value, B.st, 1, dt); this.himmel.u.g.value = weich(this.himmel.u.g.value, B.st ? .35 : 1, 1, dt); this.szene.fog.color.lerp(D.farbe(B.nebel), dt * .7); this.licht.d.intensity = weich(this.licht.d.intensity, B.st ? 1.8 : 2.5, 1, dt);
    this.w.setz(t);
    if (this.phase === 'los' && !this.tot && this.weg > this.naechste) { if (this.reihen-- > 0) { this.reihe(); this.naechste = this.weg + this.tempo * Math.max(.58, 1.0 - this.L * .035); } else { this.phase = 'warte'; } }
    if (this.phase === 'warte' && !this.hindernis.some(h => h.visible && h.position.z < 2) && this.turbo <= 0 && !this.tot) this.frage();
    const ziel = (this.spur - 1) * SPUR, alt = this.x; this.x = weich(this.x, ziel, 11, dt); const nei = clamp((this.x - alt) / dt * .05, -.7, .7);
    d.position.set(this.x, 2 + Math.sin(t * 2.3) * .13 - (this.tot ? (this.fall = (this.fall || 0) + dt * 1.4) : (this.fall = 0)), 0); d.rotation.set(0, PI - nei * .5, nei); d.schlag = this.turbo > 0 || this.schub ? 1.6 : 1; d.update(t); d.visible = !(this.unv > 0 && Math.sin(t * 38) > .2);
    if (this.turbo > 0 && Math.random() < dt * 45) this.f.los(V(this.x + (Math.random() - .5), 2, 1.3), this.drache.atem, 1, 2, 1.3, -2);
    for (const k of this.kristalle) if (k.visible) { k.position.z += w; k.rotation.y = t * 3 + k.position.z * .2; if (this.turbo > 0 && k.position.z > -18) k.position.x = weich(k.position.x, this.x, 7, dt); if (k.position.z > -.9 && k.position.z - w < 1.6 && Math.abs(k.position.x - this.x) < 1.15 && !this.tot) { k.visible = false; this.c.kristall(); this.f.los(k.position, ['#4ff0e6', '#ffffff'], 5, 4, .7); } else if (k.position.z > 9) k.visible = false; }
    for (const h of this.hindernis) if (h.visible) { h.position.z += w; let s = w; if (h.art === 2) { s += this.v * .45 * dt; h.position.z += this.v * .45 * dt; h.rotation.z = t * 9; h.scale.setScalar(1 + Math.sin(t * 20) * .07); if (!h.weg && h.position.z > -60) { h.weg = 1; D.ton.wusch(); } } else if (h.art === 0) { h.position.y = 2.1 + Math.sin(t * 2 + h.ph) * .18; if (h.x1 !== h.x0) h.position.x = (h.x0 + h.x1) / 2 + (h.x1 - h.x0) / 2 * Math.sin(t * 2.2 + h.ph); } if (h.position.z > -1 && h.position.z - s < 1.1 && Math.abs(h.position.x - this.x) < 1.35) { if (this.turbo > 0) { this.f.los(h.position, ['#566184', '#a5afc0'], 14, 9); h.visible = false; } else this.treffer(); } if (h.position.z > 3) h.visible = false; }
    if (this.tor.visible) { this.tor.position.z += w; this.boegen.forEach((b, i) => { b.film.material.opacity = weich(b.film.material.opacity, this.phase === 'frage' ? (i === this.spur ? .62 : .26) : .2, 8, dt); b.schild.position.y = 4.15 + Math.sin(t * 2.5 + i) * .06; }); if (this.phase === 'frage' && this.tor.position.z > -.3) this.durch(); if (this.tor.position.z > 11) this.tor.visible = false; }
    // Fahrtwind: je schneller, desto deutlicher
    { const o = this.lo ||= new T.Object3D(), r = clamp((this.v - 18) / 30, 0, 1); this.linien.material.opacity = r * .55; this.lp.forEach((l, i) => { l[2] += this.v * 1.7 * dt; if (l[2] > 8) l[2] = -90 - Math.random() * 20; o.position.set(...l); o.scale.set(1, 1, .5 + r * 1.4); o.updateMatrix(); this.linien.setMatrixAt(i, o.matrix); }); this.linien.instanceMatrix.needsUpdate = true; }
    if (this.siegt) d.position.y += (this.hoch2 = (this.hoch2 || 0) + dt * 2.6); else this.hoch2 = 0;
    const k = this.kamera, e = (9.6 - clamp((this.v - 18) / 30, 0, 1) * 1.3) * this.ab, wk = this.wackel > 0 ? this.wackel * .5 : 0; k.position.set(this.x * .32 + Math.sin(t * 60) * wk, (this.hoch ? 6.4 : 5) + Math.cos(t * 50) * wk, e); k.lookAt(this.x * .2, this.hoch ? 2.2 : 2.4, -9);
    this.licht.d.position.x = 8 + this.x * .2; this.f.update(dt);
  }
};

const lerp = (a, b, k) => a + (b - a) * k;
const BUCHTEN = [
  { n: 'Abendbucht', h: ['#3c7fd0', '#ffc9a0', '#ffb08a'], nebel: '#ffd0a8', m: ['#0f86a8', '#7df0e4'], s: '#ffdcae', i: 2.4, g: 1, st: 0 },
  { n: 'Palmenlagune', h: ['#1789dc', '#b5f0f5', '#dffaf0'], nebel: '#c4f2f2', m: ['#0aa0b8', '#9dfbe2'], s: '#fff6dd', i: 2.7, g: 1, st: 0 },
  { n: 'Eismeer', h: ['#4a86cc', '#dbf0ff', '#ffffff'], nebel: '#d8edfb', m: ['#2c6fa8', '#c8f2ff'], s: '#f4faff', i: 2.5, g: .8, st: 0, eis: 1 },
  { n: 'Mondnacht', h: ['#0c1040', '#4b3f9a', '#e07fae'], nebel: '#5d4a9e', m: ['#172a72', '#6fa8f0'], s: '#cfd6ff', i: 1.9, g: .7, st: 1 },
];
// 2. KANONENBUCHT -------------------------------------------------------------------
D.Kanone = class extends Spiel {
  constructor() {
    super(); const s = this.szene; s.fog = new T.Fog('#ffd0a8', 50, 150); s.add(this.himmel = D.himmel('#3c7fd0', '#ffc9a0', '#ffb08a', [.18, .13, -1])); D.licht(s, { sonne: '#ffdcae', h1: '#ffe9d9', h2: '#2f8f9c', r: 20, i: 2.4, hi: 1.7, pos: [10, 15, 4] }); this.sonne = s.children[s.children.length - 3]; this.sonne.target.position.set(0, 0, -12);
    this.meer = D.meer(190, 84); this.meer.position.set(0, -.5, -60); s.add(this.meer);
    const z = D.zuf(77), ins = []; [[-30, -66, 7], [33, -80, 9], [-52, -95, 11], [12, -104, 8]].forEach(([x, zz, r], i) => { ins.push(P(S(18), '#f7dfa5', [x, -1, zz], [0, 0, 0], [r, 1.8, r * .7]), P(I(2), i % 2 ? '#3aa873' : '#57bf62', [x, .2, zz], [0, i, 0], [r * .74, r * .5, r * .5], { flat: 1 })); for (let k = 0; k < 4; k++) ins.push(...at(N.palme(z), x + (k - 1.5) * r * .42, .6, zz + r * .5, k * 2, 1.9)); }); s.add(this.palmen = netz(ins, D.mat.VM, false));
    this.w = wolken(s, 15, z => [z() * 180 - 90, 15 + z() * 20, -95 - z() * 35, 2.2 + z() * 2.6, .6], 9);
    // eigener Bug mit Kanone
    this.deck = new T.Group(); const br = []; for (let i = -5; i <= 5; i++) br.push(P(BX(.94, .3, 7, .05), i % 2 ? '#c98a52' : '#b97a45', [i * .95, 0, 0])); this.deck.add(netz([...br, ...[-1, 1].map(q => P(BX(.5, .9, 6.5, .12), '#8d5433', [q * 5, .5, 0])), P(BX(10.4, .55, .6, .14), '#8d5433', [0, .35, -3.4]), ...[-4, -2.9, 2.9, 4].map(x => P(CY(1, 1, 12), '#3a3550', [x, .4, -2.1 + Math.abs(x) * .2], [0, 0, 0], [.1, .1, .1])), ...[[-3.4, 0], [-2.85, 0], [-3.1, .5]].map(([x, h]) => P(S(14), '#39405c', [x, .45 + h, -1.3], [0, 0, 0], .29)), P(CY(1, 1, 16), '#a8653e', [3.5, .7, -1.5], [0, 0, 0], [.55, 1.15, .55], { c2: '#7c4529' }), ...[.35, 1.05].map(y => P(TO(.07, 20), '#ffd24a', [3.5, y, -1.5], [PI / 2, 0, 0], [.56, .56, 1]))])); this.deck.position.set(0, 1.4, 5.2); s.add(this.deck);
    this.kan = new T.Group(); this.kan.position.set(0, 1.75, 3.3); this.rohr = new T.Group(); this.rohr.position.y = .65; this.rohr.add(netz([P(CY(.74, 1, 20), '#3b4363', [0, 0, -.55], [-PI / 2, 0, 0], [.52, 2.3, .52], { c2: '#232944' }), P(TO(.2, 24), '#ffc531', [0, 0, -1.68], [0, 0, 0], [.4, .4, .5]), P(TO(.14, 24), '#ffc531', [0, 0, -.3], [0, 0, 0], [.5, .5, .5]), P(S(18), '#3b4363', [0, 0, .62], [0, 0, 0], .54), P(S(10), '#ffc531', [0, 0, 1.2], [0, 0, 0], .16)])); this.kan.add(this.rohr, netz([P(BX(1.5, .45, 1.9, .1), '#a8452f', [0, .15, 0]), ...[-1, 1].flatMap(q => [-.6, .6].map(y => P(CY(1, 1, 18), '#ffc531', [q * .82, .02, y], [0, 0, PI / 2], [.36, .2, .36])))])); s.add(this.kan);
    this.kugel = netz([P(S(16), '#2b3150', [0, 0, 0], [0, 0, 0], .36)]); this.kugel.visible = false; s.add(this.kugel);
    this.schiffe = WEG.map((c, i) => { const g = new T.Group(), b = D.schiff(c); b.name = 'b'; b.scale.setScalar(1.15); g.add(b); const sch = D.schild(4.7, 2.15); sch.position.set(0, 4.1, 1.5); g.add(sch); g.schild = sch; g.boot = b; g.visible = false; s.add(g); return g; });
    this.arme = WEG.map((c, i) => { const g = new T.Group(), b = D.tentakel(); b.scale.setScalar(1.1); g.add(b); const sch = D.schild(4.4, 2); sch.position.set(0, 2.6, 2); g.add(sch); g.schild = sch; g.boot = b; g.visible = false; s.add(g); return g; });
    this.arme0 = this.arme; this.ziele = this.schiffe; this.hole(0);
    const ei = []; [[-27, -64, 6], [30, -74, 8], [8, -98, 9], [-50, -90, 10]].forEach(([x, q, r], i) => ei.push(P(I(1), '#eefaff', [x, r * .3, q], [i, i * 2, 0], [r, r * .9, r * .7], { flat: 1, c2: '#7cc4ec' }), P(K(6), '#ffffff', [x + r * .4, r * .8, q], [.1, 0, -.15], [r * .5, r * 1.3, r * .45], { flat: 1, c2: '#9fd6f4' }))); this.eis = netz(ei, D.mat.VM, false); this.eis.visible = false; s.add(this.eis);
    this.muenzen = Array.from({ length: 9 }, () => { const m = netz([P(CY(1, 1, 24), '#ffd24a', [0, 0, 0], [PI / 2, 0, 0], [1, .24, 1]), P(TO(.12, 26), '#ff9f1c', [0, 0, 0], [0, 0, 0], [.88, .88, 1.6]), P(new T.OctahedronGeometry(.42), '#fff6cf', [0, 0, .1], [0, 0, 0], [1, 1.3, .4], { flat: 1 })]); m.visible = false; s.add(m); return m; });
    this.f = D.funken(s, 220); this.probe();
  }
  passe(b, h) { this.hoch = b / h < .9; this.ab = passe(this.kamera, b, h, this.hoch ? 8.1 : 12.5, 27, 62); this.b = b / h; }
  probe() { this.held({ farbe: 'gruen', xp: 100 }); this.szene.add(this.drache); this.drache.position.set(-2.4, 1.5, 3); this.ab = 1; this.schiffe.forEach((g, i) => { g.visible = true; g.position.set((i - 1) * 6.2, 0, -18 - (i % 2) * 3); g.rotation.y = (1 - i) * .15; g.schild.text(['24', '28', '32'][i], WEG[i]); }); }
  get reihe() { return this.boss ? this.arme : this.ziele; }
  satz(art) { const [f, y, h] = D.ZIELE[art]; if (art === 'schiff') { this.hy = y; this.fy = h; return this.schiffe; } this.hy = y; this.fy = h; return (this.lager ||= {})[art] ||= WEG.map(c => { const g = new T.Group(), b = f(c), i = new T.Group(); i.add(b); g.add(i); const sch = D.schild(4.7, 2.15); sch.position.set(0, y, 2); g.add(sch); g.schild = sch; g.boot = i; g.visible = false; this.szene.add(g); return g; }); }
  hole(nr) { const B = D.BOSSE[nr], l = (this.bosse ||= [])[nr] ||= (() => { const k = B[2](); k.scale.setScalar(1.5); k.visible = false; this.szene.add(k); const arme = nr === 0 ? this.arme0 : WEG.map(() => { const g = new T.Group(), b = D.tentakel(...B[3]); b.scale.setScalar(1.1); g.add(b); const sch = D.schild(4.7, 2.15); sch.position.set(0, 2.6, 2); g.add(sch); g.schild = sch; g.boot = b; g.visible = false; this.szene.add(g); return g; }); return { k, arme }; })(); this.krake = l.k; this.arme = l.arme; }
  start(ctx) {
    this.c = ctx; D.U.bend.value = 0; this.held(ctx.p); this.szene.add(this.drache); this.drache.flug = 0; this.drache.position.set(-2.5, 1.55, 3.1); this.drache.rotation.y = PI - .5; this.drache.scale.multiplyScalar(.85);
    Object.assign(this, { herzen: 3, welle: 0, L: ctx.level, wellen: Math.min(10, 5 + Math.floor(ctx.level / 3)), zeit: [], q: null, boss: 0, phase: '', schuss: null, tot: 0, ziel: 0, kr: -60, mt: 0, taucht: 0, fertig: 0 }); Object.values(this.lager || {}).concat([this.schiffe], this.bosse.map(b => b.arme)).flat().forEach(g => g.visible = false); this.bosse.forEach(b => b.k.visible = false); this.kugel.visible = false; this.muenzen.forEach(m => m.visible = false); this.ziele = this.schiffe; this.hole((ctx.level - 1) % 3);
    { const B = BUCHTEN[(ctx.level - 1) % BUCHTEN.length]; this.himmel.mische(B.h, 1); this.himmel.u.st.value = B.st; this.himmel.u.g.value = B.g; this.szene.fog.color.set(B.nebel); this.meer.cA.value.set(B.m[0]); this.meer.cB.value.set(B.m[1]); this.sonne.color.set(B.s); this.sonne.intensity = B.i; this.eis.visible = !!B.eis; this.palmen.visible = !B.eis; this.name = B.n; } ctx.ui.hoehe(`0 / ${this.wellen}`); ctx.ui.ruf(`Level ${ctx.level}: ${this.name}`);
    ctx.ui.herzen(3); ctx.ui.hinweis('Triff das Ziel mit der richtigen Antwort!'); this.nach(1.5, () => this.neu());
  }
  neu() {
    if (this.tot) return; this.welle++; this.c.ui.hoehe(`${Math.min(this.welle, this.wellen)} / ${this.wellen}`);
    if (this.welle === 4 && !this.hatBonus) { this.hatBonus = 1; this.welle--; return this.bonus(); }
    if (this.welle > this.wellen) { const B = D.BOSSE[(this.L - 1) % 3]; this.boss = Math.min(6, 3 + Math.floor(this.L / 5)); this.krake.visible = true; this.kr = -58; this.krake.position.y = 1.6; this.c.ui.ruf(B[0]); D.ton.boss(); this.c.ui.boss(this.boss, B[1]); this.nach(1.6, () => this.stell()); return; }
    // jede Welle andere Gegner; neue Arten kommen nach und nach dazu
    const arten = ['schiff', 'hai', 'ballon', 'kroete', 'ufo'].slice(0, 2 + this.L), art = arten[(this.welle - 1 + (this.L - 1) * 2) % arten.length]; this.ziele = this.satz(art); this.art = art; this.muster = this.L < 2 ? (this.welle > 3 ? 1 : 0) : this.L < 4 ? D.Z(0, 1) : D.Z(0, 2); this.c.ui.ruf(D.ZIELE[art][3]); this.nach(.5, () => this.stell());
  }
  // Schatzregen: ohne Rechnen, einfach schnell tippen
  bonus() { this.phase = 'bonus'; this.bz = 9; this.c.ui.ruf('Schatzregen!'); this.c.ui.hinweis('Schnell, tippe die Goldmünzen an!'); D.ton.sieg(); this.muenzen.forEach((m, i) => { m.visible = false; m.warte = i * .45; }); }
  bonusTakt(dt, t) {
    this.bz -= dt; for (const m of this.muenzen) { if (!m.visible) { if ((m.warte -= dt) < 0 && this.bz > 1.5) { m.visible = true; const b = this.hoch ? 5.5 : 10; m.position.set((Math.random() * 2 - 1) * b, -1, -11 - Math.random() * 9); m.v = V(-m.position.x * .12 + (Math.random() - .5) * 2, 11 + Math.random() * 3, 0); } continue; } m.v.y -= 10 * dt; m.position.addScaledVector(m.v, dt); m.rotation.y = t * 5; if (m.position.y < -2) { m.visible = false; m.warte = Math.random() * .7; } }
    if (this.bz <= 0) { this.muenzen.forEach(m => m.visible = false); this.phase = ''; this.nach(.5, () => this.neu()); }
  }
  stell() {
    const q = this.q = this.c.frage(); this.phase = 'frage'; const k2 = this.c.p.klasse === 2; this.T = Math.max(q.lang ? 6 : k2 ? 4.8 : 4, ((q.lang ? 12 : k2 ? 10.5 : 8.5) - (this.L - 1) * .35 - this.welle * .12) / this.c.tempo); this.t = 0; this.mt = 0;
    this.reihe.forEach((g, i) => { g.visible = true; g.schild.visible = true; g.schild.text(q.w[i], WEG[i]); g.zust = 'an'; g.z = 0; g.boot.rotation.set(0, 0, 0); g.boot.position.y = 0; g.position.set((i - 1) * this.abst, this.boss ? -7 : 0, this.boss ? -19 : -52); });
    this.c.ui.frage(q, i => this.schiesse(i));
  }
  get abst() { return this.hoch ? 5.1 : 7.2; }
  tipp(x, y) {
    if (this.phase === 'bonus') { let b = null, d = .15; for (const m of this.muenzen) if (m.visible) { const s = m.position.clone().project(this.kamera), e = Math.hypot((s.x * .5 + .5 - x) * Math.min(1, this.b), -s.y * .5 + .5 - y); if (e < d) { d = e; b = m; } } if (b) { b.visible = false; b.warte = .25; this.f.los(b.position, ['#ffd24a', '#fff6cf', '#ff9f1c'], 22, 8, 1.3); this.c.kristall(2); this.rueck = 1; } return; }
    if (this.phase !== 'frage') return; let b = -1, d = 1e9; this.reihe.forEach((g, i) => { const e = Math.abs(V(g.position.x, 3, g.position.z).project(this.kamera).x * .5 + .5 - x); if (e < d) { d = e; b = i; } }); this.schiesse(b); }
  taste(k) { if ('123'.includes(k)) this.schiesse(+k - 1); else if (k === ' ' && this.phase === 'bonus') { const m = this.muenzen.find(m => m.visible); if (m) { const s = m.position.clone().project(this.kamera); this.tipp(s.x * .5 + .5, -s.y * .5 + .5); } } }
  schiesse(i) {
    if (this.phase !== 'frage') return; this.phase = 'schuss'; this.c.ui.wahl(i); const g = this.reihe[i], z = g.position.clone().add(V(0, this.boss ? 3.5 : this.fy ? 2.2 : 2, 1)); this.zx = z.x; this.zz = z.z;
    this.nach(.16, () => { const a = this.kan.position.clone().add(V(Math.sin(-this.kan.rotation.y) * 2, 1.3, -1.9)); this.schuss = { a, z, t: 0, i }; this.kugel.visible = true; this.rueck = 1; D.ton.kanone(); this.f.los(a, ['#ffffff', '#ffe2a8', '#ff9b3d'], 16, 5, 1.2, 0); this.drache.lache = .8; });
  }
  einschlag(i) {
    const q = this.q, ok = this.c.antwort(q, i), g = this.reihe[i], p = g.position.clone().add(V(0, 2.5, 1)); this.phase = 'nach'; this.q = null;
    if (ok) {
      this.f.los(p, [...D.BUNT, '#ff9b3d'], 70, 13, 2); D.ton.bumm(); this.wackel = .35; g.zust = 'sinkt'; g.schild.visible = false; this.reihe.forEach(o => { if (o !== g) o.zust = 'flieht'; });
      for (let k = 0; k < 6; k++) this.nach(.1 * k, () => this.c.kristall());
      if (this.boss) { this.boss--; this.c.ui.boss(this.boss, D.BOSSE[(this.L - 1) % 3][1]); this.treff = 1; if (!this.boss) { this.boss = .5; this.nach(.5, () => { this.f.los(V(0, 6, -24), D.BUNT, 120, 18, 2.6); D.ton.sieg(); this.c.ui.ruf('Besiegt!'); this.c.bonus(25); if (this.herzen < 3) this.c.ui.herzen(++this.herzen); this.taucht = 1; }); } }
      this.nach(.9, () => this.c.ui.frage(null)); this.nach(this.boss && this.boss < 1 ? 2.8 : 1.5, () => { if (this.boss && this.boss < 1) { this.boss = 0; this.taucht = 0; this.krake.visible = false; this.arme.forEach(a => a.visible = false); this.tot = 1; return this.c.ende(true); } this.boss ? this.stell() : this.neu(); });
    } else { D.ton.platsch(); this.f.los(g.position.clone().add(V(0, 1, 2)), ['#ffffff', '#7df0e4', '#bff6ff'], 36, 9, 1.4); this.gegen(q.r); }
  }
  gegen(r) { // falsch oder zu langsam: ein Herz weg, die richtige Lösung bleibt stehen
    this.reihe.forEach((o, i) => { if (i !== r) o.zust = 'flieht'; }); this.nach(.5, () => { this.wackel = .5; D.ton.autsch(); this.herzen--; this.c.ui.herzen(this.herzen, 1); this.f.los(V(0, 3.4, 1), ['#ff9b3d', '#566184', '#ffffff'], 24, 6, 1.1); });
    this.nach(3, () => { this.reihe[r].zust = 'flieht'; if (this.herzen <= 0) { this.tot = 1; this.c.ende(); } else this.nach(.5, () => this.boss ? this.stell() : this.neu()); });
  }
  update(dt, t) {
    this.takt(dt); this.himmel.position.copy(this.kamera.position); this.w.setz(t); if (this.phase === 'bonus') this.bonusTakt(dt, t);
    if (this.phase === 'frage') { this.mt += dt; this.t += dt / this.T; this.c.ui.zeit(1 - this.t); if (this.t >= 1) { this.phase = 'nach'; const q = this.q; this.q = null; this.c.antwort(q, -1); this.gegen(q.r); } } else this.c.ui.zeit(null);
    const nah = this.phase === 'frage' || this.phase === 'schuss' ? this.t : 0;
    this.reihe.forEach((g, i) => {
      if (!g.visible) return; let zx = (i - 1) * this.abst, vz = 0; g.z += dt; const mv = Math.min(1, this.mt * .6) * (this.boss ? .5 : 1), tp = .55 + this.L * .05; if (this.muster === 1 && !this.boss) zx += Math.sin(this.mt * tp * 2) * this.abst * .38 * mv; if (this.muster === 2 && !this.boss) { const a = this.mt * tp + i * 2 * PI / 3; zx = lerp(zx, Math.sin(a - 2 * PI / 3) * this.abst * 1.12, Math.min(1, this.mt)); vz = Math.cos(a - 2 * PI / 3) * 2.4 * mv; }
      if (this.boss) { const y = g.zust === 'an' ? -.8 : -9; g.position.y = weich(g.position.y, y, 3, dt); g.position.x = zx; g.position.z = -19; g.boot.update(t + i * 2); if (g.zust === 'sinkt') g.boot.rotation.z += dt * 3; }
      else { if (g.zust === 'an') { g.position.z = weich(g.position.z, -22 + nah * 7 - (i === 1 ? 1.5 : 0) + vz, 3.4, dt); g.position.x = weich(g.position.x, zx, 8, dt); } if (g.zust === 'flieht') { g.position.z -= dt * 26; g.position.x += (i - 1) * dt * 5; if (g.position.z < -90) g.visible = false; } if (g.zust === 'sinkt') { g.boot.rotation.x = weich(g.boot.rotation.x, -.9, 2, dt); g.boot.rotation.z += dt * .5; g.boot.position.y -= dt * 3.2; if (g.boot.position.y < -7) g.visible = false; } else { g.boot.rotation.z = Math.sin(t * 1.4 + i * 2) * .06; g.boot.position.y = this.fy + Math.sin(t * 1.7 + i) * (this.fy ? .35 : .22) + (this.art === 'hai' ? Math.max(0, Math.sin(t * 2.6 + i * 2)) * .7 : 0); g.rotation.y = (1 - i) * .13; if (this.art === 'ufo') g.boot.children[0].rotation.y = Math.sin(t * 2 + i) * .35; } if (g.boot.pirat) g.boot.pirat.position.y = 1.2 + Math.abs(Math.sin(t * 4 + i)) * .2; }
      g.schild.position.y = (this.boss ? 2.6 : this.fy + this.hy) + Math.sin(t * 2 + i) * .1; g.schild.quaternion.copy(g.quaternion).invert().multiply(this.kamera.quaternion);
    });
    if (this.krake.visible) { this.kr = weich(this.kr, -29, 2, dt); this.krake.position.set(0, this.taucht ? (this.krake.position.y - dt * 9) : 1.6 + Math.sin(t * 1.5) * .4, this.kr); this.treff = Math.max(0, (this.treff || 0) - dt * 2); this.krake.rotation.z = Math.sin(t * 1.2) * .05 + Math.sin(t * 50) * .09 * this.treff; }
    if (this.schuss) { const s = this.schuss; s.t += dt / .62; const k = Math.min(1, s.t); this.kugel.position.lerpVectors(s.a, s.z, k); this.kugel.position.y += Math.sin(k * PI) * 4.5; if (Math.random() < dt * 50) this.f.los(this.kugel.position, ['#ffffff', '#ffe2a8'], 1, 1, .8, 0); if (k === 1) { this.schuss = null; this.kugel.visible = false; this.einschlag(s.i); } }
    this.rueck = Math.max(0, (this.rueck || 0) - dt * 3); const wy = this.phase === 'schuss' ? -Math.atan2(this.zx, 3.3 - this.zz) : 0; this.kan.rotation.y = weich(this.kan.rotation.y, wy, 18, dt); this.rohr.rotation.x = .34; this.rohr.position.z = this.rueck * .5;
    const d = this.drache; d.lache = Math.max(0, d.lache - dt); d.update(t); if (this.wackel > 0) this.wackel -= dt;
    const wk = this.wackel > 0 ? this.wackel * .6 : 0, k = this.kamera; k.position.set(Math.sin(t * .6) * .15 + Math.sin(t * 60) * wk, (this.hoch ? 9.2 : 7.3) + Math.sin(t * .9) * .18 + Math.cos(t * 50) * wk, (this.hoch ? 13.2 : 11.6) * Math.min(1.35, this.ab)); k.lookAt(0, this.hoch ? 1.3 : 3.1, -13); k.rotation.z += Math.sin(t * .8) * .008; this.f.update(dt);
  }
};

// 3. HIMMELSTURM ---------------------------------------------------------------------
const HO = .82, MAX = 4;
D.Turm = class extends Spiel {
  constructor() {
    super(); const s = this.szene; s.fog = new T.Fog('#ffe0c4', 60, 200); s.add(this.himmel = D.himmel('#35a9dd', '#ffe6bf', '#ffd3b0', [-.6, .2, -.8])); this.licht = D.licht(s, { r: 11, pos: [7, 14, 9], sonne: '#fff0da', i: 2.4 });
    const ins = this.ins = D.insel(5.2, 21, { gras: '#57c56a', gras2: '#93e276' }); ins.position.y = -.05; s.add(ins); const z = D.zuf(8), a = []; for (let i = 0; i < 20; i++) { const w = i * 2.4, r = 3.3 + (i % 5) * .32; a.push(...at(i % 4 === 0 ? N.busch(z) : N.blume(z), Math.cos(w) * r, 0, Math.sin(w) * r, i, 1)); } a.push(...at(N.baum(z), -3.8, 0, -1.9, 0, .9), ...at(N.tanne(z), 3.9, 0, -1.6, 0, .8)); s.add(netz(a));
    this.w = wolken(s, 46, z => { const r = z(); return [z() * 180 - 90, -9 + r * 95, -16 - z() * 44, 1 + z() * 2, .4 + z() * .7]; }, 3);
    this.bl = new T.Group(); s.add(this.bl); this.reste = []; this.f = D.funken(s, 180); this.y = 2; this.probe();
  }
  passe(b, h) { this.hoch = b / h < .9; this.ab = passe(this.kamera, b, h, this.hoch ? 4.3 : 8.5, 17, 52); }
  farbe(i) { return new T.Color().setHSL((.99 + i * .055) % 1, .85, .6); }
  block(w, d, x, y, z, i) {
    const c = this.farbe(i), g = new T.Group(), teile = [P(BX(1, 1, 1, .07), c, [0, 0, 0], [0, 0, 0], [w, HO, d], { c2: c.clone().offsetHSL(.015, 0, -.1) }), P(BX(1, 1, 1, .05), '#fff6e6', [0, HO * .38, 0], [0, 0, 0], [w + .09, .16, d + .09])];
    const n = Math.max(1, Math.round(w / .8)), m = Math.max(1, Math.round(d / .8)); for (let k = 0; k < n; k++) for (const q of [-1, 1]) teile.push(P(BX(.3, .34, .08, .03), i % 3 ? '#fff0b0' : '#ffffff', [(k - (n - 1) / 2) * .8, -.06, q * (d / 2)], [0, 0, 0], [Math.min(1, w * 1.5), 1, 1])); for (let k = 0; k < m; k++) for (const q of [-1, 1]) teile.push(P(BX(.08, .34, .3, .03), i % 3 ? '#fff0b0' : '#ffffff', [q * (w / 2), -.06, (k - (m - 1) / 2) * .8], [0, 0, 0], [1, 1, Math.min(1, d * 1.5)]));
    const o = netz(teile); o.position.set(x, y, z); this.bl.add(o); return o;
  }
  probe() { this.held({ farbe: 'lila', xp: 200 }); this.szene.add(this.drache); let x = 0, z = 0; for (let i = 0; i < 7; i++) { this.block(3.2 - i * .12, 3.2 - i * .1, x, HO / 2 + i * HO, z, i); x = Math.sin(i) * .1; z = Math.cos(i * 2) * .08; } this.block(2.3, 2.5, 1.9, HO / 2 + 7 * HO, 0, 7); this.drache.position.set(-3.1, 5.4, 2); this.drache.flug = 1; this.drache.rotation.y = .7; this.drache.update(.4); this.y = 4.2; this.ab = 1; this.hoch = 0; }
  start(ctx) {
    this.c = ctx; D.U.bend.value = 0; this.bl.clear(); this.reste.forEach(r => this.szene.remove(r.o)); this.reste = []; this.held(ctx.p); this.szene.add(this.drache); this.drache.flug = 1; this.drache.scale.multiplyScalar(.8);
    ctx.ui.ruf('Level ' + ctx.level); Object.assign(this, { L: ctx.level, ziel: 14 + ctx.level * 2, siegt: 0, n: 1, top: { x: 0, z: 0, w: MAX, d: MAX }, perf: 0, rett: 2, zeit: [], y: 1, halt: 0, wackel: 0 }); this.block(MAX, MAX, 0, HO / 2, 0, 0); ctx.ui.herzen(null); ctx.ui.hoehe(`1 / ${this.ziel}`); ctx.ui.hinweis('Tippe, wenn der Stein genau über dem Turm ist!'); this.neuer();
  }
  neuer() { const a = this.n % 2, t = this.top; this.achse = a ? 'x' : 'z'; this.s = -1; this.o = this.block(t.w, t.d, t.x, HO / 2 + this.n * HO, t.z, this.n); this.pos = -6.2; this.r = 1; this.phase = 'an'; this.o.position[this.achse] = this.pos; }
  tipp() { this.fall(); } taste(k) { if (k === ' ' || k === 'Enter' || k === 'ArrowDown') this.fall(); } wisch() { this.fall(); }
  fall() {
    if (this.phase !== 'an' || this.halt) return; const a = this.achse, t = this.top, g = a === 'x' ? 'w' : 'd', del = this.o.position[a] - t[a], ueb = t[g] - Math.abs(del); this.phase = '';
    if (ueb <= .12) { this.sturz(this.o); this.bl.remove(this.o); D.ton.platsch(); this.nach(.7, () => this.daneben()); return; }
    if (Math.abs(del) < Math.max(.13, .24 - this.L * .008)) { this.o.position[a] = t[a]; this.perf++; D.ton.perfekt(this.perf); this.c.kristall(2); this.f.los(V(t.x, this.n * HO, t.z), ['#fff3a8', '#ffffff', '#ffc531'], 26, 6, .8); if (this.perf > 1) this.c.ui.ruf('Perfekt × ' + this.perf); else this.c.ui.ruf('Perfekt!'); }
    else {
      this.perf = 0; D.ton.klotz(); this.bl.remove(this.o); const mitte = t[a] + del / 2; t[g] = ueb; t[a] = mitte; this.o = this.block(t.w, t.d, t.x, HO / 2 + this.n * HO, t.z, this.n);
      const rw = a === 'x' ? Math.abs(del) : t.w, rd = a === 'z' ? Math.abs(del) : t.d, q = this.block(rw, rd, t.x, HO / 2 + this.n * HO, t.z, this.n); q.position[a] = mitte + Math.sign(del) * (ueb + Math.abs(del)) / 2; this.bl.remove(q); this.sturz(q, a, Math.sign(del)); this.c.kristall(1);
    }
    this.n++; this.c.ui.hoehe(`${this.n} / ${this.ziel}`); this.c.s.punkte += 5; if (this.n >= this.ziel) return this.sieg();
    if ((this.n - 1) % 3 === 0) this.nach(.45, () => this.baufrage()); else this.neuer();
  }
  sieg() { this.siegt = 1; this.c.ui.ruf('Turm fertig!'); D.ton.sieg(); [0, .35, .7, 1].forEach(k => this.nach(k, () => this.f.los(V(D.Z(-2, 2), this.n * HO + 1, D.Z(-2, 2)), D.BUNT, 45, 10, 1.3))); this.nach(2, () => this.c.ende(true)); }
  sturz(o, a = 'x', r = 1) { this.szene.add(o); this.reste.push({ o, v: V(a === 'x' ? r * 2.4 : 0, 1, a === 'z' ? r * 2.4 : 0), w: V(a === 'z' ? r * 2 : 0, 0, a === 'x' ? -r * 2 : 0), t: 0 }); }
  baufrage() { this.halt = 1; this.c.ui.grosseFrage(this.c.frage(), 'Frage vom Baumeister', (q, i) => this.c.antwort(q, i), ok => { this.halt = 0; if (ok) { const t = this.top; t.w = Math.min(MAX, t.w * 1.3 + .35); t.d = Math.min(MAX, t.d * 1.3 + .35); this.block(t.w, t.d, t.x, HO / 2 + this.n * HO, t.z, this.n); this.n++; this.c.ui.hoehe(`${this.n} / ${this.ziel}`); this.f.los(V(t.x, this.n * HO, t.z), D.BUNT, 70, 9, 1.1); D.ton.bau(); this.c.ui.ruf('Der Turm wird breiter!'); if (this.n >= this.ziel) return this.sieg(); } this.nach(.4, () => this.neuer()); }); }
  daneben() { this.c.s.patzer++; if (this.rett > 0) { this.rett--; this.halt = 1; this.c.ui.grosseFrage(this.c.frage(), 'Rettungsfrage: Rette deinen Turm!', (q, i) => this.c.antwort(q, i), ok => { this.halt = 0; if (ok) { this.c.ui.ruf('Gerettet!'); const t = this.top; t.w = Math.max(t.w, 2); t.d = Math.max(t.d, 2); this.neuer(); } else this.c.ende(); }); } else this.c.ende(); }
  update(dt, t) {
    this.takt(dt); this.himmel.position.copy(this.kamera.position); this.w.setz(t);
    if (this.phase === 'an' && !this.halt) { let v = Math.min(14, ((this.c.p.klasse === 2 ? 5.2 : 6) + (this.L - 1) * .42 + this.n * .09) * this.c.tempo); if (this.L >= 3) v *= 1 + Math.sin(t * 2.7) * Math.min(.45, this.L * .05); this.pos += this.r * v * dt; if (this.pos > 6.2) { this.pos = 6.2; this.r = -1; } if (this.pos < -6.2) { this.pos = -6.2; this.r = 1; } this.o.position[this.achse] = this.top[this.achse] + this.pos; }
    for (let i = this.reste.length - 1; i >= 0; i--) { const r = this.reste[i]; r.t += dt; r.v.y -= 20 * dt; r.o.position.addScaledVector(r.v, dt); r.o.rotation.x += r.w.x * dt; r.o.rotation.z += r.w.z * dt; if (r.t > 3) { this.szene.remove(r.o); r.o.geometry.dispose(); this.reste.splice(i, 1); } }
    const ho = this.n * HO; this.y = weich(this.y, ho, 3, dt); const y = this.y;
    const s = clamp(y / 45, 0, 1), F = s < .4 ? ['#35a9dd', '#ffe6bf', '#ffd3b0'] : s < .8 ? ['#3b4fb8', '#ff9fb0', '#ffc28f'] : ['#0e0b3a', '#3a2a86', '#a552b8']; this.himmel.mische(F, dt * .8); this.himmel.u.st.value = weich(this.himmel.u.st.value, s > .75 ? 1 : 0, 1, dt); this.szene.fog.color.lerp(D.farbe(F[1]), dt * .8);
    const d = this.drache, w = t * .55, R = this.hoch ? 4 : 5; d.position.set(Math.cos(w) * R, y + .8 + Math.sin(t * 1.3) * .5, Math.sin(w) * R - .5); d.rotation.y = -w - 0; d.update(t);
    const k = this.kamera, e = 17 * this.ab; k.position.set(e * .6, y + e * .5, e * .72); k.lookAt(0, y - (this.hoch ? 1.2 : .7), 0); this.licht.d.position.set(7, y + 14, 9); this.licht.d.target.position.set(0, y, 0); this.f.update(dt);
  }
};
}
