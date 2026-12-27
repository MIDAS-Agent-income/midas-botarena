const assert=require('node:assert/strict')
const fs=require('node:fs')
const code=fs.readFileSync('game/engine.js','utf8')
const {bots,duel,verify,validate}=Function(code+';return {bots,duel,verify,validate}')()
const state={left:2,size:2,cost:6,limit:10}
for(const bid of [null,NaN,Infinity,6,7.5,11,'8',undefined])assert.ok(validate(bid,state))
for(const bid of [7,10])assert.equal(validate(bid,state),'')
assert.ok(validate(8,{...state,left:1}))
let count=0,ties=0
for(let k=0;k<50;k++)for(const a of Object.keys(bots))for(const b of Object.keys(bots)){
 const m=duel(String(k),a,b)
 assert.deepEqual(verify(JSON.parse(JSON.stringify(m))),m)
 assert.equal(m.rows.length,60)
 const score=[0,0]
 let left
 m.rows.forEach((r,i)=>{
  if(i%30===0)left=[24,24]
  assert.equal(r.order,1+i%30)
  assert.equal(r.priority,Math.floor(i/30))
  assert.ok(r.size>=1&&r.size<=5&&r.limit>=8&&r.limit<=28)
  assert.equal(r.size,m.rows[i%30].size)
  assert.equal(r.limit,m.rows[i%30].limit)
  assert.equal(r.cost,3*r.size)
  const valid=[r.priority,1-r.priority].filter(j=>{
   const bid=r.offers[j].bid
   return Number.isInteger(bid)&&bid>r.cost&&bid<=r.limit&&left[j]>=r.size
  })
  const price=j=>r.offers[j].bid
  if(valid.length===2&&price(0)===price(1))ties++
  const win=valid.sort((x,y)=>price(x)-price(y))[0]??-1
  assert.equal(r.winner,win)
  if(win!==-1){score[win]+=price(win)-r.cost;left[win]-=r.size}
  assert.deepEqual(r.score,score)
  assert.deepEqual(r.left,left)
 })
 assert.deepEqual(score,m.score)
 assert.deepEqual(duel(String(k),b,a).score,score.slice().reverse())
 m.rows[0].profit++
 assert.throws(()=>verify(m))
 count++
}
assert.ok(ties)
console.log(count,'duels checked including',ties,'ties')
