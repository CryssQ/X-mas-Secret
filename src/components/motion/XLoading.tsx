export default function XLoading({ label = 'Loading…', variant = 'rows' }: { label?: string; variant?: 'rows' | 'grid' | 'line' }) {
  return <div className={`xm-loading xm-loading--${variant}`} role="status" aria-label={label}>
    <div className="xm-skeletons" aria-hidden="true">{Array.from({length: variant === 'grid' ? 6 : variant === 'line' ? 1 : 4}, (_, i) => <div className="xm-skeleton" key={i}/>)}</div>
    <span className="xm-loading-label">{label}</span>
  </div>;
}
