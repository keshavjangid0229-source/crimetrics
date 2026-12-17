import type {Row,Payload} from "@/types";
export function object(x: unknown): Payload {
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Payload) : {};
}
export function rows(x: unknown): Row[] {
  return Array.isArray(x)
    ? (x.filter((v) => Object.keys(object(v)).length) as Row[])
    : [];
}
