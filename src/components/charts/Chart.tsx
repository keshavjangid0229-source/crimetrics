import ECharts from "echarts-for-react";
import { useState } from "react";
import type { Row } from "@/lib/api";
export default function Chart({
  data,
  axis,
  fields,
  title,
}: {
  data: Row[];
  axis: string;
  fields: string[];
  title: string;
}) {
  const [style, set] = useState(axis === "model_name" ? "Bar" : "Area");
  return (
    <section>
      <header>
        <h2>{title}</h2>
        <select
          aria-label="Chart type"
          value={style}
          onChange={(e) => set(e.target.value)}
        >
          {["Area", "Line", "Bar"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </header>
      <ECharts
        style={{ height: 290 }}
        notMerge
        option={{
          animation: false,
          color: ["#D5A05B", "#85b5bc", "#999", "#aaa", "#856c53", "#947452"],
          textStyle: {
            fontFamily: "Segoe UI, Arial, sans-serif",
            fontSize: 12,
          },
          tooltip: { trigger: "axis", renderMode: "richText", confine: true },
          toolbox: { feature: { restore: { title: "Reset zoom" } } },
          legend: {
            show: fields.length > 1,
            left: 0,
            right: 40,
            textStyle: { color: "#bbb", fontSize: 12 },
          },
          grid: {
            top: 52,
            bottom: 58,
            left: 10,
            right: 16,
            containLabel: true,
          },
          dataZoom: [
            { type: "inside" },
            { height: 15, bottom: 6, showDetail: false },
          ],
          xAxis: {
            type: "category",
            data: data.map((r) => r[axis]),
            axisLabel: { color: "#aaa", hideOverlap: true },
          },
          yAxis: {
            type: "value",
            splitLine: { lineStyle: { color: "#222" } },
            axisLabel: {
              color: "#aaa",
              formatter: (v: number) =>
                Intl.NumberFormat("en", { notation: "compact" }).format(v),
            },
          },
          series: fields.map((k, i) => ({
            name: k.replaceAll("_", " "),
            type: style === "Bar" ? "bar" : "line",
            lineStyle: { type: i > 1 ? "dashed" : "solid" },
            symbolSize: 5,
            areaStyle: style === "Area" && !i ? { opacity: 0.09 } : undefined,
            data: data.map((r) => r[k] ?? null),
          })),
        }}
      />
    </section>
  );
}
