/* A deterministic match. Money in 1/40 supply. One tick is 50 ms. */
const Battle=(()=>{
 const units=[
 {name:'风骑',cost:2,hp:52,move:4.6,reach:34,hit:13,delay:13,role:'快速突袭'},
 {name:'岩卫',cost:4,hp:178,move:2.15,reach:38,hit:16,delay:20,role:'前排承伤'},
 {name:'星弩',cost:3,hp:48,move:2.9,reach:148,hit:17,delay:19,role:'远程支援'},
 {name:'攻城犀',cost:5,hp:142,move:2.7,reach:43,hit:44,delay:21,role:'只攻击塔'}]
 const start=(rate=1,seconds=90)=>({t:0,limit:seconds*20,rate,food:[240,240],hp:[240,240,240,240],cd:[0,0,0,0],army:[],next:0,fx:[],result:'',orders:[]})
 function send(s,team,lane,kind){
  if(s.result||![0,1].includes(team)||![0,1].includes(lane)||![0,1,2,3].includes(kind))return false
  const u=units[kind],cost=u.cost*40
  if(s.food[team]<cost)return false
  s.food[team]-=cost
  s.army.push({id:s.next++,team,lane,kind,hp:u.hp,x:team?885:115,cd:0,j:(s.next%3-1)*19})
  s.orders.push([s.t,team,lane,kind]);return true
 }
 function bot(s){
  if(s.t%32!==0)return
  let risk=[0,0];for(let a of s.army)risk[a.lane]+=(a.team?-1:1)*(a.hp/100+a.x/1000)
  let lane=Math.abs(risk[0]-risk[1])>.6?Number(risk[1]>risk[0]):Math.floor(s.t/128)%2
  let k=[1,2,0,3,2,1,0,2,3][Math.floor(s.t/32)%9]
  if(s.food[1]>=units[k].cost*40)send(s,1,lane,k)
  else if(risk[lane]>1.1&&s.food[1]>=80)send(s,1,lane,0)
 }
 function tick(s){
  if(s.result)return
  s.fx=s.fx.filter(e=>e.until>s.t)
  let hurt={},damage=[0,0,0,0],next=[]
  function hit(a,x,to,n){s.fx.push({lane:a.lane,team:a.team,x,to,until:s.t+5});if(typeof n==='object')hurt[n.id]=(hurt[n.id]||0)+a.hit;else damage[n]+=a.hit}
  for(let i=0;i<4;i++){
   let team=i>>1,lane=i%2,x=team?920:80;if(s.cd[i]>0){s.cd[i]--;continue}
   let victim=s.army.filter(b=>b.team!==team&&b.lane===lane&&Math.abs(x-b.x)<=198).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x)||a.id-b.id)[0]
   if(victim){hit({team,lane,hit:15},x,victim.x,victim);s.cd[i]=16}
  }
  for(let a of s.army){
   let u=units[a.kind],dir=a.team?-1:1,pos=a.team?80:920,id=2*(1-a.team)+a.lane,dist=Math.abs(pos-a.x)
   let v=a.kind===3?null:s.army.filter(b=>b.team!==a.team&&b.lane===a.lane&&Math.abs(b.x-a.x)<=u.reach).sort((m,n)=>Math.abs(a.x-m.x)-Math.abs(a.x-n.x)||m.id-n.id)[0]
   let b={...a,cd:Math.max(0,a.cd-1)}
   if(v||dist<=u.reach){if(!b.cd){hit({...a,hit:u.hit},a.x,v?v.x:pos,v||id);b.cd=u.delay}}
   else b.x+=dir*u.move
   next.push(b)
  }
  s.army=next.filter(b=>{b.hp-=hurt[b.id]||0;return b.hp>0})
  s.hp=s.hp.map((v,i)=>Math.max(0,v-damage[i]))
  s.food=s.food.map(x=>Math.min(400,x+s.rate));s.t++
  let l=Math.min(s.hp[0],s.hp[1])===0,r=Math.min(s.hp[2],s.hp[3])===0
  let diff=s.hp[0]+s.hp[1]-s.hp[2]-s.hp[3]
  if(l||r)s.result=l&&r?'平局':l?'赤方胜':'青方胜'
  else if(s.t>=s.limit)s.result=diff>0?'青方胜':diff<0?'赤方胜':'平局'
 }
 return {start,send,tick,bot,units}
})()
if(typeof window!=='undefined')window.Battle=Battle
if(typeof module!=='undefined')module.exports=Battle
