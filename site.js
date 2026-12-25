{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const mem={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:820px)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
/* on the live site each page has its own address (work/, about/); elsewhere the pages sit behind #names */
const real='real' in document.documentElement.dataset,site=new URL(document.querySelector('base')?.getAttribute('href')||'./',location.href);
if(real){const b=document.querySelector('base')||document.head.appendChild(document.createElement('base'));b.href=site.href}
const nameOf=a=>{const h=a.getAttribute('href')||'';if(h[0]==='#')return h.slice(1);if(!real||/^(\w+:|\/\/)/.test(h))return null;return h.replace(/^\.\//,'').replace(/\/$/,'')||'home'};
const root=document.documentElement,hd=$('.hd'),pages=$$('.page');
let lang=WORDS[mem.get('ra-lang')]?mem.get('ra-lang'):'en';
const w=k=>WORDS[lang][k];

/* language */
function words(){
  root.lang=lang;
  $$('[data-t]').forEach(e=>{e.textContent=w(e.dataset.t)});
  $$('[data-ta]').forEach(e=>e.dataset.ta.split(',').forEach(p=>{const[n,k]=p.split(':');e.setAttribute(n,w(k))}));
  $$('[data-lang]').forEach(s=>{s.value=lang});
  $('.skip').textContent=w('skip');mbt.firstElementChild.textContent=w(open?'close':'menu');
  pill.textContent=w('view');
  showVoice();if($('#md').open)drawVideo(true);if(!$('#rd').hidden)ready();clearErrors();
}
$$('[data-lang]').forEach(s=>s.addEventListener('change',()=>{lang=s.value;mem.set('ra-lang',lang);words()}));

/* pages: plain #names, scroll position kept for Back */
const spots={};let here='';
function route(){
  let h=location.hash.slice(1);if(h==='top'||h==='main'){if(!real)return;h=''}
  if(real&&!h)h=location.pathname.slice(site.pathname.length).replace(/index\.html$/,'').replace(/\/$/,'')||'home';
  const p=pages.find(x=>x.dataset.page===h)||pages[0],name=p.dataset.page;
  if(name===here)return;
  const first=!here;if(here)spots[here]=lastY;here=name;
  pages.forEach(x=>{x.hidden=x!==p});menu(false);
  document.title=p.dataset.doc;if(real&&location.hash)history.replaceState(null,'',name==='home'?site.pathname:site.pathname+name+'/');
  $$('.hd a,.mm2 a').forEach(a=>{nameOf(a)===name&&!a.classList.contains('lg')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  scrollTo({top:back?spots[name]||0:0,behavior:'instant'});back=false;
  if(!first)$('#main').focus({preventScroll:true});
  arm(p);hd.classList.remove('up');onScroll();
}
let back=true,lastY=0;
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;
  if(a.hasAttribute('data-top')){e.preventDefault();scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
  if(a.hasAttribute('data-skip')){e.preventDefault();$('#main').focus();$('#main').scrollIntoView();return}
  const n=nameOf(a);if(!n||!pages.some(p=>p.dataset.page===n)||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  if(n===here){e.preventDefault();menu(false);scrollTo({top:0,behavior:calm?'auto':'smooth'});return}
  back=false;if(real){e.preventDefault();history.pushState(null,'',n==='home'?site.pathname:site.pathname+n+'/');route();back=true;moved()}});
function moved(){pill.classList.remove('on')}
if(real)addEventListener('popstate',()=>{back=true;route()});
addEventListener('hashchange',()=>{route();back=true;moved()});

/* phone menu */
const mm=$('#mm'),mbt=$('#mbt');let open=false,mT=0;
function menu(on){if(on===open)return;open=on;clearTimeout(mT);if(on){mm.hidden=false;mm.classList.remove('out')}else{mm.classList.add('out');mT=setTimeout(()=>{mm.hidden=true;mm.classList.remove('out')},calm?0:260)}mbt.setAttribute('aria-expanded',on);mbt.querySelector('[data-t]').textContent=w(on?'close':'menu');root.classList.toggle('noscroll',on);hd.classList.remove('up');[$('#top')].forEach(x=>{x.inert=on})}
mbt.addEventListener('click',()=>menu(!open));
addEventListener('keydown',e=>{if(e.key==='Escape'&&open){menu(false);mbt.focus()}});
phone.addEventListener('change',()=>menu(false));

/* scroll: header, spines, wordmark handover */
let tick=false;const wm=$('.wm');
function onScroll(){
  const y=Math.max(0,scrollY);
  if(!open){if(y>lastY+6&&y>160)hd.classList.add('up');else if(y<lastY-6||y<80)hd.classList.remove('up')}
  if(Math.abs(y-lastY)>6||y<80)lastY=y;
  if(!calm)root.style.setProperty('--sp',Math.min(8,y/60).toFixed(2));
  root.classList.toggle('at-hero',here==='home'&&wm.getBoundingClientRect().bottom>40);
}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;onScroll()})}},{passive:true});

