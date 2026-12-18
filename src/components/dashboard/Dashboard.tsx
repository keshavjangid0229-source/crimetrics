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
  "M03 Drift · Synthetic national series · Rolling validation 2011–2018 · Historical replay 2019–2023.",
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
  "",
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
  const modelQuery = useApi(i === 0 ? "dashboard/models" : "");
  const evaluation = i === 0
    ? object(object(object(modelQuery.data?.data).holdout).data)
    : part("holdout");
  const [modelYear, setModelYear] = useState(2023);
  const record = rows(evaluation.data).find(r=>r.evaluation_year === modelYear);
  const observed = Number(record?.actual), estimate = Number(record?.predicted);
  const ready = Number.isFinite(observed) && Number.isFinite(estimate);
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
            "Sample cases · 2023": k.latest_comparable_reported_cases,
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
              {(i === 0 || i === 6) && (
                <section style={{borderColor:"#d5a05b66",margin:"16px 0"}}>
                  <header>
                    <h2>M03 Drift · Synthetic replay</h2>
                    <select aria-label="M03 evaluation year" value={modelYear} onChange={e=>setModelYear(Number(e.target.value))}>
                      {[2019,2020,2021,2022,2023].map(y=><option key={y}>{y}</option>)}
                    </select>
                  </header>
                  {ready ? (
                    <div className="cards" aria-live="polite">
                      <StatCard label={"Sample count · "+modelYear} value={observed}/>
                      <StatCard label="M03 estimate" value={Math.round(estimate)}/>
                      <StatCard label="Absolute error" value={Math.round(Math.abs(estimate-observed))}/>
                      <StatCard label="Error (%)" value={observed?100*Math.abs(observed-estimate)/observed:null}/>
                    </div>
                  ) : <p>{modelQuery.isLoading?"Loading evaluation…":"Verified evaluation unavailable."}</p>}
                  <p>The Drift formula runs on simulated national totals. Sign in for the original Colab results. Each estimate uses only years before {modelYear}.</p>
                  <a style={{color:"#edc080",width:"fit-content",borderColor:"#d5a05b66"}} href="https://crimetrics-frontend.vercel.app/dashboard/models">Open original M03 results · Sign in →</a>
                </section>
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
                    title="M03 Drift · Sample counts vs estimates"
                    data={holdout}
                    axis="evaluation_year"
                    fields={[
                      "actual",
                      "predicted",
                    ]}
                  />
                  <Table title="Candidate comparison" data={comparison} />
                  <Table
                    title="Rolling validation"
                    data={rows(part("validation").data)}
                  />
                  <Table title="Holdout" data={holdout} />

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
          {i === 8 && <section><h2>Sample generator</h2><p>36 states and union territories use a deterministic annual trend and a repeating cycle. M03 Drift estimates use the previous total plus average annual change since 2001. No private API is contacted.</p></section>}
          {i!==6 && <h2>Research details</h2>}
          {extras[i].split(" ").filter(Boolean).map((p) => (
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
