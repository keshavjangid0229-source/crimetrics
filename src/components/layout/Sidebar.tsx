import Link from "next/link";
import {names,paths} from "@/lib/utils";
import {
  LayoutDashboard,
  TrendingUp,
  Map,
  ChartColumn,
  Users,
  Globe,
  Activity,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
const icons = [
  LayoutDashboard,
  TrendingUp,
  Map,
  ChartColumn,
  Users,
  Globe,
  Activity,
  ShieldCheck,
  BookOpen,
];
export default function Sidebar({small,i}:{small:boolean;i:number}){return (<aside>
        <strong>{small ? "CM" : "CRIMETRICS"}</strong>
        {names.map((n, j) => {
          const Icon = icons[j];
          return (
            <div key={n}>
              {[0, 1, 6].includes(j) && (
                <label>
                  {j === 0 ? "Workspace" : j === 1 ? "Analytics" : "Research"}
                </label>
              )}
              <Link
                title={n}
                aria-label={n}
                aria-current={j === i ? "page" : undefined}
                href={paths[j]}
              >
                <Icon size={16} />
                <span>{n}</span>
              </Link>
            </div>
          );
        })}
      </aside>)}
