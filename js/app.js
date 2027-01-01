/* Oberfläche, Ton, Spielstand und der Ablauf zwischen Insel und Spielen */
{
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, o = {}, ...k) => { const e = document.createElement(tag); for (const [n, v] of Object.entries(o)) n === 'on' ? e.addEventListener('click', v) : n === 'text' ? e.textContent = v : n in e && n !== 'style' ? e[n] = v : e.setAttribute(n, v); e.append(...k.filter(x => x != null)); return e; };
const svg = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + n); s.append(u); return s; };
// «so» wird markiert; alles andere bleibt reiner Text
const satz = (e, s) => { e.replaceChildren(...s.split(/(«[^»]*»)/).map(x => x[0] === '«' ? el('mark', { text: x.slice(1, -1) }) : x)); return e; };

// SPIELSTAND: im Browser, und wenn möglich zusätzlich im Claude-Konto (für mehrere Geräte)
const KEY = 'dracheninsel.v1';
const heute = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const neu = (id, klasse, farbe) => ({ id, name: '', klasse, farbe, coins: 20, xp: 0, dinge: [], themen: D.THEMEN.filter(t => t.d.includes(klasse)).map(t => t.id), reihen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], stat: {}, facts: {}, best: {}, tag: { d: '', n: 0, s: 0 }, pause: 30, rev: 0, lv: {}, tempo: 1, land: ['heim'], burg: 0, art: 'feuer' });
let st = { ton: 1, ps: [neu('a', 2, 'gruen'), neu('b', 4, 'lila')] };
try { const a = JSON.parse(localStorage.getItem(KEY)); if (a?.ps) st = { ...st, ...a, ps: a.ps.map((p, i) => ({ ...st.ps[i], ...p })) }; } catch { }
let db = null, timer = {}, p = null;
const lokal = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
const wolke = q => { clearTimeout(timer[q.id]); timer[q.id] = setTimeout(async () => { if (db) try { await db.doc('spielstand/' + q.id).set(JSON.parse(JSON.stringify(q))); } catch { } }, 2500); };
const sichern = (q = p) => { if (!q) return; q.rev++; lokal(); wolke(q); };
(async () => {
  try {
    const d = await window.claude?.use?.('db'); if (!d) return;
    for (const [i, q] of st.ps.entries()) { const s = await d.doc('spielstand/' + q.id).get(), v = s.exists && s.data(); if (v && v.rev > st.ps[i].rev) { Object.assign(st.ps[i], JSON.parse(JSON.stringify(v))); } else if (!s.metadata?.fromCache && st.ps[i].rev > (v ? v.rev : 0)) { db = d; wolke(st.ps[i]); } }
    db = d; lokal(); if (!aktiv) { p && !$('#insel').hidden ? zurInsel() : !$('#wer').hidden && werSpielt(); }
  } catch { }
})();

// TON: alles wird live erzeugt, keine Dateien nötig
let ac, aus; const an = () => { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); aus = ac.createGain(); aus.gain.value = .5; aus.connect(ac.destination); musik(); } if (ac.state === 'suspended') ac.resume().catch(() => { }); } catch { } };
const note = (f, d = .15, { t = 0, typ = 'triangle', v = .3, zu = f } = {}) => { if (!ac || !st.ton) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = typ; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, zu), s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(aus); o.start(s); o.stop(s + d + .03); };
const rausch = (d = .4, { v = .4, f = 900, zu = 120, t = 0 } = {}) => { if (!ac || !st.ton) return; const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(), z = ac.currentTime + t; s.buffer = b; q.type = 'lowpass'; q.frequency.setValueAtTime(f, z); q.frequency.exponentialRampToValueAtTime(zu, z + d); g.gain.value = v; s.connect(q).connect(g).connect(aus); s.start(z); };
let kn = 0;
D.ton = {
  kristall: () => note([784, 880, 988, 1175, 1319][kn++ % 5], .13, { v: .13, typ: 'sine' }), wusch: () => rausch(.16, { v: .13, f: 2200, zu: 500 }), klick: () => note(520, .07, { v: .14, zu: 700 }),
  richtig: () => [523, 659, 784, 1047].forEach((f, i) => note(f, .22, { t: i * .07, v: .22 })), falsch: () => { note(330, .22, { v: .2, zu: 290 }); note(262, .35, { t: .18, v: .2, zu: 230 }); },
  autsch: () => { note(200, .25, { typ: 'square', v: .1, zu: 90 }); rausch(.25, { v: .25 }); }, turbo: () => { note(220, .6, { typ: 'sawtooth', v: .08, zu: 880 }); rausch(.7, { v: .25, f: 500, zu: 3000 }); },
  kanone: () => { rausch(.5, { v: .7, f: 700, zu: 60 }); note(120, .35, { typ: 'sine', v: .5, zu: 40 }); }, bumm: () => { rausch(.8, { v: .7, f: 1600, zu: 80 }); note(90, .5, { typ: 'sine', v: .5, zu: 32 }); }, platsch: () => rausch(.6, { v: .35, f: 3200, zu: 400 }),
  boss: () => [110, 104, 98, 92].forEach((f, i) => note(f, .4, { t: i * .22, typ: 'sawtooth', v: .13 })), sieg: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, .22, { t: i * .11, v: .22 })),
  klotz: () => { note(170, .12, { typ: 'square', v: .11, zu: 110 }); rausch(.1, { v: .25 }); }, perfekt: n => { const f = 523 * Math.pow(2, Math.min(n, 12) * 2 / 12); note(f, .3, { v: .2 }); note(f * 1.5, .3, { t: .05, v: .13 }); }, bau: () => [392, 523, 659, 784].forEach((f, i) => note(f, .18, { t: i * .06, v: .2 })), quiek: () => { note(620, .12, { v: .2, typ: 'sine', zu: 1150 }); note(900, .16, { t: .13, v: .2, typ: 'sine', zu: 1400 }); },
};
const musik = () => { const M = [0, 4, 7, 9, 12, 9, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5, -3, 0, 4, 7, 9, 7, 4, 0, -5, -1, 2, 7, 11, 7, 2, -1]; let i = 0; setInterval(() => { if (document.hidden || pausiert) return; const k = aktiv ? 1 : 0; if (i % 2 === 0 || k) note(330 * Math.pow(2, M[i % 32] / 12), .34, { v: .032, typ: 'sine' }); if (i % 8 === 0) note(82.5 * Math.pow(2, [0, 2, -3, -5][(i / 8) % 4] / 12) * 2, 1.3, { v: .05, typ: 'triangle' }); i++; }, 210); };
const tonBild = () => $$('.b-ton use').forEach(u => u.setAttribute('href', st.ton ? '#ton' : '#stumm'));

