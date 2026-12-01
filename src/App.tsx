import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import { AuthPage } from './components/AuthPage'
import { StaffDashboard } from './components/StaffDashboard'
import { BackToTop } from './components/BackToTop'
import { Navbar } from './components/Navbar'
import { SceneBackdrop } from './components/SceneBackdrop'
import { SceneProvider } from './components/SceneProvider'
import { ToastProvider } from './components/ToastProvider'
import { AuthProvider,useAuth } from './context/AuthProvider'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Footer } from './sections/Footer'
import { Gallery } from './sections/Gallery'
import { Hero } from './sections/Hero'
import { Menu } from './sections/Menu'
import { Testimonials } from './sections/Testimonials'
export default function App(){return <MotionConfig reducedMotion="user"><AuthProvider><AppContent/></AuthProvider></MotionConfig>}
function AppContent(){
 const {loading,user,role}=useAuth()
 const [authOpen,setAuthOpen]=useState(()=>new URLSearchParams(window.location.search).get('auth')==='login')
 const [recoveryMode,setRecoveryMode]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery')
 const [showWebsite,setShowWebsite]=useState(false)
 const openAuth=()=>{const url=new URL(window.location.href);url.searchParams.set('auth','login');window.history.replaceState({},document.title,`${url.pathname}${url.search}${url.hash}`);setAuthOpen(true);window.scrollTo(0,0)}
 const closeAuth=()=>{const url=new URL(window.location.href);url.searchParams.delete('auth');window.history.replaceState({},document.title,`${url.pathname}${url.search}${url.hash}`);setAuthOpen(false);setRecoveryMode(false)}
 if(loading)return <div className="grid min-h-screen place-items-center bg-espresso-deep text-cream"><p className="eyebrow">KEMEN COFFEE · LOADING</p></div>
 if(recoveryMode)return <AuthPage recovery onBack={closeAuth} onRecoveryComplete={()=>setRecoveryMode(false)}/>
 if(authOpen&&!user)return <AuthPage onBack={closeAuth}/>
 // Staff and owners can return to the public website without signing out.
 if(user&&(role==='admin'||role==='staff')&&!showWebsite)return <StaffDashboard onHome={()=>{setShowWebsite(true);window.scrollTo(0,0)}}/>
 return <SceneProvider><ToastProvider><SceneBackdrop/><a href="#main" className="sr-only rounded-full bg-cream px-5 py-3 text-sm font-semibold text-espresso focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]">Skip to content</a><Navbar onOpenAuth={openAuth} authLoading={loading}/><main id="main" tabIndex={-1}><Hero/><About/><Menu/><Experience/><Gallery/><Testimonials/><Contact/></main><Footer/><BackToTop/></ToastProvider></SceneProvider>
}
