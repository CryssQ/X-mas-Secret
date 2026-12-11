import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, KeyboardEvent } from 'react';
import { haptic } from '../../hooks/useHaptic';
import { XEffect, XAnimatedIcon } from '../motion';

const normalize = (n:number) => ((n % 360) + 360) % 360;
const distance = (n:number) => Math.min(normalize(n),360-normalize(n));
export default function XPassportSeal({active,unlocked,onDiscover}:{active:boolean;unlocked:boolean;onDiscover:(angle:number)=>Promise<void>}) {
  const [angle,setAngle] = useState(unlocked?0:135);
  const [solved,setSolved] = useState(unlocked);
  const [effect,setEffect] = useState(false);
  useEffect(()=>{if(!effect)return;const timer=window.setTimeout(()=>setEffect(false),2500);return ()=>window.clearTimeout(timer);},[effect]);
  const [dragging,setDragging] = useState(false);
  const value = useRef(unlocked?0:135);
  const pending=useRef(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  useEffect(()=>{if(unlocked){value.current=0;setAngle(0);setSolved(true);setEffect(false);}},[unlocked]);
  async function discover(){if(!active||!solved||unlocked||pending.current)return;pending.current=true;setBusy(true);setError(false);try{await onDiscover(normalize(value.current+180)-180);}catch{setError(true);}finally{pending.current=false;setBusy(false);}}
  const drag = useRef<{id:number;last:number;start:number}|null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const lastTick = useRef(0);
  useEffect(()=>{if(!active){drag.current=null;setDragging(false);}},[active]);
  function update(next:number) {
    const old=value.current; value.current=next;setAngle(next);
    const now=performance.now();
    if(Math.floor(old/30)!==Math.floor(next/30)&&now-lastTick.current>90){lastTick.current=now;haptic('selection');}
  }
  function finish(){
    if(distance(value.current)<=5){const target=Math.round(value.current/360)*360;value.current=target;setAngle(target);setSolved(true);setEffect(true);haptic('success');}
  }
  function polar(e:PointerEvent<SVGGElement>){
    const matrix=svg.current?.getScreenCTM();if(!matrix)return null;
    try {const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());if(Math.hypot(p.x-150,p.y-150)<30)return null;return Math.atan2(p.y-150,p.x-150)*180/Math.PI;}catch{return null;}
  }
  function down(e:PointerEvent<SVGGElement>){
    e.stopPropagation();if(!active||solved||!e.isPrimary||e.button!==0||drag.current)return;
    const p=polar(e);if(p===null)return;
    e.currentTarget.setPointerCapture(e.pointerId);drag.current={id:e.pointerId,last:p,start:value.current};setDragging(true);
  }
  function move(e:PointerEvent<SVGGElement>){
    const d=drag.current;if(!d||d.id!==e.pointerId)return;e.stopPropagation();const p=polar(e);if(p===null)return;
    update(value.current+normalize(p-d.last+180)-180);d.last=p;
  }
  function end(e:PointerEvent<SVGGElement>,cancel=false){
    e.stopPropagation();const d=drag.current;if(!d||d.id!==e.pointerId)return;drag.current=null;setDragging(false);
    if(cancel){value.current=d.start;setAngle(d.start);}else finish();
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function step(delta:number){if(!active||solved||drag.current)return;update(value.current+delta);finish();}
  function key(e:KeyboardEvent<SVGGElement>){if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();step(e.key==='ArrowLeft'||e.key==='ArrowDown'?-5:5);}}
  return <div className={`xp-seal${solved?' xp-seal-solved':''}`}>
    <svg ref={svg} viewBox="0 0 300 300" className="xp-seal-svg" aria-label="Celestial seal">
      <circle cx="150" cy="150" r="142" fill="#192820" stroke="#d4b87a" strokeWidth="1.5"/>
      <g data-seal-control="ring" className="xp-seal-ring" role="slider" aria-label="Rotate outer seal ring" aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.floor(normalize(angle))} aria-disabled={solved} tabIndex={active&&!solved?0:-1} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}>
        <circle cx="150" cy="150" r="117" fill="none" stroke="transparent" strokeWidth="52"/>
        <g pointerEvents="none" style={{transform:`rotate(${angle}deg)`,transformOrigin:"150px 150px"}} className={dragging?'':'xp-seal-snap'}>
          {[94,103,115,136].map(r=><circle key={r} cx="150" cy="150" r={r} fill="none" stroke="#b89a60"/>)}
          {Array.from({length:60},(_,i)=><path key={i} d={`M150 18V${i%5===0?31:25}`} transform={`rotate(${i*6} 150 150)`} stroke="#d4b87a" opacity={i%5===0?.9:.45}/>)}
          {[45,90,135,180,225,270,315].map(a=><path key={a} d="M150 37l5 6-5 6-5-6Z" transform={`rotate(${a} 150 150)`} fill="#967440"/>)}
          <path d="M150 30l8 13-8 13-8-13Z" fill="#f1dfb2"/>
        </g>
      </g>
      <g pointerEvents="none"><circle cx="150" cy="150" r="88" fill="#14231b" stroke="#d4b87a"/><path d="M144 65L150 76L156 65Z" fill="#ead7a9"/>
        {Array.from({length:16},(_,i)=><ellipse key={i} cx="150" cy="150" rx="72" ry="44" transform={`rotate(${i*11.25} 150 150)`} stroke="#d4b87a" strokeWidth=".6" opacity=".18" fill="none"/>)}
        <circle cx="150" cy="150" r="47" fill="#192820" stroke="#d4b87a" strokeOpacity=".4"/>
        <path className="xp-seal-star" d="M150 103L160 140L197 150L160 160L150 197L140 160L103 150L140 140Z" fill={solved?'#f1dfb2':'#30483a'} stroke="#d4b87a" strokeWidth="1.5"/>
      </g>
    </svg>
    {active&&solved&&!unlocked&&<button type="button" data-seal-control="star" className="xp-seal-discover" disabled={busy} aria-label="Discover Hidden Star" onClick={()=>void discover()}><XAnimatedIcon name="glowing-star" size={44}/></button>}
    {active&&error&&!unlocked&&<span className="xp-seal-error" role="alert">Try the star again.</span>}
    {effect&&<div className="xp-seal-effect"><XEffect name="sparkles" trigger={1}/></div>}
    {active&&!solved&&<div className="xp-seal-keys" data-seal-control="buttons"><button type="button" aria-label="Rotate seal left" onClick={()=>step(-5)}>‹</button><button type="button" aria-label="Rotate seal right" onClick={()=>step(5)}>›</button></div>}
    <span className="xp-seal-status" role="status">{solved?'The seal is unlocked.':''}</span>
  </div>;
}
