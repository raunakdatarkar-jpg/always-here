const $=id=>document.getElementById(id), people=['Arjun','Neha','Kabir','Maya'], hours=['8:00 AM','2:00 PM','7:00 PM','2:00 AM']
const questions=['Is my appointment confirmed?','Which baking mode should I use?','Is my hotel booking confirmed?','When will my parcel arrive?']
const answers=['Confirmed for 10 AM.','Use the Bake mode.','Yes. Your room is reserved.','Expected by 10 AM today.']

const notes=[
'Medium office shot. Arjun checks his appointment before work.',
'Waist-up kitchen shot. Neha pauses beside the oven to ask which setting to use.',
'Medium shot in the airport café. Kabir types his hotel question as the sun sets.',
'Wide bedside shot. Keep the clock in view as Maya asks about her delivery.',
'Return to the desk. Hold on Arjun’s phone as the assistant confirms his morning slot.',
'Match the kitchen angle. Neha reads the setting with the oven still in frame.',
'Return to the seated medium shot. Kabir gets his confirmation before leaving the terminal.',
'Hold the warm bedside composition. Maya reads the morning delivery estimate.',
'Four moving portraits settle into a two-by-two grid. Their expressions soften as each question is resolved.',
'Dissolve to green. The chat icon rises above the title. “Any hour. One message away.” holds through the final chord.']
const icons={play:'M6 4L20 12 6 20Z',pause:'M6 4H10V20H6ZM14 4H18V20H14Z',restart:'M3 10A9 9 0 1 1 5 18M3 4V10H9',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15'}
function icon(id,key,label){$(id).innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'"><path d="'+icons[key]+'"/></svg>';$(id).title=label;$(id).setAttribute('aria-label',label)}
icon('restart','restart','Restart');icon('full','full','Fullscreen')
const pad=t=>'00:'+String(Math.floor(t)).padStart(2,'0')
function build(){
 const titles=['Arjun’s morning appointment','Neha’s oven setting','Kabir’s hotel booking','Maya’s late-night delivery check','A confirmed appointment','The right baking mode','A room reserved','A delivery time','Four moments of relief','One message away']
 const settings=['Executive office','Kitchen','Airport café','Bedroom']
 $('grid').innerHTML=notes.map((note,i)=>{
  const j=i%4
  const speaker=i<4?people[j]:i<8?'AI Assistant':i===8?'Sound':'End card'
  const line=i<4?questions[j]:i<8?answers[j]:i===8?'The music lifts as all four customers smile.':'ALWAYS HERE. 24/7 AI support on WhatsApp. Any hour. One message away.'
  const place=i<8?settings[j]+' · '+hours[j]:i===8?'2 × 2 split screen':'Motion graphics'
  const exchange=i<8?`<div class="exchange"><div><b>${people[j]}</b>${questions[j]}</div><div class="assistant"><b>AI Assistant</b>${answers[j]}</div></div>`:`<div class="line"><b>${speaker}</b> ${line}</div>`
  return `<button class="card"><div class="thumb"><img class="photo" src="frames/${i}.jpg?v=3" alt="${titles[i]}"></div>
  <div class="meta"><b>SHOT ${String(i+1).padStart(2,'0')}</b><time>${pad(i*3)} – ${pad(i*3+3)}</time></div>
  <h3>${titles[i]}</h3><div class="place">${place}</div>
  <p>${note}</p>${exchange}</button>`
 }).join('')
 document.querySelectorAll('.card').forEach((card,i)=>card.onclick=()=>{$('player').scrollIntoView({block:'center'});start(i*3)})

}
const player=$('player'),v=$('visual')
let raf,hideTimer,pending=null,playRequested=false
function reveal(){
 player.classList.remove('quiet');clearTimeout(hideTimer)
 if(!v.paused)hideTimer=setTimeout(()=>player.classList.add('quiet'),1700)
}
function draw(){
 let t=v.currentTime
 $('timer').textContent=pad(t)+' / 00:30'
 $('seek').value=t;$('seek').style.setProperty('--p',t/30*100+'%')
}
function loop(){draw();if(!v.paused)raf=requestAnimationFrame(loop)}
function controls(){
 icon('toggle',v.paused?'play':'pause',v.paused?'Play':'Pause')
 icon('big',v.ended?'restart':'play',v.ended?'Replay':'Play film')
 icon('sound',v.muted?'mute':'sound',v.muted?'Unmute':'Mute')
 $('poster').hidden=!v.paused||v.currentTime>0
 $('big').hidden=!v.paused
 reveal();cancelAnimationFrame(raf);loop()
}
function seek(t){if(v.readyState===0)pending=t;else v.currentTime=t}
function start(t){playRequested=true;seek(t);if(!v.src)return;v.play().catch(()=>controls())}
function toggle(){if(!v.paused)v.pause();else if(!v.src||v.ended)start(0);else v.play().catch(controls)}
v.onloadedmetadata=()=>{if(pending!==null){v.currentTime=pending;pending=null}controls()}
v.onplay=v.onpause=v.onended=v.onvolumechange=controls
v.onseeked=()=>{draw();$('poster').hidden=!v.paused||v.currentTime>0}
$('toggle').onclick=$('big').onclick=v.onclick=$('poster').onclick=toggle
$('restart').onclick=()=>start(0)
$('seek').oninput=e=>{seek(+e.target.value);reveal()}
$('sound').onclick=()=>v.muted=!v.muted
player.onpointermove=player.onfocusin=reveal
const movie='always-here.mp4?v=3'
if(location.protocol==='file:')v.src=movie
else {
 // A local media URL supports accurate seeks even on static servers without byte ranges.
 $('big').disabled=true
 fetch(movie).then(r=>{if(!r.ok)throw Error();return r.blob()})
 .then(data=>{v.src=URL.createObjectURL(data)})
 .catch(()=>{v.src=movie})
 .finally(()=>{$('big').disabled=false;if(pending!==null&&playRequested)v.play().catch(controls)})
}
$('full').onclick=async()=>{if(document.fullscreenElement)return document.exitFullscreen();try{await player.requestFullscreen()}catch{player.classList.toggle('expanded')}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')player.classList.remove('expanded');if(e.code==='Space'&&e.target===player){e.preventDefault();toggle()}})
function nav(){let active='film';document.querySelectorAll('section').forEach(s=>{if(s.getBoundingClientRect().top<160)active=s.id});if(scrollY+innerHeight>=document.body.scrollHeight-2)active='production';document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active))}
addEventListener('scroll',nav);nav();controls();build()
