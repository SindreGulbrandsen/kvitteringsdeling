# Kvitteringsdeling

En liten nettside for å dele en handlekvittering mellom to personer.

Kvitteringer leses og lagres i nettleseren på egen telefon. Siden har ingen sporing eller innlogging.

Deling mellom to telefoner er valgfritt. Da krypteres kvitteringene på telefonen (AES-GCM) før de lagres i Firestore. Nøkkelen ligger bare i delelenken, etter `#`, og sendes aldri til serveren. Alle som har lenken, kan lese og endre oversikten. Tilgangsreglene ligger i `firestore.rules`.

Varsler er valgfritt og krever deling. Varselet forsegles på telefonen som sender det, og sendes videre av en liten tjeneste (`varsel/`) som verken har nøkler, lagrer noe eller kan lese innholdet. Er `RELE` i `index.html` tom, er varsler av.

Sikkerhetsreglene i `index.html` hindrer siden i å kontakte andre enn seg selv, denne ene databasen og varseltjenesten.

Legg aldri kvitteringer eller sikkerhetskopier i dette repoet.

Bilder leses på telefonen med [Tesseract.js](https://github.com/naptha/tesseract.js) og norsk språkfil fra [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast) (Apache 2.0). Filene ligger i `ocr/`.

QR-koder leses på telefonen med [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0). Filene ligger i `qr/`. Kamerabildet lagres ikke og sendes ikke noe sted.

Alt som legges i `main`, publiseres automatisk. Det krever at `oppsett.sh` er kjørt én gang i Cloud Shell.
