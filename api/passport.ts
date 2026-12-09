import type { VercelRequest, VercelResponse } from '@vercel/node';
import { randomBytes } from 'node:crypto';
import { sql } from './_lib/db.js';
import { verifyTelegramInitData } from './_lib/telegram.js';

export default async function handler(req: VercelRequest,res: VercelResponse){
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Allow','GET, POST');
  try{
    if(req.method==='GET'){
      if(req.query.avatar==='1'){
        const auth=req.headers.authorization;
        const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
        if(!user)return res.status(401).json({error:'AVATAR_HTTP_401'});
        // Only use the photo URL from verified Telegram initData, never a client query.
        let photoStatus = "NO_URL";
        if(user.photoUrl){
          try {
            const url=new URL(user.photoUrl);
            if(url.protocol==='https:' && url.hostname==='t.me' && !url.port && !url.username && !url.password && url.pathname.startsWith('/i/userpic/')){
              let target=url;
              let response: Response | undefined;
              for(let hop=0;hop<4;hop++){
                response=await fetch(target,{signal:AbortSignal.timeout(4000),redirect:'manual'});
                if(response.status<300||response.status>=400)break;
                const location=response.headers.get('location');
                if(!location)throw new Error('REDIRECT_MISSING');
                const next=new URL(location,target);
                const host=next.hostname;
                if(next.protocol!=='https:'||next.port||next.username||next.password||!(host==='t.me'||/^cdn[0-9]*\.telesco\.pe$/.test(host)||/^cdn[0-9]*\.telegram\.org$/.test(host)))throw new Error('REDIRECT_HOST');
                target=next;
              }
              if(!response)throw new Error('NO_RESPONSE');
              photoStatus=`HTTP_${response.status}`;
              if(response.ok){
                const bytes=Buffer.from(await response.arrayBuffer());
                const mime=bytes.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'?'image/webp':response.headers.get('content-type')?.split(';')[0]==='image/svg+xml'?'image/svg+xml':null;
                photoStatus=mime?'SIZE_OR_EMPTY':'FORMAT';
                if(mime && bytes.length>0 && bytes.length<=2000000)return res.status(200).json({dataUrl:`data:${mime};base64,${bytes.toString('base64')}`});
              }
            }
          }catch(error){ photoStatus=error instanceof Error && ['REDIRECT_MISSING','REDIRECT_HOST','NO_RESPONSE'].includes(error.message)?error.message:'FETCH_FAILED'; }
        }

        const botToken=process.env.TELEGRAM_BOT_TOKEN;
        if(!botToken)return res.status(503).json({error:"AVATAR_TOKEN_MISSING"});
        const base=`https://api.telegram.org/bot${botToken}`;
        try {
          const photos=await fetch(`${base}/getUserProfilePhotos?user_id=${encodeURIComponent(user.id)}&limit=1`,{signal:AbortSignal.timeout(8000)}).then(r=>r.json());
          if(!photos.ok){
            const code=Number.isInteger(photos.error_code)?photos.error_code:0;
            const description=typeof photos.description==='string'?photos.description.toLowerCase():'';
            const reason=description.includes('user not found')?'USER_NOT_FOUND':description.includes('user_id')?'USER_ID':description.includes('chat not found')?'CHAT_NOT_FOUND':'OTHER';
            return res.status(502).json({error:`AVATAR_CDN_${photoStatus}_BOT_${code}_${reason}`});
          }
          const sizes=photos.result?.photos?.[0];
          if(!Array.isArray(sizes)||!sizes.length)return res.status(404).json({error:'AVATAR_NO_VISIBLE_PHOTO'});
          const id=sizes[sizes.length-1].file_id;
          const file=await fetch(`${base}/getFile?file_id=${encodeURIComponent(id)}`,{signal:AbortSignal.timeout(8000)}).then(r=>r.json());
          if(!file.ok)return res.status(502).json({error:'AVATAR_FILE_API'});
          const path=file.result?.file_path;
          if(typeof path!=='string'||!path.split('/').every((part:string)=>/^[a-zA-Z0-9_.-]+$/.test(part)&&part!=='.'&&part!=='..'))return res.status(502).json({error:'AVATAR_FILE_PATH'});
          const image=await fetch(`https://api.telegram.org/file/bot${botToken}/${path}`,{signal:AbortSignal.timeout(8000),redirect:'error'});
          if(!image.ok)return res.status(502).json({error:'AVATAR_FILE_DOWNLOAD'});
          const bytes=Buffer.from(await image.arrayBuffer());
          if(bytes.length>2000000)return res.status(413).json({error:'AVATAR_TOO_LARGE'});
          const mime=bytes.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'?'image/webp':null;
          if(!mime)return res.status(415).json({error:'AVATAR_IMAGE_FORMAT'});
          return res.status(200).json({dataUrl:`data:${mime};base64,${bytes.toString('base64')}`});
        }catch{ return res.status(502).json({error:'AVATAR_NETWORK_OR_TIMEOUT'}); }
      }
      if(req.query.intelligence==='1'){
        const auth=req.headers.authorization;
        const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
        if(!user)return res.status(401).json({error:'Reopen the Mini App.'});
        const token=process.env.TELEGRAM_BOT_TOKEN;
        if(!token)return res.status(503).json({error:'Telegram unavailable'});
        let profilePhotos: number | null=null;
        let photosStatus='unavailable';
        try {
          const response=await fetch(`https://api.telegram.org/bot${token}/getUserProfilePhotos`,{
            method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({user_id:Number(user.id),limit:1}),signal:AbortSignal.timeout(5000)
          });
          const data=await response.json();
          if(data.ok && Number.isSafeInteger(data.result?.total_count) && data.result.total_count>=0){
            profilePhotos=data.result.total_count;photosStatus='available';
          }else{photosStatus=`telegram_${Number.isInteger(data.error_code)?data.error_code:response.status}`;}
        }catch{photosStatus='network_or_timeout';}
        return res.status(200).json({profilePhotos,photosStatus,accountSince:null,accountAge:null,agePercentile:null,telegramRating:null});
      }
      if(req.query.meta==='1'){
        const auth=req.headers.authorization;
        const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
        if(!user)return res.status(401).json({error:'Reopen the Mini App.'});
        const rows=await sql`SELECT citizen_number::text AS "citizenNumber" FROM users WHERE telegram_id=${user.id}`;
        return rows.length?res.status(200).json(rows[0]):res.status(404).json({error:'Profile not found'});
      }
      const token=req.query.token;
      if(typeof token!=='string'||! /^[a-f0-9]{48}$/.test(token))return res.status(404).end();
      const rows=await sql`SELECT png FROM passport_images WHERE token=${token} AND created_at > NOW()-INTERVAL '24 hours'`;
      if(!rows.length)return res.status(404).end();
      res.setHeader('Content-Type','image/png');res.setHeader('Content-Disposition','inline; filename="xmas-passport.png"');res.setHeader('Access-Control-Allow-Origin','*');return res.status(200).send(Buffer.from(rows[0].png,'base64'));
    }
    if(req.method!=='POST')return res.status(405).end();
    const auth=req.headers.authorization;
    const user=auth?.startsWith('tma ')?verifyTelegramInitData(auth.slice(4)):null;
    if(!user)return res.status(401).json({error:'Reopen the Mini App and try again.'});
    const png=req.body?.png;
    if(typeof png!=='string'||!png.length)return res.status(400).json({error:'Missing PNG data'});
    if(png.length>4000000)return res.status(413).json({error:`PNG too large: ${png.length} Base64 characters (limit 4000000)`});
    if(png.length%4!==0||! /^[A-Za-z0-9+/]+={0,2}$/.test(png))return res.status(400).json({error:'Invalid PNG Base64 encoding'});
    const b=Buffer.from(png,'base64');
    if(b.length<33||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.toString('ascii',12,16)!=='IHDR'||!((b.readUInt32BE(16)===1580&&b.readUInt32BE(20)===1000)||(b.readUInt32BE(16)===720&&b.readUInt32BE(20)===1280)))return res.status(400).json({error:'Invalid PNG dimensions'});
    const token=randomBytes(24).toString('hex');
    await sql`DELETE FROM passport_images WHERE created_at <= NOW()-INTERVAL '24 hours'`;
    const rows=await sql`INSERT INTO passport_images(user_id,token,png) SELECT telegram_id,${token},${png} FROM users WHERE telegram_id=${user.id} ON CONFLICT(user_id) DO UPDATE SET token=EXCLUDED.token,png=EXCLUDED.png,created_at=NOW() WHERE passport_images.created_at < NOW()-INTERVAL '60 seconds' RETURNING token`;
    if(!rows.length)return res.status(429).json({error:'Please wait a minute before creating another story.'});
    return res.status(200).json({token});
  }catch(error){console.error('Passport API failed',error instanceof Error?error.name:'Unknown error');return res.status(500).json({error:'Could not prepare passport'});}
}
