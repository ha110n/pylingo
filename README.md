# Pylingo

En webbapp där man lär sig Python med korta lektioner, på svenska.

## Starta

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Öppna sedan http://localhost:8123. Första kodövningen hämtar Python (Pyodide) från nätet, så internet behövs.

## Filer

- `data/lessons.json`: Grunden, som alla gör först i tur och ordning.
- `data/paths.json`: stigarna som öppnas efter Grunden.
- `js/app.js`: startsidan, övningarna och lektionsflödet.
- `js/map.js`: världskartan och vägen genom varje stig.
- `js/art.js`: all grafik, ritad för Pylingo som SVG. En ny stig behöver en byggnad här och en plats i `PLACES` i `js/map.js`.
- `js/progress.js`: poäng, dagar i rad och klara lektioner, sparat i webbläsaren.
- `js/runner.js` och `js/py-worker.js`: kör elevens kod i webbläsaren, med stopp efter 5 sekunder.
- `py/harness.py`: kör och rättar koden och förklarar fel på svenska.
- `tests/check_lessons.py`: kontrollerar att alla facit stämmer.

Kör testet när du har ändrat lektionerna:

```bash
python3 tests/check_lessons.py
```

## Stigar

Varje stig har ett `id` och en lista med nivåer. Nivåerna får id efter plats, till exempel `while-3`. `requires` säger vilka nivåer på andra stigar som måste vara klara först, till exempel `["bool-2"]`. En stig med `opensAt` är avancerad och öppnas när så många nivåer är klara på basstigarna. Lägg nya nivåer sist, eftersom sparade framsteg bygger på platsen.

## Övningstyper

`info` (förklaring), `choice` (flerval), `output` (vad skrivs ut?), `fill` (fyll i `___`), `order` (ordna rader) och `code` (skriv kod). En kodövning rättas med `stdout`, `tests` eller båda.