/* arrivals, and tiles that only play while you can see them */
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
const loops=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){load(v);if(!calm)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'500px 0px'});
const small=phone.matches||innerWidth*devicePixelRatio<1100?'-s':'';
const still=v=>{if(!v.poster)v.poster='i/'+v.dataset.k+small+'.webp'};
function load(v){if(v.src||v.dataset.busy)return;still(v);if(calm)return;
  v.preload='auto';const u='m/'+v.dataset.k+small+'.mp4';v.addEventListener('error',()=>{if(v.dataset.busy)return;v.dataset.busy=1;fetch(u).then(r=>r.blob()).then(b=>{v.src=URL.createObjectURL(b);return v.play()}).catch(()=>{})},{once:true});v.src=u}
function arm(p){
  $$('video.lp',p).forEach(v=>loops.observe(v));
  if(calm||p.dataset.armed)return;p.dataset.armed=1;
  $$('main .h2,.wk a,.tm figure,.cv2 li,.mk2 p,.sv .tw>*,.gr .nw,.g',p).forEach(e=>{if(phone.matches&&e.closest('.hm .wk'))return;if(e.getBoundingClientRect().top<innerHeight||e.closest('.stk')&&e.classList.contains('stk'))return;
    e.classList.add('rv');const i=[...e.parentElement.children].indexOf(e);e.style.setProperty('--d',(i%3)*.07+'s');seen.observe(e)});
}

/* project cards: a label follows the pointer; on phones, arrows and a progress line */
const pill=document.createElement('div');pill.className='cpill';pill.setAttribute('aria-hidden','true');document.body.append(pill);
if(mouse.matches){let x=0,y=0,px=0,py=0,run=false;const step=()=>{px+=(x-px)*.2;py+=(y-py)*.2;pill.style.transform=`translate(${px}px,${py}px)`;if(pill.classList.contains('on')||Math.abs(x-px)>.5)requestAnimationFrame(step);else run=false};
  $$('.wk .im').forEach(c=>{c.addEventListener('pointerenter',e=>{x=e.clientX+14;y=e.clientY+14;px=x;py=y;pill.classList.add('on');if(!run){run=true;step()}});c.addEventListener('pointermove',e=>{x=Math.min(e.clientX+14,innerWidth-pill.offsetWidth-8);y=e.clientY+14});c.addEventListener('pointerleave',()=>pill.classList.remove('on'))});
  addEventListener('scroll',moved,{passive:true})}
