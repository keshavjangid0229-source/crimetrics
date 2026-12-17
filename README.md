![Crimetrics](docs/banner.svg)

# Crimetrics · Interactive demo

[Open live demo](https://crimetrics.vercel.app) · [Explore the map](https://crimetrics.vercel.app/dashboard/geography) · [API documentation](ARCHITECTURE.md#api-boundary)

Explore trends, rates and regional differences in a crime analytics dashboard. **All demo records, model scores and regions are synthetic.** No account is required. No private API is contacted.

![Next.js](https://img.shields.io/badge/Next.js-16-151515) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6) [![Checks](https://github.com/keshavjangid0229-source/crimetrics/actions/workflows/ci.yml/badge.svg)](https://github.com/keshavjangid0229-source/crimetrics/actions/workflows/ci.yml)

![Overview with synthetic annual totals](docs/screenshots/overview.png)

## Try it

- Compare annual totals and population-adjusted rates across nine fictional regions.
- Choose a year and select a red tile to see the category breakdown. Colour represents volume of records, not individual risk.
- Explore illustrative model errors and export sample tables as CSV.

![Interactive grid of synthetic regions](docs/screenshots/geography.png)

[Mobile view](docs/screenshots/mobile.png) · [Model view](docs/screenshots/models.png) · [Architecture](ARCHITECTURE.md) · [Licensing](docs/LICENSING.md)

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

The research edition uses a separately authenticated API. [Service readiness](https://crimetrics-backend.onrender.com/ready) reports availability only. Its data, backend and historical model are private. This demo demonstrates the interface only. Upcoming work includes keyboard map controls and expanded accessibility tests.

**Keshav Jangid · 2026** · The [MIT License](LICENSE) applies only to Keshav Jangid's original frontend code. Third-party dependencies, external datasets, research data, third-party assets and AI models retain their respective licenses. Backend code is excluded.
