import type {Payload} from "@/types"
const areas=["Andaman & Nicobar","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu & Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"]
const labels=["Theft","Fraud","Arson","Other"]
function states(year:number){
 return areas.map((state_ut,i)=>{
 const total_crimes=Math.round((10+((i*17+5)%31))*(650+(year-2001)*22+380*Math.sin(year*.71+i*2.55)))
 const population=(i+5)*430000+(year-2001)*6000
 return {state_ut,year,total_crimes,population,total_crimes_rate_per_lakh:total_crimes*1e5/population}
 })
}
function counts(total:number){
 const a=Math.floor(total*(.18+total%27/100)),b=Math.floor(total*(.18+total%19/100)),c=Math.floor(total*(.05+total%11/100))
 return [a,b,c,total-a-b-c]
}
function total(year:number){
 const list=states(year),total_crimes=list.reduce((s,r)=>s+r.total_crimes,0)
 const population=list.reduce((s,r)=>s+r.population,0)
 return {year,total_crimes,population,total_crimes_rate_per_lakh:total_crimes*1e5/population}
}
export function sample(input:string):Payload{
 const [path,query]=input.split("?"),q=new URLSearchParams(query)
 const year=Number(q.get("year")||path.split("/").at(-1))||2023
 const years=Array.from({length:24},(_,i)=>2001+i).filter(y=>y>=Number(q.get("start_year")||2001)&&y<=Number(q.get("end_year")||2023))
 const state=q.get("state_ut"),cat=q.get("category")
 const series=years.map(total),records=states(year)
 const result=(data:unknown)=>({synthetic:true,data})
 if(path==="health")return {synthetic:true,database_connected:false}
 if(path==="dashboard/national")return result({historical_trend:{data:series}})
 if(path==="dashboard/overview")return result({kpis:{latest_comparable_reported_cases:total(2023).total_crimes,latest_ipc_rate_per_lakh:total(2023).total_crimes_rate_per_lakh,state_year_records:areas.length*24},framework_2024_snapshot:total(2024)})
 if(path==="states/list"||path.startsWith("states/year/"))return result(records)
 if(path==="states/history")return result(years.flatMap(y=>states(y).filter(s=>s.state_ut===state)))
 if(path==="categories/list")return result(labels)
 if(path.startsWith("categories/year/"))return result(labels.map((category,i)=>({year,category,reported_cases:records.reduce((s,r)=>s+counts(r.total_crimes)[i],0)})))
 if(path==="categories/history")return result(years.map(y=>({year:y,category:cat,reported_cases:states(y).reduce((s,r)=>s+counts(r.total_crimes)[labels.indexOf(cat||"")],0)})))
 if(path==="supplement/rates")return result(years.flatMap(states))
 if(path==="supplement/categories"){
 const n=records.find(r=>r.state_ut===state)?.total_crimes||0
 return {synthetic:true,total:n,counts:Object.fromEntries(labels.map((l,i)=>[l,counts(n)[i]]))}
 }
 // DataMeet India community via geoBoundaries gbOpen, CC BY 2.5 IN. Rounded coordinates.
 if(path.startsWith("geography/boundaries/"))return {type:"FeatureCollection",year}
 if(path==="dashboard/models"){
 const data=[2019,2020,2021,2022,2023].map((evaluation_year,i)=>{
 const actual=total(evaluation_year).total_crimes,predicted=actual+[700,-1650,320,1050,-490][i]
 return {evaluation_year,actual,predicted,lower_80:predicted-900,upper_80:predicted+900,lower_95:predicted-1800,upper_95:predicted+1800}})
 const mean=(f:(x:typeof data[number])=>number)=>data.reduce((s,r)=>s+f(r),0)/data.length
 const metrics={MAE:mean(r=>Math.abs(r.actual-r.predicted)),RMSE:Math.sqrt(mean(r=>(r.actual-r.predicted)**2)),MAPE:mean(r=>100*Math.abs(r.actual-r.predicted)/r.actual)}
 const comparison=["Naive","Mean","Drift","Linear","SES","Holt","ARIMA"].map((model_name,i)=>({model_id:"M0"+(i+1),model_name,MAE:[920,1840,540,820,1110,760,640][i]}))
 return result({comparison:{data:result(comparison)},holdout:{data:{data,metrics}},validation:{data:result(comparison)},uncertainty:{data:result([{interval:"80%",covered:2},{interval:"95%",covered:5}])}})
 }
 if(path==="national/trend"||path==="population/national")return result(series)
 if(path.startsWith("national/year/"))return result(total(year))
 return result({source:"Synthetic demonstration",view:path,regions:areas.length,years:"2001–2024",records:areas.length*24,real_data:false})
}