const car=$('.hm .wk'),cb1=$('.cn b'),cbs=$$('.cn button');
function carry(){const m=car.scrollWidth-car.clientWidth;if(m<=0)return;const f=car.scrollLeft/m;cb1.style.transform=`translateX(${f*316}%)`;cbs[0].disabled=f<.01;cbs[1].disabled=f>.99}
car.addEventListener('scroll',carry,{passive:true});addEventListener('resize',carry);
cbs.forEach(b=>b.addEventListener('click',()=>{const c=[...car.children],s=car.scrollLeft+16;let i=c.findIndex(e=>e.offsetLeft-car.offsetLeft>=s-20);if(i<0)i=c.length-1;const n=c[Math.max(0,Math.min(c.length-1,i+ +b.dataset.c))];car.scrollTo({left:n.offsetLeft-car.offsetLeft-16,behavior:calm?'auto':'smooth'})}));

/* home shelf: the book you point at (or tab to) opens and stays open; on a touch screen the first tap opens it */
const books=$$('.sb');let tapped=null;
const openBook=b=>books.forEach(x=>x.classList.toggle('on',x===b));
books.forEach(b=>{b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')openBook(b)});b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))openBook(b)});
  b.addEventListener('pointerdown',e=>{tapped=e.pointerType!=='mouse'&&!b.classList.contains('on')?b:null});
  b.addEventListener('click',e=>{if(tapped===b){e.preventDefault();e.stopPropagation();openBook(b);tapped=null}})});

/* voices */
let sel=0,swT=0;const tq=$('#tq');
function showVoice(){const v=VOICES[sel],d=v[lang];$('#qq').textContent='“'+d.q+'”';$('#qn').textContent=v.name;$('#qr').textContent=d.role;tq.classList.toggle('rq',v.real);$('.vp').hidden=!v.real;if(v.real)$('#qp').src=v.thumb}
function pick(i,f){if(i===sel)return;sel=i;$$('#tb button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));if(f)$$('#tb button')[i].focus();clearTimeout(swT);if(calm){showVoice();return}tq.classList.add('sw');swT=setTimeout(()=>{showVoice();requestAnimationFrame(()=>tq.classList.remove('sw'))},240)}
$('#tb').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.q)});
$('#tb').addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();pick((sel+d+5)%5,true)}});
$$('[data-sel]').forEach(b=>b.addEventListener('click',()=>openVideo(sel)));$$('[data-open]').forEach(b=>b.addEventListener('click',()=>openVideo(+b.dataset.open)));

/* video window */
const md=$('#md'),vv=$('#vv'),sk=$('#sk');let cur=0,time=0,cc=true,timer=0,line=-1;
const fm=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const playing=()=>VOICES[cur].real?!vv.paused:!!timer;
function openVideo(i){cur=i;time=0;line=-1;stop();const v=VOICES[i];md.classList.toggle('real',v.real);if(v.real){vv.dataset.fb='';vv.poster=v.poster;vv.src=v.src}else{vv.removeAttribute('src')}
  drawVideo(true);md.showModal();root.classList.add('noscroll');$('.tr').scrollTop=0;md.scrollTop=0;if(v.real)toggle()}
vv.addEventListener('error',()=>{const v=VOICES[cur];if(!v.real||vv.dataset.fb||!vv.getAttribute('src'))return;vv.dataset.fb=1;fetch(v.src).then(r=>r.blob()).then(b=>{vv.src=URL.createObjectURL(b)}).catch(()=>{})});
function stop(){clearInterval(timer);timer=0;if(!vv.paused)vv.pause()}
function toggle(){const v=VOICES[cur];if(v.real){if(vv.paused)vv.play().catch(()=>{});else vv.pause();return}
  if(timer){stop()}else{if(time>=v.end)time=0;timer=setInterval(()=>{time+=.25;if(time>=v.end){time=v.end;stop()}drawVideo()},250)}drawVideo()}
function seek(t){time=t;if(VOICES[cur].real){const s=vv.seekable,i=cur;if(s.length&&s.end(s.length-1)>=t)vv.currentTime=t;
    else fetch(vv.src).then(r=>r.blob()).then(b=>{if(cur!==i||!md.open)return;const go=!vv.paused;vv.dataset.fb=1;vv.src=URL.createObjectURL(b);vv.addEventListener('loadedmetadata',()=>{vv.currentTime=t;if(go)vv.play().catch(()=>{})},{once:true})}).catch(()=>{})}drawVideo()}
