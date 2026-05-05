# Roadmap — Mörkgröna fonder hos Swedbank

Mål: en liten, snabb, statisk webapp som visar de mest framgångsrika SFDR
artikel 9-fonderna ("mörkgröna") som går att köpa via Swedbank, rangordnade
efter historisk avkastning, med tydlig källredovisning per datapunkt.

Status: 2026-05-05, MVP under uppbyggnad.

---

## Fas 1 — Research och datainsamling

**Mål:** En verifierad lista med ≥10 kandidater till "mörkgröna" fonder som är
köpbara via Swedbank.

Källor i prioritetsordning:
1. **Swedbank Robur** (`swedbankrobur.se`) — fondbolagets egna fondsidor anger
   både SFDR-klassning och faktablad. Robur har störst utbud av artikel 9 hos
   Swedbank.
2. **spara.swedbank.se / swedbank.se/.../fonder.html** — verifierar
   *köpbarhet* via Swedbank för varje fond. Många fonder är JS-renderade, så
   vi använder fondbolagets sida primärt och Swedbanks sida för
   tillgänglighetsverifiering.
3. **Morningstar (`morningstar.se`)** — neutrala avkastningssiffror,
   risknivåer och avgift (KIID/PRIIPS). Där tillgängligt.
4. **Fondmarknaden / Avanza / Pensionsmyndigheten** — kompletterande
   datapunkter när en av ovan saknas.
5. **Faktablad (KID/KIID PDF)** — sista verifiering på avgift, risknivå och
   SFDR-statement.

Kandidater att kontrollera (start-set, ej accepterade utan ny verifiering):
- Swedbank Robur Global Impact A
- Swedbank Robur Humanfond
- Swedbank Robur Climate Impact A
- Swedbank Robur Climate Bond A
- Swedbank Robur Climate Bond High Yield A

Sök även:
- Andra Robur-fonder med "Impact", "Climate", "Sustainable", "Transition"
- Externa fondbolag som är artikel 9 *och* finns i Swedbanks utbud (t.ex.
  Handelsbanken Hållbar Energi, Storebrand Global Solutions, BGF Sustainable
  Energy etc. — verifieras case-by-case).

Output: arbetslista i `research/notes.md` med URL per påstående.

## Fas 2 — Datamodell och verifiering

Datafil: `data/funds.json`. Varje fond:

```jsonc
{
  "name": "string",                      // Fondens officiella namn
  "isin": "string|null",
  "company": "string",                   // Fondbolag
  "type": "Aktiefond|Räntefond|Blandfond|Övrigt",
  "sfdrArticle": 9 | 8 | null,
  "sfdrConfidence": "confirmed|candidate", // confirmed = direkt källa till art.9
  "darkGreenReason": "string",           // varför mörkgrön
  "ethicalReason": "string",             // varför etisk
  "return5y": number|null,               // % årlig snittavkastning, eller total — fält "returnBasis" anger
  "return3y": number|null,
  "return1y": number|null,
  "returnBasis": "annualized|cumulative",
  "returnAsOf": "YYYY-MM-DD",
  "fee": number|null,                    // årlig avgift i %
  "risk": number|null,                   // 1-7 SRRI/SRI
  "links": {
    "swedbank": "url|null",
    "company": "url|null",
    "kid": "url|null"
  },
  "sources": {                           // URL per kritisk datapunkt
    "sfdr": "url",
    "returns": "url",
    "fee": "url",
    "risk": "url",
    "swedbankAvailability": "url"
  },
  "fetchedAt": "YYYY-MM-DD",
  "notes": "string|null"                 // osäkerhet, saknad data, varningar
}
```

Verifieringsregler:
- `sfdrArticle: 9` + `sfdrConfidence: "confirmed"` kräver direkt citat eller
  länk till fondbolagets sida/KID som säger artikel 9. Annars `"candidate"`.
- Ranking-fält (5y/3y/1y) kräver källa i `sources.returns`.
- En fond utan verifierad Swedbank-länk *kan* visas men flaggas i `notes`.

## Fas 3 — MVP-design

Stack: vanilla HTML + CSS + JS (ingen build-step). Hostas på GitHub Pages.

Skäl: snabbast till live, inga dependencies att underhålla, JSON kan
uppdateras direkt.

