import { housesViewed } from '../analytics.js'
import { cards } from '../components/oracleDeck.js'

// Keep links from the original hash-based shop, including newsletter confirmations.
function route() {
  const query = new URLSearchParams(location.search);
  if (location.hash === '#oracle' || location.hash === '#top') {
    history.replaceState(null, '', '/' + location.search);
    if (state && state !== 'doors') reset();
  } else if (location.hash === '#houses') {
    reveal();
  } else if (location.hash || query.has('newsletter-confirm') || query.has('newsletter')) {
    location.replace('/shop' + location.search + location.hash);
  } else if (state === 'reveal') reset();
}

const houses = [
  {name:'Sun', title:'House of the Sun', x:.160, color:'#ffcc79', question:'What light is mine to give?'},
  {name:'Moon', title:'House of the Moon', x:.378, color:'#abedff', question:'Who am I becoming?'},
  {name:'Creation', title:'House of Creation', x:.625, color:'#edbaff', question:'What wants to exist?'},
  {name:'Void', title:'House of the Void', x:.844, color:'#b5baff', question:'What is waiting to emerge?'}
];
const byId = id => document.getElementById(id);
const realm = byId('realm');
const panorama = byId('panorama');
const compact = matchMedia('(max-aspect-ratio: 11/10)');
let scene = 'map', selected = 0, still = false, airID;
const gates = houses.map((house,i) => {
  house.deck = cards.filter(card => card.house === house.title);
  const gate = document.createElement('button');
  gate.setAttribute('aria-label','Enter the '+house.title);
  gate.className = 'gate';
  gate.style.left = house.x*100+'%';
  gate.style.setProperty('--tint',house.color);
  gate.innerHTML = '<span>'+house.name+'</span>';
  gate.onclick = () => explore('house',i);
  byId('gates').appendChild(gate);
  return gate;
});

function frameScene() {
  if (realm.hidden) return;
  const wide = !compact.matches;
  const map = scene === 'map';
  const w = realm.clientWidth, h = realm.clientHeight;
  const width = wide ? Math.min(w*1.062,h*2.28) : Math.min(w*4,h*1.66);
  const height = width*818/1923;
  const x = map && wide ? .5 : houses[selected].x;
  // Keep the doorway labels above the reading invitation, including wrapped text.
  const y = map ? Math.min(h*.41, byId('welcome').offsetTop - height*.35 - 14) : h*.36;
  const zoom = map ? 1 : Math.max(wide ? 2.6 : 1.42, 1.02*h/height);
  panorama.style.width = width+'px';
  panorama.style.height = height+'px';
  panorama.style.transform = 'translate3d('+(w*.5-x*width*zoom)+'px,'+(y-.45*height*zoom)+'px,0) scale('+zoom+')';
  realm.style.setProperty('--center', y+'px');
  gates.forEach((gate,i) => {
    gate.inert = !map || (!wide && i!==selected);
    gate.classList.toggle('current',i===selected);
  });
  byId('steps').hidden = scene === 'card' || (wide && map);
}