function drawVideo(all){const v=VOICES[cur],d=v[lang],on=playing();let a=0;v.at.forEach((x,i)=>{if(time>=x-.05)a=i});
  if(all){$('#mn').textContent=v.name;$('#mr').textContent=d.role;$('#mo').textContent=w(v.real?KEYS.own:KEYS.smp);sk.max=v.end;$('#ls').replaceChildren(...d.lines.map((t,i)=>{const b=document.createElement('button');b.type='button';b.className='ln';const s=document.createElement('span'),q=document.createElement('span');s.textContent=fm(v.at[i]);q.textContent=t;b.append(s,q);b.addEventListener('click',()=>seek(v.at[i]+.05));return b}));line=-1}
  md.classList.toggle('play',on);$('#pl').textContent=w(on?KEYS.pause:KEYS.play);$('#pb').setAttribute('aria-label',w(on?KEYS.pause:KEYS.play));$('#cb').textContent=w(cc?KEYS.on:KEYS.off);$('#cb').setAttribute('aria-pressed',cc);
  $('#tm').textContent=fm(time)+' / '+fm(v.end);sk.value=time;sk.style.setProperty('--p',time/v.end*100+'%');sk.setAttribute('aria-valuetext',fm(time));
  $('#cc').hidden=!cc||(v.real&&time<v.at[0]&&!on&&time===0);$('#cc span').textContent=d.lines[a];
  if(a!==line){line=a;$$('#ls .ln').forEach((b,i)=>{b.classList.toggle('on',i===a);b.toggleAttribute('aria-current',i===a)});const b=$$('#ls .ln')[a],tr=$('.tr');if(on&&b&&!phone.matches)tr.scrollTo({top:b.offsetTop-tr.offsetTop-tr.clientHeight/2+40,behavior:calm?'auto':'smooth'})}}
vv.addEventListener('timeupdate',()=>{if(!md.open)return;time=vv.currentTime;drawVideo()});['play','pause','ended'].forEach(n=>vv.addEventListener(n,()=>drawVideo()));
vv.addEventListener('click',toggle);$('#pb').addEventListener('click',toggle);$('#pl').addEventListener('click',toggle);$('#cb').addEventListener('click',()=>{cc=!cc;drawVideo()});sk.addEventListener('input',()=>seek(+sk.value));
$('#mx').addEventListener('click',()=>md.close());md.addEventListener('click',e=>{if(e.target===md)md.close()});md.addEventListener('close',()=>{stop();root.classList.remove('noscroll')});