// 3D-MASCHINE
let R, insel, aktiv = null, pausiert = false, S = null; const games = {}, KL = { flug: D.Flug, kanone: D.Kanone, turm: D.Turm, hoehle: D.Hoehle };
const SPIELE = [['flug', 'Drachenflug', 'Fliegen und ausweichen', '#ff5a3c'], ['kanone', 'Kanonenbucht', 'Piraten versenken', '#ffb800'], ['turm', 'Himmelsturm', 'Hoch hinaus bauen', '#8b5cf6'], ['hoehle', 'Kristallhöhle', 'Das 1 · 1 lernen', '#14a58c']];
const spiel = id => games[id] ||= new KL[id]();
const groesse = () => { const b = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, D.langsam ? 1 : 1.75)); R.setSize(b, h, false); insel?.passe(b, h); aktiv?.passe(b, h); };
// Ein Bild der Szene in ein kleines Canvas kopieren
const foto = (szene, kamera, c) => { const w = c.width, h = c.height, q = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); R.render(szene, kamera); c.getContext('2d').drawImage(R.domElement, 0, 0, w, h); R.setPixelRatio(q); groesse(); };
const warenfoto = (() => { let s, k; return (d, c, nah = 1) => { if (!s) { s = new T.Scene(); s.background = new T.Color('#8fdcec'); D.licht(s, { r: 6 }); k = new T.PerspectiveCamera(32, 1, .1, 60); } const o = d.b(); o.anim?.(o, .5); const b = new T.Box3().setFromObject(o), m = b.getCenter(new T.Vector3()), r = b.getSize(new T.Vector3()).length() / 2; s.add(o); k.position.copy(m).add(new T.Vector3(.35, .32, 1).normalize().multiplyScalar(r * 3.35 * nah)); k.lookAt(m); foto(s, k, c); s.remove(o); }; })();

let letzt = 0, lang = 0, bilder = 0, zeitS = 0;
const bild = ms => {
  requestAnimationFrame(bild); let dt = Math.min(.05, (ms - letzt) / 1000 || 0); const roh = ms - letzt; letzt = ms; if (document.hidden) return;
  if (aktiv && !pausiert) { if (roh > 34 && roh < 300) lang++; if (++bilder > 150) { if (lang > 90 && !D.langsam) { D.langsam = 1; groesse(); R.shadowMap.enabled = false; } lang = bilder = 0; } }
  if (pausiert) { if (aktiv) return; }
  zeitS += dt; D.U.time.value = zeitS; const a = aktiv || insel; a.update(dt, zeitS); R.render(a.szene, a.kamera);
};

// OBERFLÄCHE IM SPIEL
const ui = {
  herzen(n, weh) { const h = $('#herzen'); h.hidden = n == null; if (n == null) return; h.replaceChildren(...[1, 2, 3].map(i => { const s = svg('herz'); if (i > n) s.setAttribute('class', 'leer'); return s; })); h.classList.remove('weh'); if (weh) { void h.offsetWidth; h.classList.add('weh'); } },
  boss(n, name) { $('#boss').hidden = !n; $('#hoehe').hidden = !!n; $('#boss').textContent = `${name}: ${n}`; },
  hoehe(n) { $('#hoehe').hidden = false; $('#hoehe').textContent = n; },
  frage(q, f) { const e = $('#frage'), pl = $('#pillen'); e.hidden = !q; pl.className = ''; pl.replaceChildren(); ui.tasten(null); if (!q) return; $('#hinweis').classList.remove('an'); e.className = q.t.length > 15 ? 'lang' : ''; e.children[0].textContent = q.s; e.children[0].hidden = !q.s; satz(e.children[1], q.t); e.children[2].textContent = ''; pl.append(...q.w.map((w, i) => el('button', { className: 'pille' + (w.length > 11 ? ' winzig' : w.length > 7 ? ' klein' : ''), text: w, style: `--f:${D.WEG[i]}`, on: () => f(i) }))); },
  // Knöpfe statt Antworten, Zahlenfeld und die eingetippte Zahl in der Aufgabe
  knoepfe(l) { $('#pillen').className = 'frei'; $('#pillen').replaceChildren(...l.map(([t, f, zwei]) => knopf(t, f, zwei))); },
  tasten(f) { const e = $('#tasten'); e.hidden = !f; if (!f) return; $('#hinweis').classList.remove('an'); const b = (t, k, c, l) => el('button', { className: c || '', 'aria-label': l || t, on: () => f(k) }, t); e.replaceChildren(...'1234567890'.split('').map(z => b(z, z)), b('Tipp', 'tipp', 'tipp'), b('Löschen', 'weg', 'weg'), b('Fertig', 'ok', 'ok')); },
  einsetzen(t, z, tip) { const e = $('#frage'); satz(e.children[1], t.replace('?', z || '?')); if (tip) e.children[2].textContent = tip; },
  wahl(i) { $$('#pillen .pille').forEach((b, k) => b.classList.toggle('wahl', k === i)); },
  zeit(x) { $('#zeit').style.display = x == null ? 'none' : 'block'; if (x != null) $('#zeit em').style.width = x * 100 + '%'; },
  ergebnis(q, i, ok) { const e = $('#frage'); if (e.hidden) return; e.className = (ok ? 'gut ' : 'weh ') + (q.l.length > 15 ? 'lang' : ''); e.children[0].hidden = false; e.children[0].textContent = ok ? D.pick(['Richtig!', 'Super!', 'Stark!', 'Genau!', 'Klasse!']) : i < 0 ? (i === -2 ? 'Fast! Richtig ist:' : 'Zeit vorbei. Richtig ist:') : 'Fast! Richtig ist:'; satz(e.children[1], q.l); e.children[2].textContent = ok ? '' : q.tip || ''; $$('#pillen .pille').forEach((b, k) => { b.disabled = true; b.classList.toggle('richtig', k === q.r); }); },
  ruf(s) { const r = $('#ruf'); r.textContent = s; r.classList.remove('an'); void r.offsetWidth; r.classList.add('an'); },
  hinweis(s) { const h = $('#hinweis'); h.textContent = s; h.classList.add('an'); clearTimeout(ui.ht); ui.ht = setTimeout(() => h.classList.remove('an'), 5000); },
  grosseFrage(q, titel, antwort, fertig) { $('#hinweis').classList.remove('an'); blatt(titel, c => frageKarte(c, q, antwort, ok => { zu(1); fertig(ok); }), { fest: 1 }); },
};
const geld = () => { $('#h-geld').textContent = S ? S.geld : 0; $('#i-geld').textContent = p ? D.zahl(p.coins) : 0; };
const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('an'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('an'), 3200); };

