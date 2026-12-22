# Hämosan Website

Neue Website der HÄMOSAN Life Science Services® GmbH, Neudorf 41, 8262 Ilz.
Claim: **Qualität mit Haltung.**

## Seiten

| Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite mit den vier Bereichen und „Über uns“ |
| `life-science.html` | Life Science: Reinraum, HÄMOSAFE®, HÄMOZERT, Team |
| `it.html` | Hämosan IT: Software-Studio, KI-Agenten, Kassen, Kellerbuch, Support |
| `training.html` | Management-Training |
| `gaeste.html` | Gäste & Räume im Geigenhof |
| `marken.html` | Markenentwicklung: Logo, Pride-Varianten, CI-Vorschlag |
| `karriere.html` | Karriere: Ein Hafen für Talente, Initiativbewerbung |
| `impressum.html`, `datenschutz.html`, `agb.html` | Rechtliches |

## Technik

Statisches HTML, CSS und JavaScript, ohne Build-Schritt. Schriften (Plus Jakarta Sans, Fraunces) und alle Bilder liegen lokal unter `assets/`.

Lokal ansehen:

```
python -m http.server 4321
```

Dann http://localhost:4321 öffnen.

Unten links gibt es einen Umschalter für die Logo-Varianten (Alt, Alt Pride, Neu, Pride). Standard ist das bisherige Logo, im Juni die Pride-Variante.

## Offene Punkte vor dem Livegang

- Impressum: FN und UID laut Creditreform/FirmenABC eingetragen; Firmenbuchgericht und Gewerbebehörde aus dem Standort abgeleitet, bitte bestätigen.
- Canonical-Links zeigen auf heleneprenner.github.io; beim Umzug auf die echte Domain anpassen und 301-Weiterleitungen der alten URLs einrichten.
- Datenschutzerklärung rechtlich prüfen lassen (derzeit Entwurf).
- Preise und Termine für Trainings und IT-Leistungen bestätigen.
- Markenentwicklung (`marken.html`) ist ein Vorschlag zur Diskussion.
