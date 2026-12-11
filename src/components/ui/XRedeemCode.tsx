import { useRef, useState } from 'react';
import { haptic } from '../../hooks/useHaptic';
import './XRedeemCode.css';
import { QUEST_REVEAL_EVENT, type SecretDiscovery } from '../../lib/questEvents';
export default function XRedeemCode(){
 const [code,setCode]=useState('');
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');
 const [success,setSuccess]=useState(false);
 const pending=useRef(false);
 const valid=/^[A-Z0-9-]{3,64}$/.test(code.trim().toUpperCase());
 async function redeem(){
  if(pending.current||!valid)return;
  pending.current=true;setBusy(true);setMessage('');setSuccess(false);
  try{
   const response=await fetch('/api/redeem',{method:'POST',headers:{Authorization:`tma ${window.Telegram?.WebApp?.initData??''}`,'Content-Type':'application/json'},body:JSON.stringify({code}),signal:AbortSignal.timeout(12000)});
   const data=await response.json();
   if(response.ok&&data.status==='redeemed'){setSuccess(true);setMessage('Code redeemed successfully.');setCode('');haptic('success');if(data.discovery?.code && data.discovery?.completedAt) window.dispatchEvent(new CustomEvent<SecretDiscovery>(QUEST_REVEAL_EVENT,{detail:data.discovery}));}
   else {setMessage(data.status==='already_redeemed'?'You have already redeemed this code.':data.status==='rate_limited'?'Too many attempts. Try again in a minute.':data.status==='invalid'?'Invalid or inactive code.':data.status==='unauthorized'?'Reopen Xmas Secret and try again.':'Could not redeem code. Try again.');haptic('error');}
  }catch{setMessage('Could not confirm redemption. Try again.');haptic('error');}
  finally{pending.current=false;setBusy(false);}
 }
 return <form className="xr-code" onSubmit={e=>{e.preventDefault();void redeem();}}>
  <label htmlFor="xr-code-input">Redeem code</label>
  <input id="xr-code-input" value={code} onChange={e=>{setCode(e.target.value);setMessage('');}} placeholder="Enter your code" maxLength={64} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={busy}/>
  <button className="xp-primary-button" type="submit" disabled={!valid||busy}>{busy?'Redeeming…':'Redeem'}</button>
  <p role="status" className={success?'xr-success':'xr-note'}>{message||'Enter a valid code to unlock a reward.'}</p>
 </form>;
}