// Eine Frage auf einer Karte, ohne Zeitdruck
const frageKarte = (c, q, antwort, fertig, oben) => {
  const erkl = el('div', { className: 'erkl' }), ant = el('div', { className: 'ant' }); let weg = 0;
  q.w.forEach((w, i) => ant.append(el('button', { className: 'pille', text: w, on: e => {
    if (weg) return; weg = 1; const ok = antwort(q, i); ant.children[q.r].classList.add('richtig'); if (!ok) e.currentTarget.classList.add('falsch'); [...ant.children].forEach(b => b.disabled = true);
    if (ok) { erkl.textContent = D.pick(['Richtig!', 'Super!', 'Genau!', 'Klasse!']); setTimeout(() => fertig(true), 850); }
    else { satz(erkl, 'Fast! ' + q.l); if (q.tip) erkl.append(el('small', { text: q.tip })); const b = el('button', { className: 'knopf', text: 'Verstanden', on: () => fertig(false) }); erkl.after(b); b.scrollIntoView({ block: 'nearest' }); b.focus({ preventScroll: true }); }
  } })));
  c.replaceChildren(el('div', { className: 'gf' }, oben, el('p', { text: q.s }), satz(el('p', { className: 't' + (q.t.length > 15 ? ' lang' : '') }), q.t), ant, erkl));
};

// KARTEN
let beimSchliessen = null;
const blatt = (titel, f, { fest, schliessen } = {}) => { $('#b-titel').textContent = titel; $('#b-zu').hidden = !!fest; beimSchliessen = schliessen; const c = $('#b-inhalt'); c.replaceChildren(); $('#blatt').hidden = false; $('#blatt .karte').scrollTop = 0; f(c); };
const zu = still => { $('#blatt').hidden = true; if (!still) { D.ton.klick(); beimSchliessen?.(); } };
$('#b-zu').onclick = () => zu(); $('#blatt').onclick = e => { if (e.target.id === 'blatt' && !$('#b-zu').hidden) zu(); };
const knopf = (text, on, zwei) => el('button', { className: 'knopf' + (zwei ? ' zwei' : ''), text, on: () => { an(); D.ton.klick(); on(); } });

const schirm = id => ['wer', 'insel', 'hud'].forEach(x => $('#' + x).hidden = x !== id);
const name = q => q.name || (q.klasse + '. Klasse');

