import {useState} from "react";
import {Download} from "lucide-react";
import type {Row} from "@/lib/api";
import {fmt} from "@/lib/utils";
export default function Table({ data, title }: { data: Row[]; title: string }) {
  const [q, set] = useState("");
  const list = data.filter((r) =>
    Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  const keys = Object.keys(data[0] || {});
  function save() {
    const csv = [keys, ...list.map((r) => keys.map((k) => r[k]))]
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              (typeof v === "string" && /^[=+@-]/.test(v) ? "'" : "") +
              String(v ?? "").replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "SYNTHETIC-" + title + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  return (
    <section>
      <header>
        <h2>{title}</h2>
        <input
          aria-label={"Search " + title}
          placeholder="Search records"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <button disabled={!list.length} onClick={save}>
          <Download size={13} /> CSV
        </button>
      </header>
      {!list.length ? (
        <p>No matching records</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {keys.map((k) => (
                  <th key={k}>{fmt(k)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <tr key={i}>
                  {keys.map((k) => (
                    <td key={k}>
                      {k.endsWith("year") && r[k] != null
                        ? String(r[k])
                        : fmt(r[k])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
