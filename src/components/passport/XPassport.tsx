import { useEffect, useRef, useState } from 'react';
import type { User } from '../../types';
import XSheet from '../ui/XSheet';
import './XPassport.css';

export default function XPassport({user,globalRank}: {user: User; globalRank: number | null}) {
  const [open,setOpen]=useState(false);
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
  useEffect(()=>{generation.current++;setMediaUrl('');},[open,named,user]);
  const early=user.badges.some(b=>b.code==='early_bird');
  const [citizen,setCitizen]=useState('');
  const [intelligence,setIntelligence]=useState<{profilePhotos:number|null;photosStatus:string}|null>(null);
  const [statsBusy,setStatsBusy]=useState(false);
  const [includeStats,setIncludeStats]=useState(false);
  const statsRequest=useRef<AbortController|null>(null);
  useEffect(()=>()=>{statsRequest.current?.abort();},[]);
  async function loadIntelligence(){
    if(statsBusy)return;
    const controller=new AbortController();statsRequest.current=controller;
    setStatsBusy(true);setIntelligence(null);
    try{
      const r=await fetch('/api/passport?intelligence=1',{headers:{Authorization:`tma ${telegram?.initData ?? ''}`},signal:controller.signal});
      if(!r.ok)throw new Error(`HTTP_${r.status}`);
      const d=await r.json();
      if(!controller.signal.aborted)setIntelligence({profilePhotos:Number.isSafeInteger(d.profilePhotos)&&d.profilePhotos>=0?d.profilePhotos:null,photosStatus:typeof d.photosStatus==='string'?d.photosStatus:'unavailable'});
    }catch{if(!controller.signal.aborted)setIntelligence({profilePhotos:null,photosStatus:'request_failed'});}
    finally{if(!controller.signal.aborted)setStatsBusy(false);}
  }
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
  useEffect(()=>{generation.current++;setMediaUrl('');},[citizen,photo,includePhoto,includeUsername,globalRank,intelligence,includeStats]);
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
    if(includeStats&&intelligence?.profilePhotos!=null)text(`VISIBLE PROFILE PHOTOS: ${intelligence.profilePhotos}`,524,790,30,'#d4b87a','600',970);
    c.strokeStyle='#d4b87a';c.globalAlpha=.5;c.beginPath();c.moveTo(76,820);c.lineTo(1504,820);c.stroke();c.globalAlpha=1;
    text(`XMAS / CITIZEN / 2026 / ${citizen?citizen.padStart(6,'0'):'MEMBER'}`,76,880,32,'#b1c2b5','600',1420);
    text('Every Christmas has a secret.   •   @xmas_secret_bot',76,935,28,'#d4b87a','400',1420);
  },[open,named,user,early,citizen,photo,includePhoto,includeUsername,globalRank,intelligence,includeStats]);
  async function prepare(next: 'save'|'story') {
    if(!canvas.current || inFlight.current)return;
    inFlight.current=true;
    const currentGeneration=generation.current;
    setError('');setAction(next);setBusy(true);
    try {
      let preparedUrl=mediaUrl;
      if(!preparedUrl){
      const response=await fetch('/api/passport',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`tma ${telegram?.initData ?? ''}`},body:JSON.stringify({png:canvas.current.toDataURL('image/png').split(',')[1]})});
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
  return <section className="xp-section"><h2 className="xp-section-title">Secret Passport</h2><button className="xs-passport-entry" type="button" onClick={()=>{setNamed(user.isPublic);setIncludePhoto(user.isPublic);setIncludeUsername(user.isPublic);setCustomize(false);setIncludeStats(false);setIntelligence(null);setStatsBusy(false);setError('');setMediaUrl('');setOpen(true);}}><span className="xs-passport-mark">◇</span><span><strong>Your winter identity</strong><small>View your seasonal passport</small></span><span aria-hidden="true">›</span></button><XSheet open={open} onClose={()=>{generation.current++;statsRequest.current?.abort();setStatsBusy(false);setOpen(false);}} title="Secret Passport"><div className="xs-passport-content"><canvas ref={canvas} width={1580} height={1000} aria-label="Passport preview"/><button type="button" className="xs-passport-customize" aria-expanded={customize} onClick={()=>setCustomize(v=>!v)} disabled={busy}><span>Customize passport</span><span aria-hidden="true">{customize?'−':'+'}</span></button>{customize&&<div className="xs-passport-options">{[{label:'First name',checked:named,change:setNamed},{label:'Username',checked:includeUsername,change:setIncludeUsername},{label:'Avatar',checked:includePhoto,change:setIncludePhoto}].map(option=><label key={option.label}><span>{option.label}</span><input type="checkbox" role="switch" checked={option.checked} disabled={busy} onChange={e=>option.change(e.target.checked)}/></label>)}<button type="button" className="xs-passport-customize" disabled={statsBusy||busy} onClick={()=>void loadIntelligence()}>{statsBusy?'Checking Telegram…':'Check Telegram statistics'}</button>{intelligence&&<><p>{intelligence.profilePhotos===null?`Profile photos unavailable (${intelligence.photosStatus})`:`Visible profile photos: ${intelligence.profilePhotos}`}</p>{intelligence.profilePhotos!==null&&<label><span>Include photo count</span><input type="checkbox" role="switch" checked={includeStats} disabled={busy} onChange={e=>setIncludeStats(e.target.checked)}/></label>}</>}</div>}{photoLoading&&<p>Loading avatar…</p>}{includePhoto&&photoFailed&&<p>Avatar unavailable ({photoError}). Using brand symbol.</p>}<button className="xp-primary-button" disabled={!supported||busy||photoLoading||!citizen} onClick={()=>void prepare('story')}>{busy&&action==='story'?'Preparing…':'Share to Story'}</button><button className="xp-primary-button xs-passport-secondary" disabled={busy||photoLoading||!citizen} onClick={()=>void prepare('save')}>{busy&&action==='save'?'Preparing…':'Save Passport'}</button><p className="xs-passport-note">Export creates a public image link for up to 24 hours. Only selected details are included.</p>{!supported&&<p>Stories require a supported Telegram client.</p>}{error&&<p role="alert">{error}</p>}</div></XSheet></section>;
}
