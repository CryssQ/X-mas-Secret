import type { ButtonHTMLAttributes } from 'react';
import './extended.css';
export type XSwitchProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'children' | 'role'> & { checked: boolean; onChange: (checked: boolean) => void };
export default function XSwitch({checked,onChange,className='',disabled,...props}: XSwitchProps) {
 return <button {...props} type="button" role="switch" aria-checked={checked} disabled={disabled} className={`x-switch ${className}`} onClick={e=>{props.onClick?.(e); if(!e.defaultPrevented) onChange(!checked);}}><span /></button>;
}
