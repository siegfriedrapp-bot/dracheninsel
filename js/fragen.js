/* Aufgaben: Rechnen und Deutsch. Jede Aufgabe ist
   {k:Schlüssel, s:Anweisung, t:Aufgabe, a:richtig, o:[falsch,falsch], l:Lösungssatz, tip} */
const D = {};
{
const R = n => Math.floor(Math.random() * n);
const Z = (a, b) => a + R(b - a + 1);
const pick = a => a[R(a.length)];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const f = n => n >= 10000 ? String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f') : String(n);
Object.assign(D, { R, Z, pick, mix, zahl: f });

// zwei glaubwürdige falsche Zahlen
function falsch(r, kandidaten, min = 0) {
  const s = new Set(), aus = [];
  for (const x of [...mix(kandidaten), r + 1, r + 2, r + 10, r + 3]) {
    if (x !== r && x >= min && Number.isInteger(x) && !s.has(x)) { s.add(x); aus.push(x); }
    if (aus.length === 2) break;
  }
  return aus;
}
const num = (k, t, r, kand, extra = {}) => ({ k, s: extra.s || '', t, a: f(r), o: falsch(r, kand).map(f), l: extra.l || t.replace('?', f(r)), tip: extra.tip });

// Auswahl mit Gedächtnis: Falsches und Neues kommt öfter dran
function gewichtet(p, liste, keyVon, extra = () => 1) {
  const w = liste.map(x => {
    const k = keyVon(x), m = p.facts[k];
    if (D.zuletzt.includes(k)) return 0.001;
    return (m ? [7, 3, 1.5, .7, .4, .25][m[2]] : 2.2) * extra(x);
  });
  let z = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < liste.length; i++) if ((z -= w[i]) <= 0) return liste[i];
  return liste[liste.length - 1];
}
D.zuletzt = [];

