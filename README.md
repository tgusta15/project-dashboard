# DR3 Project Analysis Dashboard

Interaktiv webbapplikation för att analysera och visualisera projektdata med fokus på
Design Review 3 (DR3)-aktiviteter. Applikationen är byggd med **Vite + React + TypeScript**
och läser data från en CSV-fil.

## Funktioner

### ⏱ Förseningsanalys
- Välj vilken `ACTIVITY_NAME` (t.ex. `DR3 (TP)`) som ska analyseras.
- Ange en egen **styrtid** (målddatum) och jämför den mot varje aktivitets planerade
  `ACTIVITY_FINISH_DATE`.
- Färgkodning: 🟢 I tid, 🟡 Varning (upp till 3 dagar efter styrtid), 🔴 Försenad.
- Statistik: antal aktiviteter före/efter styrtid, genomsnittlig avvikelse samt
  största/minsta avvikelse i dagar.
- Diagram som visar avvikelsen per aktivitet, samt en detaljerad tabell.

### 📊 ART Distribution
- Cirkeldiagram (pie chart) över fördelningen av aktiviteter per ART
  (`ACTIVITY_SOLUTION_ART`).
- Stapeldiagram som rankar ARTs från flest till minst aktiviteter.
- Detaljerad, sorterbar tabell med antal aktiviteter, procentuell andel, tidigaste
  startdatum och senaste finishdatum per ART.
- Klicka på "Visa detaljer" för att se alla aktiviteter under en specifik ART.

### 🔗 Predecessor/Successor Network
- Interaktiv nätverksvisualisering (byggd med React Flow) av beroenden mellan
  aktiviteter, baserad på `ACTIVITY_PM_DA_S_MSP_PREDECESSORS` och
  `ACTIVITY_PM_DA_S_MSP_SUCCESSORS`.
- Kritisk väg-analys: hittar den längsta beroendekedjan och markerar den i grafen
  (röd, animerad kant) samt listar den i en egen sektion.
- Filtrera grafen på ART eller på minsta antal beroenden.
- Statistik: antal startpunkter (utan predecessors), antal slutpunkter (utan
  successors), genomsnittligt antal beroenden per aktivitet samt topplistor över
  aktiviteter med flest predecessors/successors.

## Kom igång

### Krav
- Node.js 18+ och npm

### Installation

```bash
npm install
```

### Utveckling

```bash
npm run dev
```

Öppna sedan `http://localhost:5173` i webbläsaren. Applikationen laddar automatiskt
in `public/sample-data/sample-activities.csv` som exempeldata.

### Bygg för produktion

```bash
npm run build
npm run preview
```

Byggresultatet hamnar i `dist/` och kan deployas direkt till t.ex. Vercel eller
Netlify (statisk site, ingen server krävs).

### Lint

```bash
npm run lint
```

## Använda dashboarden

1. Applikationen laddar automatiskt exempeldatan vid start.
2. Klicka på **"Ladda upp CSV"** i headern för att ladda din egen CSV-fil med samma
   kolumnformat (se nedan).
3. Justera filter/styrtid i respektive sektion för att utforska datan.
4. Använd **"Exportera Excel/CSV"** för att ladda ner den inlästa datan som CSV
   (kan öppnas direkt i Excel), eller **"Exportera PDF"** för att skriva ut/spara
   dashboarden som PDF via webbläsarens utskriftsfunktion.
5. Klicka på månen/solen-ikonen för att växla mellan ljust och mörkt läge.

## Förväntat CSV-format

CSV-filen ska vara semikolon- eller kommaseparerad med rubrikrad, och innehålla
(åtminstone) följande kolumner:

```
PLAN_ID;PLAN_NAME;ACTIVITY_ID;ACTIVITY_NAME;ACTIVITY_COMMENT;
ACTIVITY_HIERARCHICAL_CODE;ACTIVITY_PROGRESS_STATUS;ACTIVITY_PROGRAM;
ACTIVITY_SOLUTION_ART;ACTIVITY_PLATFORM;ACTIVITY_PRODUCT;ACTIVITY_LEVEL;
ACTIVITY_START_DATE;ACTIVITY_FINISH_DATE;ACTIVITY_TASK_TYPE;ACTIVITY_WBS_TYPE;
ACTIVITY_DURATION;ACTIVITY_TAGS;ACTIVITY_PM_DA_IS_A_MILESTONE;
ACTIVITY_PM_DA_S_MSP_PREDECESSORS;ACTIVITY_PM_DA_S_MSP_SUCCESSORS;
ACTIVITY_PM_DA_S_LINE_ID;TASK_ID;LAST_UPDATED_DATE
```

Datum förväntas i formatet `yyyy-MM-dd HH:mm:ss.SSS` (t.ex. `2026-04-14 00:00:00.000`),
men vanliga ISO-datum stöds också som fallback. Predecessor/successor-fälten
innehåller kommaseparerade värden på formen `<LINE_ID><TYP>`, t.ex. `37FS,39FS`, där
`LINE_ID` matchar en annan rads `ACTIVITY_PM_DA_S_LINE_ID`.

En exempelfil med 75 genererade aktiviteter (baserad på ett DR3-projekt med flera
ARTs) finns i [`public/sample-data/sample-activities.csv`](public/sample-data/sample-activities.csv).

## Tech stack

| Kategori          | Val                                  |
| ----------------- | ------------------------------------- |
| Ramverk            | React 19 + TypeScript + Vite          |
| Diagram            | Recharts (pie/bar)                    |
| Nätverksgraf       | React Flow                            |
| CSV-parsing        | PapaParse                             |
| Datumhantering     | date-fns                              |
| State management   | Zustand                               |
| Datatransformation | lodash / inbyggda utils               |
| Export             | Egen CSV-export + webbläsarens print-till-PDF |

## Projektstruktur

```
src/
  components/        React-komponenter (Header, CsvUpload, DelayAnalysis,
                      ArtDistribution, DependencyNetwork)
  store/              Zustand-store för global state (data, dark mode, laddning)
  types/              TypeScript-typer (Activity, DependencyRef)
  utils/              CSV-parsing, datumhantering, beroendegraf, export
public/
  sample-data/        Exempel-CSV
```

## Deployment

Applikationen är en ren statisk site efter `npm run build` (output i `dist/`) och
kan deployas direkt till Vercel, Netlify eller vilken statisk hosting som helst.

- **Vercel**: Importera repot, bygg-kommando `npm run build`, output-katalog `dist`.
- **Netlify**: Bygg-kommando `npm run build`, publish-katalog `dist`.
