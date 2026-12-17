import GlassCard from "./GlassCard";
import {fmt} from "@/lib/utils";
export default function StatCard({label,value}:{label:string;value:unknown}){return <GlassCard>{label}<strong>{fmt(value)}</strong></GlassCard>}