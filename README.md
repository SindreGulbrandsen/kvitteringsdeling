# Kvitteringsdeling

En liten nettside for å dele en handlekvittering mellom to personer.

Kvitteringer leses og lagres bare i nettleseren på egen telefon. Siden har ingen server, database, sporing eller innlogging, og sikkerhetsreglene i `index.html` hindrer den i å laste eller hente noe fra andre nettsteder.

Legg aldri kvitteringer eller sikkerhetskopier i dette repoet.

Bilder leses på telefonen med [Tesseract.js](https://github.com/naptha/tesseract.js) og norsk språkfil fra [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast) (Apache 2.0). Filene ligger i `ocr/`.
