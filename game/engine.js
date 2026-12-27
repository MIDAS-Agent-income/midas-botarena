'use strict'
function hash(s){
  let n=2166136261
  for(let i=0;i<s.length;i++) n=Math.imul(n^s.charCodeAt(i),16777619)
  return (n>>>0).toString(16).padStart(8,'0')
}
function strategy({cost,limit,size,left,remaining},reserve){
  const room=limit-cost
  const scarce=left<remaining*reserve
  if(room<size*(scarce?3:1)) return null
  return cost+Math.ceil(room*(scarce?.68:.38))
}
const bots={
  Dash:({cost})=>cost+1,
  Velvet:({limit})=>limit,
  Orbit:s=>strategy(s,1),
  Orbit2:s=>strategy(s,1.55),
  Dice:({cost,limit,roll})=>cost+1+roll%Math.max(1,limit-cost),
  Prism:({limit,size,cost})=>limit-cost<2*size?null:cost+2*size
}
function validate(b,{left,size,cost,limit}){
  if(b===null)return 'Pass'
  if(left<size)return 'Short capacity'
  if(!Number.isInteger(b))return 'Non-integer'
  if(b<=cost)return 'Below margin'
  if(b>limit)return 'Over ceiling'
  return ''
}
function duel(seed,a,b){
  let state=parseInt(hash(seed),16)
  function next(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state}
  const orders=Array.from({length:30},()=>({size:1+next()%5,limit:8+next()%21,roll:next()}))
  const score=[0,0], rows=[]
  for(const priority of [0,1]){
    const left=[24,24]
    orders.forEach(({size,limit,roll},i)=>{
      const cost=size*3
      const offers=[a,b].map((name,j)=>{
        const view=Object.freeze({size,cost,limit,roll,left:left[j],remaining:30-i})
        const bid=bots[name](view)
        return {bid,error:validate(bid,view)}
      })
      const prices=offers.map(o=>o.error?Infinity:o.bid)
      const winner=Math.min(...prices)===Infinity?-1:prices[0]===prices[1]?priority:+(prices[1]<prices[0])
      const profit=winner<0?0:prices[winner]-cost
      if(winner>=0){left[winner]-=size;score[winner]+=profit}
      const reason=winner<0?'No valid offer':prices[0]===prices[1]?'Tie · first seat wins':offers[1-winner].error?'Only valid offer':'Lower bid'
      rows.push({priority,order:i+1,size,limit,cost,offers,winner,profit,reason,left:[...left],score:[...score]})
    })
  }
  return {seed,a,b,rows,score}
}
function verify(log){
  if(typeof log.seed!=='string'||log.seed.length>80||![log.a,log.b].every(k=>Object.hasOwn(bots,k)))throw Error('Unknown match')
  const original=duel(log.seed,log.a,log.b)
  if(JSON.stringify(original)!==JSON.stringify(log))throw Error('Replay mismatch')
  return original
}