function werSpielt() {
  aktiv = null; p = null; schirm('wer'); insel.zeigePaar(st.ps); insel.start();
  $('#spieler').replaceChildren(...st.ps.map(q => el('button', { style: `--f:${D.FARBEN[q.farbe][1]}`, on: () => { an(); D.ton.klick(); p = q; q.name ? zurInsel() : anlegen(); } }, el('b', { text: name(q) }), el('small', { text: q.name ? `${q.klasse}. Klasse · ${D.STUFEN[D.stufe(q.xp)][1]}` : 'Neu anfangen' }))));
}
const wahl = (liste, ist, on, mehr) => el('div', { className: 'reihe' }, ...liste.map(([v, t]) => el('button', { className: 'wahl-k', text: t, 'aria-pressed': String(ist(v)), on: e => { D.ton.klick(); on(v); [...e.currentTarget.parentNode.children].forEach((b, i) => b.setAttribute('aria-pressed', String(ist(liste[i][0])))); } })));
const farbwahl = (q, on) => { const e = el('div', { className: 'reihe farben' }); Object.entries(D.FARBEN).forEach(([k, f]) => e.append(el('button', { style: `--f:${f[0]}`, 'aria-label': f[4], 'aria-pressed': String(q.farbe === k), on: ev => { q.farbe = k; D.ton.klick(); [...e.children].forEach(b => b.setAttribute('aria-pressed', String(b === ev.currentTarget))); on?.(); } }))); return e; };
const klasse = (q, k) => { if (q.klasse === k) return; q.klasse = k; q.themen = D.THEMEN.filter(t => t.d.includes(k)).map(t => t.id); D.nochmal = []; };
// DRACHEN AUSSUCHEN: Art und Farbe, mit echten Bildern
const drachenWahl = (q, neu) => {
  const e = el('div'), w = el('div', { className: 'waren drachen' }); let lauf = 0;
  const male = () => { const l = ++lauf, n = sterne(q); w.replaceChildren(...Object.entries(D.ARTEN).map(([a, [name, ab]], i) => { const zuL = n < ab, cv = el('canvas', { width: 240, height: 240 }); setTimeout(() => { if (l === lauf && cv.isConnected && !aktiv) warenfoto({ b: () => { const d = D.drache(q.farbe, Math.max(1, D.stufe(q.xp)), a); d.rotation.y = .3; return d; } }, cv, .8); }, 30 + i * 30); return el('button', { className: zuL ? 'teuer' : '', 'aria-pressed': String(q.art === a), on: () => { if (zuL) return toast(`${name}: ab ${ab} Sternen. Dir fehlen noch ${ab - n}`); q.art = a; D.ton.quiek(); [...w.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); neu?.(); } }, cv, el('b', { text: name }), zuL ? el('span', {}, svg('schloss'), `ab ${ab} Sternen`) : null); })); };
  e.append(w, el('h3', { text: 'Farbe' }), farbwahl(q, () => { male(); neu?.(); })); setTimeout(male, 20); return e;
};
const drachen = () => blatt('Welcher Drache bist du?', c => c.append(el('p', { text: 'Such dir deinen Drachen aus. Du kannst jederzeit wechseln, er behält alles, was er kann.' }), drachenWahl(p, () => sichern()), el('div', { className: 'reihe mitte klebt' }, knopf('Das bin ich!', () => { zu(1); insel.zeige(p, insel.ort.id); insel.tipp(); }))), { schliessen: () => insel.zeige(p, insel.ort.id) });
function anlegen() {
  blatt('Dein Drache schlüpft!', c => {
    const i = el('input', { id: 'f-name', maxLength: 14, placeholder: 'Dein Name', autocomplete: 'off', 'aria-label': 'Dein Name', value: p.name });
    const los = () => { p.name = i.value.trim() || 'Drachenfreund'; sichern(); zu(1); zurInsel(); D.ton.bau(); insel.f.los(D.V3(0, 2, 1.5), D.BUNT, 80, 8); };
    i.onkeydown = e => { if (e.key === 'Enter') los(); };
    c.append(el('h3', { text: 'Wie heißt du?' }), i, el('h3', { text: 'In welche Klasse gehst du?' }), wahl([[2, '2. Klasse'], [3, '3. Klasse'], [4, '4. Klasse']], v => p.klasse === v, v => klasse(p, v)), el('h3', { text: 'Welcher Drache bist du?' }), drachenWahl(p), el('div', { className: 'reihe mitte' }, knopf('Los geht’s!', los)));
  }, { schliessen: werSpielt });
}

function zurInsel(ort) {
  aktiv = null; pausiert = false; S = null; D.level = 0; schirm('insel'); insel.zeige(p, ort); insel.start(); insel.passe(innerWidth, innerHeight); auffrischen();
}
const tag = () => { if (p.tag.d !== heute()) p.tag = { d: heute(), n: 0, s: 0 }; return p.tag; };
const ZIEL = 20;
function auffrischen() {
  const s = D.stufe(p.xp), a = D.STUFEN[s][0], b = D.STUFEN[s + 1]?.[0], t = tag(); $('#i-name').textContent = name(p); $('#i-stufe').textContent = D.STUFEN[s][1]; $('#i-xp').style.width = (b ? (p.xp - a) / (b - a) * 100 : 100) + '%';
  $('#ziel-t').textContent = t.n >= ZIEL ? 'Tagesziel geschafft!' : `Tagesziel: ${t.n} von ${ZIEL}`; $('#ziel-b').style.width = Math.min(1, t.n / ZIEL) * 100 + '%'; geld(); tonBild();
  const l = insel.ort, da = p.land.includes(l.id), n = sterne(p); $('#i-sterne').textContent = n; $('#l-name').textContent = l.n; $('#l-info').textContent = da ? (l.id === 'burgland' && p.burg ? D.BURG[p.burg - 1][1] : '') : n < l.st ? `Noch ${l.st - n} Sterne sammeln` : `Entdecken für ${l.p} Kristalle`; $('#l-auf').hidden = da || n < l.st;
}
const reise = r => { const L = D.LAENDER, i = L.indexOf(insel.ort); insel.geh(L[(i + r + L.length) % L.length].id); auffrischen(); };
const entdecke = l => { if (p.coins < l.p) return toast(`Dir fehlen noch ${l.p - p.coins} Kristalle`); if (!p.land.includes(l.von)) return toast(`Entdecke zuerst: ${D.land(l.von).n}`); p.coins -= l.p; p.land = [...p.land, l.id]; sichern(); zu(1); insel.geh(l.id); insel.land(l, true); insel.f.los(D.V3(l.pos[0], l.pos[1] + 3, l.pos[2] + 3), D.BUNT, 150, 15, 1.8); D.ton.sieg(); toast(`${l.n} gehört jetzt dir!`); auffrischen(); };

