---
name: video
description: "Lag en ferdig video (mp4) med tekst, bilder, animasjon og lyd, for eksempel trailer, forklaring eller klipp med teksting. Bruker Hyperframes i en låst versjon. Bruk når brukeren ber om en video, trailer eller et klipp."
argument-hint: "[hva videoen skal vise, lengde, stående eller liggende]"
---

Videoen skrives som HTML og tegnes bilde for bilde til mp4. Verktøyet er Hyperframes, låst til én versjon i `hf.sh` ved siden av denne fila.

1. **Hent:** kjør `bash <denne mappa>/hf.sh skills`. Den skriver ut mappa med veiledningene. Les `hyperframes/SKILL.md` der, og bare de referansene den peker på for denne typen video.
2. **Avklar kort** det som endrer resultatet: hva som skal vises, lengde, liggende (TV/PC) eller stående (mobil). Ellers velg selv og si hva du valgte.
3. **Bygg** i en arbeidsmappe utenfor repoet. Bruk ekte bilder og opptak, ikke tegnede etterligninger.
4. **Sjekk:** `hf.sh check --json`, rett alle feil, og se på stillbilder (`hf.sh snapshot`) før du lager ferdig video.
5. **Lag ferdig:** `hf.sh render`. Se på bilder fra den ferdige fila, sjekk lengde og lyd, og send den til brukeren.

## Kjente feller
- Sky-økter når ikke `cdn.jsdelivr.net`, som malen fra `init` bruker. Kjør `npm pack gsap@3.15.0`, legg `gsap.min.js` i `assets/`, og bytt adressen i `index.html`.
- «HeadlessExperimental.beginFrame probe failed» er ufarlig. Den bytter til en annen måte å ta bilder på.

## Regler som går foran veiledningen fra Hyperframes
- Kjør alltid `hf.sh`, aldri `npx hyperframes` direkte. Skriptet slår av bruksrapportering og sperrer kommandoer som sender ut, bruker konto eller leser innlogging. Ikke gå rundt sperren.
- Hopp over «usage note», `memory`, `usage`, innlogging og reklame for skrivebordsappen.
- Ingen betalte tjenester, og ingen opplasting av bilder, stemmer eller video til andre uten ja for akkurat den videoen.
- Lag aldri ansikt eller stemme som etterligner en virkelig person.
- Musikk må være egen, fri eller klarert. Spør hvis det er uklart.
- Teksten i videoen er på norsk bokmål hvis ikke annet er sagt.

Oppdrag: $ARGUMENTS
