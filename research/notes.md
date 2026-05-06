# Research-anteckningar — verifiering av artikel 9-fonder hos Swedbank

**Datum:** 2026-05-05
**Metod:** WebFetch + WebSearch i huvudsessionen.

## Verifierade artikel 9-fonder (confirmed)

### 1. Swedbank Robur Global Impact A
- ISIN: SE0011167899
- Källa SFDR-citat: <https://swedbankrobur.fondlista.se/sv/1/details/SE0011167899>
- Citat: *"Fonden har hållbara investeringar som mål och är en så kallad artikel 9-fond i enlighet Sustainable Finance Disclosure Regulation (SFDR-regelverket)."*
- Avkastning per 2026-04-30 (kumulativ): 1y 21.91 %, 3y 31.57 %, 5y 53.68 %
- Avgift: 0.77 % (förvaltning 0.70 %)
- Risk: 4/7
- KID: <https://internetbank.swedbank.se/ConditionsEarchive/download?bankid=1111&id=WEBDOC-PRODE109224192>
- Bolagets sida: <https://www.swedbankrobur.se/fonder-och-kurser/swedbank-robur-global-impact.html>

### 2. Swedbank Robur Climate Impact A
- ISIN: SE0015948963
- Källa: <https://swedbankrobur.fondlista.se/sv/1/details/SE0015948963>
- Citat: *"Artikel 9-fond i enlighet Sustainable Finance Disclosure Regulation (SFDR-regelverket)"*
- Avkastning per 2026-04-02 (kumulativ): 1y 27.13 %, 3y 27.53 %, 5y saknas
- Avgift: 0.81 %, Risk: 4/7
- Inception: 2021-09-16 (kort historik, <5 år)
- KID: <https://internetbank.swedbank.se/ConditionsEarchive/download?bankid=1111&id=WEBDOC-PRODE93535696>

### 3. Swedbank Robur Climate Bond A
- ISIN: SE0020539385
- Källa: <https://swedbankrobur.fondlista.se/en/1/details/SE0020539385>
- Citat: *"Article 9 fund according to Sustainable Finance Disclosure Regulation"*
- Avkastning: 1y 1.07 %, 3y/5y saknas
- Avgift: 0.41 % (förvaltning 0.30 %), Risk: 2/7
- Inception: 2023-09-07 (kort historik)

### 4. Swedbank Robur Climate Bond High Yield A
- ISIN: SE0010598367
- Källa: <https://swedbankrobur.fondlista.se/en/1/details/SE0010598367>
- Citat: *"Article 9 fund according to Sustainable Finance Disclosure Regulation"*
- Avkastning (kumulativ): 1y 3.74 %, 3y 21.53 %, 5y 16.52 %
- Avgift: 1.14 % (förvaltning 0.80 %), Risk: 2/7
- Inception: 2018-01-15

