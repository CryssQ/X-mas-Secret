import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
const paths=['public/assets/illustrations/christmas-tree.tgs','public/assets/gifts/daily-secret.tgs'];
const outputs=[];
for (const path of paths) {
 const data=gunzipSync(await readFile(path));
 const a=JSON.parse(data.toString('utf8'));
 if (!Array.isArray(a.layers)||!Number.isFinite(a.fr)||a.fr<=0||!Number.isFinite(a.ip)||!Number.isFinite(a.op)||a.op<=a.ip) throw new Error(`Invalid TGS: ${path}`);
 outputs.push([path.replace(/\.tgs$/,'.json'),data]);
}
for (const [path,data] of outputs) { await writeFile(path,data); console.log(`Prepared ${path}`); }