// EINE RUNDE
const LEVEL = 30, sterne = q => Object.values(q.lv).flat().reduce((a, b) => a + (b || 0), 0), maxL = id => id === 'hoehle' ? D.STATIONEN.length : LEVEL, lName = (id, l) => id === 'hoehle' ? D.STATIONEN[l - 1].n : 'Level ' + l, offen = (q, id) => id === 'hoehle' ? (D.STATIONEN.findIndex((_, i) => !q.lv.hoehle?.[i]) + 1 || 1) : Math.min(LEVEL, (q.lv[id] || []).filter(Boolean).length + 1);
const TEMPO = [[.8, 'Gemütlich'], [1, 'Normal'], [1.25, 'Wild']];
function stationen() {
  const auf = offen(p, 'hoehle');
  blatt('Kristallhöhle', c => {
    c.append(el('p', { text: 'Lerne jede Reihe: erst anschauen, dann üben, dann selbst rechnen. Such dir aus, welche du üben möchtest!' }));
    [['Kleines 1 · 1', 0, 10], ['Großes 1 · 1', 10, 21]].forEach(([t, a, b]) => c.append(el('h3', { text: t }), el('div', { className: 'level' }, ...D.STATIONEN.slice(a, b).map((x, j) => { const i = a + j + 1, s = p.lv.hoehle?.[i - 1] || 0; return el('button', { className: i === auf ? 'jetzt' : '', 'aria-label': `${x.n}, ${s} Sterne`, on: () => { zu(1); spiele('hoehle', i); } }, el('b', { text: x.kurz }), el('span', {}, ...[1, 2, 3].map(k => { const e = svg('stern'); if (k > s) e.setAttribute('class', 'aus'); return e; }))); }))));
    c.append(el('div', { className: 'reihe mitte klebt' }, knopf(`${D.STATIONEN[auf - 1].n} starten`, () => { zu(1); spiele('hoehle', auf); })));
  });
}
function levelWahl(id) {
  if (id === 'hoehle') return stationen();
  const [, n] = SPIELE.find(x => x[0] === id), auf = offen(p, id);
  blatt(n, c => {
    c.append(wahl(TEMPO, v => p.tempo === v, v => { p.tempo = v; sichern(); }), el('p', { className: 'hell', text: 'Jedes Level wird schneller und schwieriger. Ohne Fehler gibt es drei Sterne!' }));
    const w = el('div', { className: 'level' }); let da; for (let i = 1; i <= LEVEL; i++) { const s = p.lv[id]?.[i - 1] || 0, b = el('button', { disabled: i > auf, className: i === auf ? 'jetzt' : '', 'aria-label': i > auf ? `Level ${i}, noch gesperrt` : `Level ${i}, ${s} Sterne`, on: () => { zu(1); spiele(id, i); } }, el('b', { text: i }), el('span', {}, ...[1, 2, 3].map(k => { const e = svg('stern'); if (k > s) e.setAttribute('class', 'aus'); return e; }))); if (i === auf) da = b; w.append(b); } c.append(w, el('div', { className: 'reihe mitte klebt' }, knopf(`Level ${auf} starten`, () => { zu(1); spiele(id, auf); })));
    const k = $('#blatt .karte'); k.scrollTop = Math.max(0, da.offsetTop - 320);
  });
}
function spiele(id, level = offen(p, id)) {
  an(); D.level = level; D.nochmal = D.nochmal.filter(x => x.wer === p.id); const g = spiel(id); S = { id, level, patzer: 0, geld: 0, richtig: 0, falsch: 0, kombo: 0, punkte: 0, fehler: [], start: Date.now() };
  schirm('hud'); geld(); ui.frage(null); ui.zeit(null); $('#boss').hidden = $('#hoehe').hidden = true; $('#ruf').classList.remove('an'); aktiv = g; pausiert = false; g.passe(innerWidth, innerHeight);
  g.hatBonus = 0; g.start({ p, ui, s: S, level, tempo: p.tempo || 1, frage: () => D.frage(p), ende: sieg => rundeEnde(sieg), bonus: n => { S.geld += n; p.coins += n; geld(); }, kristall: (n = 1) => { S.geld += n; p.coins += n; S.punkte += n; geld(); D.ton.kristall(); }, antwort: (q, i) => werte(q, i) });
}
function werte(q, i) {
  const ok = D.antwort(p, q, i); D.nochmal.forEach(x => x.wer ||= p.id);
  if (ok) { S && (S.richtig++, S.kombo++, S.punkte += 20 + Math.min(10, S.kombo) * 2); const g = S && S.kombo >= 3 ? 7 : 5; if (S) S.geld += g; p.coins += g; const v = D.stufe(p.xp); p.xp++; D.ton.richtig(); if (D.stufe(p.xp) > v) { toast('Dein Drache ist gewachsen: ' + D.STUFEN[v + 1][1] + '!'); D.ton.sieg(); } const t = tag(); if (++t.n === ZIEL) { p.coins += 50; toast('Tagesziel geschafft! 50 Kristalle für dich'); D.ton.sieg(); } }
  else { if (S) { S.falsch++; S.kombo = 0; if (!S.fehler.some(f => f.l === q.l)) S.fehler.push(q); } D.ton.falsch(); }
  ui.ergebnis(q, i, ok); geld(); sichern(); return ok;
}
function rundeEnde(sieg) {
  const s = S, t = tag(); pausiert = true; D.level = 0; const wert = s.punkte, alt = p.best[s.id] || 0; if (wert > alt && s.id !== 'turm') p.best[s.id] = wert; t.s += Math.min(1800, (Date.now() - s.start) / 1000);
  let st3 = 0, vor = 0; if (sieg) { const m = s.falsch + s.patzer; st3 = m === 0 ? 3 : m <= 2 ? 2 : 1; const l = p.lv[s.id] = [...(p.lv[s.id] || [])]; while (l.length < s.level) l.push(0); vor = l[s.level - 1] || 0; l[s.level - 1] = Math.max(vor, st3); const b = 20 + s.level * 3 + Math.max(0, st3 - vor) * 15; s.geld += b; p.coins += b; }
  sichern(); D.ton[sieg ? 'sieg' : 'falsch']();
  const neuLand = D.LAENDER.find(l => !p.land.includes(l.id) && sterne(p) >= l.st && sterne(p) - Math.max(0, st3 - vor) < l.st);
  blatt(sieg ? `${lName(s.id, s.level)} geschafft!` : 'Knapp! Gleich nochmal?', c => {
    if (sieg) c.append(el('div', { className: 'drei', 'aria-label': st3 + ' von 3 Sternen' }, ...[1, 2, 3].map(k => { const e = svg('stern'); if (k > st3) e.setAttribute('class', 'aus'); return e; })));
    if (neuLand) c.append(el('span', { className: 'rekord', text: `Neues Land entdeckt: ${neuLand.n}!` }));
    c.append(el('div', { className: 'gross' }, el('div', {}, el('b', { text: wert }), el('small', { text: 'Punkte' })), el('div', {}, el('b', { text: s.richtig }), el('small', { text: 'richtig gelöst' })), el('div', {}, el('b', { text: s.geld }), el('small', { text: 'Kristalle' }))));
    if (s.fehler.length) c.append(el('h3', { text: 'Das merken wir uns' }), el('ul', { className: 'liste' }, ...s.fehler.slice(0, 5).map(q => { const l = satz(el('li'), q.l); if (q.tip) l.append(el('small', { text: q.tip })); return l; })));
    const geh = l => () => { zu(1); pauseFaellig() ? pauseBlatt() : spiele(s.id, l); };
    c.append(el('div', { className: 'reihe mitte' }, sieg && s.level < maxL(s.id) ? knopf(s.id === 'hoehle' ? `Weiter: ${lName(s.id, s.level + 1)}` : `Weiter zu Level ${s.level + 1}`, geh(s.level + 1)) : knopf('Nochmal!', geh(s.level)), knopf('Zur Insel', () => { zu(1); zurInsel(neuLand?.id); if (pauseFaellig()) pauseBlatt(); }, 1)));
  }, { fest: 1 });
}
const pauseFaellig = () => p.pause && tag().s >= p.pause * 60 && !p.tag.p;
const pauseBlatt = () => { zurInsel(); p.tag.p = 1; sichern(); blatt('Dein Drache ist müde', c => c.append(el('p', { text: `Ihr habt heute schon ${Math.round(p.tag.s / 60)} Minuten gespielt. Zeit für eine Pause! Dein Drache wartet auf der Insel auf dich.` }), el('div', { className: 'reihe mitte' }, knopf('Gute Nacht, Drache', () => zu(1))))); };
const pause = () => { if (!aktiv || pausiert || !$('#blatt').hidden) return; pausiert = true; blatt('Pause', c => c.append(el('div', { className: 'reihe mitte' }, knopf('Weiter', () => { zu(1); pausiert = false; }), knopf(st.ton ? 'Ton aus' : 'Ton an', () => { st.ton ^= 1; lokal(); zu(1); pausiert = false; pause(); }, 1), knopf('Runde beenden', () => { zu(1); rundeEnde(); }, 1))), { fest: 1 }); };
$('#b-pause').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// PROBE ÜBEN
function probe() {
  blatt('Probe üben', c => {
    c.append(el('p', { text: '10 Aufgaben, ganz ohne Zeitdruck. Was möchtest du üben?' }));
    for (const f of ['Mathe', 'Deutsch']) c.append(el('h3', { text: f }), el('div', { className: 'themen' }, ...D.themen(p).filter(t => t.f === f).map(t => el('button', { className: 'wahl-k', on: () => { an(); D.ton.klick(); probeLos(t); } }, t.n, el('small', { text: t.b })))));
  });
}
function probeLos(t) {
  const L = []; let n = 0; const q10 = []; const merk = new Set(); for (let v = 0; q10.length < 10 && v < 200; v++) { const q = D.frage(p, [t.id]); const k = q.t + q.a; if (merk.has(k) && v < 150) continue; merk.add(k); q10.push(q); }
  blatt(t.n, c => { const weiter = () => { if (n === 10) return fertig(); const q = q10[n]; frageKarte(c, q, (q, i) => { const ok = werte(q, i); D.nochmal.pop && !ok && D.nochmal.pop(); L[n] = ok; return ok; }, () => { n++; weiter(); }, el('div', { className: 'punkte', 'aria-label': `Aufgabe ${n + 1} von 10` }, ...q10.map((_, i) => el('i', { className: L[i] == null ? '' : L[i] ? 'g' : 's' })))); };
    const fertig = () => { const r = L.filter(Boolean).length, falsch = q10.filter((_, i) => !L[i]); auffrischen(); D.ton.sieg(); $('#b-titel').textContent = r === 10 ? 'Perfekt! Alles richtig!' : r >= 8 ? 'Super, das sitzt fast!' : r >= 5 ? 'Gut, weiter so!' : 'Übung macht den Drachen stark!'; c.replaceChildren(el('div', { className: 'gross' }, el('div', {}, el('b', { text: r + ' von 10' }), el('small', { text: 'richtig' }))));
      if (falsch.length) c.append(el('h3', { text: 'Schau dir das nochmal an' }), el('ul', { className: 'liste' }, ...falsch.map(q => { const l = satz(el('li'), q.l); if (q.tip) l.append(el('small', { text: q.tip })); return l; })));
      c.append(el('div', { className: 'reihe mitte' }, knopf('Nochmal üben', () => probeLos(t)), knopf('Zur Insel', () => zu(1), 1))); };
    weiter(); }, { schliessen: auffrischen });
}

