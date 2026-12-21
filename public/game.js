const B=window.Battle,$=id=>document.getElementById(id),c=$('field').getContext('2d'),sky=document.createElement('canvas')
sky.width=1500;sky.height=642;c.scale(1.5,1.5)
const rows=[113,315],colors=['#42ddcf','#ff7856'],shades=['#095a63','#972e25']
let notice=0,s=B.start(),lane=[0,0],playing=false,hold=false,online=false,socket=null,seat=0,frame=0,code=location.hash.slice(1),last='',lastDraw=0
function oval(g,x,y,a,b,col){g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=col;g.fill()}
function poly(g,pts,col,stroke){g.beginPath();pts.forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=col;g.fill();if(stroke){g.lineWidth=1.6;g.strokeStyle=stroke;g.stroke()}}
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function line(g,x,y,u,v,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
function text(g,t,x,y,size,col='#fff6dc'){g.font='bold '+size+'px system-ui';g.textAlign='center';g.fillStyle=col;g.fillText(t,x,y)}
function terrain(){
 let g=sky.getContext('2d'),seed=731;g.scale(1.5,1.5)
 let r=()=>((seed=seed*16807%2147483647)/2147483647)
 let grad=g.createLinearGradient(0,0,1000,350);grad.addColorStop(0,'#397f68');grad.addColorStop(.48,'#90ad5a');grad.addColorStop(1,'#a98b4b')
 rect(g,0,0,1000,428,grad)
 for(let i=0;i<3400;i++){let x=r()*1000,y=r()*428;oval(g,x,y,r()*16,r()*8,i%3?'#ffe3910e':'#1b563312')}
 for(let y of rows){for(let k=0;k<3;k++)line(g,0,y,1000,y,['#6f612c66','#c9af69','#d6bb76'][k],[97,88,72][k])
 for(let j=0;j<600;j++){let x=r()*1000,yy=y+(r()-.5)*85;oval(g,x,yy,r()*6,r()*3,j%2?'#ffed9a4d':'#80683926')}}
 for(let y=0;y<430;y++){let x=500+Math.sin(y*.03)*8,w=48+Math.sin(y*.07)*4;for(let [offset,h] of [[15,'#435743'],[10,'#a2ba82'],[5,'#a3e9bc'],[0,'#37aaa7'],[-9,'#208e9b'],[-24,'#187f96']])rect(g,x-w-offset,y,2*(w+offset),2,h)}
 for(let i=0;i<240;i++)rect(g,457+r()*78,r()*428,r()*11+1,1,'#b4fff35a')
 for(let y of rows){rect(g,418,y-43,164,95,'#283f38a9')
 for(let k=0;k<14;k++){let x=417+k*12;rect(g,x,y-43,11,85,k%2?'#9d623d':'#ad7445');rect(g,x,y-42,2,84,'#e8b972')}
 for(let dy of [-44,42]){rect(g,413,y+dy,174,7,'#573924');rect(g,413,y+dy,174,3,'#f2c67e');for(let x of [417,458,542,583]){rect(g,x-4,y+dy-6,9,14,'#633d2e');oval(g,x,y+dy-6,5,3,'#ffc97a')}}}
 for(let i=0;i<200;i++){let x=r()*1030-15,y=[r()*50-10,193+r()*39,395+r()*48][i%3],h=12+r()*24;if(Math.abs(x-500)<65||Math.abs(y-212)<28&&Math.abs(x-500)<155)continue
 oval(g,x+5,y+6,h*.65,h*.26,'#183e4266');rect(g,x-3,y-7,6,16,'#69442c')
 for(let j=0;j<3;j++){let a=h*(.5-j*.09),b=y-j*h*.28;poly(g,[[x-a,b],[x,b-h*.82],[x+a,b]],['#124d42','#216947','#408249'][j]);poly(g,[[x-a,b],[x,b-h*.82],[x-1,b-2]],'#cbe2673d')}}
 for(let i=0;i<130;i++){let x=r()*990,y=r()*425;if(Math.min(...rows.map(a=>Math.abs(a-y)))>49&&Math.abs(x-500)>68)oval(g,x,y,2.2,1.8,i%2?'#fdca63':'#f5e5b5')}
}
terrain()
function tower(x,y,team,hp){
 c.save();c.translate(x,y);let co=colors[team],shade=shades[team]
 oval(c,5,23,47,16,'#2f24196b')
 for(let j=0;j<4;j++){let w=35-j*2;rect(c,-w,13-j*14,w*2,16,'#44352f');rect(c,-w+2,14-j*14,w*2-4,12,j%2?'#b59b76':'#d7bd8f');rect(c,-w+2,14-j*14,12,12,'#8b755e');rect(c,j%2?9:-10,14-j*14,2,13,'#624b40')}
 rect(c,-9,-2,18,29,shade);oval(c,0,-1,9,8,shade)
 for(let j of [-1,1]){rect(c,j*20-3,-20,6,13,'#283337')}
 rect(c,-36,-37,72,12,shade);rect(c,-35,-36,70,6,co)
 for(let j=-2;j<=2;j++){rect(c,j*15-6,-47,12,12,'#453732');rect(c,j*15-5,-46,10,9,'#ecd7a4')}
 line(c,0,-42,0,-76,'#42322b',3);poly(c,[[1,-77],[29,-71],[22,-64],[30,-58],[1,-60]],co,shade)
 rect(c,-43,34,86,19,'#112431');rect(c,-40,37,80*hp/240,13,shade);rect(c,-40,37,80*hp/240,3,co);text(c,hp,0,49,12);c.restore()
}
function soldier(a){
 const u=B.units[a.kind],t=a.team,co=colors[t],sh=shades[t],k=a.kind,y=rows[a.lane]+a.j,dir=t?-1:1
 c.save();c.translate(a.x,y+Math.sin(a.id+s.t*.5)*1.2);c.scale(dir,1);oval(c,0,12,18,6,'#241b2880')
 if(k===3){oval(c,0,0,23,14,'#544751');oval(c,-2,-4,20,11,'#897474');poly(c,[[13,0],[31,-14],[21,4]],'#ffe6b0','#573c2b');rect(c,-12,-15,16,18,co);for(let x of [-13,10])rect(c,x,8,6,8,'#42352d');oval(c,14,-3,2,2,'#ffdc80')}
 else{for(let x of [-6,4])rect(c,x,4,5,10,'#422f2a')
 poly(c,[[-8,-8],[-17,9],[8,8],[7,-8]],co,sh)
 oval(c,1,-10,10,10,'#2a2730');oval(c,1,-9,7.5,7.5,'#f7bf7f');oval(c,5,-9,1.6,1.6,'#171a25');poly(c,[[-10,-12],[-6,-20],[1,-23],[10,-19],[12,-11]],co,sh)
 if(k===0){line(c,6,3,24,-16,'#414443',5);line(c,6,2,24,-17,'#fff4c8',2);poly(c,[[-5,-18],[-22,-14],[-18,-21]],'#ffbf56')}
 if(k===1){poly(c,[[1,-4],[18,-6],[18,7],[10,14],[2,8]],sh,'#ffe0a0');line(c,10,-4,10,11,co,3)}
 if(k===2){line(c,9,-8,9,10,'#faf4ce',1);c.beginPath();c.arc(6,0,11,-1.3,1.3);c.strokeStyle='#77411c';c.lineWidth=3;c.stroke();line(c,4,0,23,0,'#fff6b5',2)}}
 rect(c,-15,-30,30,5,'#132530');rect(c,-14,-29,28*a.hp/u.hp,3,co);c.restore()
}
function draw(){
 c.drawImage(sky,0,0,1000,428)
 for(let j=0;j<4;j++)tower(j<2?80:920,rows[j%2],j>>1,s.hp[j])
 for(let j of [0,1]){rect(c,451,rows[j]-32,98,65,'#402b1f42');text(c,j?'下 路':'上 路',500,rows[j]+6,17)}
 for(let a of s.army)soldier(a)
 for(let f of s.fx){let y=rows[f.lane];line(c,f.x,y-4,f.to,y,'#ffdf91',3);oval(c,f.to,y,7,7,'#ffe5b89e')}
 for(let j=0;j<2;j++){let x=j?817:183;rect(c,x-72,195,144,37,'#0c212cf2');text(c,(j?'赤':'青')+'   '+(s.hp[j*2]+s.hp[j*2+1])+' / 480',x,220,19,colors[j])}
 let left=Math.ceil((s.limit-s.t)/20);$('time').textContent='0'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 for(let j=0;j<2;j++){if(!$('grain'+j))continue;$('grain'+j).textContent=(j?'赤':'青')+'  '+Math.floor(s.food[j]/40)+' 粮';$('fill'+j).style.width=s.food[j]/4+'%';for(let k=0;k<4;k++)$('p'+j+k).classList.toggle('low',s.food[j]<B.units[k].cost*40)}
}
function msg(t){$('tips').textContent=t}
function banner(t=''){$('banner').hidden=!t;$('banner').textContent=t}
function build(){
 $('controls').replaceChildren()
 for(let j=0;j<2;j++){
 if(online?j!==seat:j===1&&$('mode').value!=='local')continue
 let div=document.createElement('div');div.className='team'+(j?' red':'')
 div.innerHTML='<div class="sup"><b id="grain'+j+'"></b><span class="meter"><i id="fill'+j+'"></i></span><button id="u'+j+'">上路</button><button id="d'+j+'">下路</button></div><div class="troops">'+B.units.map((a,k)=>'<button id="p'+j+k+'">'+a.name+' <em>'+a.cost+'粮</em><small>'+a.role+'</small></button>').join('')+'</div>'
 $('controls').append(div)
 $('u'+j).onclick=()=>select(j,0);$('d'+j).onclick=()=>select(j,1);select(j,lane[j])
 for(let k=0;k<4;k++)$('p'+j+k).onclick=()=>order(j,k)
 }draw()
}
function select(j,l){lane[j]=l;$('u'+j).classList.toggle('here',!l);$('d'+j).classList.toggle('here',!!l)}
function order(j,k){
 if(!playing||hold||s.result){msg('请先开始或继续对局。');return}
 if(s.food[j]<B.units[k].cost*40){notice=Date.now()+1500;msg(B.units[k].name+'还差 '+(B.units[k].cost-Math.floor(s.food[j]/40))+' 粮，未扣粮、未出兵。');return}
 if(online){if(socket?.readyState===1)socket.send(JSON.stringify([lane[j],k]));return}
 if(B.send(s,j,lane[j],k)){msg((j?'赤方':'青方')+'从'+(lane[j]?'下路':'上路')+'派出'+B.units[k].name+'，消耗 '+B.units[k].cost+' 粮。');draw()}
}
function finish(){playing=false;hold=false;$('pause').disabled=true;banner(s.result);$('start').textContent='再来一局';msg('青方 '+(s.hp[0]+s.hp[1])+'　赤方 '+(s.hp[2]+s.hp[3])+'　'+(s.hp.includes(0)?'破塔结算':'时间到，比较总耐久'));if(online){code='';history.replaceState(null,'',location.pathname);$('link').hidden=true}}
function reset(){
 if(socket){socket.onclose=socket.onmessage=null;socket.close();socket=null}
 s=B.start(+$('rate').value);lane=[0,0];playing=hold=online=false;seat=0;banner();$('link').hidden=true;$('pause').disabled=true;$('pause').textContent='暂停'
 $('start').textContent=$('mode').value==='room'?(code?'加入房间':'创建房间'):'开始对战';build();msg('先选一路，再点兵种。率先攻破一座敌塔就赢。')
}
function room(){
 if(location.protocol!=='https:'&&location.hostname!=='localhost'){msg('在线双人请访问 https://playlab.co6.click/ ，离线可选同屏双人。');return}
 if(!code)code=crypto.randomUUID().replaceAll('-','')
 location.hash=code;online=true;banner('正在连接…')
 let ws=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/api/room/'+code+'?rate='+$('rate').value)
 ws.onmessage=e=>{let d=JSON.parse(e.data)
 if(d.error){banner(d.error);return}
 if(d.side!=null){seat=d.side;build();$('link').hidden=seat!==0;$('start').textContent='离开房间';$('rate').value=d.rate;banner('等待对手加入');msg('复制邀请链接发给同学，两人到齐自动开始。')}
 if(d.state){s=d.state;playing=true;banner();draw();if(s.result){finish();return}if(Date.now()>notice)msg('你是'+(seat?'赤方，守右侧。':'青方，守左侧。')+' 对局进行中。')}
 }
 ws.onclose=()=>{if(s.result)return;playing=false;online=false;code='';history.replaceState(null,'',location.pathname);$('link').hidden=true;banner('房间已关闭');msg('连接已结束，对手离开或房间已满。可重新创建。');$('start').textContent='创建房间'}
}
$('mode').onchange=()=>{code='';if(location.hash)history.replaceState(null,'',location.pathname);reset()}
$('rate').onchange=()=>{if(online||playing){$('rate').value=s.rate;msg('先切换模式结束对局，再选择补给。')}else reset()}
$('start').onclick=()=>{
 if(online&&!s.result){code='';history.replaceState(null,'',location.pathname);reset();return}
 reset();$('mode').blur();if($('mode').value==='room'){room();return}
 playing=true;$('pause').disabled=false;$('start').textContent='重新开局';msg('开战！你可以换路偷袭，也可以留粮防守。')
}
$('link').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);msg('已复制本局邀请链接，发给一名同学。')}catch{prompt('复制房间链接',location.href)}}
$('pause').onclick=()=>{if(playing&&!online){hold=!hold;$('pause').textContent=hold?'继续':'暂停';banner(hold?'已暂停':'')}}
window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT')return;let k=e.key.toLowerCase();for(let j of [0,1]){if(!$('grain'+j))continue;let idx=(j?'ol7890':'qa1234').indexOf(k);if(idx>=0)idx<2?select(j,idx):order(j,idx-2)}})
setInterval(()=>{if(!playing||hold||online)return;if($('mode').value==='bot')B.bot(s);B.tick(s);draw();if(s.result)finish()},50)
if(/^[a-f0-9]{32}$/.test(code))$('mode').value='room';else code=''
reset()