const malTipp = (a, b) => {
  const [g, k] = a > b ? [a, b] : [b, a];
  if (g > 10 && g < 20) return `${10} · ${k} + ${g - 10} · ${k} = ${10 * k} + ${(g - 10) * k}`;
  if (g === 20) return `2 · ${k} = ${2 * k}, dann eine Null dran`;
  if (g === 9) return `10 · ${k} − ${k} = ${10 * k} − ${k}`;
  if (g > 5 && g < 9) return `5 · ${k} + ${g - 5} · ${k} = ${5 * k} + ${(g - 5) * k}`;
  return '';
};
D.reihe = (k, n) => { const r = k * n; return { k: D.malKey(k, n), n, m: k, s: '', t: `${k} · ${n} = ?`, a: f(r), zahl: r, o: falsch(r, [r + n, r - n, r + k, r - k, r + 10].filter(x => x > 0)).map(f), l: `${k} · ${n} = ${f(r)}`, tip: n > 10 && n < 20 && k > 1 ? `${k} · 10 + ${k} · ${n - 10} = ${k * 10} + ${k * (n - 10)}` : malTipp(k, n), th: n > 10 ? 'gross' : 'mal' }; };
D.gewichtet = gewichtet;
D.malKey = (a, b) => 'm:' + Math.min(a, b) + 'x' + Math.max(a, b);
function mal(p, paare) {
  let [a, b] = gewichtet(p, paare, x => D.malKey(...x), ([a, b]) => a === 1 || b === 1 ? (D.level > 2 ? .03 : .2) : a === 10 || b === 10 ? (D.level > 2 ? .1 : .45) : 1);
  const r = a * b, k = D.malKey(a, b), tip = malTipp(a, b);
  const kand = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, r + 10, r - 10, r > 20 ? r + 2 : r + 1].filter(x => x > 0);
  if (Math.random() < .5) [a, b] = [b, a];
  if ((p.klasse > 2 || D.level > 5) && Math.random() < (D.level > 5 ? .35 : .2)) return num(k, `? · ${b} = ${r}`, a, [a + 1, a - 1, a + 2], { l: `${a} · ${b} = ${r}`, tip });
  return num(k, `${a} · ${b} = ?`, r, kand, { tip });
}
const paare = (A, B) => A.flatMap(a => B.map(b => [a, b]));
const bis = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Wortlisten -------------------------------------------------------------
const B = {};
B.artikel = { der: 'Hund Baum Ball Apfel Tisch Stuhl Vogel Fisch Mond Stern Löffel Schuh Garten Drache Zug Käse Berg Brief', die: 'Katze Blume Sonne Schule Tasche Lampe Maus Tür Banane Gabel Uhr Hand Straße Wolke Nase Insel Milch Brücke', das: 'Haus Kind Auto Buch Pferd Schiff Fenster Bett Brot Ei Kleid Messer Schwein Wasser Fahrrad Bild Dorf Blatt' };
B.artikel = Object.entries(B.artikel).flatMap(([a, w]) => w.split(' ').map(x => ({ k: 'art:' + x, s: 'Welcher Artikel passt?', t: '___ ' + x, a, o: ['der', 'die', 'das'].filter(y => y !== a), l: a + ' ' + x })));
const WA = { Nomen: 'Hund Schule Freund Garten Ball Regen Tisch Mutter', Verb: 'laufen singen malen schlafen lesen rufen schwimmen lachen', Adjektiv: 'schnell klein rot lustig kalt müde süß stark' };
B.wortart = Object.entries(WA).flatMap(([a, w]) => w.split(' ').map(x => ({ k: 'wa:' + x, s: 'Welche Wortart ist das?', t: x, a, o: Object.keys(WA).filter(y => y !== a), l: `»${x}« ist ein ${a}`, tip: { Nomen: 'Nomen haben einen Artikel: der, die, das', Verb: 'Verben sagen, was man tut', Adjektiv: 'Adjektive sagen, wie etwas ist' }[a] })));
const liste = (pre, s, t, zeilen, l, tip) => zeilen.trim().split('\n').map(z => { const [q, a, x, y, h] = z.split('|').map(e => e.trim()); return { k: pre + q + (pre === 'rs:' ? a : ''), s, t: t(q, a), a, o: [x, y], l: l(q, a), tip: h || tip }; });
B.mehrzahl = liste('mz:', 'Wie heißt die Mehrzahl?', q => `${q}, viele ___`, `
ein Haus|Häuser|Hauser|Häusern
ein Baum|Bäume|Baume|Beume
eine Maus|Mäuse|Mause|Meuse
ein Kind|Kinder|Kinds|Kinden
ein Ball|Bälle|Balle|Belle
ein Buch|Bücher|Bucher|Büche
ein Apfel|Äpfel|Apfels|Epfel
eine Blume|Blumen|Blume|Blümen
ein Auto|Autos|Auten|Autoer
ein Zahn|Zähne|Zahne|Zehne
eine Hand|Hände|Hande|Hende
ein Vogel|Vögel|Vogels|Vögeln
ein Schuh|Schuhe|Schuhen|Schühe
ein Blatt|Blätter|Blatter|Bletter
ein Fuß|Füße|Fuße|Füsse
ein Stern|Sterne|Sterner|Sterns
eine Nuss|Nüsse|Nusse|Nüße
ein Rad|Räder|Rader|Reder`, (q, a) => `${q}, viele ${a}`);
B.rs2 = liste('rs:', 'Was ist richtig geschrieben?', () => 'Finde das richtige Wort', `
|Fahrrad|Farrad|Fahrad|das Fahren + das Rad
|Schule|Schuhle|Shule
|Sonne|Sone|Sohne
|spielen|schpielen|spilen
|Stein|Schtein|Stain
|Katze|Kaze|Katse
|Wasser|Waser|Wassa
|Vater|Fater|Vatter
|Vogel|Fogel|Vogl
|Mutter|Muter|Mudder
|Freund|Froind|Freunt|viele Freunde, darum mit d
|Hund|Hunt|Huhnd|viele Hunde, darum mit d
|Bäume|Beume|Boime|von Baum
|Zahn|Zan|Zaan
|Uhr|Ur|Uhrr
|schwimmen|schwimen|schwimmn
|Brücke|Brüke|Brükke
|Jahr|Jar|Jaar
|Winter|Vinter|Winta
|kommen|komen|kohmen
|Tier|Tir|Tihr
|Fuß|Fus|Fuhs
|Berg|Berk|Bärg|viele Berge, darum mit g`, (q, a) => a);
B.luecke2 = liste('lk:', 'Was gehört in die Lücke?', q => q, `
L_be (❤)|ie|i|ih
F_sch|i|ie|ih
sp_len|ie|i|ih
K_nd|i|ie|ih
v_le Tiere|ie|i|ih
B_ne|ie|i|ih
W_nter|i|ie|ih
s_ben|ie|i|ih
Br_f|ie|i|ih
B_ld|i|ie|ih
So_e am Himmel|nn|n|hn
Te_er zum Essen|ll|l|hl
Ba_ zum Werfen|ll|l|hl
Hi_el|mm|m|hm
Hun_|d|t|dt|viele Hunde
Kor_|b|p|pp|viele Körbe
Zu_ auf Schienen|g|k|ck|viele Züge
Ro_|ck|k|kk
Ta_e|tz|z|ts
Ka_e|tz|z|ts`, (q, a) => q.replace('_', a).replace(' (❤)', ''));
B.luecke2.forEach(q => q.t = q.t.replace(' (❤)', ''));
B.reim = liste('re:', 'Was reimt sich?', q => q, `
Haus|Maus|Hose|Hund
Hose|Dose|Haus|Jacke
Tisch|Fisch|Stuhl|Teller
Hand|Sand|Hund|Finger
Baum|Traum|Blatt|Busch
Katze|Tatze|Kater|Hund
Kopf|Topf|Knopfloch|Haar
Sonne|Tonne|Sommer|Mond
Bein|Stein|Fuß|Bauch
Wald|bald|Baum|wild
lachen|machen|weinen|leise
singen|springen|Lied|sagen
Nase|Hase|Mund|Name
Kuchen|suchen|Torte|Küche`, (q, a) => `${q} – ${a}`);
B.gegen = liste('ge:', 'Was ist das Gegenteil?', q => q, `
heiß|kalt|warm|nass
groß|klein|dick|hoch
hell|dunkel|bunt|weiß
laut|leise|lustig|still­stehen
schnell|langsam|flott|müde
alt|jung|klein|groß
voll|leer|satt|schwer
nass|trocken|kalt|feucht
schwer|leicht|dick|stark
oben|unten|hinten|rechts
immer|nie|oft|heute
öffnen|schließen|klopfen|gehen
lachen|weinen|singen|kichern
Tag|Nacht|Morgen|Woche`, (q, a) => `${q} – ${a}`).map(q => ({ ...q, o: q.o.map(x => x === 'still­stehen' ? 'bunt' : x) }));
B.silben = 'Hund1 Maus1 Ball1 Tisch1 Ha-se Blu-me Ap-fel Gar-ten Schu-le Son-ne Ba-na-ne To-ma-te E-le-fant Kro-ko-dil Re-gen-bo-gen Scho-ko-la-de Ge-burts-tag Ta-schen-lam-pe Kin-der-gar-ten Ma-ri-en-kä-fer Pa-pa-gei Ro-si-ne'.split(' ').map(w => {
  const sil = w.replace('1', '').split('-'), n = sil.length, wort = sil.map((x, i) => i ? x : x).join('');
  return { k: 'si:' + wort, s: 'Wie viele Silben?', t: wort, a: String(n), o: n === 1 ? ['2', '3'] : [String(n - 1), String(n + 1)], l: sil.join(' - ') };
});
B.steigern = liste('st:', 'Steigere das Adjektiv!', q => q, `
gut, ___, am besten|besser|guter|güter
viel, ___, am meisten|mehr|vieler|mehrer
hoch, ___, am höchsten|höher|hocher|höcher
groß, größer, am ___|größten|großesten|größesten
nah, näher, am ___|nächsten|nahesten|nähsten
kalt, ___, am kältesten|kälter|kalter|kelter
jung, ___, am jüngsten|jünger|junger|jünglich
stark, ___, am stärksten|stärker|starker|sterker
warm, wärmer, am ___|wärmsten|warmsten|wermsten
gern, ___, am liebsten|lieber|gerner|gerniger
kurz, ___, am kürzesten|kürzer|kurzer|kürtzer
dunkel, ___, am dunkelsten|dunkler|dünkler|dunkeler`, (q, a) => q.replace('___', a));
B.praet = liste('pt:', 'Präteritum (1. Vergangenheit)', q => `${q} → gestern ___`, `
ich gehe|ich ging|ich gehte|ich gang
ich laufe|ich lief|ich laufte|ich lauf
ich esse|ich aß|ich esste|ich ass­te
ich sehe|ich sah|ich sehte|ich sahte
ich schwimme|ich schwamm|ich schwimmte|ich schwomm
ich singe|ich sang|ich singte|ich sung
ich fliege|ich flog|ich fliegte|ich flug
ich schreibe|ich schrieb|ich schreibte|ich schrib
ich trinke|ich trank|ich trinkte|ich trunk
ich finde|ich fand|ich findete|ich fund
ich gebe|ich gab|ich gebte|ich gabte
ich komme|ich kam|ich kommte|ich kamm
ich nehme|ich nahm|ich nehmte|ich nam
ich lese|ich las|ich leste|ich laste
ich schlafe|ich schlief|ich schlafte|ich schlif
ich rufe|ich rief|ich rufte|ich rif
ich helfe|ich half|ich helfte|ich holf
ich werfe|ich warf|ich werfte|ich worf
ich fahre|ich fuhr|ich fahrte|ich fur
ich trage|ich trug|ich tragte|ich trugte
ich denke|ich dachte|ich denkte|ich dankte
ich bringe|ich brachte|ich bringte|ich brang
ich bleibe|ich blieb|ich bleibte|ich blib
ich ziehe|ich zog|ich ziehte|ich zieg`, (q, a) => `${q} → ${a}`).map(q => ({ ...q, o: q.o.map(x => x.replace('\u00ad', '')) }));
B.perf = liste('pf:', 'Perfekt (2. Vergangenheit)', q => `${q} → ich ___`, `
ich gehe|bin gegangen|habe gegangen|bin gegeht
ich schreibe|habe geschrieben|habe geschreibt|bin geschrieben
ich trinke|habe getrunken|habe getrinkt|bin getrunken
ich laufe|bin gelaufen|bin gelauft|habe geläuft
ich esse|habe gegessen|habe geesst|bin gegessen
ich bleibe|bin geblieben|habe geblieben|bin gebleibt
ich denke|habe gedacht|habe gedenkt|bin gedacht
ich singe|habe gesungen|habe gesingt|bin gesungen
ich helfe|habe geholfen|habe gehelft|bin geholfen
ich springe|bin gesprungen|bin gespringt|habe gespringt
ich finde|habe gefunden|habe gefindet|bin gefunden
ich nehme|habe genommen|habe genehmt|bin genommen`, (q, a) => `${q} → ich ${a}`);
const marke = (pre, s, alle, zeilen, tip) => zeilen.trim().split('\n').map(z => { const [t, a, nah] = z.split('|').map(e => e.trim()); return { k: pre + t, s, t, a, alle: nah ? nah.split(',') : alle.filter(x => x !== a), l: `${t} → ${a}`, tip: tip[a] }; });
B.zeit = marke('zt:', 'Welche Zeitform ist das?', ['Präsens', 'Präteritum', 'Perfekt', 'Futur'], `
Er lacht laut.|Präsens
Wir spielen Fußball.|Präsens
Der Vogel fliegt davon.|Präsens
Sie schrieb einen Brief.|Präteritum
Wir gingen nach Hause.|Präteritum
Der Hund bellte laut.|Präteritum
Ich las ein Buch.|Präteritum
Er hat gelacht.|Perfekt
Wir sind gelaufen.|Perfekt
Du hast ein Bild gemalt.|Perfekt
Sie ist nach Rom gefahren.|Perfekt
Ich werde dich besuchen.|Futur
Es wird morgen regnen.|Futur
Wir werden gewinnen.|Futur`, { Präsens: 'Es passiert jetzt', Präteritum: '1. Vergangenheit, ein Wort: lachte, ging', Perfekt: 'haben oder sein + gelacht, gelaufen', Futur: 'werden + Grundform' });
B.fall = marke('fa:', 'In welchem Fall steht das Markierte?', ['Nominativ', 'Genitiv', 'Dativ', 'Akkusativ'], `
«Der Hund» bellt laut.|Nominativ
«Die Kinder» spielen im Garten.|Nominativ
Heute kommt «mein Onkel».|Nominativ
Am Abend singt «die Amsel».|Nominativ
«Der Drache» fliegt hoch.|Nominativ
Das Rad «meines Bruders» ist neu.|Genitiv
Das Dach «des Hauses» ist rot.|Genitiv
Der Duft «der Blume» ist süß.|Genitiv
Das Auto «der Lehrerin» ist blau.|Genitiv
Die Höhle «des Drachen» ist tief.|Genitiv
Ich helfe «meiner Mutter».|Dativ
Der Ball gehört «dem Jungen».|Dativ
Tim dankt «seinem Freund».|Dativ
Wir geben «den Tieren» Futter.|Dativ
Das Buch gefällt «der Schülerin».|Dativ
Ich sehe «den Vogel».|Akkusativ
Mama kauft «einen Kuchen».|Akkusativ
Der Hund jagt «den Ball».|Akkusativ
Lisa malt «ein Bild».|Akkusativ
Wir besuchen «unseren Opa».|Akkusativ`, { Nominativ: 'Frage: Wer oder was?', Genitiv: 'Frage: Wessen?', Dativ: 'Frage: Wem?', Akkusativ: 'Frage: Wen oder was?' });
B.glied = marke('sg:', 'Welches Satzglied ist markiert?', ['Subjekt', 'Prädikat', 'Objekt', 'Ortsangabe', 'Zeitangabe'], `
«Die Katze» schläft auf dem Sofa.|Subjekt
Morgen backt «Oma» einen Kuchen.|Subjekt
Im Wald leben «viele Tiere».|Subjekt
Paul «wirft» den Ball.|Prädikat
Die Kinder «singen» ein Lied.|Prädikat
Am Montag «schreiben» wir eine Probe.|Prädikat
Anna füttert «das Pferd».|Objekt
Der Lehrer lobt «die Klasse».|Objekt
Ich schenke «meinem Opa» ein Buch.|Objekt
Wir spielen «im Garten».|Ortsangabe
«Auf dem Dach» sitzt ein Vogel.|Ortsangabe
Das Buch liegt «unter dem Bett».|Ortsangabe
«Am Nachmittag» gehen wir baden.|Zeitangabe
Ich stehe «um sieben Uhr» auf.|Zeitangabe
Wir fahren «im Sommer» ans Meer.|Zeitangabe`, { Subjekt: 'Frage: Wer oder was tut etwas?', Prädikat: 'Frage: Was tut jemand?', Objekt: 'Frage: Wem? Wen oder was?', Ortsangabe: 'Frage: Wo? Wohin? Woher?', Zeitangabe: 'Frage: Wann? Wie lange?' });
B.wortart4 = marke('w4:', 'Welche Wortart ist markiert?', ['Nomen', 'Verb', 'Adjektiv', 'Pronomen', 'Präposition', 'Konjunktion'], `
«Wir» gehen ins Kino.|Pronomen
Hast du «ihn» gesehen?|Pronomen
Morgen kommt «sie» zu mir.|Pronomen
Die Katze sitzt «unter» dem Tisch.|Präposition
Er geht «ohne» Jacke hinaus.|Präposition
Das Bild hängt «über» dem Sofa.|Präposition
Ich bleibe hier, «weil» es regnet.|Konjunktion
Anna «und» Tim lachen.|Konjunktion
Ich komme, «wenn» ich fertig bin.|Konjunktion
Der «mutige» Ritter kämpft.|Adjektiv
Das Wasser ist «eiskalt».|Adjektiv
Die «Freiheit» ist wichtig.|Nomen
Beim «Spielen» vergesse ich die Zeit.|Nomen
Seine «Angst» war groß.|Nomen
Der Zug «fährt» pünktlich ab.|Verb
Gestern «regnete» es.|Verb`, { Nomen: 'Nomen schreibt man groß; auch beim Spielen!', Verb: 'Verben kann man in andere Zeiten setzen', Adjektiv: 'Adjektive sagen, wie etwas ist', Pronomen: 'Pronomen ersetzen ein Nomen', Präposition: 'Präpositionen zeigen Ort, Zeit oder Art: unter, ohne, nach', Konjunktion: 'Konjunktionen verbinden Wörter oder Sätze' });
B.dass = liste('ds:', 'das oder dass?', q => q, `
Ich glaube, ___ es regnet.|dass|das|des
Das Haus, ___ dort steht, ist alt.|das|dass|des
Ich hoffe, ___ du kommst.|dass|das|des
___ Pferd galoppiert.|Das|Dass|Des
Schön, ___ du da bist!|dass|das|des
Das Lied, ___ wir singen, ist toll.|das|dass|des
Sie weiß, ___ er recht hat.|dass|das|des
Das Kind, ___ lacht, heißt Mia.|das|dass|des
Ich finde ___ Buch spannend.|das|dass|des
Er sagt, ___ er müde ist.|dass|das|des
Das Eis, ___ ich esse, schmilzt.|das|dass|des
Es freut mich, ___ wir spielen.|dass|das|des`, (q, a) => q.replace('___', a), 'Passt »dieses« oder »welches«? Dann das mit einem s');
B.slaut = liste('sl:', 's, ss oder ß?', q => q, `
Stra_e|ß|ss|s
Flu_|ss|ß|s
Fu_ball|ß|ss|s
Nu_|ss|ß|s
Glä_er|s|ss|ß
hei_ (Sommer)|ß|ss|s
Schlo_|ss|ß|s
grü_en|ß|ss|s
Ga_t|s|ss|ß
mü_en|ss|ß|s
Spa_|ß|ss|s
Me_er|ss|ß|s
Prei_|s|ss|ß
flei_ig|ß|ss|s
Schlü_el|ss|ß|s
drau_en|ß|ss|s
Ki_en zum Schlafen|ss|ß|s
Gra_|s|ss|ß`, (q, a) => q.replace('_', a), 'Nach kurzem Vokal ss, nach langem Vokal ß');
B.rs4 = liste('rs:', 'Was ist richtig geschrieben?', () => 'Finde das richtige Wort', `
|Fahrradklingel|Farradklingel|Fahrradglingel
|vielleicht|fieleicht|vieleicht
|ziemlich|zimlich|ziehmlich
|nämlich|nähmlich|nemlich|von Name, ohne h
|plötzlich|plözlich|plötslich
|Verkehr|Ferkehr|Verker
|Maschine|Maschiene|Mascheine
|Gewitter|Gewiter|Gewidder
|spazieren|spatzieren|spaziren
|Erlebnis|Erlebniss|Erlepnis
|Entfernung|Endfernung|Entvernung
|endlich|entlich|ändlich|von Ende
|Bibliothek|Bibliotek|Biblioteck
|Rhythmus|Rythmus|Rhytmus
|Verletzung|Verlezung|Ferletzung
|Paket|Packet|Pakett
|Gefahr|Gefar|Gevahr
|abends|Abends|abents
|ein bisschen|ein bißchen|ein Bischen
|Temperatur|Temparatur|Temperratur
|Geheimnis|Geheimniss|Geheimnißs
|Nummer|Numer|Nuhmer
|überqueren|überkweren|überqeren
|Schmetterling|Schmeterling|Schmätterling`, (q, a) => a);

