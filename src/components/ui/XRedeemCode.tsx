import { useRef, useState } from 'react';
import { haptic } from '../../hooks/useHaptic';
import './XRedeemCode.css';
import { XIcon } from '../icons';
import { QUEST_REVEAL_EVENT, type SecretDiscovery } from '../../lib/questEvents';
export default function XRedeemCode(){
 const [code,setCode]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [success,setSuccess]=useState(false);
 const [already,setAlready]=useState(false);
 const [attempt,setAttempt]=useState(0);
 const input=useRef<HTMLInputElement>(null);
 function reset(){setMessage('');setSuccess(false);setAlready(false);setCode('');requestAnimationFrame(()=>input.current?.focus());}
 const pending=useRef(false);
 const valid=/^[A-Z0-9-]{3,64}$/.test(code.trim().toUpperCase());
 async function redeem(){
  if(pending.current||!valid)return;
  pending.current=true;setBusy(true);setMessage('');setSuccess(false);setAlready(false);setAttempt(v=>v+1);
  try{
   const response=await fetch('/api/redeem',{method:'POST',headers:{Authorization:`tma ${window.Telegram?.WebApp?.initData??''}`,'Content-Type':'application/json'},body:JSON.stringify({code}),signal:AbortSignal.timeout(12000)});
   const data=await response.json();
   if(response.ok&&data.status==='redeemed'){setSuccess(true);setMessage('Code redeemed');setCode('');haptic('success');if(data.discovery?.code && data.discovery?.completedAt) window.dispatchEvent(new CustomEvent<SecretDiscovery>(QUEST_REVEAL_EVENT,{detail:data.discovery}));}
   else {setAlready(data.status==='already_redeemed');setMessage(data.status==='already_redeemed'?'Already redeemed':data.status==='rate_limited'?'Try again in a minute':data.status==='invalid'?'Code not found':data.status==='unauthorized'?'Reopen Xmas Secret':'Could not redeem code');haptic('error');}
  }catch{setMessage('Could not confirm code');haptic('error');}
  finally{pending.current=false;setBusy(false);}
 }
 return <form className="xr-code" onSubmit={e=>{e.preventDefault();void redeem();}}>
  <label htmlFor="xr-code-input">Redeem code</label>
  <div className={`xr-field ${message?(success?'xr-ok':already?'xr-already':'xr-error'):''}`}>
   <span className="xr-symbol"><XIcon name={success?'check':'gem'} size={20}/></span>
   <input ref={input} id="xr-code-input" value={message||code} readOnly={!!message} onFocus={()=>{if(message)reset();}} onChange={e=>setCode(e.target.value)} placeholder="Enter your code" maxLength={64} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={busy} aria-invalid={!!message&&!success&&!already}/>
   {message?<button type="button" aria-label="Enter another code" onClick={reset}><XIcon name="close" size={18}/></button>:<button type="submit" aria-label="Redeem code" disabled={!valid||busy}>{busy?<span className="xr-spinner"/>:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>}</button>}
   {success&&<span key={attempt} className="xr-sparks" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i} style={{left:`${8+i*12}%`,animationDelay:`${i*35}ms`}}/>)}</span>}
  </div><span className="xr-sr" role="status">{message|| (busy?'Redeeming code':'')}</span>
 </form>;
}
