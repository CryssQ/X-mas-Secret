export function questEvent(event: 'tree_tap'|'passport_open') {
  const initData=window.Telegram?.WebApp?.initData;
  if(!initData || !globalThis.crypto?.randomUUID) return;
  void fetch('/api/quests',{method:'POST',headers:{Authorization:`tma ${initData}`,'Content-Type':'application/json'},body:JSON.stringify({event,id:crypto.randomUUID()})}).catch(()=>{});
}
