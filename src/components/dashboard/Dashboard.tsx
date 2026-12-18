"use client";
import {names,fmt} from "@/lib/utils";
import {years} from "../filters/YearFilter";
import QueryProvider from "@/providers/QueryProvider";
import Header from "../layout/Header";
import Sidebar from "../layout/Sidebar";
import Footer from "../layout/Footer";
import StatCard from "../ui/StatCard";
import ErrorState from "../ui/ErrorState";
import Loading from "../ui/Loading";
import Dropdown from "../ui/Dropdown";
import Table from "../tables/Table";


import dynamic from "next/dynamic";
import { useState, useMemo } from "react";

import { motion, useReducedMotion } from "framer-motion";
import { useApi, object, rows } from "@/lib/api";
const Chart = dynamic(() => import("../charts/Chart"), { ssr: false });
const Atlas = dynamic(() => import("../maps/Atlas"), { ssr: false });
const notes = [
  "Illustrative totals · No real crime records",
  "Annual IPC records and changes from the prior year",
  "State and union territory labels reflect historical boundaries. Changes in coverage can affect comparisons.",
  "Categories overlap. Do not add their counts. Missing records remain unavailable.",
  "Reported cases per 100,000 people using the reference population.  All populations and rates are fictional.",
  "Explore India’s 36 states and union territories. All crime figures are simulated.",
  "M03 Drift · Training 2001–2018 · Rolling validation 2011–2018 · Holdout 2019–2023. Limited generalization. Interval calibration has not been established.",
  "Review coverage and missing values before comparing periods.",
  "The project repairs and standardizes annual records, reconciles state and national totals and preserves missing observations. Source verification remains pending.",
];
function Facts({ value }: { value: unknown }) {
  return (
    <dl>
      {Object.entries(object(value)).map(([k, v]) => (
        <div key={k}>
          <dt>{fmt(k)}</dt>
          <dd>
            {Array.isArray(v) && typeof v[0] === "object" ? (
              <Table title={fmt(k)} data={rows(v)} />
            ) : v && typeof v === "object" && !Array.isArray(v) ? (
              <Facts value={v} />
            ) : k.endsWith("year") && v != null ? (
              String(v)
            ) : (
              fmt(v)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
function Detail({ path }: { path: string }) {
  const [open, set] = useState(false),
    api = useApi(open ? path : "");
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>{fmt(path.replace("/", " · "))}</summary>
      {open &&
        (api.error ? (
          <button onClick={() => api.refetch()}>Unavailable · Retry</button>
        ) : api.data ? (
          <Facts value={api.data} />
        ) : (
          <p>Loading…</p>
        ))}
    </details>
  );
}
const extras = [
  "dashboard/config dashboard/quality national/overview",
  "national/framework population/national",
  "states/coverage",
  "categories/coverage dashboard/categories",
  "population/overview population/coverage population/methodology",
  "geography/overview geography/coverage geography/methodology",
  "models/overview models/comparison models/validation models/holdout models/uncertainty models/methodology",
  "metadata policy",
  "policy national/framework population/methodology geography/methodology models/methodology",
];
function View({ i }: { i: number }) {
  const reduced = useReducedMotion();

  const [small, toggle] = useState(false),
    [year, Y] = useState(2023),
    [start, S] = useState(2001),
    [pick, P] = useState("");

  const options = useApi(
    i === 2 ? "states/list" : i === 3 ? "categories/list" : "",
  );
  const choices =
    i === 2
      ? rows(options.data?.data).map((r) => String(r.state_ut))
      : i === 3
        ? (options.data?.data as string[]) || []
        : [];
  const range = "start_year=" + start + "&end_year=" + year;
  const path = [
    "dashboard/national",
    "national/trend?" + range,
    pick
      ? "states/history?state_ut=" + encodeURIComponent(pick) + "&" + range
      : "states/year/" + year,
    pick
      ? "categories/history?category=" + encodeURIComponent(pick) + "&" + range
      : "categories/year/" + year,
    "population/national?" + range,
    "states/year/" + year,
    "dashboard/models",
    "dashboard/quality",
    "",
  ][i];
  const api = useApi(path),
    other = useApi(
      i === 0
        ? "dashboard/overview"
        : i === 5
          ? "geography/boundaries/" + year
          : "",
    );
  const d = object(api.data?.data),
    overview = object(other.data?.data);
  const data = useMemo(() => {
    const raw = rows(
      i === 0
        ? object(object(api.data?.data).historical_trend).data
        : api.data?.data,
    );
    return i <= 1
      ? raw.map((r, j) => ({
          ...r,
          change_pct:
            j && Number(raw[j - 1].total_crimes) && r.total_crimes != null
              ? (Number(r.total_crimes) / Number(raw[j - 1].total_crimes) - 1) *
                100
              : null,
        }))
      : raw;
  }, [api.data, i]);
  const last = data.at(-1),
    k = object(overview.kpis);
  const part = (s: string) => object(object(d[s]).data);
  const comparison = rows(part("comparison").data),
    holdout = rows(part("holdout").data),
    metrics = object(part("holdout").metrics);
  const cards =
    i === 6
      ? {
          "Validation MAE": comparison.find((r) => r.model_id === "M03")?.MAE,
          "Holdout MAE": metrics.MAE,
          "Holdout RMSE": metrics.RMSE,
          "Holdout MAPE (%)": metrics.MAPE,
        }
      : i === 0
        ? {
            "Reported cases · 2023": k.latest_comparable_reported_cases,
            "Annual change (%)": last?.change_pct,
            "IPC rate per lakh": k.latest_ipc_rate_per_lakh,
            "State-year records": k.state_year_records,
          }
        : null;
  const cross = (i === 2 || i === 3) && !pick;
  const from = i === 1 || i === 4 || !!pick;
  const pending = [api, other, options].find((a) => a.isLoading || a.isError);
  return (
    <div className={small ? "shell small" : "shell"}>
      <Sidebar i={i} small={small}/>
      <main>
        <Header i={i} small={small} toggle={toggle}/>
        <motion.article
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <header>
            <h1>{names[i]}</h1>
            <em>Synthetic data · Illustrative figures only</em>
          </header>
          <p>{notes[i]}</p>
          {i > 0 && i < 6 && (
            <header>
              {(i === 2 || i === 3) && (
                <Dropdown
                  aria-label="Series"
                  value={pick}
                  onChange={(e) => {
                    P(e.target.value);
                    if (year === 2024) Y(2023);
                  }}
                >
                  <option value="">
                    All {i === 2 ? "regions" : "categories"}
                  </option>
                  {choices.map((c) => (
                    <option key={c} value={c}>
                      {fmt(c)}
                    </option>
                  ))}
                </Dropdown>
              )}
              {from && (
                <>
                  From
                  <Dropdown
                    aria-label="From"
                    value={start}
                    onChange={(e) => S(+e.target.value)}
                  >
                    {years
                      .filter((y) => y <= year)
                      .map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                  </Dropdown>
                </>
              )}
              {from ? "To" : "Year"}
              <Dropdown
                aria-label="Year"
                value={year}
                onChange={(e) => Y(+e.target.value)}
              >
                {years
                  .filter((y) => !from || (y >= start && y < 2024))
                  .map((y) => (
                    <option key={y}>{y}</option>
                  ))}
              </Dropdown>
            </header>
          )}
          {pending ? (
            pending.error ? (
              <ErrorState retry={()=>pending.refetch()}/>
            ) : (
              <Loading/>
            )
          ) : (
            <>
              {cards && (
                <div className="cards">
                  {Object.entries(cards).map(([key, v]) => (
                    <StatCard key={key} label={key} value={v}/>
                  ))}
                </div>
              )}
              {i === 5 && other.data && <Atlas geo={other.data} data={data} />}
              {i < 6 &&
                (data.length ? (
                  <>
                    {i !== 5 && !cross && (
                      <Chart
                        data={data}
                        axis="year"
                        fields={[
                          i === 4
                            ? "total_crimes_rate_per_lakh"
                            : i === 3
                              ? "reported_cases"
                              : "total_crimes",
                        ]}
                        title={
                          i === 4
                            ? "Cases per lakh"
                            : pick
                              ? fmt(pick)
                              : "National reported cases"
                        }
                      />
                    )}
                    <Table
                      title={
                        cross || i === 5
                          ? "Records · " + year
                          : "Annual statistics"
                      }
                      data={data}
                    />
                  </>
                ) : (
                  <section>Records unavailable for this selection.</section>
                ))}
              {i === 6 && (
                <>
                  <Chart
                    title="Validation MAE by candidate"
                    data={comparison}
                    axis="model_name"
                    fields={["MAE"]}
                  />
                  <Chart
                    title="Holdout · Historical intervals"
                    data={holdout}
                    axis="evaluation_year"
                    fields={[
                      "actual",
                      "predicted",
                      "lower_80",
                      "upper_80",
                      "lower_95",
                      "upper_95",
                    ]}
                  />
                  <Table title="Candidate comparison" data={comparison} />
                  <Table
                    title="Rolling validation"
                    data={rows(part("validation").data)}
                  />
                  <Table title="Holdout" data={holdout} />
                  <Table
                    title="Interval coverage"
                    data={rows(part("uncertainty").data)}
                  />
                </>
              )}
              {i === 7 && (
                <section>
                  <Facts value={d} />
                </section>
              )}
            </>
          )}
          <section>
            <h2>Framework transition · 2024</h2>
            <p>
              The comparable IPC series covers 2001–2023. The IPC/BNS transition
              year is shown separately. Legal equivalence has not been
              established.
            </p>
            {i === 0 && <Facts value={overview.framework_2024_snapshot} />}
          </section>
          {i === 4 && <StateRates start={start} year={year} />}
          {i === 5 && (
            <p>
              Boundaries © DataMeet India community via geoBoundaries gbOpen · Simplified and rounded · Fixed for all years · <a href="https://creativecommons.org/licenses/by/2.5/in/">CC BY 2.5 IN</a>
            </p>
          )}
          {i === 8 && <section><h2>Sample generator</h2><p>36 states and union territories use a deterministic annual trend and a repeating cycle. Model scores are illustrative. No private API is contacted.</p></section>}
          <h2>Research details</h2>
          {extras[i].split(" ").map((p) => (
            <Detail
              path={p === "dashboard/categories" ? p + "?year=" + year : p}
              key={p}
            />
          ))}
          {i === 1 && (
            <>
              <Detail path={"national/year/" + year} />
              {start < year && <Detail path={"national/comparison?" + range} />}
            </>
          )}
          {i === 4 && <Detail path={"population/year/" + year} />}
        <Footer/></motion.article>
      </main>
    </div>
  );
}
export default function Dashboard({ index }: { index: number }) {
  return <QueryProvider><View i={index}/></QueryProvider>
}
function StateRates({ start, year }: { start: number; year: number }) {
  const [transition, set] = useState(false);
  const { data: result, error } = useApi(
    "supplement/rates?start_year=" +
      (transition ? 2024 : start) +
      "&end_year=" +
      (transition ? 2024 : year),
  );
  const data = result ? rows(result.data) : undefined;
  if (error) return <p>State rates unavailable</p>;
  if (!data) return <p>Loading state rates…</p>;
  return (
    <>
      <header>
        <h2>State and UT rates · Historical series</h2>
        <button onClick={() => set(!transition)}>
          {transition ? "Show selected IPC years" : "Show 2024 separately"}
        </button>
      </header>
      <Table
        data={data}
        title={
          transition
            ? "Transition year 2024"
            : "State rates " + start + "–" + year
        }
      />
    </>
  );
}
