import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { XIcon, type XIconName } from '../icons';
import { haptic } from '../../hooks/useHaptic';
import { XAnimatedIcon, XEffect } from '../motion';
import './XQuests.css';

type Reward = { kind: string; amount: number; delivery: string };
type Quest = { code: string; title: string; description: string; category: string; periodKey: string; target: number; progress: number; status: 'available'|'in_progress'|'completed'|'claimed'; rewards: Reward[]; pendingScore: number };
type History = {code:string;title:string;periodKey:string;rewardCode:string;kind:string;amount:number;receivedAt:string};
type Catalog = { dailyReadyAt?:string; season?:string; history:History[];serverTime:string;globalRank:number|null; score: number; dayKey: string; nextResetAt: string; hiddenSecrets: number; quests: Quest[]; stats: { completed: number; toClaim: number; unclaimedScore: number } };
const icons: Record<string,XIconName> = {
 join_community:'community',christmas_spirit:'tree',your_identity:'identity',first_surprise:'gift',make_it_yours:'award',daily_surprise:'calendar',christmas_moment:'snow',share_magic:'share',show_identity:'mail',common_collector:'gem',uncommon_collector:'gem',rare_collector:'gem',epic_collector:'gem',legendary_collector:'crown',mythic_collector:'star',halfway_there:'collection',genesis_collector:'collection',badge_hunter:'award',badge_master:'shield',hall_of_fame:'trophy',ornament_keeper:'collection',winter_collector:'snow',christmas_archivist:'archive',tree_whisperer:'tree'
};
const keyOf = (q:Quest) => `${q.code}:${q.periodKey}`;
const claimable = (q:Quest) => q.status==='completed' && q.rewards.some(r=>r.delivery==='claim');
async function request(action:string, body?:object, signal?:AbortSignal) {
 const initData=window.Telegram?.WebApp?.initData;
 if(!initData) throw new Error('Open XMAS SECRET in Telegram.');
 const res=await fetch(`/api/quests?action=${action}`,{method:body?'POST':'GET',headers:{Authorization:`tma ${initData}`,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',signal});
 if(res.status===401) throw new Error('Session expired. Reopen the app in Telegram.');
 if(res.status===503) throw new Error('Subscription check unavailable. Try again later.');
 if(!res.ok) throw new Error('Could not complete the request. Try again.');
 const data=await res.json();
 if(!data.success) throw new Error('Quests unavailable. Try again.');
 return data;
}
export type QuestDestination = "passport"|"gift"|"badges"|"tree";
const destinations: Record<string, {target:QuestDestination;label:string}> = {your_identity:{target:"passport",label:"Open"},first_surprise:{target:"gift",label:"Open"},daily_surprise:{target:"gift",label:"Open"},make_it_yours:{target:"badges",label:"Select"},christmas_moment:{target:"tree",label:"Go"}};
export default function XQuests({onScoreChange,historyOpen,onHistoryChange,onNavigate}:{onNavigate:(target:QuestDestination)=>void;onScoreChange:(score:number,rank?:number|null)=>void;historyOpen:boolean;onHistoryChange:(open:boolean)=>void}) {
 const [communityMessage,setCommunityMessage]=useState('');
 const [nameHelp,setNameHelp]=useState(false);
 const [data,setData]=useState<Catalog|null>(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState<string|null>(null);
 const [filter,setFilter]=useState<'active'|'completed'>('active');
 const [celebration,setCelebration]=useState<{key:string;amount:number}|null>(null);
 const returnCheck=useRef(false);
 const returnTimer=useRef<number|undefined>(undefined);
 const animationTimer=useRef<number|undefined>(undefined);
 const animationResolve=useRef<(()=>void)|null>(null);

 const clockOffset=useRef(0);
 const lock=useRef(false);
 const active=useRef(false);
 const controller=useRef<AbortController|null>(null);
 const scoreCallback=useRef(onScoreChange);
 useEffect(()=>{scoreCallback.current=onScoreChange;},[onScoreChange]);
 const load=useCallback(async()=>{
  if(controller.current && !controller.current.signal.aborted)return; const c=new AbortController(); controller.current=c;
  setLoading(true);setError('');
  try {const result=await request('progress',undefined,c.signal) as Catalog;
   if(!Array.isArray(result.quests)||!result.stats||!Number.isFinite(result.score)) throw new Error('Invalid quest response.');
   if(!c.signal.aborted&&active.current){clockOffset.current=Date.parse(result.serverTime)-Date.now();setData(result);scoreCallback.current(result.score,result.globalRank);}
  }catch(e){if(!c.signal.aborted&&active.current)setError(e instanceof Error?e.message:'Quests unavailable.');}
  finally{if(controller.current===c)controller.current=null;if(!c.signal.aborted&&active.current)setLoading(false);}
 },[]);
 useEffect(()=>{active.current=true;void load();return()=>{active.current=false;controller.current?.abort();controller.current=null;window.clearTimeout(returnTimer.current);window.clearTimeout(animationTimer.current);animationResolve.current?.();returnCheck.current=false;};},[load]);
 useEffect(()=>{if(!data?.nextResetAt||busy||loading||error)return;const now=Date.now()+(clockOffset.current||0);const ready=Date.parse(data.dailyReadyAt??'');const delay=Math.min(Date.parse(data.nextResetAt),Number.isFinite(ready)&&ready>now?ready:Infinity)-now;if(!Number.isFinite(delay))return;const timer=window.setTimeout(()=>{if(!lock.current)void load();},Math.max(1000,delay+500));return()=>window.clearTimeout(timer);},[data?.nextResetAt,data?.dailyReadyAt,busy,loading,error,load]);
 async function checkCommunity(){
  if(lock.current||controller.current)return;lock.current=true;setBusy('community');setCommunityMessage('');
  try {const result=await request('check_community',{action:'check_community'});if(!active.current)return;
   if(result.member){returnCheck.current=false;haptic('success');await load();}else setCommunityMessage('Not subscribed yet. You can check again.');
  }catch(e){if(active.current)setCommunityMessage(e instanceof Error?e.message:'Check unavailable.');}
  finally{lock.current=false;if(active.current)setBusy(null);}
 }
 function joinCommunity(){if(lock.current||loading)return;returnCheck.current=true;const url='https://t.me/xmas_secret';try{const app=window.Telegram?.WebApp;if(app?.openTelegramLink)app.openTelegramLink(url);else window.open(url,'_blank','noopener,noreferrer');}catch{setCommunityMessage('Open @xmas_secret in Telegram, then check again.');}void checkCommunity();}
 async function claim(q:Quest){
  if(lock.current||loading||!claimable(q))return;lock.current=true;setBusy(keyOf(q));setError('');
  try{const result=await request('claim',{action:'claim',questCode:q.code,periodKey:q.periodKey});
   if(active.current&&Number.isFinite(result.score))scoreCallback.current(result.score);
   if(active.current){
    const amount=Number(result.awarded)||0;
    haptic('success');setCelebration({key:keyOf(q),amount});
    await new Promise<void>(resolve=>{animationResolve.current=resolve;animationTimer.current=window.setTimeout(resolve,window.matchMedia('(prefers-reduced-motion: reduce)').matches?650:1250);});
    animationResolve.current=null;
    if(!active.current)return;
    setData(old=>old?{...old,quests:old.quests.map(item=>keyOf(item)===keyOf(q)?{...item,status:'claimed',pendingScore:0}:item)}:old);
    setCelebration(null);await load();
   }
  }catch(e){if(active.current){setError(e instanceof Error?e.message:'Claim failed.');haptic('error');}}
  finally{lock.current=false;if(active.current)setBusy(null);}
 }
 useEffect(()=>{
  const refresh=()=>{
   if(document.visibilityState!=='visible')return;
   if(returnCheck.current){
    window.clearTimeout(returnTimer.current);
    const retry=()=>{if(!active.current||!returnCheck.current)return;if(lock.current||controller.current){returnTimer.current=window.setTimeout(retry,350);return;}returnCheck.current=false;void checkCommunity();};
    returnTimer.current=window.setTimeout(retry,350);
   }else if(!lock.current&&!loading)void load();
  };
  document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);window.addEventListener('focus',refresh);
  return()=>{document.removeEventListener('visibilitychange',refresh);window.removeEventListener('pageshow',refresh);window.removeEventListener('focus',refresh);};
 });
 const historyGroups=useMemo(()=>{
  const groups=new Map<string,History[]>();
  const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',day:'numeric',month:'long',year:'numeric'});
  for(const item of data?.history??[]){const date=new Date(item.receivedAt);const key=Number.isFinite(date.getTime())?format.format(date):'Unknown date';const group=groups.get(key)??[];group.push(item);groups.set(key,group);}
  return Array.from(groups.entries());
 },[data?.history]);
 const quests=data?.quests??[];
 const giftWaiting=!!data?.dailyReadyAt&&Date.parse(data.dailyReadyAt)>Date.now()+clockOffset.current;
 const done=(q:Quest)=>q.status==='claimed'||(q.status==='completed'&&!claimable(q));
 const current=quests.filter(q=>q.periodKey==='once'||q.periodKey===data?.dayKey);
 const completed=current.filter(q=>q.status==='completed'||q.status==='claimed').length;
 const pending=quests.filter(claimable);
 const remaining=quests.filter(q=>!done(q)&&!claimable(q));
 const longTerm=(q:Quest)=>q.target>1||q.category==='milestone'||q.category==='collection';
 const sections=filter==='active'?[{title:'Ready to claim',items:pending},{title:'Available quests',items:remaining.filter(q=>!longTerm(q))},{title:'Long-term goals',items:remaining.filter(longTerm)}]:[{title:'Completed quests',items:quests.filter(done)}];
 return <div className="xq">
  {loading&&!data&&<div className="xq-skeleton" role="status"><span className="xq-sr">Loading quests…</span><div className="xq-skeleton-bar"/>{[0,1,2].map(i=><div className="xq-skeleton-row" key={i} aria-hidden="true"><i/><span><b/><b/></span></div>)}</div>}
  {error&&<div className="xq-state" role="alert"><span>{error}</span><button type="button" disabled={loading||!!busy} onClick={()=>void load()}>Retry</button></div>}
  {data&&<>

  {historyOpen?<section className="xq-group"><header><h3>Reward history</h3><button className="xq-back" type="button" onClick={()=>onHistoryChange(false)}>Back</button></header>{historyGroups.map(([date,items])=><div className="xq-history-day" key={date}><h4>{date}</h4><div className="xq-list">{items.map(h=><div className="xq-row" key={`${h.code}:${h.periodKey}:${h.rewardCode}`}><span className="xq-icon"><XIcon name={icons[h.code]??'check'} size={22} strokeWidth={1.6}/></span><div className="xq-copy"><strong>{h.title}</strong><small>{new Date(h.receivedAt).toLocaleTimeString('en-GB',{timeZone:'Europe/Kyiv',hour:'2-digit',minute:'2-digit'})}</small></div><span className="xq-reward">{h.kind==='score'?`+${h.amount} Score`:h.kind==='badge'?'Badge':'Reward'}</span></div>)}</div></div>)}{!historyGroups.length&&<div className="xq-state xq-empty"><XIcon name="history" size={30} strokeWidth={1.6}/><strong>No rewards yet</strong><small>Claimed rewards will appear here.</small></div>}</section>:<>
  <div className="xq-festive-progress"><div className="xq-festive-art"><XAnimatedIcon name="snowman" size={80} mode="hold"/></div><div className="xq-festive-copy"><small className="xq-festive-season">CHRISTMAS 2026</small><strong className="xq-festive-count">{completed} <span>/ {current.length}</span></strong><small>Quests completed</small>{current.length>0&&<progress max={current.length} value={completed} aria-label="Current quest progress"/>}</div></div>
  <div className="xq-tabs" aria-label="Quest status">{(['active','completed'] as const).map(tab=><button key={tab} type="button" aria-pressed={filter===tab} disabled={!!celebration} onClick={()=>{haptic('selection');setFilter(tab);}}>{tab==='active'?'Active':'Completed'}</button>)}</div>
  {sections.filter(section=>section.items.length).map(section=><section className="xq-group" key={section.title}><header><h3>{section.title}</h3>{section.title==='Ready to claim'&&<small className="xq-reward">+{pending.reduce((sum,q)=>sum+Number(q.pendingScore),0)} Score</small>}</header><div className="xq-list">{section.items.map(q=>{
   const score=q.rewards.filter(r=>r.kind==='score'&&r.delivery==='claim').reduce((sum,r)=>sum+Number(r.amount),0);
   if(celebration?.key===keyOf(q))return <div key={keyOf(q)} className="xq-dissolve" role="status"><div className="xq-dissolve-ghost"><XIcon name={icons[q.code]??'quests'} size={28}/><strong>{q.title}</strong></div><div className="xq-particles" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{left:`${(i*37)%96+2}%`,top:`${(i*23)%76+12}%`,transform:`rotate(${i*47}deg)`,animationDelay:`${i%5*25}ms`,translate:`${(i%9-4)*9}px ${-24-i%7*9}px`}}/>)}</div><div className="xq-claim-sparkles" aria-hidden="true"><XEffect name="sparkles" trigger={1}/></div><div className="xq-local-score"><strong>{celebration.amount>0?`+${celebration.amount}`:'Completed'}</strong><small>{celebration.amount>0?'Xmas Score':'Reward confirmed'}</small></div></div>;
   return <div className={`xq-row${claimable(q)?' xq-row-ready':done(q)?' xq-row-done':''}`} key={keyOf(q)}><span className="xq-icon"><XIcon name={icons[q.code]??'quests'} size={22} strokeWidth={1.6}/></span><div className="xq-copy"><strong>{q.title}</strong><small>{done(q)?(score>0?`+${score} Score received`:'Completed'):q.category==='secret'?'Secret discovered':q.description}</small>{q.periodKey!=='once'&&q.periodKey!==data.dayKey&&<small>{q.periodKey}</small>}{!done(q)&&!claimable(q)&&giftWaiting&&['daily_surprise','first_surprise'].includes(q.code)&&<small>Available {new Date(data.dailyReadyAt!).toLocaleString('en-GB',{timeZone:'Europe/Kyiv',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} (Kyiv)</small>}{!done(q)&&score>0&&<span className="xq-reward">+{score} Score</span>}{!done(q)&&!claimable(q)&&q.target>1&&<><progress max={q.target} value={Math.min(q.target,q.progress)} aria-label={`${q.title} progress`}/><small>{q.progress}/{q.target}</small></>}</div>{claimable(q)?<button type="button" className="xq-claim" disabled={!!busy||loading} onClick={()=>void claim(q)}>{busy===keyOf(q)?'…':'Claim'}</button>:done(q)?<span className="xq-done" aria-label="Completed"><XIcon name="check" size={20} strokeWidth={1.6}/></span>:q.code==='join_community'?<button className="xq-action" disabled={!!busy||loading} onClick={joinCommunity}>{busy==='community'?'Checking…':'Check'}</button>:q.code==='christmas_spirit'?<button className="xq-action" onClick={()=>setNameHelp(v=>!v)} aria-expanded={nameHelp}>How to</button>:destinations[q.code]?<button className="xq-action" disabled={!!busy||loading} onClick={()=>onNavigate(destinations[q.code].target)}>{giftWaiting&&destinations[q.code].target==='gift'?'View':destinations[q.code].label}</button>:null}{q.code==='join_community'&&communityMessage&&<small className="xq-action-note" role="status">{communityMessage}</small>}{q.code==='christmas_spirit'&&nameHelp&&<small className="xq-action-note">In Telegram Settings, edit your display name and add 🎄. Reopen Xmas Secret to refresh your profile. You can remove it later.</small>}</div>;
  })}</div></section>)}
  {!sections.some(section=>section.items.length)&&<div className="xq-state xq-empty"><XIcon name={filter==='active'?'check':'quests'} size={30} strokeWidth={1.6}/><strong>{filter==='active'?'All caught up':'No completed quests yet'}</strong><small>{filter==='active'?'There are no available quests right now.':'Finished quests will appear here.'}</small></div>}
  </>}
  <button type="button" className="xq-refresh" disabled={loading||!!busy} onClick={()=>void load()}>{loading?'Refreshing…':'Refresh quests'}</button></>}
 </div>;
}
