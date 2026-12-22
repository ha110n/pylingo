# Pylingo

En webbapp där man lär sig Python med korta lektioner, på svenska.

## Starta

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Öppna sedan http://localhost:8123. Första kodövningen hämtar Python (Pyodide) från nätet, så internet behövs.

## Filer

- `data/lessons.json`: allt kursinnehåll. Här lägger du till lektioner.
- `js/app.js`: startsidan, övningarna och lektionsflödet.
- `js/progress.js`: poäng, dagar i rad och klara lektioner, sparat i webbläsaren.
- `js/runner.js` och `js/py-worker.js`: kör elevens kod i webbläsaren, med stopp efter 5 sekunder.
- `py/harness.py`: kör och rättar koden och förklarar fel på svenska.
- `tests/check_lessons.py`: kontrollerar att alla facit stämmer.

Kör testet när du har ändrat lektionerna:

```bash
python3 tests/check_lessons.py
```

## Övningstyper

`info` (förklaring), `choice` (flerval), `output` (vad skrivs ut?), `fill` (fyll i `___`), `order` (ordna rader) och `code` (skriv kod). En kodövning rättas med `stdout`, `tests` eller båda.
