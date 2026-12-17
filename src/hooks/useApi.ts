import {useQuery} from "@tanstack/react-query"
import {sample} from "@/lib/sample"
export function useApi(path:string){
 return useQuery({queryKey:["synthetic",path],enabled:Boolean(path),staleTime:Infinity,queryFn:()=>sample(path)})
}
