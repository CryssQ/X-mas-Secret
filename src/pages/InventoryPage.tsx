import { useEffect, useState } from 'react';
import XGiftAnimation from '../components/gift-animation/XGiftAnimation';
import XSheet from '../components/ui/XSheet';
import './InventoryPage.css';

type Gift = { id: string; code: string; title: string; rarity: string; imagePath: string | null; serialNumber: number; issuedAt: string; editionLimit: number | null };
type CatalogGift = { code: string; collection: string; season: number; description: string };
const rarities = ['all','common','uncommon','rare','epic','legendary','mythic','unique'];
function GiftImage({gift}: {gift: Gift}) {
  return <img src={gift.imagePath || '/assets/brand/symbol.svg'} alt={gift.title} loading="lazy" onError={e => { if (!e.currentTarget.src.endsWith('/assets/brand/symbol.svg')) e.currentTarget.src='/assets/brand/symbol.svg'; }} />;
}
export default function InventoryPage({onOpenHome}: {onOpenHome: () => void}) {
  const [items,setItems]=useState<Gift[]>([]);
  const [catalog,setCatalog]=useState<CatalogGift[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [retry,setRetry]=useState(0);
  const [filter,setFilter]=useState('all');
  const [selected,setSelected]=useState<Gift|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    const initData=window.Telegram?.WebApp?.initData;
    setLoading(true);setError('');
    async function load() {
      try {
        if (!initData) throw new Error('Open through Telegram.');
        const get=async(action:string)=>{
          const response=await fetch(`/api/ornaments?action=${action}`,{headers:{Authorization:`tma ${initData}`},cache:'no-store',signal:controller.signal});
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data=await response.json();
          if (!Array.isArray(data.items)) throw new Error('Invalid response');
          return data.items;
        };
        const [owned,types]=await Promise.all([get('inventory'),get('catalog')]);
        if (!controller.signal.aborted) {setItems(owned);setCatalog(types);}
      } catch {if (!controller.signal.aborted) setError('Could not load your collection.');}
      finally {if (!controller.signal.aborted) setLoading(false);}
    }
    void load();return ()=>controller.abort();
  },[retry]);
  const genesis=catalog.filter(t=>t.season===2026 && t.collection==='Genesis Collection');
  const ownedCodes=new Set(items.map(i=>i.code));
  const collected=genesis.filter(t=>ownedCodes.has(t.code)).length;
  const visible=items.filter(i=>filter==='all'||i.rarity===filter);
  const detail=catalog.find(t=>t.code===selected?.code);
  return <section className="xi-page">
    <div className="xi-eyebrow">YOUR TREASURES</div><h1>Collection</h1><p className="xi-muted">Your Christmas ornaments.</p>
    {loading ? <p role="status">Loading collection…</p> : error ? <div className="xi-summary" role="alert">{error}<button className="xi-action" onClick={()=>setRetry(n=>n+1)}>Try again</button></div> : <>
      <div className="xi-summary"><div className="xi-summary-row"><div><small>Genesis Collection</small><h2>{collected} / {genesis.length}</h2></div><div><small>Items loaded</small><h2>{items.length}</h2></div></div><div className="xi-progress"><span style={{width:`${genesis.length?collected/genesis.length*100:0}%`}}/></div></div>
      <div className="xi-filters" aria-label="Filter by rarity">{rarities.map(r=><button key={r} aria-pressed={filter===r} onClick={()=>setFilter(r)}>{r}</button>)}</div>
      {items.length===0 ? <div className="xi-empty"><h2>Your collection is empty</h2><p>Open your free daily gift to get your first ornament.</p><button className="xi-action" onClick={onOpenHome}>Go to Home</button></div> : visible.length===0 ? <p className="xi-muted">No ornaments of this rarity.</p> : <div className="xi-grid">{visible.map(g=><button key={g.id} className={`xi-gift xi-${g.rarity}`} onClick={()=>setSelected(g)}><div className="xi-art"><GiftImage gift={g}/></div><strong>{g.title}</strong><small>#{g.serialNumber}</small><span>{g.rarity}</span></button>)}</div>}
      {items.length===100 && <p className="xi-muted">Showing the latest 100 items. Collection progress reflects loaded items.</p>}
    </>}
    <XSheet open={selected!==null} onClose={()=>setSelected(null)} title={selected?.title||'Ornament'}>{selected&&<div className={`xi-detail xi-${selected.rarity}`}><div className="xi-detail-art"><XGiftAnimation key={selected.id} imagePath={selected.imagePath} title={selected.title}/></div><p className="xi-rarity">{selected.rarity}</p><p>{detail?.description}</p><dl><dt>Serial number</dt><dd>#{selected.serialNumber}</dd><dt>Collection</dt><dd>{detail?.collection||'—'}</dd><dt>Edition</dt><dd>{selected.editionLimit??'Unlimited'}</dd><dt>Received</dt><dd>{selected.issuedAt ? new Date(selected.issuedAt).toLocaleDateString('en-GB') : '—'}</dd></dl><p className="xi-muted">An in-game XMAS SECRET ornament, not a transferable Telegram Gift.</p></div>}</XSheet>
  </section>;
}
