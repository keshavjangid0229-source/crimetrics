export const fmt = (v: unknown) =>
  typeof v === "number"
    ? v.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : String(v ?? "—").replaceAll("_", " ");
export const names = [
  "Overview",
  "National trends",
  "State statistics",
  "Crime categories",
  "Population rates",
  "Geography",
  "Model evaluation",
  "Data quality",
  "Methodology",
];
export const paths=["/dashboard", "/dashboard/national", "/dashboard/states", "/dashboard/categories", "/dashboard/population", "/dashboard/geography", "/dashboard/models", "/dashboard/quality", "/dashboard/methodology"];