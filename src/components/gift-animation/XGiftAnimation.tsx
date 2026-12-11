import { Component, useEffect, useState, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import './XGiftAnimation.css';

const Player = lazy(() => import('./XGiftPlayer'));
const fallback = '/assets/brand/symbol.svg';
type Props = { imagePath: string | null; title: string; play?: boolean };

class AnimationBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) { console.warn('[Gift animation]', error.message); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function XGiftAnimation({ imagePath, title, play = true }: Props) {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener?.('change', change);
    return () => media.removeEventListener?.('change', change);
  }, []);
  const path = imagePath && /^\/assets\/(?:ornaments\/genesis\/[a-z-]+|gifts\/daily-secret)\.webp$/.test(imagePath)
    ? imagePath.replace(/\.webp$/, '.json') : null;
  return <div className="xga">
    <img key={imagePath} src={imagePath || fallback} alt={title} draggable={false} onError={e => { if (e.currentTarget.getAttribute('src') !== fallback) e.currentTarget.src = fallback; }} />
    {play && !reduced && path && <AnimationBoundary key={path}><Suspense fallback={null}><Player path={path}/></Suspense></AnimationBoundary>}
  </div>;
}
