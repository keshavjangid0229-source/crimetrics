# Frontend architecture

The public application has no connection to the research service. It uses deterministic sample rows and an in-memory React Query cache. A year and region always resolve to the same figures. The interactive India map uses fixed DataMeet boundaries and explicitly simulated counts.

| Directory | Role |
| --- | --- |
| src/app | Next.js pages, typography and responsive layout |
| src/components | Filters, tables, chart and map rendering |
| src/lib | Synthetic generator, formatting and validation |
| src/hooks | Query adapter for the dashboard |
| tests | View and isolation checks |

## API boundary

The demo exposes no research endpoint. The separate private service accepts authorized GET requests for historical aggregates. The private server proxy validates allowed query parameters and attaches its credential on the server. Research endpoints reject anonymous requests. Public clients have no backend credentials or route to that service.
