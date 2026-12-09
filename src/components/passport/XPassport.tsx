import { useEffect, useRef, useState } from 'react';
import type { User } from '../../types';
import XSheet from '../ui/XSheet';
import './XPassport.css';

export default function XPassport({user}: {user: User}) {
  const [open,setOpen]=useState(false);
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
  useEffect(()=>{
    if(!open || !canvas.current) return;
    const ctx=canvas.current.getContext('2d'); if(!ctx) return;
    const g=ctx.createLinearGradient(0,0,720,1280);g.addColorStop(0,'#294337');g.addColorStop(1,'#0B100E');
    ctx.fillStyle=g;ctx.fillRect(0,0,720,1280);
    ctx.strokeStyle='#D4B87A';ctx.lineWidth=2;ctx.strokeRect(36,48,648,1184);ctx.globalAlpha=.35;ctx.strokeRect(48,60,624,1160);ctx.globalAlpha=1;
    const text=(s:string,y:number,size:number,color='#F2EEE5',font='Arial')=>{ctx.textAlign='center';ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(s,360,y,580);};
    text('X M A S   S E C R E T',130,24,'#D4B87A');text('Secret Passport',220,64,'#EAD7A9','Georgia');
    ctx.beginPath();ctx.moveTo(360,290);ctx.lineTo(430,360);ctx.lineTo(360,430);ctx.lineTo(290,360);ctx.closePath();ctx.stroke();
    ctx.fillStyle='#D4B87A';ctx.beginPath();ctx.arc(360,350,12,0,Math.PI*2);ctx.fill();ctx.fillRect(355,350,10,35);
    text(named?(user.firstName||'Winter Member'):'Winter Member',535,46);text(early?'FIRST GENERATION':'MEMBER',590,24,'#D4B87A');
    text('XMAS SCORE',710,22,'#B1B9B3');text(String(user.score),775,64);text(`${user.badges.length} ACHIEVEMENTS`,860,26,'#D4B87A');
    const year=new Date(user.createdAt).getUTCFullYear();text(`MEMBER SINCE ${Number.isFinite(year)?year:'2026'}`,945,25);
    text(early?'PRE-SEASON 2026':'2026 EDITION',1060,28,'#D4B87A');text('Every Christmas has a secret.',1150,28,'#B1B9B3','Georgia');
  },[open,named,user,early]);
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
        telegram.downloadFile({url:mediaUrl,file_name:'xmas-passport.png'},accepted=>{if(!accepted)setError('Download was not accepted.');});
      }else if(telegram?.openLink){telegram.openLink(mediaUrl);}
      else{window.open(mediaUrl,'_blank','noopener,noreferrer');}
    }catch(e){setError(e instanceof Error?e.message:'Telegram could not open the image');}
  }
  return <section className="xp-section"><h2 className="xp-section-title">Secret Passport</h2><button className="xs-passport-entry" type="button" onClick={()=>{setNamed(false);setError('');setMediaUrl('');setOpen(true);}}><span className="xs-passport-mark">◇</span><span><strong>Your winter identity</strong><small>View your seasonal passport</small></span><span aria-hidden="true">›</span></button><XSheet open={open} onClose={()=>{generation.current++;setOpen(false);}} title="Secret Passport"><div className="xs-passport-content"><canvas ref={canvas} width={720} height={1280} aria-label="Passport preview"/><label><input type="checkbox" checked={named} disabled={busy} onChange={e=>setNamed(e.target.checked)}/> Include my first name</label><p>Sharing creates a public image link for up to 24 hours. Your username, avatar and account ID are not included. Stories may remain visible according to Telegram settings.</p><button className="xp-primary-button" disabled={!supported||busy} onClick={()=>void prepare('story')}>{busy&&action==='story'?'Preparing…':'Share to Story'}</button><button className="xp-primary-button xs-passport-secondary" disabled={busy} onClick={()=>void prepare('save')}>{busy&&action==='save'?'Preparing…':'Save Passport'}</button>{!supported&&<p>Stories require a supported Telegram mobile client. You can save the image instead.</p>}{error&&<p role="alert">{error}</p>}</div></XSheet></section>;
}
