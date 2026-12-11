import { useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';

export default function XGiftPlayer({ path }: { path: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Starting');
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    let finished = false;
    let animation: AnimationItem | undefined;
    let poll = 0;
    let deadline = 0;
    let started = false;
    const report = (message: string) => {
      if (!disposed) { setStatus(message); console.info('[Gift animation]', path, message); }
    };
    const clearTimers = () => { window.clearInterval(poll); window.clearTimeout(deadline); };
    const stop = (message: string) => {
      if (disposed || finished) return;
      finished = true;
      clearTimers();
      controller.abort();
      setReady(false);
      report(message);
      try { animation?.destroy(); } catch (error) { console.warn('[Gift animation] cleanup', error); }
      animation = undefined;
    };
    const start = () => {
      if (disposed || finished || started || !animation?.isLoaded) return;
      started = true;
      clearTimers();
      try {
        animation.goToAndPlay(0, true);
        setReady(true);
        report('Playing');
        deadline = window.setTimeout(() => stop('Playback timeout'), 15000);
      } catch (error) { stop(`Playback error: ${String(error)}`); }
    };
    setReady(false);
    report('Fetching JSON');
    deadline = window.setTimeout(() => stop('JSON request timeout'), 8000);
    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        report(`HTTP ${response.status}; parsing JSON`);
        const data = await response.json();
        if (disposed || finished) return;
        if (!data || !Array.isArray(data.layers) || !Number.isFinite(data.fr) || data.fr <= 0 || !Number.isFinite(data.ip) || !Number.isFinite(data.op) || data.op <= data.ip) throw new Error('Invalid animation JSON');
        clearTimers();
        report('JSON loaded; importing lottie-web');
        deadline = window.setTimeout(() => stop('Player initialization timeout'), 10000);
        const { default: lottie } = await import('lottie-web');
        if (disposed || finished) return;
        if (!host.current) throw new Error('Missing animation container');
        report('Creating SVG renderer');
        animation = lottie.loadAnimation({ container: host.current, renderer: 'svg', loop: false, autoplay: false, animationData: data, rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } });
        animation.addEventListener('DOMLoaded', start);
        animation.addEventListener('data_failed', () => stop('Lottie data failed'));
        animation.addEventListener('error', () => stop('Lottie renderer error'));
        animation.addEventListener('complete', () => stop('Completed'));
        poll = window.setInterval(start, 100);
        start();
      } catch (error) { if (!disposed && !finished) stop(String(error)); }
    }
    void load();
    return () => {
      disposed = true;
      controller.abort();
      clearTimers();
      try { animation?.destroy(); } catch (error) { console.warn('[Gift animation] cleanup', error); }
    };
  }, [path]);
  return <>
    <div ref={host} className={`xga-player${ready ? ' xga-ready' : ''}`} aria-hidden="true" />
    <small style={{position:'absolute',bottom:0,left:0,right:0,zIndex:2,background:'#111',color:'#fff',fontSize:10,overflowWrap:'anywhere',pointerEvents:'none'}}>{status}</small>
  </>;
}
