import { exportReverse } from "./exportReverse";
import { questEvent, discoverHiddenStar } from "../../lib/questEvents";
import { useEffect, useRef, useState } from 'react';
import type { User } from '../../types';
import XSheet from '../ui/XSheet';
import './XPassport.css';
import XPassportReverse from './XPassportReverse';
import { haptic } from '../../hooks/useHaptic';
import { XIcon } from '../icons';

export default function XPassport({user,globalRank,openRequest=0}: {user: User; globalRank: number | null;openRequest?:number}) {
  const [open,setOpen]=useState(false);
  const [reverse,setReverse]=useState(false);
  const unlocked=user.badges.some(b=>b.code==='hidden_star');
  const reverseRoot=useRef<HTMLDivElement>(null);
  async function onDiscover(angle:number){await discoverHiddenStar(angle);}

  const swipe=useRef<{x:number;y:number;id:number}|null>(null);
  function flip(next:boolean){if(busy || next===reverse)return;setReverse(next);haptic("tap");}

  const [customize,setCustomize]=useState(false);
  const [photoLoading,setPhotoLoading]=useState(false);
  const [photoFailed,setPhotoFailed]=useState(false);
  const [photoError,setPhotoError]=useState('');
  const [named,setNamed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const canvas=useRef<HTMLCanvasElement>(null);
  const telegram=window.Telegram?.WebApp;
  const supported=!!telegram?.shareToStory && (telegram.isVersionAtLeast?.('7.8') ?? true);
  const [mediaUrl,setMediaUrl]=useState('');
  const [action,setAction]=useState<'save'|'story'>('story');
  const inFlight=useRef(false);
  const generation=useRef(0);
  useEffect(()=>{generation.current++;setMediaUrl('');},[open,named,user,reverse]);
  const early=user.badges.some(b=>b.code==='early_bird');
  const [citizen,setCitizen]=useState('');
  const [photo,setPhoto]=useState<HTMLImageElement|null>(null);
  const [includePhoto,setIncludePhoto]=useState(false);
  const [includeUsername,setIncludeUsername]=useState(false);
  useEffect(()=>{
    if(!open)return;
    const controller=new AbortController();
    fetch('/api/passport?meta=1',{headers:{Authorization:`tma ${telegram?.initData ?? ''}`},signal:controller.signal})
      .then(async r=>{if(!r.ok)throw new Error('Could not load citizen number');return r.json();})
      .then(d=>{if(!controller.signal.aborted)setCitizen(String(d.citizenNumber));})
      .catch(()=>{if(!controller.signal.aborted){setCitizen('');setError('Could not load citizen number. Reopen passport.');}});
    return ()=>controller.abort();
  },[open,telegram?.initData]);
  useEffect(()=>{
    setPhoto(null);setPhotoFailed(false);setPhotoLoading(false);setPhotoError('');
    if(!open||!includePhoto)return;
    const controller=new AbortController();let active=true;
    setPhotoLoading(true);
    fetch('/api/passport?avatar=1',{headers:{Authorization:`tma ${telegram?.initData ?? ''}`},signal:controller.signal})
      .then(async r=>{const data=await r.json().catch(()=>null);if(!r.ok)throw new Error((typeof data?.error==='string' && /^AVATAR_[A-Z0-9_]+$/.test(data.error))?data.error:`AVATAR_HTTP_${r.status}`);if(typeof data?.dataUrl!=='string'||!/^data:image\/(jpeg|png|webp|svg\+xml);base64,/.test(data.dataUrl))throw new Error('AVATAR_RESPONSE_FORMAT');return data.dataUrl;})
      .then(dataUrl=>{if(!active)return;const img=new Image();img.onload=()=>{if(active){setPhoto(img);setPhotoLoading(false);}};img.onerror=()=>{if(active){setPhotoFailed(true);setPhotoError('AVATAR_DECODE');setPhotoLoading(false);}};img.src=dataUrl;})
      .catch(e=>{if(active){setPhotoFailed(true);setPhotoError(e instanceof Error&&/^AVATAR_[A-Z0-9_]+$/.test(e.message)?e.message:'AVATAR_REQUEST_FAILED');setPhotoLoading(false);}});
    return ()=>{active=false;controller.abort();};
  },[open,includePhoto,telegram?.initData]);
  useEffect(()=>{generation.current++;setMediaUrl('');},[citizen,photo,includePhoto,includeUsername,globalRank]);
  useEffect(()=>{
    if(!open||!canvas.current)return;
    const c=canvas.current.getContext('2d');if(!c)return;
    const g=c.createLinearGradient(0,0,1580,1000);g.addColorStop(0,'#315b46');g.addColorStop(.48,'#192820');g.addColorStop(1,'#0b100e');
    c.fillStyle=g;c.fillRect(0,0,1580,1000);
    c.strokeStyle='#d4b87a';c.lineWidth=3;c.strokeRect(24,24,1532,952);
    c.globalAlpha=.12;for(let i=0;i<24;i++){c.beginPath();c.ellipse(1430,490,100+i*22,200+i*18,-.5,0,Math.PI*2);c.stroke();}c.globalAlpha=1;
    const text=(v:string,x:number,y:number,size:number,color='#f2eee5',weight='400',max=900)=>{c.font=`${weight} ${size}px Arial`;c.fillStyle=color;c.textAlign='left';c.fillText(v,x,y,max);};
    const field=(label:string,value:string,x:number,y:number)=>{text(label,x,y,28,'#b1c2b5','600',460);text(value,x,y+57,45,'#f2eee5','700',460);};
    text('XMAS CITIZEN',76,120,70,'#ead7a9','700');text('ISSUED BY XMAS SECRET  /  2026 EDITION',80,170,28,'#b1c2b5','600');
    c.save();c.beginPath();c.roundRect(76,240,390,470,32);c.clip();c.fillStyle='#30483a';c.fillRect(76,240,390,470);
    if(includePhoto&&photo){const scale=Math.max(390/photo.width,470/photo.height);c.drawImage(photo,76+(390-photo.width*scale)/2,240+(470-photo.height*scale)/2,photo.width*scale,photo.height*scale);}else{c.strokeStyle='#d4b87a';c.lineWidth=5;c.beginPath();c.moveTo(271,340);c.lineTo(401,470);c.lineTo(271,600);c.lineTo(141,470);c.closePath();c.stroke();c.fillStyle='#d4b87a';c.beginPath();c.arc(271,450,24,0,Math.PI*2);c.fill();c.fillRect(261,450,20,75);}c.restore();
    text(named?(user.firstName||'Winter Member'):'Winter Member',520,300,76,'#f2eee5','700',970);
    text(includeUsername&&user.username?'@'+user.username:early?'FIRST GENERATION':'WINTER MEMBER',524,358,34,'#d4b87a','600',950);
    const issued=new Date(user.createdAt);const date=Number.isFinite(issued.getTime())?issued.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Europe/Kyiv'}):'—';
    field('CITIZEN NO.',citizen?citizen.padStart(6,'0'):'—',524,435);field('MEMBER SINCE',date,1040,435);
    field('XMAS SCORE',String(user.score),524,555);field('ACHIEVEMENTS',String(user.badges.length),1040,555);
    field('REFERRALS',String(user.referrals),524,675);field(user.isPublic&&globalRank!==null?'GLOBAL RANK':'SEASON',user.isPublic&&globalRank!==null?`#${globalRank}`:'2026',1040,675);
    text(early?'FIRST GENERATION':'2026 EDITION',76,770,30,'#d4b87a','700',390);
    c.strokeStyle='#d4b87a';c.globalAlpha=.5;c.beginPath();c.moveTo(76,820);c.lineTo(1504,820);c.stroke();c.globalAlpha=1;
    text(`XMAS / CITIZEN / 2026 / ${citizen?citizen.padStart(6,'0'):'MEMBER'}`,76,880,32,'#b1c2b5','600',1420);
    text('Every Christmas has a secret.   •   @xmas_secret_bot',76,935,28,'#d4b87a','400',1420);
  },[open,named,user,early,citizen,photo,includePhoto,includeUsername,globalRank]);
  async function prepare(next: 'save'|'story') {
    if((reverse&&!unlocked) || !canvas.current || inFlight.current)return;
    inFlight.current=true;
    const currentGeneration=generation.current;
    setError('');setAction(next);setBusy(true);
    try {
      let preparedUrl=mediaUrl;
      if(!preparedUrl){
      const response=await fetch('/api/passport',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`tma ${telegram?.initData ?? ''}`},body:JSON.stringify({side:reverse?'reverse':'front',png:reverse&&reverseRoot.current?await exportReverse(reverseRoot.current):canvas.current.toDataURL('image/png').split(',')[1]})});
      const raw=await response.text();
      let data;try{data=JSON.parse(raw);}catch{throw new Error(`Passport API returned HTTP ${response.status}, not JSON.`);}
      if(!response.ok||typeof data.token!=='string')throw new Error(data.error||`Passport API: HTTP ${response.status}`);
      const url=new URL('/api/passport',window.location.origin);url.searchParams.set('token',data.token);
      preparedUrl=url.href;
      if(currentGeneration!==generation.current)return;
      setMediaUrl(preparedUrl);
      }
      if(currentGeneration===generation.current)launch(next,preparedUrl);
    }catch(e){setError(e instanceof Error?e.message:'Could not prepare image');}finally{inFlight.current=false;setBusy(false);}
  }
  function launch(action: 'save'|'story', mediaUrl: string){
    setError('');
    try{
      if(action==='story'){
        if(!supported||!telegram?.shareToStory)throw new Error('Stories are not supported by this Telegram client.');
        telegram.shareToStory(mediaUrl,{text:'Every Christmas has a secret. @xmas_secret_bot'});
      }else if(telegram?.downloadFile && (telegram.isVersionAtLeast?.('8.0') ?? true)){
        telegram.downloadFile({url:mediaUrl,file_name:'xmas-passport.png'},()=>{});
      }else if(telegram?.openLink){telegram.openLink(mediaUrl);}
      else{window.open(mediaUrl,'_blank','noopener,noreferrer');}
    }catch(e){setError(e instanceof Error?e.message:'Telegram could not open the image');}
  }
  function openPassport(){setReverse(false);swipe.current=null;haptic("tap");setNamed(user.isPublic);setIncludePhoto(user.isPublic);setIncludeUsername(user.isPublic);setCustomize(false);setError('');setMediaUrl('');setOpen(true);questEvent("passport_open");}
  const lastRequest=useRef(0);
  useEffect(()=>{if(openRequest>lastRequest.current){lastRequest.current=openRequest;openPassport();}},[openRequest]);
  return <section className="xp-section"><button className="xs-passport-entry" type="button" onClick={openPassport}><span className="xs-passport-mark"><XIcon name="identity" size={28} strokeWidth={1.5}/></span><span><strong>Xmas Passport</strong><small>Your seasonal identity</small></span><span aria-hidden="true">›</span></button><XSheet open={open} onClose={()=>{generation.current++;setOpen(false);}} title="Secret Passport"><div className="xs-passport-content"><div className="xp-flip-stage" onPointerDown={e=>{if(busy||!e.isPrimary||e.button!==0||(e.target instanceof Element && e.target.closest("[data-seal-control]")))return;swipe.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerCancel={()=>{swipe.current=null;}} onLostPointerCapture={()=>{swipe.current=null;}} onPointerUp={e=>{const start=swipe.current;swipe.current=null;if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.5)flip(!reverse);}}>
      <div className={`xp-flip-card${reverse?' xp-is-reverse':''}`}>
        <div className="xp-flip-face" aria-hidden={reverse}><canvas ref={canvas} width={1580} height={1000} aria-label="Passport preview"/></div>
        <div className="xp-flip-face xp-flip-back" ref={reverseRoot} aria-hidden={!reverse}><XPassportReverse active={open && reverse} unlocked={unlocked} onDiscover={onDiscover}/></div>
      </div>
    </div><div className="xp-side-indicator" role="group" aria-label="Passport sides"><button type="button" aria-label="Front side" aria-pressed={!reverse} disabled={busy} onClick={()=>flip(false)}><span/></button><button type="button" aria-label="Reverse side" aria-pressed={reverse} disabled={busy} onClick={()=>flip(true)}><span/></button></div><button type="button" className="xs-passport-customize" aria-expanded={customize} onClick={()=>setCustomize(v=>!v)} disabled={busy}><span>Customize passport</span><span aria-hidden="true">{customize?'−':'+'}</span></button>{customize&&<div className="xs-passport-options">{[{label:'First name',checked:named,change:setNamed},{label:'Username',checked:includeUsername,change:setIncludeUsername},{label:'Avatar',checked:includePhoto,change:setIncludePhoto}].map(option=><label key={option.label}><span>{option.label}</span><input type="checkbox" role="switch" checked={option.checked} disabled={busy} onChange={e=>option.change(e.target.checked)}/></label>)}</div>}{photoLoading&&<p>Loading avatar…</p>}{includePhoto&&photoFailed&&<p>Avatar unavailable ({photoError}). Using brand symbol.</p>}<button className="xp-primary-button" disabled={(reverse&&!unlocked)||!supported||busy||(!reverse&&(photoLoading||!citizen))} onClick={()=>void prepare('story')}>{busy&&action==='story'?'Preparing…':'Share to Story'}</button><button className="xp-primary-button xs-passport-secondary" disabled={(reverse&&!unlocked)||busy||(!reverse&&(photoLoading||!citizen))} onClick={()=>void prepare('save')}>{busy&&action==='save'?'Preparing…':'Save Passport'}</button>{reverse&&!unlocked&&<p>Reverse export is locked.</p>}<p className="xs-passport-note">Export creates a public image link for up to 24 hours. Only selected details are included.</p>{!supported&&<p>Stories require a supported Telegram client.</p>}{error&&<p role="alert">{error}</p>}</div></XSheet></section>;
}
