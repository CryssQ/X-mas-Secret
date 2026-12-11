import { useEffect, useRef, useState } from 'react';
import { XIcon } from '../icons';
import { haptic } from '../../hooks/useHaptic';
import './XReferralShare.css';
export default function XReferralShare({link,onCopy}:{link:string;onCopy:()=>void}) {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const pending=useRef(false);
  const mounted=useRef(true);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;controller.current?.abort();};},[]);
  async function share(){
    if(pending.current)return;
    const web=window.Telegram?.WebApp;
    if(!web?.shareMessage || (web.isVersionAtLeast && !web.isVersionAtLeast('8.0'))){setMessage('Sharing is unavailable in this Telegram version. Use Copy link.');return;}
    pending.current=true;setBusy(true);setMessage('');haptic('tap');
    const abort=new AbortController();controller.current=abort;
    const timer=window.setTimeout(()=>abort.abort(),15000);
    try{
      const response=await fetch('/api/referral',{method:'POST',headers:{Authorization:`tma ${web.initData}`},signal:abort.signal});
      const data=await response.json();
      if(!response.ok||!data.success||typeof data.id!=='string')throw new Error('prepare');
      if(!mounted.current)return;
      web.shareMessage(data.id,(sent)=>{if(!mounted.current)return;pending.current=false;setBusy(false);setMessage(sent?'Invitation shared.':'Invitation was not sent.');if(sent)haptic('success');});
    }catch{if(mounted.current){pending.current=false;setBusy(false);setMessage('Could not prepare invitation. Try again or copy the link.');haptic('error');}}
    finally{window.clearTimeout(timer);}
  }
  return <div className="x-referral-share">
    <img src="/assets/referral/invitation-telegram.jpg" width={1280} height={720} alt="Xmas Secret invitation"/>
    <h3>Share the Christmas magic</h3><p>Discover hidden secrets, collect festive ornaments and create your own Christmas identity.</p>
    <button type="button" className="xp-primary-button" disabled={busy} onClick={()=>void share()}><XIcon name="share" size={18}/>{busy?'Preparing invitation…':'Share invitation'}</button>
    <button type="button" className="xp-secondary-button" onClick={()=>{haptic('tap');onCopy();}}><XIcon name="copy" size={18}/>Copy link</button>
    <div className="xp-referral-link" title={link}>{link}</div>
    {message&&<p role="status">{message}</p>}
  </div>;
}
