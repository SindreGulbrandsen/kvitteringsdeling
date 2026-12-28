# Kvitteringsdeling

En liten nettside for å dele en handlekvittering mellom to personer.

Kvitteringer leses og lagres i nettleseren på egen telefon. Siden har ingen sporing eller innlogging.

Deling mellom to telefoner er valgfritt. Da krypteres kvitteringene på telefonen (AES-GCM) før de lagres i Firestore. Nøkkelen ligger bare i delelenken, etter `#`, og sendes aldri til serveren. Alle som har lenken, kan lese og endre oversikten. Tilgangsreglene ligger i `firestore.rules`.

Sikkerhetsreglene i `index.html` hindrer siden i å kontakte andre enn seg selv og denne ene databasen.

Legg aldri kvitteringer eller sikkerhetskopier i dette repoet.

Bilder leses på telefonen med [Tesseract.js](https://github.com/naptha/tesseract.js) og norsk språkfil fra [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast) (Apache 2.0). Filene ligger i `ocr/`.
