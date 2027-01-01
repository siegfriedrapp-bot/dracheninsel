/* 3D-Baukasten: alle Figuren und Landschaften entstehen hier aus einfachen Formen. */
{
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
const U = D.U = { bend: { value: 0 }, time: { value: 0 } };

// Die Welt krümmt sich nach hinten weg (nur im Drachenflug eingeschaltet)
const biege = (m, mehr) => {
  m.onBeforeCompile = s => {
    s.uniforms.uBend = U.bend; s.uniforms.uTime = U.time;
    s.vertexShader = 'uniform float uBend,uTime;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      mvPosition.y -= uBend*mvPosition.z*mvPosition.z; gl_Position = projectionMatrix*mvPosition;`);
    mehr && mehr(s);
  };
  m.customProgramCacheKey = () => 'b' + (mehr ? mehr.name : '');
  return m;
};
const VM = biege(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 }));
const VM2 = biege(new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: T.DoubleSide }));
const GLOW = biege(new T.MeshBasicMaterial({ vertexColors: true }));
const WK = biege(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#dbe9f5', emissiveIntensity: .42 }));
D.mat = { VM, VM2, GLOW, WK };
D.basic = o => biege(new T.MeshBasicMaterial(o));

// Formen ------------------------------------------------------------------
const cache = {};
const G = (k, f) => cache[k] ||= f();
const S = (q = 20) => G('s' + q, () => new T.SphereGeometry(1, q, Math.round(q * .7)));
const I = (q = 1) => G('i' + q, () => new T.IcosahedronGeometry(1, q));
const CY = (a = 1, b = 1, n = 16) => G(`c${a},${b},${n}`, () => new T.CylinderGeometry(a, b, 1, n));
const K = (n = 16) => G('k' + n, () => new T.ConeGeometry(1, 1, n));
const TO = (t = .2, n = 28, arc = 2 * PI) => G(`t${t},${n},${arc}`, () => new T.TorusGeometry(1, t, 10, n, arc));
const BX = (w = 1, h = 1, d = 1, r = .08) => G(`b${w},${h},${d},${r}`, () => {
  r = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, e = r * .6;
  s.moveTo(-x, -y - r); s.absarc(x, -y, r, -PI / 2, 0); s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, 1.5 * PI);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelSize: e, bevelOffset: -e, bevelThickness: r, bevelSegments: 2, curveSegments: 3, steps: 1 });
  // Kanten vorn/hinten abrunden
  g.translate(0, 0, -(d - 2 * r) / 2); return g;
});
D.geo = { S, I, CY, K, TO, BX };

