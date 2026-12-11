import { useEffect, useRef, useState } from 'react';
import Lottie from 'lottie-react';
import type { LottieRefCurrentProps } from 'lottie-react';

export default function XGiftPlayer({ path }: { path: string }) {
  const [data, setData] = useState<object | null>(null);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Loading JSON');
  const [failed, setFailed] = useState(false);
  const ref = useRef<LottieRefCurrentProps>(null);
  const debug = new URLSearchParams(window.location.search).get('giftDebug') === '1';
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const value = await response.json();
        if (!value || !Array.isArray(value.layers) || !Number.isFinite(value.fr) || value.fr <= 0 || !Number.isFinite(value.op) || value.op <= 0) throw new Error('Invalid animation');
        if (!controller.signal.aborted) { setData(value); setStatus('JSON loaded'); }
      } catch (error) {
        setStatus(controller.signal.aborted ? 'Request aborted or timed out' : String(error));
        console.warn('[Gift animation]', error);
      } finally { window.clearTimeout(timeout); }
    }
    void load();
    return () => { controller.abort(); window.clearTimeout(timeout); };
  }, [path]);
  useEffect(() => {
    if (!data) return;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      elapsed += 100;
      const animation = ref.current?.animationItem;
      if (animation?.isLoaded) {
        window.clearInterval(timer);
        setReady(true);
        setStatus('Playing');
        animation.goToAndPlay(0, true);
      } else if (elapsed >= 5000) {
        window.clearInterval(timer);
        setFailed(true);
        setStatus('Renderer not ready');
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [data]);
  return <>
    {data && !failed && <div className={`xga-player${ready ? ' xga-ready' : ''}`} aria-hidden="true">
      <Lottie lottieRef={ref} animationData={data} renderer="svg" loop={false} autoplay={false} onComplete={() => {setReady(false); setStatus('Completed');}} onDataFailed={() => {setReady(false); setFailed(true); setStatus('Lottie data failed');}} style={{width:'100%',height:'100%'}} />
    </div>}
    {debug && <small style={{position:'absolute',bottom:0,left:0,right:0,zIndex:2,background:'#111',color:'#fff',fontSize:10,overflowWrap:'anywhere'}}>{status}</small>}
  </>;
}
