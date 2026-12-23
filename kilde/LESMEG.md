# Kildekode

Sikkerhetskopi av det spillene bygges fra. Mappene utenfor `kilde/` er det ferdige spillet.

- `game.js`, `nett.js`, `index.html`, `mobil.html`: Brøytekrigen
- `nissebrak/`: Nissebråk (`core.js` grafikk og musikk, `spill*.js` minispillene, `nb.js` rammen rundt)
- `bygg.sh <mappe>`: bygger alt til `nett/`. Mappen må ha `three.min.js`, `peerjs.min.js` og `qrcode.js` (ligger i `lib/`)
- `tester/`: automatiske tester med Playwright. Stiene øverst i filene må tilpasses maskinen