// WAS ÜBEN?
const themenWahl = (q, c) => {
  for (const f of ['Mathe', 'Deutsch']) c.append(el('h3', { text: f }), el('div', { className: 'themen' }, ...D.themen(q).filter(t => t.f === f).map(t => el('button', { className: 'wahl-k', 'aria-pressed': String(q.themen.includes(t.id)), on: e => { const da = q.themen.includes(t.id), sicht = D.themen(q).filter(x => q.themen.includes(x.id)).length; if (da && sicht === 1) return toast('Mindestens ein Thema bleibt an'); q.themen = da ? q.themen.filter(x => x !== t.id) : [...q.themen, t.id]; e.currentTarget.setAttribute('aria-pressed', String(!da)); D.ton.klick(); D.nochmal = []; sichern(q); } }, t.n, el('small', { text: t.b })))));
  const z = wahl([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => [i, String(i)]), v => q.reihen.includes(v), v => { q.reihen = q.reihen.includes(v) ? (q.reihen.length > 1 ? q.reihen.filter(x => x !== v) : q.reihen) : [...q.reihen, v]; D.nochmal = []; sichern(q); }); z.classList.add('zahlen');
  c.append(el('h3', { text: 'Diese Einmaleins-Reihen' }), z);
};
const themen = () => blatt('Was üben wir?', c => { c.append(el('p', { text: 'Tippe an, was in den Spielen drankommt.' })); themenWahl(p, c); });

