import { ArrowRight,X } from 'lucide-react'
import { AnimatePresence,motion } from 'motion/react'
import { useRef,type MouseEvent } from 'react'
import { useAuth } from '../context/AuthProvider'
import { navLinks } from '../data/navigation'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useScrollLock } from '../hooks/useScrollLock'
import { cn } from '../lib/cn'
import { easePremium } from '../lib/motion'
import { scrollToSection } from '../lib/scrollToSection'
import { Wordmark } from './Wordmark'
interface Props {open:boolean;activeId:string;onClose:()=>void;onOpenAuth:()=>void}
export function MobileMenu({open,activeId,onClose,onOpenAuth}:Props){useScrollLock(open);return <AnimatePresence>{open&&<Dialog activeId={activeId} onClose={onClose} onOpenAuth={onOpenAuth}/>}</AnimatePresence>}
function Dialog({activeId,onClose,onOpenAuth}:Omit<Props,'open'>){
 const ref=useRef<HTMLDivElement>(null),{user,signOut}=useAuth();useFocusTrap(ref,onClose)
 const navigate=(e:MouseEvent<HTMLAnchorElement>,id:string)=>{e.preventDefault();onClose();window.requestAnimationFrame(()=>scrollToSection(id))}
 return <motion.div ref={ref} id="mobile-menu" role="dialog" aria-modal="true" aria-label="Site navigation" data-theme="dark" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.35,ease:easePremium}} className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-espresso-deep text-cream"><div className="container-x flex h-20 shrink-0 items-center justify-between"><Wordmark/><button onClick={onClose} aria-label="Close navigation menu" className="-mr-2 grid size-12 place-items-center rounded-full hover:bg-cream/10"><X size={24}/></button></div><nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center py-8"><ul>{navLinks.map(({id,label},i)=><motion.li key={id} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.6,delay:.08+i*.06,ease:easePremium}} className="border-b border-cream/15"><a href={`#${id}`} onClick={e=>navigate(e,id)} aria-current={activeId===id?'true':undefined} className={cn('flex items-center justify-between py-4 font-serif text-[clamp(2.25rem,10vw,3.25rem)] leading-tight font-light transition-colors',activeId===id?'text-beige italic':'text-cream hover:text-beige')}>{label}<span className="eyebrow text-cream/60 not-italic">0{i+1}</span></a></motion.li>)}</ul></nav><div className="container-x shrink-0 space-y-4 pb-8"><a href="#menu" onClick={e=>navigate(e,'menu')} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-cream text-sm font-semibold tracking-wide text-espresso hover:bg-white">Explore Menu</a>{user?<div className="flex items-center justify-between border-t border-cream/15 pt-5"><span className="max-w-[65%] truncate text-sm text-cream/70">{user.email}</span><button onClick={()=>{onClose();void signOut()}} className="text-sm font-semibold text-beige">Sign out</button></div>:<button onClick={()=>{onClose();onOpenAuth()}} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-cream/35 text-sm font-semibold hover:bg-cream/10">Team login <ArrowRight size={16}/></button>}</div></motion.div>
}