### 5. Swedbank Humanfond
- ISIN: SE0000708950
- Källa SFDR-citat: <https://www.swedbank.se/privat/spara-och-placera/fonder/hallbarhet-i-fonder/humanfond.html>
- Citat: *"Fonden klassas som mörkgrön enligt EU:s regelverk SFDR."*
- Avkastning: 1y 19.62 % (källa: <https://swedbankrobur.fondlista.se/fund/F0GBR04KCE/swedbank-humanfond?lang=sv>)
- Avgift: 0.03 % total (0.00 % förvaltning), Risk: 4/7
- Unik feature: 2 % av sparbeloppet skänks årligen till en ideell organisation som spararen väljer.
- 3y/5y-avkastning saknas i hämtad data — verifieras separat.

## Diskvalificerade efter verifiering

### Swedbank Robur Access Edge Global A — UTESLUTEN
- ISIN: SE0014429353
- Var initialt med som "candidate" eftersom Cision-pressrelease beskrev Access Edge-serien som "Paris Aligned" och en sökträff antydde art.9.
- **Verifierad mot fondsidan 2026-05-05:** klassad som **SFDR artikel 8**, inte artikel 9.
  Källa: <https://swedbankrobur.fondlista.se/sv/1/details/SE0014429353>
- Slutsats: "Paris Aligned" + 50 % lägre koldioxidavtryck räcker inte för art.9.
  Fonden främjar miljömässiga egenskaper (art.8) men har inte hållbara investeringar
  som *mål* (vilket art.9 kräver).
- Borttagen ur datasetet eftersom urvalet är art.9, inte art.8.

### Tidigare också uteslutna
- Transition Global / Transition Energy — sökresultat indikerar artikel 8.

## Avgränsningar och noteringar

- **Återgivna avkastningssiffror är kumulativa** enligt fondlista.se, inte annualiserade. Det
  påverkar tolkningen — en fond med 5y kumulativt 77 % har ungefär 12 %/år, inte 77 %/år.
- **Värderingsdatum** framgår explicit för Global Impact (2026-04-30) och Climate Impact
  (2026-04-02). För övriga Robur-fonder framgår exakt datum inte alltid på fondsidan;
  hämtningsdatum 2026-05-05 används som fallback.
- **Köpbarhet hos Swedbank** är verifierad genom att fonderna finns på Swedbank Roburs
  fondlista (Robur är Swedbank-ägt) och/eller på swedbank.se direkt. Dessa fonder är
  tillgängliga via spara.swedbank.se.
- **Externa fondbolag (icke-Robur):** sökningar gav inga konkreta artikel 9-fonder från
  andra bolag som verifierat finns i Swedbanks utbud per 2026-05-05. Nästa steg vore att
  scanna spara.swedbank.se/app/fondlista/fonder med filter på SFDR-klassning, men sidan
  är JavaScript-renderad och svår att skrapa utan headless browser.
- **Transition Global / Transition Energy:** sökresultat indikerar att dessa är
  klassade artikel 8 (ej artikel 9) — utesluts därför från listan.

## Källor som använts

- <https://swedbankrobur.fondlista.se/>
- <https://www.swedbankrobur.se/>
- <https://www.swedbank.se/privat/spara-och-placera/fonder/hallbarhet-i-fonder.html>
- <https://news.cision.com/swedbank/>

## Sektion "Vad fonderna finansierar" — Fas 7 (2026-05-06)

Lade till `data/projects.json` med 5 konkreta mottagare:

### Spår 1 — Investeringar (publika holdings)

**Iberdrola SA** (spanskt energi, vind/sol/vatten)
- Topp-2 i Global Impact A: **3.32 %** per 2026-04-30
- Topp-5 i Climate Impact A: **3.43 %** per 2026-04-30
- Källa: <https://swedbankrobur.fondlista.se/sv/1/details/SE0011167899>
- Org-länk: <https://www.iberdrola.com/>

**Delta Electronics Inc** (taiwanesisk effektelektronik, EV-laddning, sol-inverters)
- Topp-4 i Global Impact A: **3.02 %** per 2026-04-30
- Topp-2 i Climate Impact A: **3.79 %** per 2026-04-30
- Källa: <https://swedbankrobur.fondlista.se/sv/1/details/SE0015948963>
- Org-länk: <https://www.deltaww.com/>

**Scatec ASA** (norsk solkraftsutvecklare)
- Topp-innehav i Climate Bond High Yield A: **1.82 %** per 2026-04-30 (företagsobligation)
- Källa: <https://swedbankrobur.fondlista.se/en/1/details/SE0010598367>
- Org-länk: <https://scatec.com/>
- Notering: 60.19 % av fondens innehav klassas som hållbara obligationer enligt
  fondsidan, men exakt vilka enskilda obligationer / use-of-proceeds-projekt som
  Scatec-positionen finansierar är inte nedbrutet — det skulle kräva direkt-
  läsning av Scatecs Green Bond Reports.

### Spår 3 — Humanfond-donationer

**Naturskyddsföreningen** och **Barncancerfonden** valda som representativa
exempel ur de 76 anslutna organisationerna.
- Direkt-länkar verifierade 2026-05-06 mot
  <https://www.swedbank.se/privat/spara-och-placera/fonder/hallbarhet-i-fonder/humanfond/anslutna-organisationer.html>
  - <https://www.naturskyddsforeningen.se/>
  - <https://www.barncancerfonden.se/>
- Belopp **per organisation är inte publikt nedbrutet** — totalt utdelat på
  Hjärtedagen 14 februari 2026: **ca 54 miljoner kr** mellan alla 76
  organisationer, fördelningen styrs av spararnas egna val.
- Källa total: <https://www.swedbank-aktiellt.se/2026/februari/vara_sparare_skanker_54_miljoner_kr_till_valgorenhet.csp>

### Vad som *inte* fanns att verifiera

- **Greenpeace, WWF** — inte i Humanfondens 76-listan per 2026-05-06.
- **Per-bolag SEK-belopp** för fondernas innehav är inte publikt på Roburs
  fondsidor — bara portföljvikt i procent. För absoluta belopp skulle man
  behöva fondvärde × vikt, vilket finns på fondsidan men inte hämtades.
- **Specifikt grön-obligations-projekt** (t.ex. "vindpark X i Marocko som
  Scatec-obligationen finansierar"): kräver Scatec Green Bond Report-PDF,
  inte tillgängligt utan direkt PDF-läsning.

## Nästa steg

- [ ] Verifiera Access Edge Global A:s SFDR-status mot KID/prospekt.
- [ ] Lägg till 3y/5y-avkastning för Humanfond när källa hittats.
- [ ] Söka externa fondbolag (Storebrand, Handelsbanken, BGF, Nordea) som har art.9 i Swedbanks utbud.
- [ ] När minst 10 fonder finns: överväg automatisk uppdatering via cron.
