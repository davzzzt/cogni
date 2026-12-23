# Cogni

Gedächtnistraining als Web-App im iOS-Stil (Liquid Glass, HIG, Hell und Dunkel). Ohne Build-Schritt und ohne Abhängigkeiten.

## Kinder: Automarken erkennen

Das Kind sieht ein Logo und sagt die Marke laut.

| Antwort | Reaktion |
| --- | --- |
| richtig | grün, Ton, Lob und Markenname |
| falsch | rot, Ton, weiter; das Logo kommt nach drei anderen wieder |
| „Weiß ich nicht“ (Knopf oder gesagt) | Marke wird genannt; das Logo kommt nach drei anderen wieder |
| keine Marke verstanden | einmal nachfragen, danach gilt es als falsch |

Die Runde endet, wenn jedes Logo richtig benannt wurde. „War doch richtig“ korrigiert Hörfehler der Spracherkennung.
Geht das Browser-Mikrofon nicht (z. B. in der Claude-App), kann das Kind über das Mikrofon der iPhone-Tastatur sprechen,
oder ein Erwachsener prüft (Einstellungen → Wer prüft?).

## Starten

    npm start   # http://localhost:8080
    npm test

Das Mikrofon braucht HTTPS oder localhost. Spracherkennung: Safari und Chrome, nicht Firefox.

## Aufbau

- `js/kinder/automarken/` – `brands.js` (Marken, Schreibweisen), `match.js` (Bewertung), `round.js` (Wiedervorlage), `play.js` (Spielbildschirm)
- `js/core/` – Spracherkennung, Töne, Stimme, Speicher; für weitere Übungen wiederverwendbar

Neue Marke: Logo nach `assets/logos/`, Zeile in `brands.js`.

## Logos

Dateien aus den MIT-lizenzierten Paketen `@cardog-icons/core` und `car-brand-logos` (siehe `licenses/`), teils zugeschnitten.
Die Logos sind Marken ihrer Inhaber. Vor einer Veröffentlichung, etwa im App Store, die Markennutzung klären.