function explore(next,index) {
  scene = realm.dataset.scene = next;
  selected = (index+houses.length)%houses.length;
  const house = houses[selected];
  realm.style.setProperty('--accent',house.color);
  byId('again').querySelector('span').textContent = next==='map' ? 'Back to doors' : next==='house' ? 'Four Houses' : 'Back to '+house.name;
  byId('inside').hidden = next !== 'house';
  byId('welcome').hidden = next !== 'map';
  byId('reading').hidden = next !== 'card';
  const read = byId('read');
  if (next === 'card') byId('leave').before(read);
  else byId(next === 'map' ? 'welcome' : 'inside').append(read);
  byId('houseName').textContent = house.title;
  byId('reflection').textContent = house.question;
  byId('draw').textContent = house.card ? 'See your card' : 'Draw a card';
  if (next === 'card') {
    // One card per house per visit, retained while travelling between doorways.
    house.card ??= house.deck[Math.floor(Math.random()*house.deck.length)];
    const card = house.card;
    byId('origin').textContent = house.title;
    byId('face').src = card.art;
    byId('face').alt = card.name+' Oracle card';
    byId('cardName').textContent = card.name;
    byId('message').textContent = card.message;
    byId('question').textContent = card.reflection;
  }
  updateMotion();
  frameScene();
  byId({map:'title',house:'houseName',card:'cardName'}[next]).focus({preventScroll:true});
}
function goBack() {
  if (scene==='map') return reset();
  explore(scene==='card'?'house':'map',selected);
}
function travel(step) {
  explore(scene==='card'?'house':scene,selected+step);
  if(scene==='map') gates[selected].focus({preventScroll:true});
}
function navigate(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
    const step = event.key==='ArrowLeft' ? -1 : 1;
    if (scene==='map' && !compact.matches) {
      const active = gates.indexOf(document.activeElement);
      selected = active===-1 ? (step===1 ? 0 : 3) : (active+step+4)%4;
      gates[selected].focus({preventScroll:true});
    } else travel(step);
  } else if(event.key==='ArrowDown') goBack();
  else if(event.key==='Enter' && document.activeElement === byId('title')) byId('read').click();
  else if(event.key==='ArrowUp' || (event.key==='Enter' && document.activeElement.tagName==='H1')) {
    if(scene==='map') explore('house',selected);
    else if(scene==='house') explore('card',selected);
    else return;
  } else return;
  event.preventDefault();
}
gates.forEach((gate,i)=>gate.addEventListener('focus',()=>{selected=i;}));
byId('next').onclick = ()=>travel(1);
byId('prev').onclick = ()=>travel(-1);
byId('draw').onclick = ()=>explore('card',selected);
byId('leave').onclick = ()=>explore('map',selected);
window.addEventListener('resize',frameScene);
let start;
realm.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
realm.addEventListener('touchend',e=>{
  if(!start || scene==='card' || (!compact.matches && scene==='map')) return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>45 && Math.abs(dx)>1.3*Math.abs(dy)) {
    if(e.cancelable) e.preventDefault();
    travel(dx<0?1:-1);
  }
  start=null;
},{passive:false});

// A separate light layer keeps the illustrated architecture still.
const canvas=byId('air'), ctx=canvas.getContext('2d');
canvas.width=1923;
canvas.height=818;
const motes=Array.from({length:310},(_,i)=>({
  house:houses[i%4], x:Math.random(), y:Math.random(), phase:Math.random()*6.28, rate:Math.random()+.5
}));
let lastFrame=0;
function shimmer(time) {
  airID=requestAnimationFrame(shimmer);
  if(time-lastFrame<40) return;
  lastFrame=time;
  const t=time*.001;
  ctx.clearRect(0,0,1923,818);
  ctx.globalCompositeOperation='lighter';
  for (const [i,m] of motes.entries()) {
    const pulse=(1+Math.sin(t*m.rate*1.8+m.phase))/2;
    ctx.fillStyle=m.house.color;
    if(i<155) {
      const x=m.house.x*1923+(m.x-.5)*175+11*Math.sin(t*.55+m.phase);
      const y=495-(m.y*300+9*t*m.rate)%300;
      ctx.globalAlpha=pulse*.85*Math.sin((495-y)/300*Math.PI);
      ctx.beginPath();ctx.arc(x,y,.45+m.rate*.78,0,Math.PI*2);ctx.fill();
    } else {
      const x=m.house.x*1923+(m.x-.5)*(70+95*m.y)+7*Math.sin(t*1.3+m.phase);
      ctx.globalAlpha=.48*Math.pow(pulse,4);
      ctx.fillRect(x,527+m.y*160+Math.cos(m.phase+t)*1.5,3+pulse*14,1.25);
    }
  }
}
function stopAir() {
  cancelAnimationFrame(airID);
  ctx.clearRect(0,0,1923,818);
}
function updateMotion() {
  stopAir();
  const off = still || reduce.matches;
  realm.classList.toggle('quiet',off);
  byId('motion').hidden = reduce.matches;
  byId('motion').textContent=off?'Resume motion':'Pause motion';
  byId('motion').setAttribute('aria-pressed',String(off));
  if(!off && scene!=='card') airID=requestAnimationFrame(shimmer);
}
byId('motion').onclick=()=>{still=!still;updateMotion();};

