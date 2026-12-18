import boundaries from "@/lib/india.json";
import { useEffect, useRef, useState } from "react";
import * as maplibre from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Row, Payload } from "@/lib/api";
import { useApi, object } from "@/lib/api";
import styles from "./Atlas.module.css";
const format = (v: number | null) =>
  v == null ? "Unavailable" : v.toLocaleString("en-IN");
const label = (s: string) => s.replaceAll("_", " ");
export default function Atlas({ geo, data }: { geo: Payload; data: Row[] }) {
  const ref = useRef<HTMLDivElement>(null),
    instance = useRef<maplibre.Map | null>(null);
  const [selected, select] = useState(""),
    [error, setError] = useState(false);
  const year = Number(geo.year);
  const max = Math.max(1, ...data.map((r) => Number(r.total_crimes) || 0));
  const state = data.some((r) => r.state_ut === selected)
    ? selected
    : String(
        data.find((r) => r.total_crimes === max)?.state_ut ??
          data[0]?.state_ut ??
          "",
      );
  const row = data.find((r) => r.state_ut === state);
  const total = typeof row?.total_crimes === "number" ? row.total_crimes : null;
  const result = useApi(
    state
      ? "supplement/categories?year=" +
          year +
          "&state_ut=" +
          encodeURIComponent(state)
      : "",
  );
  const snapshot = result.data
    ? {
        total: result.data.total,
        counts: object(result.data.counts) as Record<string, number | null>,
      }
    : undefined;
  const items = Object.entries(
    snapshot && snapshot.total === total ? snapshot.counts : {},
  ).sort((a, b) => (b[1] ?? -1) - (a[1] ?? -1));
  const top = items.find(([, n]) => n != null && n > 0);
  useEffect(() => {
    try {
      const f = structuredClone({...geo,features:boundaries}) as unknown as GeoJSON.FeatureCollection;
      for (const feature of f.features)
        if (feature.properties)
          feature.properties.count =
            data.find((r) => r.state_ut === feature.properties?.state_ut)
              ?.total_crimes ?? null;
      maplibre.setWorkerUrl("/maplibre-gl-worker.mjs");
      const m = new maplibre.Map({
        container: ref.current!,
        style: {
          version: 8,
          sources: { india: { type: "geojson", data: f } },
          layers: [
            {
              id: "regions",
              type: "fill",
              source: "india",
              paint: {
                "fill-color": [
                  "case",
                  ["==", ["get", "count"], null],
                  "#555",
                  [
                    "interpolate",
                    ["linear"],
                    ["get", "count"],
                    0,
                    "#342c30",
                    max * 0.25,
                    "#86433a",
                    max * 0.5,
                    "#cc4230",
                    max * 0.75,
                    "#ef2726",
                    max,
                    "#ff0808",
                  ],
                ],
                "fill-outline-color": "#c4a49d",
              },
            },
            {
              id: "selection",
              type: "line",
              source: "india",
              filter: ["==", "state_ut", ""],
              paint: { "line-color": "#fff2bf", "line-width": 2 },
            },
          ],
        },
        bounds: [67, 6, 98, 38], renderWorldCopies: false, dragRotate: false,
        fitBoundsOptions: { padding: 16 },
      });
      instance.current = m;
      m.once("idle", () => {
        if (
          ref.current &&
          m.queryRenderedFeatures({ layers: ["regions"] }).length
        )
          ref.current.dataset.ready = "true";
      });
      m.addControl(new maplibre.NavigationControl());
      m.on("error", () => setError(true));
      m.on("click", "regions", (e) => {
        const s = e.features?.[0].properties.state_ut;
        if (s) select(s);
      });
      const popup = new maplibre.Popup({
        closeButton: false,
        closeOnClick: false,
        className: styles.tip,
      });
      m.on("mousemove", "regions", (e) => {
        const p = e.features?.[0].properties;
        if (p) {
          m.getCanvas().style.cursor = "pointer";
          popup
            .setLngLat(e.lngLat)
            .setText(p.state_ut + " · " + format(p.count))
            .addTo(m);
        }
      });
      m.on("mouseleave", "regions", () => {
        m.getCanvas().style.cursor = "";
        popup.remove();
      });
    } catch {
      queueMicrotask(() => setError(true));
    }
    return () => {
      instance.current?.remove();
      instance.current = null;
    };
  }, [geo, data, max]);
  useEffect(() => {
    const m = instance.current;
    if (!m) return;
    const highlight = () => {
      m.setFilter("selection", ["==", "state_ut", state]);
    };
    if (m.getLayer("selection")) highlight();
    else m.once("load", highlight);
    return () => {
      m.off("load", highlight);
    };
  }, [state, geo, data]);
  return (
    <section>
      <header>
        <h2>India · Synthetic cases · {year}</h2>
        <select
          aria-label="State or union territory"
          value={state}
          onChange={(e) => select(e.target.value)}
        >
          {data.map((r) => (
            <option key={String(r.state_ut)}>{String(r.state_ut)}</option>
          ))}
        </select>
      </header>
      <p>
        Brighter red shows higher synthetic counts. Tap a state, hover for totals or pinch to zoom. These examples do not represent actual crime or risk.
      </p>
      <div className={styles.grid}>
        <div>
          {error && <p>Map unavailable. Choose a region above.</p>}
          <div ref={ref} style={{ height: error ? 0 : "clamp(360px,60vh,640px)" }} />
          <button type="button" onClick={()=>instance.current?.fitBounds([67,6,98,38],{padding:16,duration:350})}>Reset India view</button>
          <div className={styles.scale} />
          <div className={styles.labels}>
            {[0, 0.25, 0.5, 0.75, 1].map((n) => (
              <span key={n}>{format(Math.round(n * max))}</span>
            ))}
          </div>
          <p>
            Map coverage · 
            {boundaries.length} states and union territories
          </p>
        </div>
        <div className={styles.panel} aria-live="polite">
          <h2>{state}</h2>
          <strong>{format(total)}</strong> reported cases
          <p>
            {top
              ? "In " +
                year +
                ", " +
                label(top[0]) +
                " had the highest synthetic count among available categories in " +
                state +
                ", with " +
                format(top[1]) +
                " cases."
              : "No category summary available."}
          </p>
          <h3>Synthetic categories · {items.length}</h3>
          <div className={styles.list}>
            {items.map(([k, n]) => (
              <div key={k}>
                <div className={styles.labels}>
                  <span>{label(k)}</span>
                  <span>{format(n)}</span>
                </div>
                <div
                  className={styles.bar}
                  style={{
                    width: (100 * (n ?? 0)) / Math.max(1, top?.[1] ?? 0) + "%",
                  }}
                />
              </div>
            ))}
          </div>
          <p>
            Categories may overlap. These are aggregate records. Individual
            incident details and causes are unavailable.
          </p>
        </div>
      </div>
    </section>
  );
}
