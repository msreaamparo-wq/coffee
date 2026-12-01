import { createContext,useCallback,useContext,useEffect,useMemo,useState,type ReactNode } from 'react'
import {clearStoredSession,initializeAuthSession,refreshStoredSession,signOutFromSupabase,getUserRole,type AuthSession,type AuthUser,type UserRole,signInWithEmail} from '../lib/supabase'
interface AuthContextValue {session:AuthSession|null;user:AuthUser|null;role:UserRole|null;loading:boolean;signIn:(email:string,password:string)=>Promise<void>;signOut:()=>Promise<void>}
const AuthContext=createContext<AuthContextValue|null>(null)
export function AuthProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<AuthSession|null>(null),[role,setRole]=useState<UserRole|null>(null),[loading,setLoading]=useState(true)
 useEffect(()=>{let active=true;initializeAuthSession().then(async s=>{if(!active)return;setSession(s);if(s){try{setRole(await getUserRole(s))}catch{setRole('customer')}}}).finally(()=>{if(active)setLoading(false)})
 const storage=(e:StorageEvent)=>{if(e.key!=='kemen-coffee-auth')return;if(!e.newValue){setSession(null);setRole(null)}else{try{const s=JSON.parse(e.newValue) as AuthSession;setSession(s);void getUserRole(s).then(setRole).catch(()=>setRole('customer'))}catch{setSession(null);setRole(null)}}}
 window.addEventListener('storage',storage);return()=>{active=false;window.removeEventListener('storage',storage)}},[])
 useEffect(()=>{if(!session)return;const delay=Math.max(5,session.expires_at-Math.floor(Date.now()/1000)-60);const timer=window.setTimeout(()=>{refreshStoredSession(session).then(async s=>{setSession(s);setRole(await getUserRole(s))}).catch(()=>{clearStoredSession();setSession(null);setRole(null)})},delay*1000);return()=>window.clearTimeout(timer)},[session])
 const signIn=useCallback(async(email:string,password:string)=>{const s=await signInWithEmail(email,password);setSession(s);setRole(await getUserRole(s))},[])
 const signOut=useCallback(async()=>{try{await signOutFromSupabase(session)}finally{setSession(null);setRole(null)}},[session])
 const value=useMemo(()=>({session,user:session?.user??null,role,loading,signIn,signOut}),[session,role,loading,signIn,signOut])
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth must be used inside AuthProvider.');return value}
