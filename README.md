# Dracheninsel

Ein 3D-Lernspiel für die 2. bis 4. Klasse. Kinder ziehen einen Drachen groß, bauen schwebende Inseln mit eigener Burg aus und üben dabei Einmaleins, weitere Rechenaufgaben und Deutsch.

- **Drachenflug, Kanonenbucht, Himmelsturm:** drei Spiele mit je 30 Leveln
- **Kristallhöhle:** Einmaleins lernen, Reihe für Reihe von der 2er- bis zur 20er-Reihe: anschauen, üben, selbst rechnen
- **Mein Drache:** acht Drachenarten in sechs Farben
- **Probe üben:** 10 Aufgaben zu einem Thema, ohne Zeitdruck
- **Für Eltern:** Lernstand, Themen, Spieltempo und Pausen-Erinnerung

## Im Internet spielen (GitHub Pages)

1. Mit einem kostenlosen GitHub-Konto muss das Projekt öffentlich sein: **Settings → General → Danger Zone → Change repository visibility**.
2. **Settings → Pages**: bei *Source* „Deploy from a branch“, dann Branch `main` und Ordner `/ (root)` wählen und speichern.
3. Nach ein paar Minuten steht dort die Adresse des Spiels.

Auf dem Handy die Adresse öffnen und „Zum Home-Bildschirm“ wählen. Nach dem ersten Start läuft das Spiel auch ohne Internet.

## Auf dem eigenen Computer starten

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen.

## Daten

Name und Spielstand bleiben im Browser des jeweiligen Geräts. Das Spiel lädt nichts von fremden Servern und schickt nichts ab.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/fragen.js` | alle Aufgaben und Wortlisten |
| `js/modelle.js` | Drache, Natur, Dinge für die Insel |
| `js/welten.js` | Länder, Burg, Gegner und Bosse |
| `js/spiele.js` | Insel und die drei Spiele |
| `js/hoehle.js` | Kristallhöhle (Einmaleins lernen) |
| `js/app.js` | Oberfläche, Ton, Spielstand |
| `sw.js` | Offline-Betrieb |

Verwendet [three.js](https://threejs.org) (MIT) und die Schrift Baloo 2 (SIL Open Font License); die Lizenztexte liegen in `lib/` und `schrift/`.