// Teil: Form, Farbe, Lage, Drehung, Größe. c2 = Farbe am unteren Ende
const P = (g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, o = {}) => ({
  g, c: new T.Color(c), c2: o.c2 ? new T.Color(o.c2) : null, flat: o.flat, fn: o.fn,
  m: new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), typeof s === 'number' ? V(s, s, s) : V(...s)),
});
const at = (teile, x = 0, y = 0, z = 0, ry = 0, s = 1) => {
  const M = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(s, s, s));
  return teile.map(t => ({ ...t, m: M.clone().multiply(t.m) }));
};
// Viele Teile zu einer einzigen Form verschmelzen: schnell auf dem Handy
const bake = teile => {
  const pos = [], nor = [], col = [], c = new T.Color();
  for (const t of teile) {
    let g = t.g.index ? t.g.toNonIndexed() : t.g.clone();
    const y0 = g.attributes.position.array.filter((_, i) => i % 3 === 1), lo = t.c2 ? Math.min(...y0.slice(0, 9000)) : 0, hi = t.c2 ? Math.max(...y0.slice(0, 9000)) : 1;
    g.applyMatrix4(t.m);
    if (t.flat) g.computeVertexNormals();
    const a = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < a.count; i++) {
      pos.push(a.getX(i), a.getY(i), a.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
      c.copy(t.c); if (t.c2) c.lerp(t.c2, 1 - (y0[i] - lo) / (hi - lo || 1)); if (t.fn) t.fn(c, a.getX(i), a.getY(i), a.getZ(i), n.getY(i));
      col.push(c.r, c.g, c.b);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return g;
};
const netz = (teile, mat = VM, schatten = true) => { const m = new T.Mesh(Array.isArray(teile) ? bake(teile) : teile, mat); m.castShadow = schatten; m.receiveShadow = true; return m; };
Object.assign(D, { P, at, bake, netz, V3: V });

// Zufall, der jedes Mal gleich ist
const zuf = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
D.zuf = zuf;

// Himmel ------------------------------------------------------------------
D.himmel = (oben, mitte, unten, sonne = [.3, .35, -1]) => {
  const u = { a: { value: new T.Color(oben) }, b: { value: new T.Color(mitte) }, c: { value: new T.Color(unten) }, s: { value: V(...sonne).normalize() }, g: { value: 1 }, st: { value: 0 } };
  const m = new T.Mesh(new T.SphereGeometry(320, 32, 20), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 a,b,c,s;uniform float g,st;
      float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(d);vec3 k=n.y>0.?mix(b,a,pow(clamp(n.y*1.5,0.,1.),.75)):mix(b,c,clamp(-n.y*3.,0.,1.));
      float e=max(dot(n,s),0.);k+=g*(vec3(1.,.85,.55)*pow(e,18.)*.35+vec3(1.,.95,.8)*smoothstep(.9965,.9975,e)*.9);
      vec3 q=n*90.;float z=step(.9965,h(q))*smoothstep(.5,.1,length(fract(q)-.5));k+=st*z*step(0.,n.y+.15);
      gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }`
  }));
  m.renderOrder = -10; m.frustumCulled = false; m.u = u;
  m.ziel = null;
  m.mische = (o, t) => { ['a', 'b', 'c'].forEach((k, i) => u[k].value.lerp(D.farbe(o[i]), t)); };
  return m;
};
const farben = {}; D.farbe = h => farben[h] ||= new T.Color(h);

D.licht = (szene, { sonne = '#fff1d6', h1 = '#dff6ff', h2 = '#c79a6b', i = 2.5, hi = 1.55, pos = [9, 16, 8], r = 14 } = {}) => {
  const d = new T.DirectionalLight(sonne, i), h = new T.HemisphereLight(h1, h2, hi);
  d.position.set(...pos); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .04;
  Object.assign(d.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 60 });
  szene.add(d, d.target, h); return { d, h };
};

// Drache ------------------------------------------------------------------
D.FARBEN = {
  gruen: ['#43c463', '#1f8f57', '#fff0b3', '#ff9b3d', 'Smaragd'], rosa: ['#ff7bac', '#d9418a', '#ffe9d6', '#8a5be8', 'Rosenquarz'],
  blau: ['#3fa9f5', '#1d6fd1', '#e4f7ff', '#ffc531', 'Saphir'], rot: ['#ff5f45', '#cf3030', '#ffe2a8', '#ffb52e', 'Rubin'],
  lila: ['#a477f2', '#6f43cf', '#f7e5ff', '#4fd6c8', 'Amethyst'], gelb: ['#ffc933', '#ee9315', '#fff6d2', '#ff6a4d', 'Bernstein'],
};
D.STUFEN = [[0, 'Drachenbaby'], [25, 'Kleiner Drache'], [80, 'Junger Drache'], [180, 'Starker Drache'], [350, 'Goldener Drache'], [600, 'Drachenkönig']];
D.stufe = xp => D.STUFEN.filter(s => xp >= s[0]).length - 1;
// Drachenarten: [Name, ab Sternen, Atemfarben, Bauweise]
D.ARTEN = {
  feuer: ['Feuerdrache', 0, ['#ff5a3c', '#ffc531', '#fff3a8']], eis: ['Eisdrache', 0, ['#9be4ff', '#ffffff', '#5fb4ff']], wald: ['Walddrache', 0, ['#7ed957', '#ffe08a', '#3fae55']], wasser: ['Wasserdrache', 0, ['#3fcbe0', '#c9f7ff', '#1d8fd1']],
  blitz: ['Blitzdrache', 0, ['#ffe23d', '#ffffff', '#8fb7ff']], stern: ['Sternendrache', 0, ['#ffd24a', '#ff9be8', '#b79bff']], fels: ['Felsendrache', 12, ['#ff8b2b', '#a89a90', '#ffd24a']], zucker: ['Zuckerdrache', 25, ['#ff8fc4', '#9be8d8', '#fff1a8']],
};
const sternform = (() => { let g; return () => { if (!g) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, r = i % 2 ? .45 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); g.translate(0, 0, -.15); } return g; }; })();
const blitzform = (() => { let g; return () => { if (!g) { const s = new T.Shape(); [[-.1, 0], [.35, .05], [.12, .42], [.42, .46], [0, 1.2], [.08, .66], [-.25, .62]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); g = new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false }); g.translate(0, 0, -.07); } return g; }; })();
const Z8 = {
  // Hörner und Kopfschmuck je Seite s, gr = Größe nach Wachstumsstufe
  horn: {
    eis: (s, h, a, gr) => [[.2, .86, -.05, .34], [.38, .78, -.12, .25], [.5, .64, -.14, .17]].map(([x, y, z, l]) => P(CY(.02, 1, 6), '#d9f6ff', [s * x, y + l * .5, z], [-.2, 0, -s * x * 1.1], [.1, l * 2 * gr, .1], { flat: 1, c2: '#5fb4ff' })),
    wald: (s, h, a, gr) => [P(CY(.7, 1, 8), '#8d5a3b', [s * .34, .98, -.1], [-.2, 0, -s * .45], [.055, .62 * gr, .055]), P(CY(.6, 1, 7), '#a06c40', [s * .6, 1.16, -.13], [0, 0, -s * 1.15], [.04, .36, .04]), P(CY(.6, 1, 7), '#a06c40', [s * .4, 1.34, -.16], [0, 0, s * .3], [.04, .34, .04]), ...[[.78, 1.27], [.36, 1.55], [.52, 1.34]].map(([x, y], i) => P(S(8), ['#7ed957', '#57c45f', '#ff8fc8'][i], [s * x, y, -.13], [0, 0, s * .6], [.13, .08, .1]))],
    wasser: (s, h, a, gr) => [0, 1, 2].map(i => P(S(12), i % 2 ? a : '#8ff0ea', [s * (.66 + i * .04), .55 - i * .27, -.16], [0, s * .5, s * (.75 - i * .65)], [.36 * gr, .1, .05])).concat(P(S(10), a, [s * .22, .9, -.05], [0, 0, -s * .5], [.06, .26, .1])),
    blitz: (s, h, a, gr) => [P(blitzform(), '#ffe23d', [s * .26, .68, -.1], [-.15, s > 0 ? 0 : PI, -s * .35], [.62, .72 * gr, 1], { c2: '#ffb52e' })],
    stern: (s, h, a, gr) => [P(CY(.5, 1, 8), '#ffd24a', [s * .32, .95, -.06], [0, 0, -s * .35], [.04, .5 * gr, .04]), P(sternform(), '#ffe26b', [s * (.4 + gr * .03), 1.26, -.06], [0, 0, s * .2], .19)],
    fels: (s, h, a, gr) => [P(CY(.55, 1, 6), '#8f8794', [s * .42, .76, -.05], [0, 0, -s * .6], [.2, .4 * gr, .2], { flat: 1, c2: '#6a6272' }), P(I(1), '#a89fb0', [s * .6, .98, -.05], [s, 1, 0], .15, { flat: 1 })],
    zucker: (s, h, a, gr) => [0, 1, 2, 3, 4].map(i => P(S(12), i % 2 ? '#ff6fa5' : '#ffffff', [s * (.3 + i * .025), .78 + i * .1 * gr, -.08], [0, 0, -s * .3], [.15 - i * .024, .08, .15 - i * .024])),
  },
  // Rückenkamm und Schwanzspitze: eine Form, überall wiederholt
  kamm: {
    eis: (p, r, g) => P(CY(.02, 1, 6), '#d9f6ff', p, r, [.11 * g, .42 * g, .11 * g], { flat: 1, c2: '#5fb4ff' }), wald: (p, r, g) => P(S(8), D.pick(['#57c45f', '#7ed957', '#3fae55']), p, r, [.13 * g, .23 * g, .06 * g]), wasser: (p, r, g) => P(S(10), '#8ff0ea', p, r, [.05 * g, .26 * g, .2 * g]),
    blitz: (p, r, g) => P(K(3), '#ffe23d', p, r, [.16 * g, .42 * g, .07 * g]), stern: (p, r, g) => P(sternform(), '#ffd24a', p, [r[0], PI / 2, 0], .17 * g), fels: (p, r, g) => P(I(1), '#8f8794', p, r, [.2 * g, .2 * g, .17 * g], { flat: 1, c2: '#655d6e' }), zucker: (p, r, g) => P(S(12), D.pick(['#ff8fc4', '#9be8d8', '#ffe08a']), p, r, [.14 * g, .15 * g, .14 * g]),
  },
  fluegel: { eis: 'zack', blitz: 'zack', wald: 'blatt', wasser: 'blatt', zucker: 'blatt' },
};
D.drache = (farbe = 'gruen', st = 0, art = 'feuer') => {
  const hornArt = Z8.horn[art], kammArt = Z8.kamm[art], gr0 = 1 + st * .09;
  const [c, c2, bauch, akz] = D.FARBEN[farbe], w = new T.Group(), g = new T.Group(), weiss = '#ffffff', horn = st >= 4 ? '#ffd24a' : '#fff0cf';
  w.add(g);
  const rumpf = netz([
    P(S(28), c, [0, .88, 0], [0, 0, 0], [.6, .74, .56], { c2 }),
    P(S(24), bauch, [0, .84, .17], [-.06, 0, 0], [.46, .6, .44]),
    ...[0, 1, 2].map(i => P(TO(.05, 20, PI), D.farbe(bauch).clone().offsetHSL(0, 0, -.09), [0, .62 + i * .2, .3 + (i === 1 ? .03 : 0)], [PI / 2 - .1, 0, 0], [.34, .3, .6])),
    ...[-1, 1].flatMap(s => [P(S(16), c2, [s * .4, .3, .12], [0, 0, 0], [.26, .32, .34]), P(S(14), c, [s * .44, .1, .3], [0, 0, 0], [.2, .12, .3]), ...[-1, 0, 1].map(i => P(S(8), '#fff6dd', [s * .44 + i * .1, .08, .56], [0, 0, 0], .055))]),
    ...(kammArt ? [0, 1, 2].map(i => kammArt([0, 1.36 - i * .3, -.42 - (i === 1 ? .12 : i === 2 ? .1 : 0)], [-1.1 - i * .25, 0, 0], gr0)) : st >= 1 ? [0, 1, 2].map(i => P(K(8), akz, [0, 1.36 - i * .3, -.4 - (i === 1 ? .12 : i === 2 ? .1 : 0)], [-1.1 - i * .25, 0, 0], [.13, .34 + st * .03, .1])) : []),
    ...(art === 'stern' ? [[-.52, 1, .2], [.53, .8, .22], [-.5, .6, .28], [.46, 1.15, .2]].map(([x, y, q], i) => P(sternform(), i % 2 ? '#ffe26b' : '#ffffff', [x, y, q], [0, Math.sign(x) * 1.15, i], .085)) : art === 'zucker' ? Array.from({ length: 14 }, (_, i) => P(S(6), ['#ffffff', '#ffe26b', '#9be8d8', '#ff6fa5'][i % 4], [(i % 2 ? 1 : -1) * (.5 + (i % 3) * .035), .55 + (i % 7) * .1, .2 - (i % 4) * .13], [i, 0, i], [.03, .07, .03])) : art === 'fels' ? [-1, 1].flatMap(s => [P(I(1), '#8f8794', [s * .56, 1.12, 0], [s, 0, 0], [.2, .22, .26], { flat: 1 }), P(I(1), '#a89fb0', [s * .6, .78, -.05], [0, s, 1], .17, { flat: 1 })]) : []),
    ...(st >= 4 ? [P(S(16), '#ffd24a', [0, .98, .59], [0, 0, 0], [.14, .17, .07])] : []),
  ]);
  g.add(rumpf);
  const arme = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .5, 1.08, .18); a.add(netz([P(S(12), c, [s * .07, -.16, .1], [-.5, 0, s * .35], [.12, .26, .13]), P(S(8), '#fff6dd', [s * .1, -.36, .24], [0, 0, 0], .07)])); g.add(a); return a; });
  const kopf = new T.Group(); kopf.position.set(0, 1.55, .1);
  kopf.add(netz([
    P(S(30), c, [0, .28, 0], [0, 0, 0], [.64, .56, .58], { c2: D.farbe(c).clone().lerp(D.farbe(c2), .5) }),
    P(S(24), D.farbe(c).clone().lerp(D.farbe(weiss), .22), [0, .1, .46], [.1, 0, 0], [.42, .28, .34]),
    ...[-1, 1].flatMap(s => [
      P(S(8), c2, [s * .13, .22, .765], [0, 0, 0], [.045, .035, .03]),
      P(S(18), weiss, [s * .27, .4, .42], [0, s * .35, 0], [.18, .215, .12]),
      P(S(14), '#1c2433', [s * .255, .4, .5], [0, s * .3, 0], [.115, .15, .075]),
      P(S(8), weiss, [s * .255 + .045, .465, .565], [0, 0, 0], [.045, .05, .025]),
      P(S(10), '#ff8f8f', [s * .44, .16, .4], [0, s * .8, 0], [.1, .065, .04]),
      ...(hornArt ? hornArt(s, horn, akz, gr0) : [P(K(12), horn, [s * .3, .86 + st * .025, -.12], [-.35, 0, -s * .3], [.1, .3 + st * .07, .1])]),
      art === 'wasser' ? P(S(8), akz, [s * .6, .1, .05], [0, 0, 0], [.02, .02, .02]) : P(K(4), akz, [s * .66, .36, -.12], [0, 0, -s * 1.15], [.2, .42, .06]),
    ]),
    P(TO(.1, 16, PI * .8), '#8c2f3b', [0, .1, .66], [.55, 0, PI * 1.1], [.19, .11, .25]),
    ...(kammArt ? [kammArt([0, .88, -.06], [-.15, 0, 0], gr0), kammArt([0, .74, -.42], [-.8, 0, 0], gr0)] : st >= 1 ? [P(K(8), akz, [0, .9, -.1], [-.15, 0, 0], [.1, .34, .13]), P(K(8), akz, [0, .74, -.42], [-.8, 0, 0], [.1, .3, .13])] : []),
    ...(st >= 5 ? [P(CY(1, .9, 20), '#ffd24a', [0, .88, .08], [.1, 0, 0], [.3, .16, .3]), ...[0, 1, 2, 3, 4].map(i => P(K(6), '#ffd24a', [Math.sin(i * 1.257) * .26, 1.03, .1 + Math.cos(i * 1.257) * .26], [0, 0, 0], [.08, .2, .08])), P(S(8), '#ff4f6e', [0, .9, .39], [0, 0, 0], .06)] : []),
  ]));
  g.add(kopf);
  const f = new T.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(.3, .75, 1.15, .82); f.quadraticCurveTo(1.28, .4, 1.3, .05); f.quadraticCurveTo(1.02, .22, .9, -.18); f.quadraticCurveTo(.62, .08, .5, -.3); f.quadraticCurveTo(.25, -.02, 0, -.22);
  const form = Z8.fluegel[art];
  if (form) { f.curves = []; f.currentPoint.set(0, 0); if (form === 'zack') [[0, 0], [.45, .62], [1.25, .95], [1.1, .5], [1.42, .3], [1, .12], [1.08, -.28], [.66, .0], [.5, -.42], [.3, -.06], [0, -.22]].forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x, y)); else { f.moveTo(0, 0); f.bezierCurveTo(.2, .95, 1.25, 1.15, 1.3, .55); f.bezierCurveTo(1.3, .28, 1, .16, .78, .1); f.bezierCurveTo(1.15, -.05, .98, -.62, .58, -.5); f.bezierCurveTo(.3, -.42, .1, -.25, 0, -.22); } }
  const fg = new T.ShapeGeometry(f, 8), gr = (.9 + st * .14) * (art === 'fels' ? .8 : 1);
  const fl = [-1, 1].map(s => {
    const a = new T.Group(); a.position.set(s * .32, 1.15, -.36);
    const M = [P(fg, akz, [0, 0, 0], [0, 0, 0], 1, { c2: D.farbe(akz).clone().offsetHSL(-.02, 0, .12) }), P(CY(.6, 1, 8), c, [.52, .48, 0], [0, 0, -.98], [.05, 1.3, .05]), P(CY(.4, 1, 6), c, [.7, .35, 0], [0, 0, -.35 + PI], [.03, 1.05, .03]), ...(form === 'blatt' ? [P(CY(1, 1, 18), '#ffffff', [.88, .62, 0], [PI / 2, 0, 0], [.15, .03, .15]), P(CY(1, 1, 18), c, [.68, -.2, 0], [PI / 2, 0, 0], [.11, .03, .11])] : [P(S(8), horn, [1.15, form ? .9 : .84, 0], [0, 0, 0], .07)])];
    if (form === 'blatt') M.splice(1, 2, P(CY(.6, 1, 8), c, [.4, .32, 0], [0, 0, -.9], [.045, .95, .045]));
    const m = netz(M, VM2); m.receiveShadow = false; m.rotation.y = s < 0 ? PI : 0; m.scale.setScalar(gr); a.add(m); g.add(a); a.s = s; return a;
  });
  const schw = []; let eltern = g;
  for (let i = 0; i < 6; i++) {
    const a = new T.Group(); a.position.set(0, i ? 0 : .42, i ? -.24 : -.36); const r = .29 - i * .038;
    a.add(netz([P(S(14), i % 2 ? c : c2, [0, 0, -.08], [0, 0, 0], [r, r, r * 1.25]), ...(kammArt && i < 5 ? [kammArt([0, r + .05, -.08], [-.3, 0, 0], .62 * gr0)] : st >= 1 && i < 5 ? [P(K(6), akz, [0, r + .05, -.08], [-.3, 0, 0], [.07, .2, .07])] : []), ...(kammArt && i === 5 ? [kammArt([0, .06, -.3], [-PI / 2.3, 0, 0], 1.75)] : i === 5 ? [P(K(4), akz, [0, .02, -.34], [-PI / 2, 0, 0], [.27, .42, .08])] : [])]));
    eltern.add(a); eltern = a; schw.push(a);
  }
  w.scale.setScalar(.8 + st * .07); w.atem = D.ARTEN[art]?.[2] || D.ARTEN.feuer[2]; if (art === 'fels') g.scale.set(1.1, .97, 1.08);
  w.teile = { g, rumpf, kopf, fl, schw, arme };
  w.flug = 0; w.schlag = 1; w.lache = 0;
  w.update = t => {
    const fq = w.flug, s = Math.sin(t * (fq ? 11 * w.schlag : 2.2));
    fl.forEach(a => { a.rotation.z = a.s * (fq ? s * .75 + .1 : .25 + s * .07); a.rotation.y = a.s * (fq ? .1 : .55); });
    schw.forEach((a, i) => { a.rotation.y = Math.sin(t * 2.4 - i * .6) * .16; a.rotation.x = fq ? (i ? .05 : -1.15) + Math.sin(t * 5 - i * .7) * .07 : i < 2 ? -.05 : .16; });
    g.rotation.x = fq ? 1.18 : 0; g.position.y = fq ? -.3 + s * -.09 : Math.abs(Math.sin(t * 2.2)) * .015; g.position.z = fq ? -.7 : 0;
    rumpf.scale.y = 1 + Math.sin(t * 2.2) * .012;
    kopf.rotation.x = fq ? -1.1 : Math.sin(t * 1.1) * .05; kopf.rotation.z = fq ? 0 : Math.sin(t * .8) * .07; kopf.rotation.y = fq ? 0 : Math.sin(t * .55) * .2;
    arme.forEach((a, i) => a.rotation.x = fq ? .8 : w.lache > 0 ? -2.2 + Math.sin(t * 16 + i) * .3 : Math.sin(t * 2.2) * .08);
  };
  w.update(0);
  return w;
};

// Natur -------------------------------------------------------------------
const Lb = ['#3fae55', '#57c45f', '#2f9a58', '#7ed05a'];
const N = D.natur = {
  baum: (z, c = D.pick(Lb)) => [P(CY(.6, 1, 8), '#8d5a3b', [0, .6, 0], [0, 0, 0], [.2, 1.3, .2], { c2: '#6b4029' }), P(I(2), c, [0, 1.85, 0], [0, z() * 6, 0], [.95, .9, .95], { c2: D.farbe(c).clone().offsetHSL(.03, 0, -.13), flat: 1 }), P(I(2), c, [.5, 1.5, .3], [z() * 3, 0, 0], .55, { c2: D.farbe(c).clone().offsetHSL(.03, 0, -.13), flat: 1 }), P(I(2), c, [-.5, 1.55, -.15], [0, z() * 3, 0], .6, { c2: D.farbe(c).clone().offsetHSL(.03, 0, -.13), flat: 1 })],
  apfelbaum: z => [...N.baum(z, '#57c45f'), ...[[.7, 2.1, .6], [-.3, 2.3, .75], [.1, 1.6, .95], [-.85, 1.7, .4], [.75, 1.4, .75], [.3, 2.65, .3]].map(p => P(S(10), '#f2403d', p, [0, 0, 0], .15))],
  tanne: (z, schnee, c = '#1f8560') => [P(CY(.7, 1, 7), '#70462f', [0, .3, 0], [0, 0, 0], [.17, .7, .17]), ...[0, 1, 2].flatMap(i => [P(K(9), c, [0, 1.0 + i * .68, 0], [0, i + z(), 0], [.95 - i * .24, 1.05, .95 - i * .24], { c2: '#14604f', flat: 1 }), ...(schnee ? [P(K(9), '#ffffff', [0, 1.19 + i * .68, 0], [0, i + z(), 0], [.68 - i * .2, .74, .68 - i * .2], { c2: '#d7ecff', flat: 1 })] : [])])],
  palme: z => [0, 1, 2, 3, 4].map(i => P(CY(.75, 1, 8), i % 2 ? '#b98352' : '#a06c40', [i * i * .035, .25 + i * .48, 0], [0, 0, -i * .07], [.17 - i * .015, .52, .17 - i * .015])).concat([0, 1, 2, 3, 4, 5, 6].map(i => P(S(10), i % 2 ? '#39b36a' : '#55c763', [.56 + Math.cos(i * .9) * .68, 2.42, Math.sin(i * .9) * .68], [0, -i * .9, -.42], [.78, .07, .22])), [P(S(8), '#70462f', [.62, 2.3, .15], [0, 0, 0], .13), P(S(8), '#70462f', [.45, 2.3, -.1], [0, 0, 0], .13)]),
  fels: (z, c = '#93a1ad') => [P(I(1), c, [0, .25, 0], [z() * 3, z() * 3, 0], [.6, .5, .55], { flat: 1, c2: D.farbe(c).clone().offsetHSL(0, 0, -.12) }), P(I(1), c, [.5, .12, .2], [z(), z(), 0], .3, { flat: 1 })],
  blume: (z, c = D.pick(['#ff5c8a', '#ffc531', '#ffffff', '#b07bff', '#ff7a45'])) => [P(CY(1, 1, 5), '#3a9a4a', [0, .16, 0], [0, 0, 0], [.025, .32, .025]), ...[0, 1, 2, 3, 4].map(i => P(S(6), c, [Math.cos(i * 1.257) * .1, .34, Math.sin(i * 1.257) * .1], [0, 0, 0], [.075, .04, .075])), P(S(6), c === '#ffc531' ? '#ff8b2b' : '#ffd24a', [0, .36, 0], [0, 0, 0], .06)],
  kaktus: () => [P(S(12), '#3f9d63', [0, 1.1, 0], [0, 0, 0], [.32, 1.2, .32], { c2: '#2b7a55' }), P(S(10), '#3f9d63', [.5, 1.1, 0], [0, 0, -1.2], [.17, .4, .17]), P(S(10), '#4bb06e', [.75, 1.45, 0], [0, 0, 0], [.17, .48, .17]), P(S(10), '#3f9d63', [-.45, .85, 0], [0, 0, 1.2], [.15, .35, .15]), P(S(10), '#4bb06e', [-.65, 1.1, 0], [0, 0, 0], [.15, .4, .15]), P(S(8), '#ff5c8a', [0, 2.3, 0], [0, 0, 0], .15)],
  tafelberg: z => { const h = 3 + z() * 4, r = 1.6 + z() * 1.6; return [0, 1, 2, 3].map(i => P(CY(.94, 1, 9), ['#d9683f', '#f09a5b', '#c9552f', '#f7b673'][i], [0, h * (i + .5) / 4, 0], [0, i * .35, 0], [r * (1 - i * .07), h / 4 + .02, r * (1 - i * .07)], { flat: 1 })); },
  kristall: (z, c = D.pick(['#5ff0e0', '#ff7be0', '#a98bff'])) => [[0, 0, 0, 1.9], [.4, .1, .35, 1.2], [-.38, .1, -.4, 1.35], [.1, .4, .1, .9]].map(([x, zz, r, h]) => P(CY(.02, 1, 6), c, [x, h * .5, zz], [zz ? .3 : 0, z() * 3, -r], [.26, h, .26], { flat: 1, c2: '#5135a8' })),
  pilz: (z, c = D.pick(['#ff5c5c', '#ff7be0', '#45c9d6'])) => [P(CY(.75, 1, 10), '#fff2dc', [0, .5, 0], [0, 0, 0], [.24, 1, .24]), P(G('half', () => new T.SphereGeometry(1, 20, 10, 0, 2 * PI, 0, PI / 2)), c, [0, .92, 0], [0, 0, 0], [.85, .68, .85]), P(CY(1, 1, 20), '#ffe6c9', [0, .91, 0], [0, 0, 0], [.84, .03, .84]), ...[0, 1, 2, 3, 4].map(i => P(S(8), '#ffffff', [Math.cos(i * 1.257) * .58, 1.38, Math.sin(i * 1.257) * .58], [0, 0, 0], [.13, .09, .13])), P(S(8), '#ffffff', [0, 1.6, 0], [0, 0, 0], [.17, .07, .17])],
  wolke: z => { const a = []; for (let i = 0; i < 6; i++) a.push(P(S(14), '#ffffff', [(i - 2.5) * .75, Math.sin(i * 1.3) * .2, (z() - .5) * .8], [0, 0, 0], [.75 + z() * .5, .6 + .35 * Math.sin((i + .5) / 6 * PI), .8], { c2: '#cfe6f7' })); return a; },
  busch: (z, c = D.pick(Lb)) => [P(I(2), c, [0, .28, 0], [0, z() * 3, 0], [.5, .4, .45], { flat: 1 }), P(I(2), c, [.38, .2, .1], [0, z(), 0], .3, { flat: 1 })],
};

// Schwebende Insel ----------------------------------------------------------
D.insel = (r = 9, seed = 7, { gras = '#62c95a', gras2 = '#8fdd62', fels = '#a9744f', fels2 = '#6d4a52', tiefe = 1 } = {}) => {
  const n = 56, prof = [[0, .0], [.55, .02], [.86, 0], [.97, -.05], [1.0, -.16], [.99, -.42], [.93, -.55], [.86, -1.5], [.66, -2.7], [.5, -4.1], [.28, -5.3], [.1, -6.6], [0, -7.2]], z = zuf(seed);
  const wob = Array.from({ length: n }, (_, i) => 1 + .05 * Math.sin(i / n * PI * 6 + seed) + .035 * Math.sin(i / n * PI * 10 + 1)), pos = [], idx = [], v = [];
  prof.forEach(([a, y], j) => { for (let i = 0; i < n; i++) { const w = i / n * 2 * PI, rr = a * r * wob[i] * (j > 6 ? .86 + z() * .24 : 1); v.push([Math.cos(w) * rr, y * (j > 5 ? tiefe * r / 9 : 1) + (j > 6 ? (z() - .5) * .6 : 0), Math.sin(w) * rr, j]); } });
  const c = new T.Color(), pos2 = [], col = [];
  const tri = (a, b, d) => { const j = Math.min(a[3], b[3], d[3]); for (const p of [a, b, d]) { pos2.push(p[0], p[1], p[2]); if (j < 4) { const q = Math.hypot(p[0], p[2]) / r; c.set(gras2).lerp(D.farbe(gras), Math.min(1, q * q * 1.25)); } else if (j === 4) c.set(gras).multiplyScalar(.72); else c.set(j % 2 ? fels : D.farbe(fels).clone().lerp(D.farbe(fels2), .35)).lerp(D.farbe(fels2), Math.min(1, (j - 5) / 6)); col.push(c.r, c.g, c.b); } };
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const a = v[j * n + i], b = v[j * n + (i + 1) % n], d = v[(j + 1) * n + i], e = v[(j + 1) * n + (i + 1) % n]; tri(a, b, d); tri(b, e, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos2, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return netz(g);
};

// Dinge für die eigene Insel: [id, Name, Preis, Bauplan] ---------------------
const zz = zuf(99), drehe = (o, f) => { o.anim = f; return o; };
const grp = (...m) => { const g = new T.Group(); g.add(...m); return g; };
const schaf = (x, z, r) => at([P(I(2), '#ffffff', [0, .5, 0], [0, 0, 0], [.42, .36, .55], { c2: '#dfe9f5' }), P(I(1), '#ffffff', [0, .82, .42], [0, 0, 0], .2), P(S(12), '#3d3a4d', [0, .62, .6], [0, 0, 0], [.17, .2, .2]), ...[-1, 1].flatMap(s => [P(S(6), '#ffffff', [s * .08, .69, .76], [0, 0, 0], .05), P(S(6), '#111', [s * .08, .69, .8], [0, 0, 0], .025), P(S(8), '#3d3a4d', [s * .22, .68, .52], [0, 0, s * .5], [.13, .05, .07]), P(CY(1, 1, 6), '#3d3a4d', [s * .2, .12, .25], [0, 0, 0], [.07, .3, .07]), P(CY(1, 1, 6), '#3d3a4d', [s * .2, .12, -.25], [0, 0, 0], [.07, .3, .07])])], x, 0, z, r);
const turm = (x, z, h, r = .62, dach = '#e8503a') => at([P(CY(.92, 1, 14), '#f3dfc0', [0, h / 2, 0], [0, 0, 0], [r, h, r], { c2: '#cfae8b' }), P(CY(1, 1, 14), '#e2c49c', [0, h, 0], [0, 0, 0], [r * 1.14, .22, r * 1.14]), P(K(14), dach, [0, h + .68, 0], [0, 0, 0], [r * 1.2, 1.25, r * 1.2], { c2: D.farbe(dach).clone().offsetHSL(0, 0, -.1) }), P(S(8), '#ffd24a', [0, h + 1.34, 0], [0, 0, 0], .08), P(BX(.2, .4, .1, .04), '#4b5b85', [0, h * .68, r * .95])], x, 0, z);
D.DINGE = [
  { id: 'blumen', n: 'Blumenwiese', p: 30, x: -1.9, z: 5.9, b: () => netz(Array.from({ length: 16 }, (_, i) => at(N.blume(zz), Math.cos(i * 2.4) * Math.sqrt(i) * .38, 0, Math.sin(i * 2.4) * Math.sqrt(i) * .3, i, 1.35)).flat()) },
  { id: 'apfel', n: 'Apfelbaum', p: 50, x: -6.2, z: 1.9, b: () => netz(at(N.apfelbaum(zz), 0, 0, 0, .4, 1.15)) },
  { id: 'schafe', n: 'Schafe', p: 80, x: 5.3, z: 3.6, b: () => { const a = netz(schaf(0, 0, .5)), b = netz(schaf(0, 0, -.7)); a.position.set(-.6, 0, 0); b.position.set(.7, 0, .7); b.scale.setScalar(.75); return drehe(grp(a, b), (g, t) => { a.position.y = Math.max(0, Math.sin(t * 3)) * .1; b.position.y = Math.max(0, Math.sin(t * 5 + 1)) * .18; }); } },
  { id: 'teich', n: 'Ententeich', p: 110, x: 2.2, z: 6.3, b: () => { const e = netz([P(S(14), '#ffd23e', [0, .2, 0], [0, 0, 0], [.26, .2, .34]), P(S(12), '#ffd23e', [0, .46, .2], [0, 0, 0], .18), P(K(8), '#ff8b2b', [0, .43, .42], [PI / 2, 0, 0], [.09, .16, .04]), P(S(6), '#222', [.09, .51, .34], [0, 0, 0], .03), P(S(6), '#222', [-.09, .51, .34], [0, 0, 0], .03)]); return drehe(grp(netz([P(CY(1, 1, 28), '#3ec3e0', [0, .03, 0], [0, 0, 0], [1.5, .06, 1.05]), ...Array.from({ length: 15 }, (_, i) => P(I(1), i % 2 ? '#b9c3cc' : '#98a5b2', [Math.cos(i * .419) * 1.5, .06, Math.sin(i * .419) * 1.06], [i, i, 0], .2 + (i % 3) * .05, { flat: 1 }))]), e), (g, t) => { e.position.set(Math.cos(t * .5) * .7, .02 + Math.sin(t * 2) * .02, Math.sin(t * .5) * .4); e.rotation.y = -t * .5; }); } },
  { id: 'zelt', n: 'Zelt mit Feuer', p: 150, x: 6.9, z: .5, r: -.8, b: () => { const f = new T.Mesh(bake([P(K(7), '#ff8b2b', [0, .3, 0], [0, 0, 0], [.2, .6, .2], { c2: '#ffd24a' }), P(K(6), '#ffe26b', [.06, .2, .08], [0, 0, 0], [.12, .36, .12])]), GLOW); f.position.set(.3, .1, 1.5); return drehe(grp(netz([P(K(4), '#ff7a45', [0, .8, 0], [0, PI / 4, 0], [1.25, 1.6, 1.25], { flat: 1, c2: '#ffb04f' }), P(K(3), '#5b3a4a', [0, .5, .52], [-.5, PI / 3, 0], [.36, 1.05, .2]), ...[0, 1, 2].map(i => P(CY(1, 1, 7), '#7a4b31', [.3, .08, 1.5], [PI / 2, 0, i * 1.05], [.07, .7, .07])), ...Array.from({ length: 8 }, (_, i) => P(I(1), '#98a5b2', [.3 + Math.cos(i * .785) * .45, .05, 1.5 + Math.sin(i * .785) * .45], [i, 0, 0], .11, { flat: 1 }))]), f), (g, t) => f.scale.set(1 + Math.sin(t * 13) * .1, 1 + Math.sin(t * 9) * .2, 1)); } },
  { id: 'pilz', n: 'Pilzhaus', p: 200, x: -4.6, z: -3.9, r: .5, b: () => netz([...at(N.pilz(zz, '#f2503f'), 0, 0, 0, 0, 1.9), P(BX(.5, .85, .12, .05), '#8a5233', [0, .45, .45]), P(S(8), '#ffd24a', [.15, .45, .54], [0, 0, 0], .045), P(CY(1, 1, 14), '#ffe9a0', [0, 1.3, .41], [PI / 2, 0, 0], [.17, .08, .17]), P(CY(1, 1, 8), '#d8c7b2', [.8, 3, -.4], [0, 0, 0], [.14, .8, .14])]) },
  { id: 'muehle', n: 'Windmühle', p: 280, x: 4.5, z: -4.3, r: -.3, b: () => { const f = netz([P(CY(1, 1, 10), '#b6553b', [0, 0, 0], [PI / 2, 0, 0], [.16, .3, .16]), ...[0, 1, 2, 3].flatMap(i => { const c = Math.cos(i * PI / 2), s = Math.sin(i * PI / 2); return [P(BX(.09, 1.6, .06, .02), '#8a5233', [-s * .85, c * .85, .05], [0, 0, i * PI / 2]), P(BX(.42, 1.2, .03, .01), '#fff6e3', [-s * 1.0 + c * .24, c * 1.0 + s * .24, .05], [0, 0, i * PI / 2])]; })]); f.position.set(0, 2.9, .86); return drehe(grp(netz([P(CY(.68, 1, 10), '#fff3dc', [0, 1.4, 0], [0, 0, 0], [1, 2.8, 1], { c2: '#e6c9a5' }), P(K(10), '#2f86c9', [0, 3.25, 0], [0, 0, 0], [.9, 1, .9]), P(BX(.5, .9, .12, .05), '#2f86c9', [0, .45, .95]), P(BX(.32, .36, .1, .04), '#ffe9a0', [0, 1.75, .82])]), f), (g, t) => f.rotation.z = -t * .9); } },
  { id: 'rutsche', n: 'Spielplatz', p: 360, x: -3.9, z: 3.5, r: .5, b: () => { const s = netz([P(BX(.7, .07, .32, .03), '#ff5c8a', [0, -1.15, 0]), ...[-1, 1].map(i => P(CY(1, 1, 5), '#f7e6c8', [i * .3, -.57, 0], [0, 0, 0], [.02, 1.15, .02]))]); s.position.set(-1.1, 1.65, 0); return drehe(grp(netz([...[-1, 1].flatMap(i => [P(CY(1, 1, 8), '#ffc531', [-1.1 + i * .75, .82, .42], [-.5, 0, 0], [.055, 1.85, .055]), P(CY(1, 1, 8), '#ffc531', [-1.1 + i * .75, .82, -.42], [.5, 0, 0], [.055, 1.85, .055])]), P(CY(1, 1, 8), '#ff7a45', [-1.1, 1.65, 0], [0, 0, PI / 2], [.06, 1.7, .06]), P(BX(.7, .1, .7, .03), '#4fa8e8', [.9, 1.3, -.5]), ...[-1, 1].flatMap(i => [-1, 1].map(j => P(CY(1, 1, 8), '#2f86c9', [.9 + i * .3, .9, -.5 + j * .3], [0, 0, 0], [.05, 1.8, .05]))), P(K(4), '#ff5c5c', [.9, 2.1, -.5], [0, PI / 4, 0], [.68, .6, .68], { flat: 1 }), P(BX(.56, .07, 1.8, .03), '#ffc531', [.9, .72, .62], [.72, 0, 0]), ...[-1, 1].map(i => P(BX(.06, .2, 1.8, .02), '#ff8b2b', [.9 + i * .29, .8, .62], [.72, 0, 0]))]), s), (g, t) => s.rotation.x = Math.sin(t * 2.3) * .55); } },
  { id: 'ballon', n: 'Heißluftballon', p: 450, x: 7.8, z: -5.6, y: 3.5, b: () => drehe(grp(netz([...Array.from({ length: 10 }, (_, i) => P(G('bal' + i, () => new T.SphereGeometry(1, 3, 18, i * PI / 5, PI / 5)), ['#ff5c5c', '#ffd24a', '#ffffff', '#3fb6e8', '#ff8b2b'][i % 5], [0, 2, 0], [0, 0, 0], [1.3, 1.5, 1.3])), P(CY(1, .5, 12), '#ff8b2b', [0, .62, 0], [0, 0, 0], [.62, .35, .62]), P(BX(.6, .42, .6, .08), '#b3763f', [0, -.25, 0]), ...[-1, 1].flatMap(i => [-1, 1].map(j => P(CY(1, 1, 4), '#70462f', [i * .26, .2, j * .26], [0, 0, 0], [.015, .7, .015])))])), (g, t) => { g.position.y = 3.5 + Math.sin(t * .7) * .5; g.rotation.y = t * .2; }) },
  { id: 'bogen', n: 'Regenbogen', p: 550, x: 0, z: -7.4, b: () => { const m = new T.Mesh(bake(['#ff5c5c', '#ff9d3d', '#ffdf4a', '#57cf6a', '#3fa9f5', '#9b6bf2'].map((c, i) => P(TO(.028, 48, PI), c, [0, -.2, 0], [0, 0, 0], [7.4 - i * .36, 6.2 - i * .36, 6]))), D.basic({ vertexColors: true, transparent: true, opacity: .82 })); return grp(m, netz([...at(N.wolke(zz), -6.5, .2, .2, 0, .75), ...at(N.wolke(zz), 6.5, .2, .2, 0, .75)])); } },
  { id: 'burg', n: 'Kleines Schloss', p: 700, x: 0, z: -4.9, b: () => netz([...turm(-1.7, .6, 2.2), ...turm(1.7, .6, 2.2), ...turm(-1.2, -.9, 3), ...turm(1.2, -.9, 3), ...turm(0, -.5, 3.9, .8, '#2f86c9'), P(BX(3, 1.4, .5, .05), '#ecd3ae', [0, .7, .6]), ...[-4, -3, -2, 2, 3, 4].map(i => P(BX(.2, .25, .5, .04), '#ecd3ae', [i * .28, 1.5, .6])), P(BX(.8, 1, .12, .1), '#7a4b31', [0, .5, .85]), P(CY(1, 1, 16), '#7a4b31', [0, 1, .85], [PI / 2, 0, 0], [.4, .12, .4]), ...[-1, 1].map(s => P(K(3), '#ffd24a', [s * 1.2 + .24, 4.55, -.9], [0, 0, -PI / 2], [.16, .45, .03]))]) },
  { id: 'rad', n: 'Riesenrad', p: 900, x: -7.1, z: -1.6, r: .9, b: () => { const f = netz([P(TO(.035, 40), '#ffffff', [0, 0, .25], [0, 0, 0], 1.7), P(TO(.035, 40), '#ffffff', [0, 0, -.25], [0, 0, 0], 1.7), ...[0, 1, 2, 3].flatMap(i => [-.25, .25].map(z => P(CY(1, 1, 5), '#ff7bac', [0, 0, z], [0, 0, i * PI / 4], [.04, 3.4, .04]))), P(CY(1, 1, 12), '#ffd24a', [0, 0, 0], [PI / 2, 0, 0], [.2, .75, .2])]); const k = [0, 1, 2, 3, 4, 5, 6, 7].map(i => netz([P(BX(.42, .32, .42, .08), ['#ff5c5c', '#ffc531', '#3fb6e8', '#57cf6a'][i % 4], [0, -.34, 0]), P(K(8), '#ffffff', [0, .02, 0], [0, 0, 0], [.34, .2, .34])])); f.position.y = 2.25; return drehe(grp(f, netz([-1, 1].flatMap(s => [-.42, .42].map(z => P(CY(.8, 1, 8), '#4b6fb5', [s * .55, 1.12, z], [0, 0, s * .46], [.09, 2.5, .09])))), ...k), (g, t) => { f.rotation.z = t * .3; k.forEach((m, i) => m.position.set(Math.cos(t * .3 + i * PI / 4) * 1.7, 2.25 + Math.sin(t * .3 + i * PI / 4) * 1.7, 0)); }); } },
  { id: 'rakete', n: 'Rakete', p: 1200, x: 7.0, z: -2.2, b: () => netz([P(S(20), '#ffffff', [0, 1.9, 0], [0, 0, 0], [.62, 1.5, .62], { c2: '#d4e2f0' }), P(K(18), '#ff4f4f', [0, 3.2, 0], [0, 0, 0], [.36, .9, .36]), P(CY(1, 1, 18), '#ff4f4f', [0, .75, 0], [0, 0, 0], [.46, .2, .46]), P(CY(1, 1, 18), '#2c5f9e', [0, 2.2, .55], [PI / 2, 0, 0], [.27, .14, .27]), P(CY(1, 1, 18), '#9be4ff', [0, 2.2, .6], [PI / 2, 0, 0], [.2, .1, .2]), ...[0, 1, 2].map(i => P(BX(.1, 1, .7, .05), '#ff4f4f', [Math.sin(i * 2.094) * .6, .62, Math.cos(i * 2.094) * .6], [-.25 * 0, i * 2.094, 0])), P(CY(.7, 1, 14), '#5a6778', [0, .42, 0], [0, 0, 0], [.38, .4, .38]), P(CY(1, 1, 24), '#8795a5', [0, .05, 0], [0, 0, 0], [1.15, .12, 1.15])]) },
];

// Schilder mit Antworten -------------------------------------------------------
D.schild = (w = 2.6, h = 1.25) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), D.basic({ map: t, transparent: true, fog: false, toneMapped: false }));
  m.renderOrder = 5;
  m.text = (s, rand = '#ff5a3c', bg = '#fffdf4', ink = '#12324a') => {
    const H = c.height; x.clearRect(0, 0, 512, H); x.fillStyle = rand; x.beginPath(); x.roundRect(4, 4, 504, H - 8, 62); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(22, 22, 468, H - 44, 46); x.fill();
    let z = H * .62; const zeilen = []; x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
    do { x.font = `800 ${z}px "Baloo 2", system-ui, sans-serif`; z -= 5; } while (x.measureText(s).width > 430 && z > 40);
    x.fillText(s, 256, H / 2 + z * .07); t.needsUpdate = true;
  };
  return m;
};

// Funken und Konfetti ------------------------------------------------------------
D.funken = (szene, n = 160) => {
  const m = new T.InstancedMesh(new T.OctahedronGeometry(.14), new T.MeshBasicMaterial(), n), L = Array.from({ length: n }, () => ({ l: 0, p: V(0, 0, 0), v: V(0, 0, 0), s: 1 })), o = new T.Object3D(); let k = 0;
  m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, D.farbe('#fff')); szene.add(m);
  m.los = (p, farben, anz = 24, kraft = 7, gr = 1, g = 14) => { for (let i = 0; i < anz; i++) { const e = L[k]; e.l = e.L = .7 + Math.random() * .6; e.g = g; e.s = gr * (.6 + Math.random()); e.p.copy(p); const a = Math.random() * 2 * PI, b = Math.random() * PI - .8; e.v.set(Math.cos(a) * Math.cos(b), Math.sin(b) + .5, Math.sin(a) * Math.cos(b)).multiplyScalar(kraft * (.4 + Math.random() * .8)); m.setColorAt(k, D.farbe(D.pick(farben))); k = (k + 1) % n; } m.instanceColor.needsUpdate = true; };
  m.update = dt => { for (let i = 0; i < n; i++) { const e = L[i]; if (e.l > 0) { e.l -= dt; e.v.y -= e.g * dt; e.p.addScaledVector(e.v, dt); o.position.copy(e.p); o.rotation.set(e.l * 7, e.l * 5, 0); o.scale.setScalar(Math.max(0, e.l / e.L) * e.s); } else o.scale.setScalar(0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  m.update(0); return m;
};
D.BUNT = ['#ff5a3c', '#ffc531', '#ffffff', '#3ecbd9', '#ff7bac', '#7ed05a'];

// Meer: echte Wellen, kantig schimmernd ---------------------------------------------
D.meer = (gr = 150, n = 70, tief = '#0f86a8', hell = '#7df0e4') => {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .38, metalness: .05, flatShading: true });
  const cA = { value: new T.Color(tief) }, cB = { value: new T.Color(hell) };
  biege(m, function meer(s) {
    s.uniforms.cA = cA; s.uniforms.cB = cB;
    s.vertexShader = 'varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=vec3(position);
      float w=sin(position.x*.45+uTime*1.3)*.3+sin(position.y*.6-uTime*1.1+position.x*.2)*.28+sin((position.x+position.y)*1.1+uTime*1.9)*.13; transformed.z+=w; vH=w;`);
    s.fragmentShader = 'varying float vH;uniform vec3 cA,cB;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=mix(cA,cB,smoothstep(-.35,.75,vH));');
  });
  const o = new T.Mesh(new T.PlaneGeometry(gr, gr, n, n), m); o.rotation.x = -PI / 2; o.receiveShadow = true; o.cA = cA; o.cB = cB; return o;
};

