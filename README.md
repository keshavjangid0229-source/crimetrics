# CRIMETRICS

**India · Reported crime · 2001–2024**

[Dashboard guide](#dashboard-guide) · [Methodology](METHODOLOGY.md) · [Architecture](ARCHITECTURE.md) · [Contribute](CONTRIBUTING.md)

Crimetrics explores how recorded crime varies across Indian states and years using interactive maps, population-adjusted rates and historical model evaluation.

> **Status** · Tested locally. The project code and research inputs are private. A hosted dashboard is not yet available.

## Start with a question

**Does the state with more recorded cases also have a higher rate per resident?**

1. Select a year in **Geography** and compare two states.
2. Check their recorded totals in **State statistics**.
3. Switch to **Population rates** and see whether the order changes.
4. Check **Data quality** for differences in coverage.

The [worked example](METHODOLOGY.md#counts-and-rates) shows how a region can have more cases and a lower rate.

## Dashboard guide

| View | Question it helps answer |
| --- | --- |
| Overview | What stands out in the selected period? |
| National trends | How have reported totals changed? |
| Geography | Where are higher counts recorded? |
| State statistics | How do two states compare? |
| Crime categories | Which categories account for the total? |
| Population rates | How does population size affect the comparison? |
| Data quality | What gaps affect interpretation? |
| Model evaluation | How far were estimates from historical observations? |
| Methodology | How are the measures defined? |

## Architecture

~~~mermaid
flowchart LR
    A[Next.js dashboard] --> B[Server-side proxy]
    B --> C[FastAPI service]
    C --> D[DuckDB and Parquet]
    C --> E[M03 Drift evaluation]
~~~

**Interface** · TypeScript, MapLibre and ECharts  
**Analytics** · Python, FastAPI and DuckDB

## Local validation

| Check | Result |
| --- | --- |
| Backend tests | 238 passed |
| Original API routes | 38 checked |
| Frontend | Type checking, lint and production build passed |

## Responsible use

Reported crime depends on reporting practices, coverage and classification. A map colour cannot establish personal risk or predict an incident. Read the [interpretation notes](METHODOLOGY.md) before comparing regions.
