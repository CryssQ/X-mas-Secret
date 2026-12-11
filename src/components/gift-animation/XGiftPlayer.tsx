import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';

export default function XGiftPlayer({ path }: { path: string }) {
  const [data, setData] = useState<object | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error('Animation unavailable');
        const value = await response.json();
        if (!value || !Array.isArray(value.layers) || value.w !== 512 || value.h !== 512 || !Number.isFinite(value.fr) || value.fr <= 0 || !Number.isFinite(value.op) || value.op <= 0) throw new Error('Invalid animation');
        if (!controller.signal.aborted) setData(value);
      } catch (error) { if (!controller.signal.aborted) console.warn('[Gift animation]', error); }
      finally { window.clearTimeout(timeout); }
    }
    void load();
    return () => { controller.abort(); window.clearTimeout(timeout); };
  }, [path]);
  if (!data || failed) return null;
  return <div className={`xga-player${ready ? ' xga-ready' : ''}`} aria-hidden="true">
    <Lottie animationData={data} loop={false} autoplay onDOMLoaded={() => setReady(true)} onComplete={() => setReady(false)} onDataFailed={() => setFailed(true)} style={{width:'100%',height:'100%'}} />
  </div>;
}
