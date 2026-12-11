import { lazy, Suspense, useEffect, useState } from 'react';
import './XGiftAnimation.css';
const Player = lazy(() => import('./XGiftPlayer'));
type Props = { path: string; title: string; mode?: 'once' | 'loop' | 'hold' | 'tap'; active?: boolean; fallback?: string };
export default function XTgs({path,title,mode='loop',active=true,fallback}: Props) {
  const [reduced,setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [replay,setReplay] = useState(0);
  useEffect(() => {
    const query=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(query.matches);
    query.addEventListener?.('change',update);
    return ()=>query.removeEventListener?.('change',update);
  },[]);
  const content=<><span className="xtgs-placeholder" aria-hidden="true">{fallback ? <img src={fallback} alt=""/> : <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M24 5v38M5 24h38M10 10l28 28M38 10L10 38"/></svg>}</span>{active && <Suspense fallback={null}><Player key={`${path}:${replay}`} path={path.replace(/\.tgs$/i,'.json')} mode={mode==='tap'?'hold':mode==='once'&&!fallback?'hold':mode} still={reduced}/></Suspense>}</>;
  return mode==='tap' ? <button type="button" className="xga xtgs xtgs-tap" aria-label={`Replay ${title}`} onClick={()=>setReplay(n=>n+1)}>{content}</button> : <div className="xga xtgs" role="img" aria-label={title}>{content}</div>;
}