const bank = n => (p) => {
  const q = gewichtet(p, B[n], x => x.k);
  return q.alle ? { ...q, o: mix(q.alle).slice(0, 2) } : { ...q };
};
const sach = (k, s, r, kand, l) => ({ k, s: 'Sachaufgabe', t: s, a: f(r), o: falsch(r, kand, 1).map(f), l, lang: 1 });
const uhr = (h, m) => `${h}:${String(m).padStart(2, '0')} Uhr`;

// Themen: k = Klassen, in denen das Thema angeboten wird; d = ab Werk an
D.THEMEN = [
  { id: 'mal', f: 'Mathe', n: 'Kleines 1 · 1', b: '7 · 8 = ?', k: [2, 3, 4], d: [2, 3, 4], g: p => mal(p, paare(p.reihen.length ? p.reihen : bis(1, 10), bis(1, 10))) },
  { id: 'geteilt', f: 'Mathe', n: 'Geteilt', b: '42 : 6 = ?', k: [2, 3, 4], d: [3], g: p => { const a = pick(p.reihen.length ? p.reihen : bis(2, 10)), [x, y] = gewichtet(p, paare([a], bis(1, 10)), e => 'd:' + e[0] * e[1] + ':' + e[0]); return num('d:' + x * y + ':' + x, `${x * y} : ${x} = ?`, y, [y + 1, y - 1, y + 2, y - 2].filter(e => e > 0), { tip: `Denn ${y} · ${x} = ${x * y}` }); } },
  { id: 'pm100', f: 'Mathe', n: 'Plus und Minus bis 100', b: '47 + 26 = ?', k: [2, 3], d: [2], g: () => { let a, b; if (R(2)) { a = Z(12, 78); b = Z(5, 99 - a); return num('pm', `${a} + ${b} = ?`, a + b, [a + b + 10, a + b - 10, a + b + 1, a + b - 1]); } a = Z(25, 99); b = Z(5, a - 4); return num('pm', `${a} − ${b} = ?`, a - b, [a - b + 10, a - b - 10, a - b + 2, a - b - 1]); } },
  { id: 'uhr', f: 'Mathe', n: 'Uhrzeit', b: 'halb acht = ?', k: [2, 3], d: [], g: () => { const h = Z(1, 11), W = ' ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf'.split(' ').slice(1), w = i => i === 1 ? 'eins' : W[i - 1]; const [t, r, x] = pick([[`halb ${w(h + 1)}`, [h, 30], [h + 1, 30]], [`Viertel nach ${w(h)}`, [h, 15], [h, 45]], [`Viertel vor ${w(h + 1)}`, [h, 45], [h + 1, 45]], [`zehn nach ${w(h)}`, [h, 10], [h, 50]], [`zehn vor ${w(h + 1)}`, [h, 50], [h + 1, 50]]]); return { k: 'uhr:' + t, s: 'Wie spät ist es?', t, a: uhr(...r), o: [uhr(...x), uhr(r[0], r[1] === 30 ? 15 : 30)], l: `${t} = ${uhr(...r)}` }; } },
  { id: 'sach2', f: 'Mathe', n: 'Sachaufgaben leicht', b: '4 Körbe mit je 6 Eiern', k: [2, 3], d: [], g: () => { const a = Z(2, 9), b = Z(2, 9), r = a * b; if (R(3) === 0) { const x = Z(20, 60), y = Z(5, 18); return sach('sa', `Du hast ${x} Kristalle und gibst ${y} ab. Wie viele bleiben?`, x - y, [x - y + 10, x + y, x - y - 1], `${x} − ${y} = ${x - y}`); } const [o, e] = pick([['Körbe', 'Äpfel'], ['Nester', 'Eier'], ['Kisten', 'Bälle'], ['Truhen', 'Münzen']]); const d = { Äpfel: 'Äpfeln', Eier: 'Eiern', Bälle: 'Bällen', Münzen: 'Münzen' }[e]; return sach('sa', `${a} ${o} mit je ${b} ${d}. Wie viele ${e} sind es?`, r, [a + b, r + b, r - a, r + a], `${a} · ${b} = ${r}`); } },
  { id: 'gross', f: 'Mathe', n: 'Großes 1 · 1', b: '14 · 7 = ?', k: [3, 4], d: [4], g: p => mal(p, paare(bis(11, 20), bis(2, 10))) },
  { id: 'profi', f: 'Mathe', n: 'Großes 1 · 1 für Profis', b: '13 · 16 = ?', k: [4], d: [], g: p => { const [a, b] = gewichtet(p, paare(bis(11, 20), bis(11, 20)), x => D.malKey(...x)), r = a * b; return num(D.malKey(a, b), `${a} · ${b} = ?`, r, [r + 10, r - 10, a * (b + 1), (a - 1) * b, r + 20], { tip: `${a} · 10 + ${a} · ${b - 10} = ${a * 10} + ${a * (b - 10)}` }); } },
  { id: 'zehner', f: 'Mathe', n: 'Mal mit Nullen', b: '60 · 70 = ?', k: [3, 4], d: [4], g: () => { const a = Z(2, 9), b = Z(2, 9), [x, y] = pick([[10, 1], [10, 10], [100, 1], [100, 10], [1000, 1]]), r = a * b * x * y; return num('zn', `${f(a * x)} · ${f(b * y)} = ?`, r, [r * 10, r / 10, (a + 1) * b * x * y], { tip: `${a} · ${b} = ${a * b}, dann die Nullen dran` }); } },
  { id: 'rest', f: 'Mathe', n: 'Geteilt mit Rest', b: '45 : 7 = ?', k: [3, 4], d: [4], g: () => { const b = Z(3, 9), q = Z(2, 10), r = Z(1, b - 1), T = (a, c) => `${a} R ${c}`; return { k: 'rest', s: '', t: `${b * q + r} : ${b} = ?`, a: T(q, r), o: mix([T(q, r === b - 1 ? r - 1 : r + 1), T(q + 1, r), T(q - 1, r)]).slice(0, 2), l: `${b * q + r} : ${b} = ${T(q, r)}`, tip: `${q} · ${b} = ${b * q}, es bleiben ${r}` }; } },
  { id: 'pmgross', f: 'Mathe', n: 'Plus und Minus mit großen Zahlen', b: '45 000 + 8 000', k: [4], d: [], g: () => { const e = pick([10, 100, 1000, 10000]), a = Z(12, 99), b = Z(3, 60); if (R(2)) { const r = (a + b) * e; return num('pg', `${f(a * e)} + ${f(b * e)} = ?`, r, [r + 10 * e, r - 10 * e, r + e, r - e]); } const A = a + b, r = a * e; return num('pg', `${f(A * e)} − ${f(b * e)} = ?`, r, [r + 10 * e, r - 10 * e, r + e, r - e]); } },
  { id: 'runden', f: 'Mathe', n: 'Runden', b: '3 482 auf Hunderter', k: [4], d: [], g: () => { const [e, n] = pick([[10, 'Zehner'], [100, 'Hunderter'], [1000, 'Tausender']]), a = Z(e * 2, e * 90), r = Math.round(a / e) * e, u = Math.floor(a / e) * e; return num('ru', f(a), r, [r === u ? u + e : u, r + e, r - e], { s: `Runde auf ${n}!`, l: `${f(a)} ≈ ${f(r)}`, tip: 'Bei 0 bis 4 abrunden, ab 5 aufrunden' }); } },
  { id: 'einheit', f: 'Mathe', n: 'Längen, Gewichte, Zeit', b: '3 km = ? m', k: [3, 4], d: [], g: () => { const [a, b, x] = pick([['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['kg', 'g', 1000], ['t', 'kg', 1000], ['l', 'ml', 1000], ['h', 'min', 60], ['min', 's', 60], ['€', 'ct', 100]]), n = Z(2, 9), r = n * x; return num('eh:' + a, `${n} ${a} = ? ${b}`, r, x === 60 ? [n * 100, r + 60, r - 10] : [r * 10, r / 10, r * 100], { tip: `1 ${a} = ${f(x)} ${b}` }); } },
  { id: 'sach4', f: 'Mathe', n: 'Sachaufgaben schwer', b: '12 Karten zu je 8 €', k: [4], d: [], g: () => pick([
    () => { const a = Z(11, 19), b = Z(3, 9), r = a * b; return sach('s4', `${a} Karten kosten je ${b} €. Wie viel Euro zusammen?`, r, [r + 10, r - b, a + b, r + b], `${a} · ${b} € = ${r} €`); },
    () => { const b = Z(4, 9), q = Z(6, 15), r = b * q; return sach('s4', `${r} Kinder bilden ${b} gleich große Gruppen. Wie viele je Gruppe?`, q, [q + 1, q - 1, q + 2], `${r} : ${b} = ${q}`); },
    () => { const b = Z(3, 8), p = Z(4, 9), g = b * p + Z(2, 5) * 5; return sach('s4', `Du hast ${g} € und kaufst ${b} Bücher zu je ${p} €. Wie viel Euro bleiben?`, g - b * p, [b * p, g - b * p + 5, g - p], `${g} − ${b} · ${p} = ${g - b * p}`); },
    () => { const v = Z(6, 12) * 10, h = Z(2, 5); return sach('s4', `Ein Zug fährt ${v} km in einer Stunde. Wie viele km in ${h} Stunden?`, v * h, [v * h + v, v * h - 10, v + h], `${h} · ${v} km = ${v * h} km`); }])() },
  { id: 'artikel', f: 'Deutsch', n: 'der, die, das', b: '___ Hund', k: [2], d: [], g: bank('artikel') },
  { id: 'wortart', f: 'Deutsch', n: 'Nomen, Verb, Adjektiv', b: 'laufen ist ein …', k: [2, 3], d: [2], g: bank('wortart') },
  { id: 'mehrzahl', f: 'Deutsch', n: 'Mehrzahl', b: 'ein Baum, viele …', k: [2, 3], d: [], g: bank('mehrzahl') },
  { id: 'rs2', f: 'Deutsch', n: 'Richtig schreiben', b: 'Fahrrad oder Farrad?', k: [2, 3], d: [2, 3], g: bank('rs2') },
  { id: 'luecke2', f: 'Deutsch', n: 'Buchstaben-Lücken', b: 'sp_len', k: [2, 3], d: [], g: bank('luecke2') },
  { id: 'silben', f: 'Deutsch', n: 'Silben zählen', b: 'Ba-na-ne', k: [2], d: [], g: bank('silben') },
  { id: 'reim', f: 'Deutsch', n: 'Reimwörter', b: 'Haus – Maus', k: [2], d: [], g: bank('reim') },
  { id: 'gegen', f: 'Deutsch', n: 'Gegenteile', b: 'heiß – kalt', k: [2], d: [], g: bank('gegen') },
  { id: 'steigern', f: 'Deutsch', n: 'Adjektive steigern', b: 'gut, besser, am …', k: [3, 4], d: [], g: bank('steigern') },
  { id: 'praet', f: 'Deutsch', n: 'Präteritum und Perfekt', b: 'ich gehe → ich ging', k: [3, 4], d: [4], g: p => bank(R(3) ? 'praet' : 'perf')(p) },
  { id: 'zeit', f: 'Deutsch', n: 'Zeitformen erkennen', b: 'Er hat gelacht.', k: [4], d: [], g: bank('zeit') },
  { id: 'fall', f: 'Deutsch', n: 'Die vier Fälle', b: 'Wem? Dativ', k: [4], d: [4], g: bank('fall') },
  { id: 'glied', f: 'Deutsch', n: 'Satzglieder', b: 'Subjekt, Prädikat …', k: [4], d: [], g: bank('glied') },
  { id: 'wortart4', f: 'Deutsch', n: 'Alle Wortarten', b: 'unter = Präposition', k: [4], d: [], g: bank('wortart4') },
  { id: 'dass', f: 'Deutsch', n: 'das oder dass', b: 'Ich hoffe, dass …', k: [3, 4], d: [], g: bank('dass') },
  { id: 'slaut', f: 'Deutsch', n: 's, ss oder ß', b: 'Stra_e', k: [3, 4], d: [], g: bank('slaut') },
  { id: 'rs4', f: 'Deutsch', n: 'Schwierige Wörter', b: 'vielleicht, Maschine', k: [4], d: [4], g: bank('rs4') },
];
D.themen = p => D.THEMEN.filter(t => t.k.includes(p.klasse));

// Warteschlange: falsch Beantwortetes kommt nach drei anderen Aufgaben wieder
D.nochmal = [];
D.frage = (p, nur) => {
  D.nochmal.forEach(x => x.in--);
  const i = nur ? -1 : D.nochmal.findIndex(x => x.in <= 0);
  let q;
  if (i >= 0) q = D.nochmal.splice(i, 1)[0].q;
  else {
    let th = D.themen(p).filter(t => (nur || p.themen).includes(t.id));
    if (!th.length) th = [D.THEMEN[0]];
    const t = pick(th);
    for (let n = 0; n < 8; n++) { q = t.g(p); if (q.t !== D.letzte) break; }
    q.th = t.id;
  }
  D.letzte = q.t;
  D.zuletzt.push(q.k); if (D.zuletzt.length > 6) D.zuletzt.shift();
  q.w = mix([q.a, ...q.o]);
  q.r = q.w.indexOf(q.a);
  q.lang = q.lang || D.THEMEN.find(t => t.id === q.th).f === 'Deutsch';
  return q;
};
D.antwort = (p, q, i) => {
  const ok = i === q.r, s = p.stat[q.th] ||= [0, 0];
  s[ok ? 0 : 1]++;
  const m = p.facts[q.k] ||= [0, 0, 1];
  m[ok ? 0 : 1]++; m[2] = ok ? Math.min(5, m[2] + 1) : 0;
  if (!ok) D.nochmal.push({ q: { ...q }, in: 4 });
  return ok;
};
}