// Schiffe und Krake ----------------------------------------------------------------
D.schiff = (segel = '#ff5a3c') => {
  const rumpf = [], n = 10;
  const f = new T.Shape(); f.moveTo(-1.5, 1.05); f.lineTo(1.5, 1.05); f.quadraticCurveTo(1.35, -.1, .6, -.45); f.lineTo(-.6, -.45); f.quadraticCurveTo(-1.35, -.1, -1.5, 1.05);
  const e = new T.ExtrudeGeometry(f, { depth: 3.4, bevelEnabled: true, bevelSize: .12, bevelThickness: .5, bevelSegments: 3, curveSegments: 8 }); e.translate(0, 0, -1.9);
  const s = new T.PlaneGeometry(3.3, 2.3, 10, 8), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 1.65, y = p.getY(i) / 1.15; p.setZ(i, .6 * (1 - x * x) * (1 - y * y * .6)); p.setX(i, p.getX(i) * (1 - y * .09)); } s.computeVertexNormals();
  const g = new T.Group();
  g.add(netz([P(e, '#9a5c38', [0, 0, 0], [0, 0, 0], 1, { c2: '#5e3324' }), P(BX(3.5, .22, 4.5, .08), '#d99a55', [0, 1.1, -.2]), P(BX(2.9, .1, 4, .04), '#6b402b', [0, 1.19, -.2]), P(BX(3, .8, 1, .12), '#a8653e', [0, 1.5, -2]), ...[-1, 0, 1].flatMap(i => [P(CY(1, 1, 12), '#ffd24a', [i * .85, .42, 1.98], [PI / 2, 0, 0], [.27, .1, .27]), P(CY(1, 1, 12), '#2a1d22', [i * .85, .42, 2.02], [PI / 2, 0, 0], [.19, .12, .19])]), P(CY(.8, 1, 8), '#6b402b', [0, 3.2, -.3], [0, 0, 0], [.13, 4.6, .13]), P(CY(1, 1, 8), '#6b402b', [0, 4.9, -.15], [0, 0, PI / 2], [.08, 3.5, .08]), P(K(3), segel, [.42, 5.55, -.3], [0, 0, -PI / 2], [.24, .8, .03])]));
  const m = netz([P(s, segel, [0, 3.75, -.12], [0, 0, 0], 1, { c2: D.farbe(segel).clone().offsetHSL(.02, 0, .12) })], VM2); g.add(m);
  // kleiner Geisterpirat am Bug
  const k = netz([P(S(18), '#f4fbff', [0, .55, 0], [0, 0, 0], [.42, .55, .4], { c2: '#a9dcef' }), ...[-1, 1].flatMap(q => [P(S(10), '#1c2433', [q * .15, .66, .34], [0, 0, 0], [.07, .1, .06]), P(S(8), '#f4fbff', [q * .47, .45, .12], [0, 0, q * .8], [.14, .09, .09])]), P(S(8), '#1c2433', [0, .44, .37], [0, 0, 0], [.07, .05, .04]), P(CY(.8, 1, 16), '#25304a', [0, 1, 0], [0, 0, 0], [.52, .12, .42]), P(S(12), '#25304a', [0, 1.1, 0], [0, 0, 0], [.34, .24, .28]), P(S(8), '#ffffff', [0, 1.14, .26], [0, 0, 0], [.09, .09, .04])]);
  k.position.set(0, 1.2, 1.25); g.add(k); g.pirat = k; return g;
};
D.krake = () => {
  const g = new T.Group(), c = '#a05be0', c2 = '#5a2fa6';
  const k = netz([P(S(28), c, [0, 2.8, 0], [0, 0, 0], [3, 3.6, 2.8], { c2 }), ...[-1, 1].flatMap(s => [P(S(20), '#fff', [s * 1.05, 2.7, 2.3], [0, s * .3, 0], [.75, .85, .5]), P(S(16), '#1c2433', [s * .95, 2.6, 2.72], [0, 0, 0], [.34, .45, .2]), P(S(8), '#fff', [s * .95 + .14, 2.8, 2.9], [0, 0, 0], .11), P(BX(1.3, .3, .3, .12), c2, [s * 1.05, 3.65, 2.35], [0, 0, s * .35]), P(S(12), '#c58af5', [s * 1.6, 4.9, 1.2], [0, 0, 0], .35), P(S(10), '#c58af5', [s * .7, 5.6, 1.1], [0, 0, 0], .25)]), P(TO(.14, 20, PI), '#3a1b6e', [0, 1.3, 2.62], [.1, 0, 0], [.7, .4, .6])]);
  g.add(k); g.kopf = k; return g;
};
D.tentakel = (f1 = '#a05be0', f2 = '#8f4bd2', f3 = '#ffc9f2') => { const g = new T.Group(), L = []; let e = g; for (let i = 0; i < 8; i++) { const a = new T.Group(); a.position.y = i ? .62 : 0; const r = .55 - i * .05; a.add(netz([P(S(14), i % 2 ? f1 : f2, [0, .25, 0], [0, 0, 0], [r, .5, r]), P(S(8), f3, [0, .25, r * .85], [0, 0, 0], [r * .4, r * .4, .12])])); e.add(a); e = a; L.push(a); } g.update = t => L.forEach((a, i) => { a.rotation.z = Math.sin(t * 1.8 + i * .55) * .13; a.rotation.x = i > 4 ? .2 : -.03; }); return g; };
}