// INSEL BAUEN
function laden(ort = insel.ort.id) {
  const l = D.land(ort), da = p.land.includes(ort), n = sterne(p);
  blatt('Insel bauen', c => {
    c.append(el('p', { text: `Du hast ${D.zahl(p.coins)} Kristalle und ${n} Sterne.` }), el('div', { className: 'reihe laender' }, ...D.LAENDER.map(x => el('button', { className: 'wahl-k', 'aria-pressed': String(x.id === ort), on: () => { D.ton.klick(); insel.geh(x.id); auffrischen(); laden(x.id); } }, x.n, el('small', { text: p.land.includes(x.id) ? `${D.DINGE.filter(d => d.land === x.id && p.dinge.includes(d.id)).length} von ${D.DINGE.filter(d => d.land === x.id).length} gebaut` : `ab ${x.st} Sternen` })))));
    if (!da) { c.append(el('div', { className: 'sperre' }, svg('schloss'), el('h3', { text: l.n }), el('p', { text: n < l.st ? `Sammle noch ${l.st - n} Sterne in den Spielen, dann kannst du dieses Land entdecken.` : `Du hast genug Sterne! Entdecke das Land für ${l.p} Kristalle.` }), n >= l.st ? knopf(`Entdecken: ${l.p} Kristalle`, () => entdecke(l)) : null)); return; }
    const w = el('div', { className: 'waren', style: 'margin-top:14px' }), bilder = []; c.append(w);
    const ware = (d, hab, text, kauf) => { const cv = el('canvas', { width: 220, height: 220 }); w.append(el('button', { className: hab ? 'hab' : p.coins < d.p ? 'teuer' : '', 'aria-label': hab ? `${d.n}, gebaut` : `${d.n} für ${d.p} Kristalle`, on: () => { if (hab) return toast('Steht schon auf deiner Insel'); if (p.coins < d.p) return toast(`Dir fehlen noch ${d.p - p.coins} Kristalle`); p.coins -= d.p; kauf(); sichern(); zu(1); auffrischen(); } }, cv, el('b', { text: d.n }), text ? el('small', { text }) : null, el('span', {}, hab ? svg('haken') : svg('kristall'), hab ? 'Gebaut' : String(d.p)))); bilder.push([d, cv]); };
    if (ort === 'burgland') { const s = p.burg, k = Math.min(6, s + 1), [preis, name] = D.BURG[k - 1]; ware({ n: name, p: preis, b: () => D.burg(k) }, s === 6, s === 6 ? 'Höchste Stufe!' : `Burg, Stufe ${k} von 6`, () => { p.burg = k; insel.bau(k, 1); toast(name + ' gebaut!'); }); }
    D.DINGE.filter(d => d.land === ort).forEach(d => ware(d, p.dinge.includes(d.id), '', () => { p.dinge = [...p.dinge, d.id]; insel.stelle(d.id, 1); }));
    bilder.forEach(([d, cv], i) => setTimeout(() => { if (cv.isConnected && !aktiv) warenfoto(d, cv); }, 40 + i * 30));
  });
}

// FÜR ELTERN
function eltern(q = p) {
  blatt('Für Eltern', c => {
    c.append(wahl(st.ps.map(x => [x.id, name(x)]), v => v === q.id, v => eltern(st.ps.find(x => x.id === v))));
    const ges = Object.values(q.stat).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
    c.append(el('h3', { text: 'So läuft es' }));
    if (ges[0] + ges[1] === 0) c.append(el('p', { text: 'Noch keine Aufgaben gelöst. Nach der ersten Runde siehst du hier, was schon sitzt und was noch Übung braucht.' }));
    else c.append(el('div', { className: 'stat' }, ...D.THEMEN.filter(t => q.stat[t.id]).map(t => { const [r, f] = q.stat[t.id], x = Math.round(r / (r + f) * 100); return el('div', {}, el('span', { text: t.n }), el('b', { text: `${r} von ${r + f} richtig` }), el('i', { className: 'balken' }, el('em', { style: `width:${x}%` }))); })));
    const feld = el('div', { className: 'feld' }, el('b', { text: '·' }), ...Array.from({ length: 10 }, (_, i) => el('b', { text: i + 1 }))); for (let a = 1; a <= 10; a++) { feld.append(el('b', { text: a })); for (let b = 1; b <= 10; b++) { const m = q.facts[D.malKey(a, b)]; feld.append(el('i', { className: m ? 'k' + Math.min(3, m[2]) : '', text: a * b })); } }
    c.append(el('h3', { text: 'Das kleine Einmaleins im Blick' }), feld, el('p', { className: 'hell', text: 'Rot: zuletzt falsch. Gelb: unsicher. Grün: sitzt. Grau: noch nicht geübt. Rote und gelbe Aufgaben kommen in den Spielen automatisch öfter dran.' }));
    const sichere = () => { sichern(q); }, i = el('input', { id: 'e-name', maxLength: 14, value: q.name, placeholder: 'Name', 'aria-label': 'Name', autocomplete: 'off' }); i.onchange = () => { q.name = i.value.trim(); sichere(); auffrischen(); };
    c.append(el('h3', { text: 'Name' }), i, el('h3', { text: 'Klasse' }), wahl([[2, '2. Klasse'], [3, '3. Klasse'], [4, '4. Klasse']], v => q.klasse === v, v => { klasse(q, v); sichere(); eltern(q); }), el('h3', { text: 'Drachenfarbe' }), farbwahl(q, () => { sichere(); if (q === p) insel.zeige(p, insel.ort.id); }), el('h3', { text: 'Spieltempo' }), wahl(TEMPO, v => q.tempo === v, v => { q.tempo = v; sichere(); }), el('h3', { text: 'An die Pause erinnern nach' }), wahl([[15, '15 Min.'], [30, '30 Min.'], [45, '45 Min.'], [0, 'Nie']], v => q.pause === v, v => { q.pause = v; q.tag.p = 0; sichere(); }));
    themenWahl(q, c);
    if (window.claude) c.append(el('claude-share'));
    let sicher = 0; c.append(el('h3', { text: 'Von vorn beginnen' }), el('button', { className: 'wahl-k', text: 'Spielstand löschen', on: e => { if (!sicher++) { e.currentTarget.textContent = 'Wirklich alles löschen? Nochmal tippen'; return; } const r = q.rev, n = neu(q.id, q.klasse, q.farbe); Object.assign(q, n, { rev: r }); sichern(q); zu(1); werSpielt(); } }));
  }, { schliessen: auffrischen });
}
$('#l-vor').onclick = () => reise(1); $('#l-zurueck').onclick = () => reise(-1); $('#l-auf').onclick = () => entdecke(insel.ort); $('#n-bauen').onclick = () => { an(); D.ton.klick(); laden(); }; $('#n-drache').onclick = () => { an(); D.ton.klick(); drachen(); }; $('#n-probe').onclick = () => { an(); D.ton.klick(); probe(); }; $('#n-themen').onclick = () => { an(); D.ton.klick(); themen(); }; $('#n-eltern').onclick = () => { D.ton.klick(); eltern(); };
$('#wechsel').onclick = () => { D.ton.klick(); werSpielt(); }; $('#ziel').onclick = () => toast(tag().n >= ZIEL ? 'Morgen gibt es ein neues Tagesziel' : `Löse heute ${ZIEL} Aufgaben und bekomme 50 Kristalle!`);
$$('.b-ton').forEach(b => b.onclick = () => { an(); st.ton ^= 1; lokal(); tonBild(); D.ton.klick(); });