UI-principer:
- Mörk bakgrund (#0d1117-ish), ljus text, dämpad grön accent (#3fb950)
- Header med titel + kort förklaring
- Disclaimer-banner: "Historisk avkastning är ingen garanti..."
- Filter-rad: fondtyp, fondbolag, max avgift, max risk, min 5y-avkastning
- Sortering: 5y / 3y / 1y / avgift / risk / namn
- Sektioner i ordning: Aktiefonder, Räntefonder, Kort historik
- Per fond ett kort med:
  - Namn + fondbolag + ISIN
  - SFDR-badge (grön = confirmed art.9, gul = candidate)
  - Avkastningstabell (5y/3y/1y)
  - Avgift, risk
  - "Mörkgrön för att…" och "Etisk för att…"
  - Källor som klickbara chips (varje datapunkt)
  - Knappar: "Hos Swedbank", "Fondbolagets sida", "Faktablad"
- "Datum hämtat" syns på varje fond.

## Fas 4 — Implementation

Filer som skapas:

```
roadmap.md
README.md
.gitignore
index.html
styles.css
app.js
data/funds.json
research/notes.md
```

Implementationssteg:
1. `index.html` — semantiskt skelett, header/main/footer, filter-bar,
   sektioner.
2. `styles.css` — dark theme, grid/cards, badges, ansvarsfullt med grönt.
3. `app.js` — fetch JSON, render, filter, sort. Vanilla, inga libs.
4. `data/funds.json` — initial verifierad dataset (start: 5–10 fonder, väx
   efterhand).
5. `README.md` — vad sidan är, hur urvalet gjorts, hur datan hämtas, hur
   man lägger till/ändrar fonder, live-länk.

## Fas 5 — Publicering / live

1. `git init` i `Swedbank fonder/`
2. Commit
3. `gh repo create gitjoda71/swedbank-morkgrona-fonder --public --source=. --push`
4. Aktivera GitHub Pages från `main` branch, root.
5. Verifiera live-URL.
6. Uppdatera README med live-länk.

## Fas 6 — Förbättringar och möjlig automatisering

Ej blockande för MVP. Kandidater:
- Automatisk hämtning av Robur-faktablad via deras katalog (om stabil).
- Morningstar-skrapning av avkastning (kontroversiellt, ToS — utvärdera).
- Cron/GitHub Action som öppnar PR vid förändringar.
- Filter "endast confirmed art.9".
- "Senast verifierad"-badge per fond, varna om >90 dagar gammal.
- Stöd för export (CSV).

## Risker och osäkerheter

| Risk | Hantering |
|---|---|
| Swedbanks fondsida är JS-renderad → svårt att skrapa | Använd fondbolagets sida + KID som primär källa, Swedbank för köpbarhet |
| Avkastningssiffror skiljer sig mellan källor (cum vs annualized, SEK vs EUR, datum) | Lagra `returnBasis` + `returnAsOf` + källa per fond, jämför inte fonder med olika basis okommenterat |
| SFDR-omklassificering: en fond kan ha *varit* art.9 men nedgraderats till art.8 | Kräv färsk källa (≤6 mån); flagga annars som "candidate" |
| "Etisk" är subjektivt | Definiera operativt: explicit hållbarhetsmål + exkluderingar (vapen, fossila, kontroversiella) ELLER tydlig social/klimat-inriktning |
| Andra fondbolags fonder kanske inte är köpbara hos Swedbank | Verifiera *varje* mot spara.swedbank.se eller markera tydligt om okänt |
| Hallucination | Aldrig skriva en siffra utan källa. Saknad data = `null` + `notes` |

## Definition of Done (MVP)

- [ ] `roadmap.md` finns
- [ ] `data/funds.json` har minst 5 fullt verifierade fonder med källor per kritisk datapunkt
- [ ] Webappen renderar listan, filtrerar, sorterar
- [ ] Aktie- och räntefonder visas separat
- [ ] Disclaimer syns
- [ ] Källor är klickbara chips
- [ ] Confirmed art.9 vs candidate är visuellt åtskilda
- [ ] Sidan körs lokalt utan fel
- [ ] Repot finns på GitHub som publikt
- [ ] GitHub Pages live, URL i README
- [ ] README förklarar urval, datakällor och hur man uppdaterar
