# Cogni

Gedächtnistraining als Web-App im iOS-Stil (Liquid Glass, HIG, Hell und Dunkel). Ohne Build-Schritt und ohne Abhängigkeiten.

## Kinder

Drei Themen, dasselbe Spiel: Das Kind sagt laut, was es sieht, ein Erwachsener tippt.

| Thema | Umfang | Kategorien |
| --- | --- | --- |
| Autos | 86 Marken | Auf der Straße, Weit gereist, Traumautos, Für Profis, Exoten |
| Das Alphabet | 59 Buchstaben | ABC der Reihe nach, große, kleine, Umlaute und ß |
| Zahlen | 0 bis 100 | Zählen bis 20, 0 bis 10, 11 bis 20, Zehner, 21 bis 99 |

| Knopf | Wirkung |
| --- | --- |
| Richtig | grün, Ton, Lob und Name, dann die nächste Karte |
| Nächste | sofort weiter; die Karte kommt am Schluss der Strecke wieder |
| Auflösen | zeigt und spricht die Antwort, danach „Richtig“ oder „Nächste“ |

Jede Kategorie enthält alle ihre Karten, dazu gibt es je Thema eine Gesamtstrecke. Eine Strecke endet, wenn alles gewusst wurde.
Der Stand bleibt gespeichert, man kann jederzeit aufhören und weitermachen.

## Starten

    npm start   # http://localhost:8080
    npm test

## Aufbau

- `js/kinder/topics/` – die Themen; `topic.js` beschreibt, was ein Thema braucht
- `js/kinder/round.js` (Strecke und Wiedervorlage), `js/kinder/play.js` (Spielbildschirm)
- `js/core/` – Töne, Stimme, Speicher; für weitere Übungen wiederverwendbar

Neue Marke: Logo nach `assets/logos/`, Zeile in `topics/autos.js`. Neues Thema: Datei in `topics/`, Bild in `art.js`, Eintrag in `main.js`.

## Schrift und Logos

Buchstaben und Zahlen: Andika von SIL, eine Schrift für Leseanfänger (OFL).

Dateien aus `@cardog-icons/core`, `car-brand-logos`, `car-makes-icons` (alle MIT) und `simple-icons` (CC0),
teils zugeschnitten, eingefärbt oder nachgezeichnet (siehe `licenses/`).
Die Logos sind Marken ihrer Inhaber. Vor einer Veröffentlichung, etwa im App Store, die Markennutzung klären.
