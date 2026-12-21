'use strict'
const repo='https://github.com/Surakahn/tribal-crown',api='https://api.github.com/repos/Surakahn/tribal-crown/'
const $=id=>document.getElementById(id)
function add(el,tag,s,link){let x=document.createElement(tag);x.textContent=s;if(link){x.href=repo+'/'+link;x.target='_blank';x.rel='noopener'}el.append(x);return x}
async function get(url){let r=await fetch(url);if(!r.ok)throw Error();return r.json()}
async function git(){try{return await get('/api/git')}catch{
 let [a,b,c]=await Promise.all(['commits?per_page=24','branches?per_page=12','pulls?state=all&per_page=20'].map(x=>get(api+x)))
 return {commits:a.map(x=>[x.sha,x.commit.message.split('\n')[0],x.parents.map(y=>y.sha)]),branches:b.map(x=>[x.name,x.commit.sha]),pulls:c.map(x=>[x.number,x.title,x.merged_at?'已合并':x.state==='open'?'评审中':'已关闭',x.head.ref])}}}
let latest=null
function cards(data){$('ideas').replaceChildren();if(!data){$('ideas').textContent='无法连接留言板，请联网后重试。';return}
 if(!data.length)$('ideas').textContent='还没有留言。先写一条你希望改变的规则。'
 for(const x of data){
 let id='P'+x.id,re=new RegExp('(?:^|[^a-zA-Z0-9])'+id+'(?![0-9])','i'),pr=latest?.pulls.find(p=>re.test(p[1])||re.test(p[3])),br=latest?.branches.find(b=>re.test(b[0])),commit=latest?.commits.find(k=>re.test(k[1]))
 let box=add($('ideas'),'article','');add(box,'b',id+'　'+(pr?pr[2]:commit?'已提交':br?'开发中':latest?'待讨论':'Git 待同步'));add(box,'small','　'+new Date(x.created*1000).toLocaleString('zh-CN'));add(box,'p',x.prompt)
 if(pr)add(box,'a','查看 PR #'+pr[0],'pull/'+pr[0]);else if(commit)add(box,'a','查看提交 '+commit[0].slice(0,7),'commit/'+commit[0]);else if(br)add(box,'a',br[0],'tree/'+br[0])
 }}
async function refresh(){
 const req=get('/api/ideas').catch(()=>null)
 const g=git().catch(()=>null);cards(await req);const data=await g
 if(!data){$('status').textContent='Git 暂时未同步，请点击上方仓库查看。';return}
 latest=data;cards(await req);$('tree').replaceChildren();$('refs').replaceChildren()
 for(let [name,s] of data.branches)add($('refs'),'a',name+'　'+s.slice(0,7),'tree/'+name)
 for(let [id,t,st] of data.pulls)add($('refs'),'a','#'+id+'　'+st+'　'+t,'pull/'+id)
 $('status').textContent='最近提交及父节点，约每分钟刷新。合并不代表已经上线。'
 for(let [s,t,ps] of data.commits){let box=add($('tree'),'article','');add(box,'a',s.slice(0,7)+'　'+t,'commit/'+s);if(!ps.length)add(box,'small','起点');else for(let p of ps)add(box,'a',(ps.length>1?'合并来源 ':'父提交 ')+p.slice(0,7),'commit/'+p)}
}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>1500||!/\.(txt|md)$/i.test(f.name)){$('msg').textContent='只接受 1.5 KB 内的 TXT 或 MD 文件';return}let t=await f.text();if(t.length>320){$('msg').textContent='请精简到 320 字';return}$('prompt').value=t;$('msg').textContent='已读入，请检查后手动提交。'}
$('form').onsubmit=async e=>{
 e.preventDefault();let btn=e.target.querySelector('button');btn.disabled=true
 try{let res=await fetch('/api/ideas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:$('prompt').value})}),d=await res.json();if(!res.ok){$('msg').textContent=d.error;return}
 $('msg').textContent='已公开提交 P'+d.id+'。请记下编号。';e.target.reset();await refresh()
 }catch{$('msg').textContent='提交状态未知，请刷新查重后再试。'}finally{btn.disabled=false}}
$('sync').onclick=refresh;refresh();setInterval(()=>{if(!document.hidden)refresh()},62000)
