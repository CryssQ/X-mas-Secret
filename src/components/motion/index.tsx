import { lazy, Suspense, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import XTgs from '../gift-animation/XTgs';
import './motion.css';
import { XIcon } from '../icons';
const Player = lazy(() => import('../gift-animation/XGiftPlayer'));
export type EffectName = 'tree-tap' | 'gift-open' | 'celebration' | 'achievement' | 'sparkles' | 'snow';
export function XEffect({name, trigger, active=true}: {name:EffectName; trigger:number; active?:boolean}) {
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    setVisible(false);
    if (!active || !trigger || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setVisible(true);
    const timer=window.setTimeout(()=>setVisible(false), 12000);
    return ()=>window.clearTimeout(timer);
  },[trigger,active]);
  return visible && active ? <div className="xm-effect" aria-hidden="true"><Suspense fallback={null}><Player key={`${name}:${trigger}`} path={`/assets/effects/${name}.json`} onFinish={()=>setVisible(false)}/></Suspense></div> : null;
}
export function XAnimatedIcon({name,size=28,mode='hold'}:{name:'gift'|'quests'|'loading'|'lock'|'snowman'|'star'|'trophy'|'crown'|'1st-place-medal'|'2nd-place-medal'|'3rd-place-medal'|'glowing-star';size?:number;mode?:'hold'|'loop'}) {
  const rankingIcon = name === 'crown' ? 'crown' : name === 'glowing-star' ? 'star' : name.endsWith('-place-medal') ? 'award' : null;
  return <span className="xm-icon" style={{width:size,height:size}} aria-hidden="true">{rankingIcon && <span className="xm-ranking-fallback"><XIcon name={rankingIcon} size={size}/></span>}<XTgs path={`/assets/emoji/${name}.tgs`} title={name} mode={mode}/></span>;
}
export function XLoading({label='Loading…'}:{label?:string}) {return <div className="xm-loading" role="status"><span className="xm-spinner" aria-hidden="true"/><span>{label}</span></div>;}
export function XSkeleton(){return <div className="xm-skeleton-grid" role="status" aria-label="Loading collection">{Array.from({length:6},(_,i)=><span key={i} className="xm-skeleton" aria-hidden="true"/>)}</div>;}
export function XEmptyState({title,description,children}:{title:string;description:string;children?:ReactNode}) {return <div className="xm-empty"><XIcon name="snow" size={48} strokeWidth={1.5} color="var(--color-gold)"/><h2>{title}</h2><p>{description}</p>{children}</div>;}
