import { useEffect, useRef, useState } from 'react';
export function useAnimatedScore(score:number) {
 const [shown,setShown]=useState(score);
 const current=useRef(score);
 useEffect(()=>{
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){current.current=score;setShown(score);return;}
  const from=current.current;const start=performance.now();let frame=0;
  const tick=(now:number)=>{const t=Math.min(1,(now-start)/350);current.current=Math.round(from+(score-from)*(1-Math.pow(1-t,3)));setShown(current.current);if(t<1)frame=requestAnimationFrame(tick);};
  if(from!==score)frame=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(frame);
 },[score]);
 return shown;
}
