import {Battle} from './engine/core.mjs'
export class Arena{
 constructor(){this.people=[];this.timer=null;this.s=null}
 async fetch(req){
  if(req.headers.get('Upgrade')!=='websocket'||this.people.length>=2)return new Response('Room full',{status:409})
  const pair=new WebSocketPair(),ws=pair[1],side=this.people.length
  ws.accept();this.people.push(ws)
  if(side===0){this.s=Battle.start(new URL(req.url).searchParams.get('rate')==='2'?2:1);this.expire=setTimeout(()=>this.end(),180000)}
  ws.send(JSON.stringify({side,rate:this.s.rate}))
  let last=-1
  ws.addEventListener('message',e=>{
   if(!this.timer||typeof e.data!=='string'||e.data.length>16||last===this.s.t)return
   try{const [l,k]=JSON.parse(e.data);if(Battle.send(this.s,side,l,k))last=this.s.t}catch{}
  })
  const stop=()=>{if(this.people.includes(ws))this.end()}
  ws.addEventListener('close',stop);ws.addEventListener('error',stop)
  if(side===1){
   this.timer=setInterval(()=>{try{Battle.tick(this.s);if(this.s.t%2===0||this.s.result){
     const packet=JSON.stringify({state:{...this.s,orders:undefined}})
     for(let peer of this.people)peer.send(packet)
     if(this.s.result)this.end()
   }}catch{this.end()}},50)
  }
  return new Response(null,{status:101,webSocket:pair[0]})
 }
 end(){clearTimeout(this.expire);clearInterval(this.timer);this.timer=null;let copy=this.people;this.people=[];for(let peer of copy)try{peer.close(1000,'end')}catch{}}
}
const send=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
export default {async fetch(req,env,ctx){
 const u=new URL(req.url),db=env.DB,now=Math.floor(Date.now()/1000)
 try{
 if(/^\/api\/room\/[a-f0-9]{32}$/.test(u.pathname)){
  if(req.headers.get('Origin')!==u.origin||req.headers.get('Upgrade')!=='websocket')return send({error:'room'},403)
  return env.ARENA.get(env.ARENA.idFromName(u.pathname)).fetch(req)
 }
 if(u.pathname==='/api/git'&&req.method==='GET'){
  const key=new Request(u.origin+'/api/git'),cache=caches.default,hit=await cache.match(key)
  if(hit)return hit
  const api=async x=>{const res=await fetch('https://api.github.com/repos/Surakahn/tribal-crown/'+x,{headers:{'User-Agent':'tribal-crown'}});if(!res.ok)throw Error('git');return res.json()}
  const [commits,branches,pulls]=await Promise.all(['commits?per_page=24','branches?per_page=12','pulls?state=all&per_page=20'].map(api))
  const out=Response.json({commits:commits.map(c=>[c.sha,c.commit.message.split('\n')[0],c.parents.map(x=>x.sha)]),branches:branches.map(b=>[b.name,b.commit.sha]),pulls:pulls.map(p=>[p.number,p.title,p.merged_at?'已合并':p.state==='open'?'评审中':'已关闭',p.head.ref])},{headers:{'Cache-Control':'public, max-age=60'}})
  ctx.waitUntil(cache.put(key,out.clone()));return out
 }
 if(u.pathname!=='/api/ideas')return send({error:'未找到'},404)
 if(req.method==='GET'){
  const rows=await db.prepare('SELECT id,prompt,created FROM ideas WHERE hidden=0 ORDER BY id DESC LIMIT 80').all()
  return send(rows.results)
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==u.origin||!req.headers.get('Content-Type')?.includes('application/json'))return send({error:'请从本站提交'},403)
 if(!(Number(req.headers.get('Content-Length'))>0&&Number(req.headers.get('Content-Length'))<2200))return send({error:'请求过长'},413)
 const body=await req.json().catch(()=>null),s=typeof body?.prompt==='string'?body.prompt.trim():''
 if(s.length<5||s.length>320||/https?:|www\.|[<>]|[\u0000-\u0008\u000b-\u001f]|\d{11}|@/i.test(s))return send({error:'请填写 5 至 320 字的纯文本，不含链接、联系方式或标签'},400)
 const ip=req.headers.get('CF-Connecting-IP')||'local'
 const tag=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip+':'+Math.floor(now/120))))).join('.')
 const results=await db.batch([db.prepare('DELETE FROM limits WHERE expires<=?').bind(now),db.prepare('INSERT OR IGNORE INTO limits VALUES(?,?)').bind(tag,now+6),db.prepare('INSERT OR IGNORE INTO ideas(prompt,created) SELECT ?,? WHERE changes()=1 AND (SELECT count(*) FROM ideas WHERE created>?)<300').bind(s,now,now-3600)])
 if(!results[2].meta.changes)return send({error:'重复提案或提交太快，请稍后刷新'},429)
 return send({id:results[2].meta.last_row_id},201)
 }catch{return send({error:'暂时无法同步，请稍后重试'},503)}
}}
