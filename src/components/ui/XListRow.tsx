import type { ReactNode } from 'react';
import './extended.css';
export type XListRowProps = { title: string; description?: string; icon?: ReactNode; trailing?: ReactNode; onClick?: () => void; disabled?: boolean; className?: string };
export default function XListRow({title,description,icon,trailing,onClick,disabled,className=''}: XListRowProps) {
 const content = <>{icon && <span className="x-list-icon">{icon}</span>}<span className="x-list-text"><strong>{title}</strong>{description && <small>{description}</small>}</span>{trailing && <span className="x-list-trailing">{trailing}</span>}</>;
 return onClick ? <button type="button" disabled={disabled} className={`x-list-row ${className}`} onClick={onClick}>{content}</button> : <div className={`x-list-row ${className}`}>{content}</div>;
}