// STEUERUNG
const cv = $('#welt'); let m = null;
cv.addEventListener('pointerdown', e => { an(); m = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, z: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { } if (aktiv === games.turm && aktiv && !pausiert) { aktiv.tipp(); m.z = 1; } });
cv.addEventListener('pointermove', e => { if (!m) return; const dx = e.clientX - m.x, dy = e.clientY - m.y; if (aktiv) { if (pausiert || aktiv === games.turm) return; if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) { aktiv.wisch(dx > 0 ? 'r' : 'l'); m.x = e.clientX; m.y = e.clientY; m.z = 1; } else if (dy < -48) { aktiv.wisch('h'); m.x = e.clientX; m.y = e.clientY; m.z = 1; } } else if (p) { insel.ziehe(-dx); m.x = e.clientX; if (Math.abs(e.clientX - m.sx) > 8) m.z = 1; } });
addEventListener('pointerup', e => { if (m && !m.z && e.target === cv) { if (aktiv && !pausiert) aktiv.tipp(e.clientX / innerWidth, e.clientY / innerHeight); else if (!aktiv && p) insel.tipp(); } m = null; });
addEventListener('pointercancel', () => m = null);
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (!$('#blatt').hidden) { if (e.key === 'Escape' && !$('#b-zu').hidden) zu(); const b = $$('#b-inhalt .ant .pille')[+e.key - 1]; if (b) b.click(); return; } if (aktiv && e.key === 'Enter') e.preventDefault(); if (!aktiv && p && !$('#insel').hidden) { if (e.key === 'ArrowRight') reise(1); if (e.key === 'ArrowLeft') reise(-1); return; } if (!aktiv || pausiert) return; if (e.key === 'Escape' || e.key === 'p') return pause(); if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault(); if (!e.repeat) aktiv.taste(e.key); });
addEventListener('resize', () => R && groesse()); addEventListener('contextmenu', e => e.preventDefault());

// START
const schritt = (x, s) => new Promise(r => { $('#laden-start em').style.width = x + '%'; if (s) $('#laden-start span').textContent = s; setTimeout(r, 30); });
(async () => {
  try {
    await schritt(20); try { await Promise.race([document.fonts.load('800 40px "Baloo 2"'), new Promise(r => setTimeout(r, 2500))]); } catch { }
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NoToneMapping;
    await schritt(40, 'Die Insel schwebt herbei …'); insel = new D.Insel(); groesse(); werSpielt();
    const box = $('#spiele'); for (const [i, [id, n, u, f]] of SPIELE.entries()) { await schritt(50 + i * 12, ['Der Wind kommt auf …', 'Die Piraten setzen Segel …', 'Der Turm wird gebaut …', 'Die Kristalle funkeln …'][i]); const c = el('canvas', { width: 420, height: 280 }), g = spiel(id); g.passe(420, 280); g.c = null; vorschau(g); foto(g.szene, g.kamera, c); box.append(el('button', { style: `--f:${f}`, id: 's-' + id, on: () => { D.ton.klick(); levelWahl(id); } }, c, el('b', { text: n }), el('small', { text: u }))); }
    tonBild(); requestAnimationFrame(bild); await schritt(100); const l = $('#laden-start'); l.style.opacity = 0; setTimeout(() => l.remove(), 500);
  } catch (e) { console.error(e); $('#laden-start span').textContent = 'Dieses Gerät kann die 3D-Welt leider nicht anzeigen. Bitte probiere einen aktuellen Browser.'; }
})();
function vorschau(g) { const k = g.kamera; if (g instanceof D.Flug) { k.position.set(2.6, 4.2, 6.4); k.lookAt(.2, 2.3, -6); k.fov = 55; } if (g instanceof D.Kanone) { k.position.set(1, 5.6, 9.5); k.lookAt(0, 2.4, -9); k.fov = 52; } if (g instanceof D.Turm) { k.position.set(8, 8.4, 9.6); k.lookAt(0, 4, 0); k.fov = 50; } if (g instanceof D.Hoehle) { k.position.set(-1, 4.4, 10); k.lookAt(-.6, 3.1, -3); k.fov = 48; } g.himmel.position.copy(k.position); }
Object.defineProperty(D, 'app', { get: () => ({ st, p, S, aktiv, insel, R, spiele, zurInsel, pausiert }) }); // zum Testen in der Konsole
}
