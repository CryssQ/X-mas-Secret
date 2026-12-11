import type { UserBadge } from '../types';
export const QUEST_REVEAL_EVENT = 'xs:quest-reveal';
export type SecretDiscovery = { code: string; periodKey: string; title: string; score: number; badge: UserBadge | null };
export function questEvent(event: 'tree_tap'|'passport_open') {
  const initData=window.Telegram?.WebApp?.initData;
  if(!initData || !globalThis.crypto?.randomUUID) return;
  void fetch('/api/quests',{method:'POST',headers:{Authorization:`tma ${initData}`,'Content-Type':'application/json'},body:JSON.stringify({event,id:crypto.randomUUID()})})
    .then(async response => {
      if (!response.ok) return;
      const data = await response.json() as {success?:boolean;discoveries?:SecretDiscovery[]};
      if (data.success && Array.isArray(data.discoveries)) {
        for (const discovery of data.discoveries) window.dispatchEvent(new CustomEvent<SecretDiscovery>(QUEST_REVEAL_EVENT,{detail:discovery}));
      }
    }).catch(()=>{});
}
