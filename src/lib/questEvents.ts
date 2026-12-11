import type { UserBadge } from '../types';
export const QUEST_BADGE_EVENT = 'xs:quest-badge';
export function questEvent(event: 'tree_tap'|'passport_open') {
  const initData=window.Telegram?.WebApp?.initData;
  if(!initData || !globalThis.crypto?.randomUUID) return;
  void fetch('/api/quests',{method:'POST',headers:{Authorization:`tma ${initData}`,'Content-Type':'application/json'},body:JSON.stringify({event,id:crypto.randomUUID()})})
    .then(async response => {
      if (!response.ok) return;
      const data = await response.json() as {success?:boolean;badge?:UserBadge|null};
      if (data.success && data.badge?.code === 'tree_whisperer') {
        window.dispatchEvent(new CustomEvent<UserBadge>(QUEST_BADGE_EVENT,{detail:data.badge}));
      }
    }).catch(()=>{});
}
