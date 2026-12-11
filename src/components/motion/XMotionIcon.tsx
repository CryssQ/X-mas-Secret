import type { ReactNode } from 'react';
export default function XMotionIcon({ children }: { children: ReactNode }) {
  return <span className="xm-icon" aria-hidden="true">{children}</span>;
}
