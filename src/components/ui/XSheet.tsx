import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import './extended.css';
export type XSheetProps = { open: boolean; onClose: () => void; title: string; children: ReactNode; headerAction?: ReactNode; compact?: boolean };
export default function XSheet({open,onClose,title,children,headerAction,compact}: XSheetProps) {
 const ref = useRef<HTMLDialogElement>(null);
 const id = useId();
 useEffect(()=>{ const dialog=ref.current; if(!dialog || !open) return; const previous=document.activeElement; const overflow=document.body.style.overflow; dialog.showModal(); document.body.style.overflow='hidden'; return ()=>{dialog.close(); document.body.style.overflow=overflow; if(previous instanceof HTMLElement) previous.focus();}; },[open]);
 return <dialog ref={ref} className={compact?"x-sheet x-sheet-compact":"x-sheet"} aria-labelledby={id} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{const r=e.currentTarget.getBoundingClientRect(); if(e.target===e.currentTarget && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) onClose();}}><div className="x-sheet-body"><div className="x-sheet-handle" aria-hidden="true"/><header><h2 id={id}>{title}</h2><div style={{display:"flex",alignItems:"center",gap:8}}>{headerAction}<button type="button" aria-label="Close" onClick={onClose}>×</button></div></header>{children}</div></dialog>;
}
