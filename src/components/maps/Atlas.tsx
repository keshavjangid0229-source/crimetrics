import boundaries from "@/lib/india.json";
import { useEffect, useRef, useState } from "react";
import * as maplibre from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Row, Payload } from "@/lib/api";
import { useApi, object } from "@/lib/api";
import styles from "./Atlas.module.css";
import directory from "./places.json";
import { useMemo } from "react";
// GeoNames India, CC BY 4.0. Names and coordinates only. Synthetic counts.
type Place = [string,number,number];
type City = {name:string; point:[number,number]; cases:number; counts:number[]};
const places = directory as unknown as Record<string,Place[]>;
const highlights:Record<string,string[]> = {
 "Ladakh": ["Leh", "Kargil", "Padam"],
 "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramula", "Udhampur"],
 "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tirunelveli", "Salem", "Tiruchirappalli"],
 "Nagaland": ["Dimapur", "Kohima", "Wokha", "Tuensang", "Mokokchung", "Zunheboto"],
 "Arunachal Pradesh": ["Itanagar", "Pasighat", "Seppa", "Naharlagun"],
 "Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Meerut", "Prayagraj"],
 "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
 "Himachal Pradesh": ["Shimla", "Manali", "Dharamshala", "Kullu", "Mandi", "Solan"],
 "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Kolhapur"],
 "Karnataka": ["Bengaluru", "Hubballi", "Mysuru", "Kalaburagi", "Mangaluru", "Belagavi"],
 "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Tirupati"],
 "Haryana": ["Faridabad", "Gurugram", "Rohtak", "Hisar", "Karnal", "Panipat"],
 "Manipur": ["Imphal", "Churachandpur", "Thoubal", "Kakching", "Ukhrul", "Keirao Bitra"],
 "Goa": ["Panjim", "Madgaon", "Vasco da Gama", "Mapusa"],
 "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur"],
 "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Bihar Sharif", "Darbhanga"],
 "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
 "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Gandhinagar"],
 "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kollam"],
 "Puducherry": ["Puducherry", "Karaikal"],
 "Uttarakhand": ["Dehradun", "Haridwar", "Rudrapur", "Haldwani", "Roorkee", "Kashipur"],
 "Chhattisgarh": ["Raipur", "Bhilai", "Korba", "Bilaspur", "Durg", "Raj-Nandgaon"],
 "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Pathankot"],
 "Meghalaya": ["Shillong", "Tura", "Nongstoin"],
 "West Bengal": ["Kolkata", "Siliguri", "Durgapur", "Asansol", "Howrah"],
 "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia"],
 "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Brahmapur", "Sambalpur"],
 "Tripura": ["Agartala", "Dharmanagar", "Udaipur", "Kailashahar", "Bisalgarh", "Teliamura"],
 "Delhi": ["Shahdara", "New Delhi", "Dwarka", "Rohini", "Narela", "Najafgarh"],
 "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
 "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Kolasib", "Serchhip"],
 "Sikkim": ["Gangtok", "Namchi", "Rangpo", "Singtam", "Rhenok", "Mangan"],
 "Dadra and Nagar Haveli and Daman and Diu": ["Silvassa", "Daman", "Diu"],
 "Andaman & Nicobar": ["Port Blair", "Diglipur", "Rangat", "Mayabandar"],
 "Lakshadweep": ["Kavaratti", "Andrott", "Minicoy", "Agatti", "Kadmat", "Chetlat"],
 "Chandigarh": ["Chandigarh", "Mauli Jagran", "Behlana"]
};
const country:[number,number,number,number]=[67,6,98,38];
function extent(state:string) {
  const geometry=boundaries.find(f=>f.properties.state_ut===state)!.geometry;
  const box=new maplibre.LngLatBounds();
  const values=geometry.coordinates.flat(Infinity) as number[];
  for(let i=0;i<values.length;i+=2)box.extend([values[i],values[i+1]]);
  return box;
}
// Split each category by cumulative weights, preserving exact integer totals.
function distribute(state:string,year:number,items:[string,number|null][]){
  const rows:City[]=(places[state]||[]).map(([name,x,y])=>({name,point:[x,y],cases:0,counts:[]}));
  for(const [k,n] of items){
    const weights=rows.map(({name})=>{
      let h=year;
      for(const char of name+k)h=Math.imul(h^char.charCodeAt(0),16777619);
      return 1+(h>>>0)%100;
    });
    const sum=weights.reduce((a,b)=>a+b,0);
    let acc=0,prev=0;
    rows.forEach((r,i)=>{
      acc+=weights[i];
      const end=Math.round(acc*(n||0)/sum);
      r.counts.push(end-prev);r.cases+=end-prev;prev=end;
    });
  }
  return rows;
}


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
  const [focus,setFocus]=useState(false),[place,setPlace]=useState(""),[query,setQuery]=useState("");
  const locked=useRef(false),stopHover=useRef<()=>void>(()=>{});
  function openState(name:string){
    stopHover.current();locked.current=true;select(name);setFocus(true);setPlace("");setQuery("");
    instance.current?.fitBounds(extent(name),{padding:42,duration:920,linear:true,maxZoom:12});
  }
  function pickCity(name:string,point:[number,number]){
    stopHover.current();setPlace(name);setQuery("");
    const m=instance.current;
    m?.easeTo({center:point,zoom:Math.min(14,Math.max(10,m.getZoom())),duration:700});
  }
  function reset(){
    stopHover.current();locked.current=false;setFocus(false);setPlace("");setQuery("");
    instance.current?.fitBounds(country,{padding:16,duration:740,linear:true});
  }
  const counts=snapshot?.total===total?snapshot?.counts:undefined;
  const items=useMemo(()=>Object.entries(counts||{}).sort((a,b)=>(b[1]??0)-(a[1]??0)),[counts]);
  const cities=useMemo(()=>distribute(state,year,items),[state,year,items]);
  const city=cities.find(r=>r.name===place);
  const shown=items.map(([k,n],i)=>({k,n:city?city.counts[i]:n||0})).sort((a,b)=>b.n-a.n);
  const major=useMemo(()=>highlights[state].map(name=>cities.find(r=>r.name===name)).filter((r):r is City=>!!r),[cities,state]);
  const visible=useMemo(()=>city?[city,...major.filter(r=>r!==city)]:major,[city,major]);
  const search=query.trim().toLowerCase();
  const filtered=search?cities.filter(r=>r.name.toLowerCase().includes(search)):visible;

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
      const popup=new maplibre.Popup({closeButton:false,closeOnClick:false,className:styles.tip});
      const cancel=()=>{popup.remove();m.getCanvas().style.cursor=""};
      stopHover.current=cancel;
      m.on("movestart",cancel);
      m.on("click","regions",e=>{
        if(m.getLayer("dots")&&m.queryRenderedFeatures(e.point,{layers:["dots"]}).length)return;
        const name=e.features?.[0].properties.state_ut;
        if(name){cancel();openState(name)}
      });
      m.on("mousemove","regions",e=>{
        if(m.isMoving()||locked.current||e.originalEvent.buttons)return;
        const p=e.features?.[0].properties;
        if(!p)return;

        m.getCanvas().style.cursor="pointer";
        popup.setLngLat(e.lngLat).setText(p.state_ut+" · "+format(p.count)+" simulated").addTo(m);
      });
      m.on("mouseleave","regions",cancel);
      m.on("load",()=>{
        m.addSource("places",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
        m.addLayer({id:"dots",source:"places",type:"circle",paint:{
          "circle-radius":["interpolate",["linear"],["zoom"],4,2.3,10,4,14,6],
          "circle-color":"#ffe7a8","circle-stroke-color":"#241709","circle-stroke-width":1
        }});
        m.on("click","dots",e=>{
          const p=e.features?.[0].properties;
          if(p)pickCity(p.name,[p.x,p.y]);
        });
        m.on("mousemove","dots",e=>{
          const p=e.features?.[0].properties;
          if(p){m.getCanvas().style.cursor="pointer";popup.setLngLat(e.lngLat).setText(p.name+" · "+format(p.cases)+" simulated").addTo(m)}
        });
        m.on("mouseleave","dots",cancel);
      });
    } catch {
      queueMicrotask(()=>setError(true));
    }
    return ()=>{stopHover.current();instance.current?.remove();instance.current=null};
  },[geo,data,max]);
  useEffect(()=>{
    const m=instance.current;
    if(!m)return;
    let labels:maplibre.Marker[]=[];
    const clear=()=>{labels.forEach(l=>l.remove());labels=[]};
    const draw=()=>{
      clear();
      if(!focus)return;
      const canvas=m.getCanvas(),w=canvas.clientWidth,h=canvas.clientHeight;
      const used:number[][]=[];
      const list=visible;
      for(const r of list){
        const {x,y}=m.project(r.point),half=12+Math.min(74,r.name.length*3.6);
        if(x<half||x>w-half||y<35||y>h-5||(x>w-52&&y<145))continue;
        if(used.some(([u,v,a])=>Math.abs(u-x)<a+half&&Math.abs(v-y)<34))continue;
        used.push([x,y,half]);
        const el=document.createElement("button");
        el.type="button";el.className=styles.pin;el.textContent=r.name;
        el.setAttribute("aria-pressed",String(city===r));
        el.title=r.name+" · "+format(r.cases)+" synthetic cases";
        el.onclick=e=>{e.stopPropagation();pickCity(r.name,r.point)};
        labels.push(new maplibre.Marker({element:el,anchor:"bottom",offset:[0,-5]}).setLngLat(r.point).addTo(m));
        
      }
    };
    const sync=()=>{
      m.setFilter("selection",["==","state_ut",state]);
      m.setPaintProperty("regions","fill-opacity",focus?["case",["==",["get","state_ut"],state],1,.24]:1);
      m.getSource<maplibre.GeoJSONSource>("places")?.setData({type:"FeatureCollection",features:focus?visible.map(r=>({
        type:"Feature",geometry:{type:"Point",coordinates:r.point},properties:{name:r.name,cases:r.cases,x:r.point[0],y:r.point[1]}
      })):[]});
      if(!m.isMoving())draw();
    };
    if(m.getLayer("dots"))sync();else m.once("load",sync);
    m.on("moveend",draw);
    return ()=>{m.off("load",sync);m.off("moveend",draw);clear()};
  },[state,focus,city,visible,geo,data]);

  return (
    <section>
      <header>
        <h2>India · Synthetic cases · {year}</h2>
        <select
          aria-label="State or union territory"
          value={state}
          onChange={(e) => openState(e.target.value)}
        >
          {data.map((r) => (
            <option key={String(r.state_ut)}>{String(r.state_ut)}</option>
          ))}
        </select>
      </header>
      <p>
        Brighter red shows higher synthetic counts. Hover for totals. Click or tap a state to zoom to major cities. Search for other localities. These examples do not represent actual crime or risk.
      </p>
      <div className={styles.grid}>
        <div>
          {error && <p>Map unavailable. Choose a region above.</p>}
          <div ref={ref} style={{ height: error ? 0 : "clamp(360px,60vh,640px)" }} />
          <button type="button" onClick={reset}>Reset India view</button>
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
        <div className={styles.panel}>
          <div aria-live="polite">
            <h2>{state}</h2>
            <strong>{format(total)}</strong> synthetic cases · {year}
            {city&&<div className={styles.summary}><h3>{city.name}</h3><strong>{format(city.cases)}</strong> local cases · {total?((100*city.cases)/total).toFixed(2):0}% of state total</div>}
            <h3>{city?.name||state} · Synthetic breakdown</h3>
            {shown.map(({k,n})=><div key={k}>
              <div className={styles.labels}><span>{label(k)}</span><span>{format(n)}</span></div>
              <div className={styles.bar} style={{width:100*n/Math.max(1,shown[0].n)+"%"}}/>
            </div>)}
          </div>
          <div className={styles.tools}>
            <button onClick={()=>openState(state)}>{city?"Back to state":"Zoom to state"}</button>
            <button onClick={reset}>All India</button>
          </div>
          <h3>{search?"Search results":city&&!major.includes(city)?"Selected place & major cities":"Major cities & areas"} · {filtered.length}</h3>
          <input type="search" aria-label="Search cities and localities" placeholder="Find a city or locality" value={query} onChange={e=>setQuery(e.target.value)}/>
          <div className={styles.citylist}>
          {filtered.map(r=><button key={r.name} aria-pressed={place===r.name} onClick={()=>{
            locked.current=true;setFocus(true);select(state);pickCity(r.name,r.point)
          }}><span>{r.name}</span><span>{format(r.cases)}</span></button>)}
          {!filtered.length&&<p>No matching place in this directory.</p>}
          </div>
          <p>Simulated allocations across listed places only. No real incidents or risk estimates.</p>
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">Places © GeoNames · CC BY 4.0</a>
        </div>
      </div>
    </section>
  );
}
