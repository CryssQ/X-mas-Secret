import { sql } from './db.js';
export async function syncQuests(userId: string) {
  try { await sql`SELECT xs_quest_sync(${userId})`; }
  catch (error) { console.error('Quest sync failed', error); }
}
