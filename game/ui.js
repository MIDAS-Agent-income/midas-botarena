const $=q=>document.querySelector(q), names=Object.keys(bots)
const tabs=['Arena','Replay','League','Compare','Developer']
const query=new URLSearchParams(location.search)
let page=+query.get('page')||0, step=+query.get('step')||0, timer
let log=duel('Dock-17','Orbit','Dice'), x='Orbit',y='Orbit2'
const button=(title,fn,cls='')=>'<button class="'+cls+'" onclick="'+fn+'">'+title+'</button>'
const picker=(id,title,val)=>'<label>'+title+'<select id="'+id+'">'+names.map(n=>'<option '+(n===val?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
const table=(heads,rows)=>'<table><thead><tr>'+heads.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
function stop(){clearInterval(timer);timer=null}
function openMatch(match,n=0,p=1){log=match;step=n;show(p)}
function apply(){
 const seed=$('#seed').value
 if(page===3){x=$('#one').value;y=$('#two').value}
 openMatch(duel(seed,page<2?$('#one').value:log.a,page<2?$('#two').value:log.b),0,page)
}
function show(p){
 stop();page=p
 $('nav').innerHTML=tabs.map((t,i)=>button(t,'show('+i+')',i===p?'active':'')).join('')
 $('#setup').innerHTML=p===4?'':(p===2?'':picker('one',p===3?'X':'A',p===3?x:log.a)+picker('two',p===3?'Y':'B',p===3?y:log.b))+
 '<label>SEED<input maxlength="80" id="seed"></label>'+button(['New duel','Load replay','Run league','Compare versions'][p],'apply()','go')
 if(p!==4)$('#seed').value=log.seed
 draw()
}
function move(n){stop();step=Math.min(60,Math.max(0,n));draw()}
function toggle(){
 if(timer) return move(step)
 if(step===60)step=0
 timer=setInterval(()=>{if(++step===60)stop();draw()},900)
 draw()
}
function draw(){
 $('section').innerHTML=page<2?arena():page===2?league():page===3?compare():developer()
}
function arena(){
 const {a,b,rows,score}=log, r=rows[Math.max(step-1,0)]
 const result=score[0]===score[1]?'Draw':(score[0]>score[1]?a:b)+' wins'
 function card(n,j){
  const left=step?r.left[j]:24,o=r.offers[j]
  return `<article class="${j?'b':'a'}"><div class="row"><strong>${j?'B':'A'} / ${n}</strong><label>SEAT ${r.priority===j?1:2}</label></div>
  <div class="row"><span class="big">${step?r.score[j]:0}</span><label>TOTAL PTS</label></div>
  <div class="row"><label>CAPACITY</label><code>${left} / 24</code></div>
  <div class="track">${Array.from({length:24},(_,k)=>'<span class="'+(k<left?'':'off')+'"></span>').join('')}</div>
  <div class="row badge">Bid ${step?o.bid??'—':'?'} <span>${!step?'Sealed':o.error||(r.winner===j?'Won +'+r.profit:'Lost')}</span></div></article>`
 }
 return `<div class="row"><h1>${page?'Replay':'Dispatch'} / ${step===60?result:'Leg '+(r.priority+1)+' of 2'}</h1>
 <code>LOG #${hash(JSON.stringify(log))}　·　${step} / 60</code></div>
 <div class="grid">${card(a,0)}<article class="center"><code>DELIVERY / ${r.order} OF 30</code>
 <div class="big">▧ ×${r.size}</div><p>Cost <b>${r.cost}</b>　 Ceiling <b>${r.limit}</b></p>
 <h2>${!step?'Ready':r.winner<0?'Unclaimed':[a,b][r.winner]+' +'+r.profit}</h2>
 ${step?r.reason:'First seat breaks ties'}</article>${card(b,1)}</div>
 <div class="panel"><div class="row"><b>Order history</b><label>Teal A　/　Orange B　/　Gray unclaimed</label>
 <div>${button('Reset','move(0)')} ${button('← Back','move(step-1)')} ${button(timer?'Pause':'▶ Play','toggle()','go')} ${button('Next →','move(step+1)')}</div></div>
 <div class="timeline">${rows.map((v,i)=>button(v.order,'move('+(i+1)+')',(!page&&i>=step?'future':['','a','b'][v.winner+1])+(i===step-1?' focus':''))).join('')}</div>
 <label>Row 1 · A first　 /　 Row 2 · B first, capacity resets　 /　 Space to play · ← → to inspect</label></div>
 ${page?audit(rows.slice(0,step)) : ''}`
}
function audit(rows){
 return table('Leg · Order|A bid|B bid|Outcome|Reason|Score',rows.reverse().map(r=>[r.priority+1+' · '+r.order,...r.offers.map(o=>(o.bid??'—')+' '+o.error),r.winner<0?'—':'AB'[r.winner]+' +'+r.profit,r.reason,r.score.join(' : ')]))
}
document.addEventListener('keydown',e=>{
 if(page>1||/INPUT|SELECT/.test(e.target.tagName)||e.code==='Space'&&e.target.tagName==='BUTTON')return
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight')move(step+1)
 if(e.key==='ArrowLeft')move(step-1)
})
let matches=[]
function jump(i,n){openMatch(matches[i],n)}
function league(){
 matches=[]
 const stats=names.map(name=>({name,w:0,d:0,l:0,total:0,pts:0}))
 stats.forEach((s,i)=>stats.slice(i+1).forEach(t=>{
   const m=duel(log.seed,s.name,t.name)
   matches.push(m)
   ;[s,t].forEach((v,j)=>{
     const diff=m.score[j]-m.score[1-j]
     v.total+=m.score[j]
     v[diff>0?'w':diff?'l':'d']++
     v.pts+=diff>0?3:diff?0:1
   })
 }))
 stats.sort((a,b)=>b.pts-a.pts||b.total-a.total)
 return '<h1>League standings</h1><label>'+matches.length+' duels · both seats · 3 points per win / 1 per draw · average breaks ties</label><div class="panel">'+
 table('Rank|Strategy|W|D|L|Avg score|League points',stats.map((s,i)=>[i+1,'<b class="a">'+s.name+'</b>',s.w,s.d,s.l,(s.total/(names.length-1)).toFixed(1),'<span class="bar b" style="width:'+s.pts*12+'px"></span>'+s.pts]))+
 '</div><h2>Match archive</h2>'+matches.map((m,i)=>button(m.a+' '+m.score.join('–')+' '+m.b,'jump('+i+',60)')).join(' ')
}
function compare(){
 matches=[]
 const changed=[],summary=[],totals=[0,0]
 for(const rival of names.filter(n=>n!==x&&n!==y).slice(0,3)){
  const scores=[0,0],start=changed.length
  for(let k=0;k<3;k++){
   const seed=log.seed.slice(0,78)+(k?'-'+k:'')
   const pair=[x,y].map((n,j)=>{
    const m=duel(seed,n,rival)
    matches.push(m);scores[j]+=m.score[0];totals[j]+=m.score[0]
    return m
   })
   pair[0].rows.forEach((r,i)=>{
    const t=pair[1].rows[i]
    if(r.winner===t.winner&&r.profit===t.profit)return
    const inspect=(v,j)=>button((v.winner<0?'None':v.winner?rival:'XY'[j])+' +'+v.profit,'jump('+(matches.length-2+j)+','+(i+1)+')')
    changed.push([rival,k?'-'+k:'Base',r.priority+1+' / '+r.order,inspect(r,0),inspect(t,1),(t.winner===0?t.profit:0)-(r.winner===0?r.profit:0)])
   })
  }
  summary.push([rival,...scores,scores[1]-scores[0],changed.length-start])
 }
 const diff=totals[1]-totals[0]
 return '<div class="row"><h1>'+x+' → '+y+'</h1><strong class="a">'+(diff>0?'+':'')+diff+' pts across 9 duels</strong></div><label>Same three opponents · base seed and suffixes -1, -2 · both seats</label><div class="panel">'+table('Opponent|X score|Y score|Δ Y−X|Changes',summary)+'</div><h2>'+changed.length+' changed orders</h2><p>Select an outcome to inspect its replay. Changes include winner or profit.</p>'+table('Opponent|Seed|Leg / Order|X outcome|Y outcome|Δ pts',changed)
}
function developer(){
 return '<h1>Strategy workshop</h1><div class="panel"><h2>One frozen view → integer or null</h2><p>Add a pure function to bots in game/engine.js. remaining includes this order. roll is a shared seeded unsigned integer.</p><pre>Courier: ({size, cost, limit, left, remaining, roll}) =>\n  left >= size && limit > cost ? cost + 1 : null</pre><p>Cost is 3 × size. Bid above cost through the ceiling. Lowest valid bid earns bid minus cost. Seat one wins ties.</p></div><h2>'+log.a+' / '+log.b+' · #'+hash(JSON.stringify(log))+'</h2>'+button('Export JSON','saveLog()','go')+' <label>Import JSON<input style="width:300px" type="file" onchange="restore(this.files[0])"></label><p id="message"></p>'
}
function saveLog(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(log)],{type:'application/json'}))
 link.download='duel.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
async function restore(file){
 if(!file)return
 try{
  if(file.size>500000)throw Error()
  openMatch(verify(JSON.parse(await file.text())),60)
 }catch{if($('#message'))$('#message').textContent='Invalid log. Use an unchanged BotArena export.'}
}
show(page)
