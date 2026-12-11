import { useCallback, useEffect, useRef, useState } from 'react';
import { XIcon, type XIconName } from '../icons';
import { haptic } from '../../hooks/useHaptic';
import './XQuests.css';

type Reward = { kind: string; amount: number; delivery: string };
type Quest = { code: string; title: string; description: string; category: string; periodKey: string; target: number; progress: number; status: 'available'|'in_progress'|'completed'|'claimed'; rewards: Reward[]; pendingScore: number };
type History = {code:string;title:string;periodKey:string;rewardCode:string;kind:string;amount:number;receivedAt:string};
type Catalog = { history:History[];serverTime:string;globalRank:number|null; score: number; dayKey: string; nextResetAt: string; hiddenSecrets: number; quests: Quest[]; stats: { completed: number; toClaim: number; unclaimedScore: number } };
const groups: {code:string; title:string; icon:XIconName}[] = [
 {code:'getting_started',title:'Getting Started',icon:'identity'}, {code:'daily',title:'Daily Quests',icon:'snow'}, {code:'collection',title:'Collection',icon:'gift'}, {code:'milestone',title:'Milestones',icon:'trophy'}, {code:'secret',title:'Secrets',icon:'lock'}, {code:'seasonal',title:'Seasonal',icon:'star'}
];
const keyOf = (q:Quest) => `${q.code}:${q.periodKey}`;
const claimable = (q:Quest) => q.status==='completed' && q.rewards.some(r=>r.delivery==='claim');
async function request(action:string, body?:object, signal?:AbortSignal) {
 const initData=window.Telegram?.WebApp?.initData;
 if(!initData) throw new Error('Open XMAS SECRET in Telegram.');
 const res=await fetch(`/api/quests?action=${action}`,{method:body?'POST':'GET',headers:{Authorization:`tma ${initData}`,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal});
 if(res.status===401) throw new Error('Session expired. Reopen the app in Telegram.');
 if(!res.ok) throw new Error('Could not complete the request. Try again.');
 const data=await res.json();
 if(!data.success) throw new Error('Quests unavailable. Try again.');
 return data;
}
export default function XQuests({onScoreChange}:{onScoreChange:(score:number,rank?:number|null)=>void}) {
 const [data,setData]=useState<Catalog|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState<string|null>(null);
 const [filter,setFilter]=useState('all');
 const [notice,setNotice]=useState<{title:string;amount:number}|null>(null);
 const [historyOpen,setHistoryOpen]=useState(false);
 const clockOffset=useRef(0);
 const lock=useRef(false);
 const active=useRef(false);
 const controller=useRef<AbortController|null>(null);
 const scoreCallback=useRef(onScoreChange);
 useEffect(()=>{scoreCallback.current=onScoreChange;},[onScoreChange]);
 const load=useCallback(async()=>{
  controller.current?.abort(); const c=new AbortController(); controller.current=c;
  setLoading(true);setError('');
  try {const result=await request('progress',undefined,c.signal) as Catalog;
   if(!Array.isArray(result.quests)||!result.stats||!Number.isFinite(result.score)) throw new Error('Invalid quest response.');
   if(!c.signal.aborted&&active.current){clockOffset.current=Date.parse(result.serverTime)-Date.now();setData(result);scoreCallback.current(result.score,result.globalRank);}
  }catch(e){if(!c.signal.aborted&&active.current)setError(e instanceof Error?e.message:'Quests unavailable.');}
  finally{if(!c.signal.aborted&&active.current)setLoading(false);}
 },[]);
 useEffect(()=>{active.current=true;void load();return()=>{active.current=false;controller.current?.abort();};},[load]);
 useEffect(()=>{if(!data?.nextResetAt||busy||loading||error)return;const delay=Date.parse(data.nextResetAt)-Date.now()-(clockOffset.current||0);if(!Number.isFinite(delay))return;const timer=window.setTimeout(()=>{if(!lock.current)void load();},Math.max(1000,delay+500));return()=>window.clearTimeout(timer);},[data?.nextResetAt,busy,loading,error,load]);
 async function claim(q:Quest){
  if(lock.current||loading||!claimable(q))return;lock.current=true;setBusy(keyOf(q));setError('');setNotice(null);
  try{const result=await request('claim',{action:'claim',questCode:q.code,periodKey:q.periodKey});
   if(active.current&&Number.isFinite(result.score))scoreCallback.current(result.score);
   if(active.current){setData(old=>old?{...old,quests:old.quests.map(item=>keyOf(item)===keyOf(q)?{...item,status:'claimed',pendingScore:0}:item)}:old);setNotice({title:q.title,amount:Number(result.awarded)||0});haptic('success');await load();}
  }catch(e){if(active.current){setError(e instanceof Error?e.message:'Claim failed.');haptic('error');}}
  finally{lock.current=false;if(active.current)setBusy(null);}
 }
 useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(null),4000);return()=>window.clearTimeout(timer);},[notice]);
 useEffect(()=>{const refresh=()=>{if(document.visibilityState==='visible'&&!lock.current&&!loading)void load();};document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);return()=>{document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh);};},[load,loading]);
 const visible=data?.quests.filter(q=>filter==='all'||q.category===filter)||[];
 return <div className="xq">
  {loading&&!data&&<div className="xq-state" role="status"><span className="xq-spinner"/>Loading quests…</div>}
  {error&&<div className="xq-state" role="alert"><span>{error}</span><button type="button" disabled={loading||!!busy} onClick={()=>void load()}>Retry</button></div>}
  {data&&<><div className="xq-summary"><div><strong>{data.stats.completed}</strong><small>Completed</small></div><div><strong>{data.quests.filter(claimable).length}</strong><small>To claim</small></div><div><strong>{data.quests.reduce((sum,q)=>sum+Number(q.pendingScore),0)}</strong><small>Unclaimed Score</small></div></div>
  <div className="xq-filters" aria-label="Quest categories"><button type="button" aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>All</button>{groups.filter(g=>data.quests.some(q=>q.category===g.code)||(g.code==='secret'&&data.hiddenSecrets>0)).map(g=><button type="button" key={g.code} aria-pressed={filter===g.code} onClick={()=>{haptic('selection');setFilter(g.code);}}>{g.title}</button>)}</div>
  <div className="xq-feedback" role="status">{notice&&<div className="xq-toast"><XIcon name="check" size={24}/><div><strong>{notice.amount>0?'Reward claimed':'Reward confirmed'}</strong><small>{notice.title}</small></div>{notice.amount>0&&<b>+{notice.amount}</b>}</div>}</div>
  <button type="button" className="xq-refresh" aria-expanded={historyOpen} onClick={()=>setHistoryOpen(v=>!v)}>{historyOpen?'Hide reward history':'Reward history'}</button>
  {historyOpen&&<section className="xq-group"><header><h3>Reward history</h3><small>Latest 50</small></header><div className="xq-list">{(data.history??[]).map(h=><div className="xq-row" key={`${h.code}:${h.periodKey}:${h.rewardCode}`}><span className="xq-icon"><XIcon name="check" size={20}/></span><div className="xq-copy"><strong>{h.title}</strong><small>{new Date(h.receivedAt).toLocaleDateString('en-GB',{timeZone:'Europe/Kyiv'})}</small></div><span className="xq-reward">{h.kind==='score'?`+${h.amount} Score`:h.kind==='badge'?'Badge':'Reward'}</span></div>)}{!data.history?.length&&<div className="xq-state">No rewards yet.</div>}</div></section>}
  {groups.filter(g=>visible.some(q=>q.category===g.code)||(g.code==='secret'&&data.hiddenSecrets>0&&(filter==='all'||filter==='secret'))).map(g=>{
   const quests=visible.filter(q=>q.category===g.code).sort((a,b)=>Number(claimable(b))-Number(claimable(a))||Number(a.status==='claimed')-Number(b.status==='claimed'));
   const current=quests.filter(q=>q.periodKey==='once'||q.periodKey===data.dayKey);
   const total=current.length+(g.code==='secret'?data.hiddenSecrets:0);
   const completed=current.filter(q=>q.status==='completed'||q.status==='claimed').length;
   return <section className="xq-group" key={g.code}><header><h3>{g.title}</h3><small>{completed}/{total}</small></header>{total>0&&<progress className="xq-category-progress" max={total} value={completed} aria-label={`${g.title} progress`}/>}<div className="xq-list">{quests.map(q=>{
    const score=q.rewards.filter(r=>r.kind==='score'&&r.delivery==='claim').reduce((sum,r)=>sum+Number(r.amount),0);
    const done=q.status==='completed'||q.status==='claimed';
    return <div className="xq-row" key={keyOf(q)}><span className="xq-icon"><XIcon name={g.icon} size={22} strokeWidth={1.5}/></span><div className="xq-copy"><strong>{q.title}</strong><small>{q.category==='secret'?'Secret discovered':q.description}</small>{q.periodKey!=='once'&&q.periodKey!==data.dayKey&&<small>{q.periodKey}</small>}{score>0&&<span className="xq-reward">+{score} Score</span>}{!done&&q.target>1&&<><progress max={q.target} value={Math.min(q.target,q.progress)} aria-label={`${q.title} progress`}/><small>{q.progress}/{q.target}</small></>}</div>{claimable(q)?<button type="button" className="xq-claim" disabled={!!busy||loading} onClick={()=>void claim(q)}>{busy===keyOf(q)?'…':'Claim'}</button>:done?<span className="xq-done" aria-label="Completed"><XIcon name="check" size={22}/></span>:null}</div>;
   })}{g.code==='secret'&&data.hiddenSecrets>0&&<div className="xq-row"><span className="xq-icon"><XIcon name="lock" size={22}/></span><div className="xq-copy"><strong>Undiscovered secrets</strong><small>{data.hiddenSecrets} hidden</small></div></div>}</div></section>;
  })}
  {!visible.length&&!(data.hiddenSecrets>0&&(filter==='all'||filter==='secret'))&&<div className="xq-state">No quests available.</div>}
  <button type="button" className="xq-refresh" disabled={loading||!!busy} onClick={()=>void load()}>{loading?'Refreshing…':'Refresh quests'}</button></>}
 </div>;
}