const film = byId('film');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let state;
let waitLimit;
let frame;
const stage = document.querySelector('.stage');

// The final export peaks at white on frame 244, then dips to black.
// Extend that white into the margins and let the embedded audio finish.
function followFade() {
  if (state !== 'playing' || film.paused) return;
  const time = film.currentTime;
  if (time >= 9.76) return reveal(true);
  if (time > 9.36) stage.style.setProperty('--wash', ((time - 9.36) / .4) ** 2);
  frame = requestAnimationFrame(followFade);
}

function show(next) {
  clearTimeout(waitLimit);
  state = document.body.dataset.state = next;
  byId('arrival').hidden = next !== 'doors';
  byId('realm').hidden = byId('again').hidden = next !== 'reveal';
  byId('sound').hidden = next === 'reveal' || reduce.matches;
  byId('transport').hidden = next === 'reveal' || reduce.matches;
  byId('pause').hidden = next !== 'playing';
  byId('enter').firstChild.data = reduce.matches ? 'Discover the Oracle ' : 'Enter the Oracle ';
}
function reveal(throughLight = false) {
  cancelAnimationFrame(frame);
  document.body.classList.toggle('finished', throughLight);
  stage.style.setProperty('--wash', throughLight ? 1 : 0);
  history.replaceState(null, '', '/' + location.search + '#houses');
  show('reveal');
  housesViewed();
  if (!throughLight) film.pause();
  explore('map',0);
}
function reset() {
  history.replaceState(null, '', '/' + location.search);
  stopAir();
  stage.style.removeProperty('--wash');
  document.body.classList.remove('finished');
  show('doors');
  film.pause();
  film.currentTime = 0;
  byId('enter').focus({preventScroll:true});
}
function play() {
  if (reduce.matches || film.error) return reveal();
  show('playing');
  film.play().catch(() => { if (state === 'playing') reveal(); });
  byId('pause').focus({preventScroll:true});
  waitLimit = setTimeout(() => { if (!film.paused && !film.currentTime) reveal(); }, 5000);
}
function updatePause() {
  byId('pause').querySelector('path').setAttribute('d',film.paused ? 'M5 3l11 7-11 7z':'M7 3v14M13 3v14');
  byId('pause').lastChild.data = film.paused ? 'Resume' : 'Pause';
}
film.addEventListener('playing', () => {
  cancelAnimationFrame(frame);
  followFade();
});
film.addEventListener('ended', () => { if (state === 'playing') reveal(true); });
film.addEventListener('error', () => { if (state === 'playing') reveal(); });
film.addEventListener('play',updatePause);
film.addEventListener('pause',updatePause);
byId('enter').onclick = play;
byId('skip').onclick = () => reveal();
byId('again').onclick = goBack;
byId('pause').onclick = () => film.paused ? play() : film.pause();
function setSound(enabled) {
  film.muted = !enabled;
  byId('sound').setAttribute('aria-pressed', String(!film.muted));
  byId('sound').querySelector('span').textContent = film.muted ? 'Sound off' : 'Sound on';
}
byId('sound').onclick = () => setSound(film.muted);
setSound(new URLSearchParams(location.search).get('sound') !== 'off');
reduce.addEventListener('change', () => {
  if (state === 'playing') return reveal();
  show(state);
  if (state === 'reveal') updateMotion();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state === 'playing') reveal();
  else if (e.key === 'Escape' && state === 'reveal') goBack();
  else if (state === 'reveal') navigate(e);
});
show('doors');
window.addEventListener('hashchange', route);
route();
