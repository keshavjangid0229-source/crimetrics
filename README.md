![Crimetrics](docs/banner.svg)

# Crimetrics · Interactive demo

[Open live demo](https://crimetrics.vercel.app) · [Explore the map](https://crimetrics.vercel.app/dashboard/geography) · [API documentation](ARCHITECTURE.md#api-boundary)

Explore trends, rates and regional differences in a crime analytics dashboard. **All demo records and model scores are synthetic.** No account is required. No private API is contacted.

![Next.js](https://img.shields.io/badge/Next.js-16-151515) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6) [![Checks](https://github.com/keshavjangid0229-source/crimetrics/actions/workflows/ci.yml/badge.svg)](https://github.com/keshavjangid0229-source/crimetrics/actions/workflows/ci.yml)

![Overview with synthetic annual totals](docs/screenshots/overview.png)

## Try it

- Compare annual totals and population-adjusted rates across 36 Indian states and union territories.
- [Open the interactive India map](https://crimetrics.vercel.app/dashboard/geography), choose a year and hover to preview totals. Click or tap a state to zoom into its main cities and areas. Pick a city marker or search for Shahdara in Delhi. Compare the local breakdown with the state total. Colour represents volume of records, not individual risk.
- [Replay M03 Drift](https://crimetrics.vercel.app/dashboard/models) on simulated annual totals. Select 2019–2023 to compare the estimate, sample count and error. Each estimate uses the last available count plus the average yearly change since 2001.

[![Interactive India map showing simulated case counts and a state breakdown](docs/screenshots/geography.png)](https://crimetrics.vercel.app/dashboard/geography)

[![Delhi and Shahdara simulated case comparison](docs/screenshots/shahdara.png)](https://crimetrics.vercel.app/dashboard/geography)

[Mobile view](docs/screenshots/mobile.png) · [Model view](docs/screenshots/models.png) · [Architecture](ARCHITECTURE.md) · [Licensing](docs/LICENSING.md)

The map shows up to six featured places per state or territory. Search covers 7,682 selected cities, towns and localities. Names and coordinates © [GeoNames](https://www.geonames.org/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Filtered, deduplicated and matched to state boundaries. Coverage is partial. Simulated local counts add up to the displayed state totals and do not measure real crime or risk.

Map boundaries © [DataMeet India community](https://projects.datameet.org/maps/states/) via [geoBoundaries gbOpen](https://www.geoboundaries.org/api/current/gbOpen/IND/ADM1/), [CC BY 2.5 IN](https://creativecommons.org/licenses/by/2.5/in/). Simplified geometry, rounded coordinates and normalized names. Fixed boundaries illustrate all years. Title artwork uses SpaceX © MedRida 2022. Third-party materials are excluded from MIT.

## Source guide

Pages live in src/app, charts and maps in src/components, and the synthetic generator in src/lib/sample.ts. See tests for route checks.

## Run locally

Use Node.js 22 and npm. No environment variables or database are needed.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:3000. Run the checks with npm run lint, node --test tests/routes.test.mjs and npm run build. To deploy the demo, import this repository on Vercel using the Next.js preset and root directory. Leave credentials unset.

~~~mermaid
flowchart LR
  A[Local sample generator] --> B[React Query]
  B --> C[Next.js dashboard]
  C --> D[ECharts]
  C --> E[MapLibre]
~~~

The research edition uses a separately authenticated API. [Service readiness](https://crimetrics-backend.onrender.com/ready) reports availability only. Its data, backend and historical model are private. [Sign in to view original M03 results](https://crimetrics-frontend.vercel.app/dashboard/models). The private backend reproduces each national estimate from the saved model and checks it against the Colab evaluation. No future or city-level predictions are made. Upcoming work includes keyboard map controls and expanded accessibility tests.

**Keshav Jangid · 2026** · The [MIT License](LICENSE) applies only to Keshav Jangid's original frontend code. Third-party dependencies, external datasets, research data, third-party assets and AI models retain their respective licenses. Backend code is excluded.
