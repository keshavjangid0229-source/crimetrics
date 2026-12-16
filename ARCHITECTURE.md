# Architecture and setup

[Back to Crimetrics](README.md)

| Component | Responsibility | Planned host |
| --- | --- | --- |
| Next.js frontend | Charts, maps and tables | Vercel Hobby |
| Server-side proxy | Authenticate requests and validate routes | Vercel |
| FastAPI service | Historical aggregates and evaluation results | Render Free |
| DuckDB and Parquet | Read-only queries | Private backend storage |

## Setup for authorized maintainers

Running the dashboard requires access to both private source repositories and approved research inputs.

1. Create a Python 3.11 virtual environment in the backend checkout. Run **python -m pip install -r requirements.txt**.
2. Follow the private environment template. Configure approved data access and server credentials in a secret manager. Start **python serve.py** and confirm readiness.
3. In the frontend checkout run **npm ci**. Configure the trusted backend origin and authentication settings on the server.
4. Run **npm run lint**, **npx tsc --noEmit** and **npm run build**. Start with **npm start**.
5. Check authenticated views, unauthorized requests, map loading and missing-data handling.

## Deployment boundaries

The browser sends requests to the same origin. The proxy attaches the service credential on the server. Private data files and evaluation artifacts stay outside the browser bundle. The backend validates inputs before serving analytical requests.

Release checks include data permissions, free-plan capacity, cold starts and memory under concurrent requests.