/* form: checks as you go, writes the note, never claims it was sent */
const fmE=$('#fm'),nm=$('#nm'),em=$('#em'),bk=$('#bk');let need=[],bud=-1;const T=e=>e.textContent.trim();
const okM=()=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim());
function err(i,k){i.setAttribute('aria-invalid',!!k);$('#'+i.id+'e').textContent=k?w(k):''}
function clearErrors(){[nm,em].forEach(i=>{if(i.getAttribute('aria-invalid')==='true')err(i,i===nm?'e_name':'e_mail')})}
nm.addEventListener('input',()=>{if(nm.value.trim())err(nm)});em.addEventListener('input',()=>{if(okM())err(em)});em.addEventListener('blur',()=>{if(em.value.trim()&&!okM())err(em,'e_mail')});
function chips(){$$('[data-need]').forEach(b=>b.setAttribute('aria-pressed',need.includes(+b.dataset.need)));$$('[data-bud]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bud===bud))}
const state=()=>({n:nm.value,e:em.value,b:bk.value,need,bud}),keep=()=>{try{sessionStorage.setItem('ra-note',JSON.stringify(state()))}catch(e){}window.claude?.hot?.snapshot?.(state)};
fmE.addEventListener('click',e=>{const b=e.target.closest('[data-need],[data-bud]');if(!b)return;if(b.dataset.need){const i=+b.dataset.need;need=need.includes(i)?need.filter(x=>x!==i):[...need,i]}else{const i=+b.dataset.bud;bud=bud===i?-1:i}chips();keep()});
fmE.addEventListener('input',keep);
function fill(s){if(!s)return;nm.value=s.n||'';em.value=s.e||'';bk.value=s.b||'';need=s.need||[];bud=s.bud??-1;chips()}
try{fill(JSON.parse(sessionStorage.getItem('ra-note')))}catch(e){}window.claude?.hot?.ready?.(fill);
let note='';
function ready(){const g=$$('#fm [role=group]');note=[nm.value.trim(),em.value.trim(),'',bk.value.trim(),need.length?'\n'+T(g[0].firstElementChild)+' '+$$('[data-need]').filter(b=>need.includes(+b.dataset.need)).map(T).join(', '):'',bud>=0?T(g[1].firstElementChild)+': '+T($$('[data-bud]')[bud]):''].filter((x,i)=>x||i===2).join('\n');
  $('#rt').textContent=note;$('#rm').href='mailto:info@reviveauthors.com?subject='+encodeURIComponent('Revive Authors: '+nm.value.trim())+'&body='+encodeURIComponent(note)}
fmE.addEventListener('submit',e=>{e.preventDefault();const a=!nm.value.trim(),b=!okM();err(nm,a?'e_name':'');err(em,b?'e_mail':'');if(a||b){(a?nm:em).focus();return}ready();fmE.hidden=true;$('#rd').hidden=false;$('#rd').focus({preventScroll:true});$('#rd').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
$('#re').addEventListener('click',()=>{fmE.hidden=false;$('#rd').hidden=true;nm.focus()});
async function copy(b,t,k){const s=b.firstElementChild;try{await navigator.clipboard.writeText(t);s.textContent=w('copied');setTimeout(()=>{s.textContent=w(k)},1600)}catch(e){const r=document.createRange();r.selectNodeContents(b.id==='cpy'?b.previousElementSibling:$('#rt'));getSelection().removeAllRanges();getSelection().addRange(r)}}
$('#cpy').addEventListener('click',e=>copy(e.currentTarget,'info@reviveauthors.com','copy'));$('#rc').addEventListener('click',e=>copy(e.currentTarget,note,'copyn'));

words();route();back=true;carry();

/* first paint: a short mark while the type arrives, never longer than 1.2s, once per visit */
{let seenIt=false;try{seenIt=sessionStorage.getItem('ra-in');sessionStorage.setItem('ra-in','1')}catch(e){}
const t0=performance.now(),go=()=>{root.classList.add('go1');setTimeout(()=>$('#ld').remove(),400)};
if(seenIt)go();else Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1200))]).then(()=>setTimeout(go,Math.max(0,500-(performance.now()-t0))))}

/* fetch ahead: the page you are reading first, then the pages you are likely to open */
const warmed=new Set();
function warm(p,clip){if(!p||warmed.has(p)&&!clip)return;warmed.add(p);$$('img[loading=lazy]',p).forEach(i=>{i.loading='eager'});const v=$$('video.lp',p);v.forEach(still);if(clip&&v[0]&&!calm)load(v[0])}
const frugal=navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||''));
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:2500}):f=>setTimeout(f,400);
['pointerover','touchstart','focusin'].forEach(n=>document.addEventListener(n,e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)warm(pages.find(p=>p.dataset.page===nameOf(a)),true)},{passive:true}));
if(!frugal)addEventListener('load',()=>idle(()=>{warm($('.page:not([hidden])'));let i=0;const next=()=>{if(i<pages.length){warm(pages[i++]);setTimeout(()=>idle(next),500)}};setTimeout(next,1200)}));
}
