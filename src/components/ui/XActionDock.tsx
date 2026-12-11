import { haptic } from '../../hooks/useHaptic';
import type { ReactNode } from "react";
import "./XActionDock.css";

export type XDockAction = {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
};

export default function XActionDock({ actions }: { actions: readonly XDockAction[] }) {
  return (
    <div className="x-action-dock" role="group" aria-label="Quick actions">
      {actions.map(action => (
        <button key={action.id} type="button" className="x-action-dock__button"
          aria-label={action.label} title={action.label} disabled={action.disabled}
          onClick={()=>{haptic();action.onClick();}}>
          <span aria-hidden="true">{action.icon}</span>
        </button>
      ))}
    </div>
  );
}
