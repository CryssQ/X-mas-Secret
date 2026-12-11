import { useCallback, useEffect, useRef, useState } from 'react';
import { XIcon, type XIconName } from '../icons';
import { haptic } from '../../hooks/useHaptic';
import './XQuests.css';

type Reward = { kind: string; amount: number; delivery: string };
type Quest = { code: string; title: string; description: string; category: string; periodKey: string; target: number; progress: number; status: 'available'|'in_progress'|'completed'|'claimed'; rewards: Reward[]; pendingScore: number };
type Catalog = { score: number; dayKey: string; nextResetAt: string; hiddenSecrets: number; quests: Quest[]; stats: { completed: number; toClaim: number; unclaimedScore: number } };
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
export default function XQuests({onScoreChange}:{onScoreChange:(score:number)=>void}) {
 const [data,setData]=useState<Catalog|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState<string|null>(null);
 const [filter,setFilter]=useState('all');
 const [notice,setNotice]=useState('');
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
   if(!c.signal.aborted&&active.current){setData(result);scoreCallback.current(result.score);}
  }catch(e){if(!c.signal.aborted&&active.current)setError(e instanceof Error?e.message:'Quests unavailable.');}
  finally{if(!c.signal.aborted&&active.current)setLoading(false);}
 },[]);
 useEffect(()=>{active.current=true;void load();return()=>{active.current=false;controller.current?.abort();};},[load]);
 useEffect(()=>{if(!data?.nextResetAt||busy||loading||error)return;const delay=Date.parse(data.nextResetAt)-Date.now();if(!Number.isFinite(delay))return;const timer=window.setTimeout(()=>void load(),Math.max(1000,delay+500));return()=>window.clearTimeout(timer);},[data?.nextResetAt,busy,loading,error,load]);
 async function claim(q:Quest){
  if(lock.current||loading||!claimable(q))return;lock.current=true;setBusy(keyOf(q));setError('');setNotice('');
  try{const result=await request('claim',{action:'claim',questCode:q.code,periodKey:q.periodKey});
   if(Number.isFinite(result.score))scoreCallback.current(result.score);
   if(active.current){setData(old=>old?{...old,quests:old.quests.map(item=>keyOf(item)===keyOf(q)?{...item,status:'claimed',pendingScore:0}:item)}:old);setNotice(result.awarded>0?`+${result.awarded} Xmas Score received`:'Reward received');haptic('success');await load();}
  }catch(e){if(active.current){setError(e instanceof Error?e.message:'Claim failed.');haptic('error');}}
  finally{lock.current=false;if(active.current)setBusy(null);}
 }
 const visible=data?.quests.filter(q=>filter==='all'||q.category===filter)||[];
 return <div className="xq">
  {loading&&!data&&<div className="xq-state" role="status"><span className="xq-spinner"/>Loading quests…</div>}
  {error&&<div className="xq-state" role="alert"><span>{error}</span><button type="button" disabled={loading||!!busy} onClick={()=>void load()}>Retry</button></div>}
  {data&&<><div className="xq-summary"><div><strong>{data.stats.completed}</strong><small>Completed</small></div><div><strong>{data.quests.filter(claimable).length}</strong><small>To claim</small></div><div><strong>{data.quests.reduce((sum,q)=>sum+Number(q.pendingScore),0)}</strong><small>Unclaimed Score</small></div></div>
  <div className="xq-filters" aria-label="Quest categories"><button type="button" aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>All</button>{groups.filter(g=>data.quests.some(q=>q.category===g.code)||(g.code==='secret'&&data.hiddenSecrets>0)).map(g=><button type="button" key={g.code} aria-pressed={filter===g.code} onClick={()=>{haptic('selection');setFilter(g.code);}}>{g.title}</button>)}</div>
  <div className="xq-feedback" role="status">{notice}</div>
  {groups.filter(g=>visible.some(q=>q.category===g.code)||(g.code==='secret'&&data.hiddenSecrets>0&&(filter==='all'||filter==='secret'))).map(g=>{
   const quests=visible.filter(q=>q.category===g.code).sort((a,b)=>Number(claimable(b))-Number(claimable(a))||Number(a.status==='claimed')-Number(b.status==='claimed'));
   return <section className="xq-group" key={g.code}><header><h3>{g.title}</h3><small>{quests.filter(q=>q.status==='completed'||q.status==='claimed').length}/{quests.length+(g.code==='secret'?data.hiddenSecrets:0)}</small></header><div className="xq-list">{quests.map(q=>{
    const score=q.rewards.filter(r=>r.kind==='score'&&r.delivery==='claim').reduce((sum,r)=>sum+Number(r.amount),0);
    const done=q.status==='completed'||q.status==='claimed';
    return <div className="xq-row" key={keyOf(q)}><span className="xq-icon"><XIcon name={g.icon} size={22} strokeWidth={1.5}/></span><div className="xq-copy"><strong>{q.title}</strong><small>{q.category==='secret'?'Secret discovered':q.description}</small>{q.periodKey!=='once'&&q.periodKey!==data.dayKey&&<small>{q.periodKey}</small>}{score>0&&<span className="xq-reward">+{score} Score</span>}{!done&&q.target>1&&<><progress max={q.target} value={Math.min(q.target,q.progress)} aria-label={`${q.title} progress`}/><small>{q.progress}/{q.target}</small></>}</div>{claimable(q)?<button type="button" className="xq-claim" disabled={!!busy||loading} onClick={()=>void claim(q)}>{busy===keyOf(q)?'…':'Claim'}</button>:done?<span className="xq-done" aria-label="Completed"><XIcon name="check" size={22}/></span>:null}</div>;
   })}{g.code==='secret'&&data.hiddenSecrets>0&&<div className="xq-row"><span className="xq-icon"><XIcon name="lock" size={22}/></span><div className="xq-copy"><strong>Undiscovered secrets</strong><small>{data.hiddenSecrets} hidden</small></div></div>}</div></section>;
  })}
  {!visible.length&&!(data.hiddenSecrets>0&&(filter==='all'||filter==='secret'))&&<div className="xq-state">No quests available.</div>}
  <button type="button" className="xq-refresh" disabled={loading||!!busy} onClick={()=>void load()}>{loading?'Refreshing…':'Refresh quests'}</button></>}
 </div>;
}
