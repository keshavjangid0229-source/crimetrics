import {PanelLeft} from "lucide-react";
import {names} from "@/lib/utils";
export default function Header({small,toggle,i}:{small:boolean;toggle:(v:boolean)=>void;i:number}){
return (<nav>
          <button aria-label="Toggle navigation" onClick={() => toggle(!small)}>
            <PanelLeft size={16} />
          </button>
          {names[i]} <b>Synthetic demo</b></nav>)}