import {motion,useReducedMotion} from "framer-motion";
export default function GlassCard({children}:{children:React.ReactNode}){
const reduced=useReducedMotion();
return <motion.section whileHover={reduced?undefined:{y:-2}}>{children}</motion.section>
}