const assert=require('node:assert/strict'),B=require('./public/battle')
for(let rate of [1,2]){
 let s=B.start(rate);assert(B.send(s,0,0,1));let pre=JSON.stringify(s);assert(!B.send(s,0,0,2));assert.equal(JSON.stringify(s),pre);assert(B.send(s,0,0,0));assert(!B.send(s,0,2,1));assert.equal(s.food[0],0)
 for(let j=0;j<40;j++)B.tick(s)
 assert.deepEqual(s.food,[40*rate,240+40*rate])
 s=B.start(rate);while(!s.result)B.tick(s);assert.equal(s.result,'平局');assert.deepEqual(s.food,[400,400])
 for(let team of [0,1]){s=B.start(rate);B.send(s,team,0,3);while(!s.result){if(s.food[team]>=200)B.send(s,team,0,3);B.tick(s)}
 assert.equal(s.result,team?'赤方胜':'青方胜');let snap=JSON.stringify(s);B.tick(s);assert(!B.send(s,0,1,0));assert.equal(snap,JSON.stringify(s));console.log(rate,s.result,s.t/20,s.hp)}
 for(let j=0;j<3;j++){s=B.start(rate);while(!s.result){if(s.t%60===0){B.send(s,0,j%2,j);B.send(s,1,j%2,j)}B.tick(s)}assert.equal(s.result,'平局')}
 s=B.start(rate);B.send(s,0,0,3);B.send(s,1,1,3);s.hp=[240,1,1,240];while(!s.result)B.tick(s);assert.equal(s.result,'平局')
 s=B.start(rate);s.hp[0]--;s.t=s.limit-1;B.tick(s);assert.equal(s.result,'赤方胜')
}
console.log('PASS')
