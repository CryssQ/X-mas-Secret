import { useEffect, useRef, useState } from 'react';
import { XIcon } from '../icons';
import { haptic } from '../../hooks/useHaptic';
import './XReferralShare.css';
export default function XReferralShare({link,onCopy}:{link:string;onCopy:()=>Promise<void>}) {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [copied,setCopied]=useState(false);
  const [shared,setShared]=useState(false);
  const shareTimer=useRef<number|undefined>(undefined);
  const copyTimer=useRef<number|undefined>(undefined);
  useEffect(()=>()=>{window.clearTimeout(copyTimer.current);window.clearTimeout(shareTimer.current);},[]);
  async function copy(){try{await onCopy();if(!mounted.current)return;setCopied(true);setMessage('');haptic('success');window.clearTimeout(copyTimer.current);copyTimer.current=window.setTimeout(()=>setCopied(false),1800);}catch{if(mounted.current){setMessage('Could not copy link. Try again.');haptic('error');}}}
  const pending=useRef(false);
  const mounted=useRef(true);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;controller.current?.abort();};},[]);
  async function share(){
    if(pending.current)return;
    const web=window.Telegram?.WebApp;
    if(!web?.shareMessage || (web.isVersionAtLeast && !web.isVersionAtLeast('8.0'))){setMessage('Sharing is unavailable in this Telegram version. Use Copy link.');return;}
    pending.current=true;setBusy(true);setShared(false);window.clearTimeout(shareTimer.current);setMessage('');haptic('tap');
    const abort=new AbortController();controller.current=abort;
    const timer=window.setTimeout(()=>abort.abort(),15000);
    try{
      const response=await fetch('/api/referral',{method:'POST',headers:{Authorization:`tma ${web.initData}`},signal:abort.signal});
      const data=await response.json();
      if(!response.ok||!data.success||typeof data.id!=='string')throw new Error('prepare');
      if(!mounted.current)return;
      web.shareMessage(data.id,(sent)=>{if(!mounted.current)return;pending.current=false;setBusy(false);setMessage('');if(sent){setShared(true);haptic('success');shareTimer.current=window.setTimeout(()=>setShared(false),1800);}});
    }catch{if(mounted.current){pending.current=false;setBusy(false);setMessage('Could not prepare invitation. Try again or copy the link.');haptic('error');}}
    finally{window.clearTimeout(timer);}
  }
  return <div className="x-referral-share">
    <img src="/assets/referral/invitation-telegram.jpg" width={1280} height={720} alt="Xmas Secret invitation"/>
    <div className="x-referral-intro"><h3>Magic is better together.</h3><p>Invite your friends to discover the secrets of Christmas.</p></div>
    <div className="x-referral-actions">
    <button type="button" className="xp-primary-button" disabled={busy} onClick={()=>void share()}><span className={shared?"x-referral-confirmed":"x-referral-action-icon"}><XIcon name={shared?"check":"share"} size={20}/></span>{busy?'Preparing…':shared?'Invitation shared':'Share invitation'}</button>
    <button type="button" className="xp-secondary-button" disabled={!link} aria-label={copied?'Link copied':'Copy link'} title={copied?'Link copied':'Copy link'} onClick={()=>void copy()}><span className={copied?"x-referral-confirmed":"x-referral-action-icon"}><XIcon name={copied?'check':'copy'} size={22}/></span></button>
    </div>
    {message&&<p role="status">{message}</p>}
    <span className="x-referral-sr" role="status">{shared?"Invitation shared.":copied?"Link copied.":""}</span>
  </div>;
}
