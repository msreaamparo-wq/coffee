import { useState,type FormEvent } from 'react'
import { ArrowLeft,ArrowRight,Coffee,Eye,EyeOff,LockKeyhole,Mail } from 'lucide-react'
import { useAuth } from '../context/AuthProvider'
import { sendPasswordRecovery, updateUserPassword } from '../lib/supabase'

export function AuthPage({onBack,recovery=false,onRecoveryComplete}:{onBack:()=>void;recovery?:boolean;onRecoveryComplete?:()=>void}){
 const {signIn,session}=useAuth()
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('')
 const [show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
 const submit=async(e:FormEvent)=>{
  e.preventDefault();setError('');setMessage('');setBusy(true)
  try{
   if(recovery){
    if(password.length<8)throw new Error('Password must be at least 8 characters.')
    if(password!==confirmPassword)throw new Error('Passwords do not match.')
    if(!session)throw new Error('Your reset link is invalid or expired. Request a new password reset email.')
    await updateUserPassword(session,password)
    setMessage('Password updated successfully. You can now use your new password to sign in.')
    onRecoveryComplete?.()
   }else{
    await signIn(email.trim(),password)
   }
  }catch(err){setError(err instanceof Error?err.message:'Unable to complete the request.')}finally{setBusy(false)}
 }
 const recover=async()=>{
  setError('');setMessage('');setBusy(true)
  try{if(!email.trim())throw new Error('Enter your owner email address first.')
   await sendPasswordRecovery(email.trim())
   setMessage('If this email belongs to an account, a password reset link will be sent. Check your inbox and spam folder.')
  }catch(err){setError(err instanceof Error?err.message:'Unable to send recovery email.')}finally{setBusy(false)}
 }
 return <main className="min-h-screen bg-cream-light text-espresso"><div className="grid min-h-screen lg:grid-cols-2"><section data-theme="dark" className="relative flex min-h-[280px] flex-col justify-between overflow-hidden bg-espresso-deep px-8 py-9 text-cream md:px-14 lg:min-h-screen"><a href="#home" onClick={e=>{e.preventDefault();onBack()}} className="flex w-fit items-center gap-3"><span className="grid size-10 place-items-center rounded-full border border-cream/25"><Coffee size={19}/></span><span className="font-serif text-xl tracking-[.14em]">KEMEN</span></a><div className="relative py-14"><p className="eyebrow mb-5 text-beige">TEAM ACCESS</p><h1 className="display-heading text-6xl leading-[.98]">Good coffee.<br/><span className="italic text-beige">Great team.</span></h1><p className="mt-7 max-w-sm text-sm leading-7 text-cream/70">A private workspace for KEMEN COFFEE owners and staff.</p></div><p className="eyebrow text-cream/45">BREWED WITH PASSION. SERVED WITH PURPOSE.</p></section><section className="flex min-h-[600px] flex-col px-7 py-8 md:px-14 lg:min-h-screen"><div className="flex justify-between"><button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold"><ArrowLeft size={16}/> Back to website</button><span className="eyebrow text-coffee/65">STAFF PORTAL</span></div><div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-14"><p className="eyebrow mb-4 text-coffee">AUTHORIZED ACCESS ONLY</p><h2 className="display-heading text-5xl">{recovery?'Set a new password.':'Sign in.'}</h2><p className="mt-4 text-sm leading-6 text-espresso/60">{recovery?'Choose a new password for your KEMEN account.':'Use the email and password provided by the owner.'}</p><form onSubmit={submit} className="mt-9 space-y-6">{!recovery&&<label className="block"><span className="mb-2 block text-xs font-semibold tracking-wide">EMAIL ADDRESS</span><span className="flex h-12 items-center gap-3 border-b border-espresso/20"><Mail size={16} className="text-coffee/70"/><input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"/></span></label>}<label className="block"><span className="mb-2 block text-xs font-semibold tracking-wide">{recovery?'NEW PASSWORD':'PASSWORD'}</span><span className="flex h-12 items-center gap-3 border-b border-espresso/20"><LockKeyhole size={16} className="text-coffee/70"/><input type={show?'text':'password'} required minLength={recovery?8:undefined} autoComplete={recovery?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={recovery?'At least 8 characters':'Your password'} className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"/><button type="button" onClick={()=>setShow(v=>!v)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></span></label>{recovery&&<label className="block"><span className="mb-2 block text-xs font-semibold tracking-wide">CONFIRM NEW PASSWORD</span><span className="flex h-12 items-center gap-3 border-b border-espresso/20"><LockKeyhole size={16} className="text-coffee/70"/><input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your new password" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"/></span></label>}{error&&<p role="alert" className="border-l-2 border-red-700 pl-3 text-sm text-red-800">{error}</p>}{message&&<p role="status" className="border-l-2 border-coffee pl-3 text-sm text-espresso">{message}</p>}<button disabled={busy} className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 text-sm font-semibold text-cream hover:bg-coffee disabled:opacity-60">{busy?'Please wait…':recovery?'Save new password':'Log in'}{!busy&&<ArrowRight size={16}/>}</button></form>{!recovery&&<button type="button" onClick={recover} disabled={busy} className="mt-5 w-full text-center text-sm font-semibold text-coffee underline underline-offset-4 disabled:opacity-60">Forgot password?</button>}<p className="mt-8 text-center text-xs leading-5 text-espresso/45">Customer orders are guest-only. There is no public sign-up; the owner creates staff accounts.</p></div><p className="text-center text-xs text-espresso/40">© {new Date().getFullYear()} KEMEN COFFEE</p></section></div></main>
}
