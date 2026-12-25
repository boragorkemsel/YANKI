// Guided demonstration. Both the scroll narrative and the hold button drive this same scene.
(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const canvas=$('#city'), ctx=canvas.getContext('2d'), cached=document.createElement('canvas');
  if(!ctx)return;
  const steps=Array.from(document.querySelectorAll('.step')),pager=$('#progress');
  const prev=$('#prev'),next=$('#next'),hold=$('#hold'),auto=$('#auto'),hint=$('#tryText');
  const ring=$('.hold circle'),lights=[],tau=2*Math.PI;
  const en=document.documentElement.lang==='en',L=(tr,e)=>en?e:tr;
  const labels=en?['No network','Help call','Phones connecting','Call spreading','Reply on its way']:['Şebeke yok','Yardım çağrısı','Telefonlar bağlanıyor','Çağrı iletiliyor','Yanıt dönüyor'];
  // Seven devices, six hops. Use a separate acknowledgement on the return journey.
  const points=[[142,376],[250,436],[348,366],[448,316],[555,251],[654,331],[755,270]];
  const orange='#ff9445',red='#ff6350',mint='#58f1c1',blue='#9ec8ef';
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const durations=[1800,2000,2600,3500,3300];
  const dots=steps.map((s,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',L((i+1)+'. adım, ','Step '+(i+1)+', ')+s.querySelector('h3').textContent);
    b.addEventListener('click',()=>go(i));pager.appendChild(b);return b;
  });
  let stage=-1,elapsed=0,time=0,running=false,mode='scroll',visible=false;
  let raf=0,last=0,scale=1,W=0,H=0,holdStart=0,holdTimer,scrollQueued=false;
  let zoom=1,focus=0;
  const reduced=()=>document.documentElement.classList.contains('stopped');
  function status(text){if($('#stateText').textContent!==text)$('#stateText').textContent=text}
  function disk(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
  }
  function halo(x,y,r,color){
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color+'d9');grad.addColorStop(1,color+'00');disk(x,y,r,grad);
  }
  function box(x,y,w,h,r,fill,border){
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
    else ctx.rect(x,y,w,h);
    ctx.fillStyle=fill;ctx.fill();
    if(border){ctx.lineWidth=2;ctx.strokeStyle=border;ctx.stroke()}
  }
  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width===W&&height===H || !width || !height)return;
    W=width;H=height;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    scale=Math.min(W/850,H/590);
    const cacheScale=Math.max(1,Math.min(2.8,Math.max(W/900,H/640)*ratio*1.18));
    cached.width=Math.round(cacheScale*900);cached.height=Math.round(cacheScale*640);
    const c=cached.getContext('2d');
    c.scale(cacheScale,cacheScale);lights.length=0;drawDistrict(c,lights);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }
  // A separate label layer keeps small-screen text at a readable size.
  function label(x,y,text,color){
    const fs=Math.max(18,11/scale);
    ctx.font='600 '+fs+'px "Instrument Sans", sans-serif';
    const w=ctx.measureText(text).width+fs*1.42,h=fs*1.9;
    const limit=W/(2*scale*zoom)-w/2-12;
    x=clamp(x,450-focus-limit,450-focus+limit);
    box(x-w/2,y-h/2,w,h,11,'#070f1df5',color+'c0');
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,x,y+1);
  }
  function link(a,b,f,color,moving){
    const [x,y]=a,[u,v]=b;
    const mx=(x+u)/2,my=Math.min(y,v)-64;
    const k=1-f, px=k*k*x+2*k*f*mx+f*f*u,py=k*k*y+2*k*f*my+f*f*v;
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(k*x+f*mx,k*y+f*my,px,py);
    ctx.lineWidth=10;ctx.strokeStyle=color+'23';ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle=color;ctx.stroke();
    if(moving){halo(px,py,32,color);disk(px,py,7,'white')}
  }
  function draw(){
    if(!W || stage<0)return;
    const anim=!reduced();
    const age=anim?elapsed:durations[stage];
    const connected=stage<2?0:stage===2?clamp(age/320,0,6):6;
    const sent=stage<3?0:stage===3?clamp(age/475,0,6):6;
    const reply=stage===4?clamp(age/400,0,6):0;
    const ripple=anim?(time/1700)%1:.45;
    const size=Math.max(W/900,H/640)*1.065;
    ctx.save();ctx.translate(W/2,H*.474);
    ctx.scale(zoom,zoom);
    ctx.translate(focus*scale,0);
    ctx.drawImage(cached,-450*size,-320*size,900*size,640*size);
    ctx.fillStyle='rgba(3,10,22,'+(stage===0?.12+.24*clamp(age/1100):.32)+')';
    ctx.fillRect(-W,-H,2*W,2*H);
    ctx.save();ctx.scale(size,size);ctx.translate(-450,-320);
    for(let i=0;i<lights.length;i+=13){
      const [x,y]=lights[i];
      ctx.globalAlpha=.4+.24*Math.sin(time/940+i);
      disk(x,y,1.4,'#ffdb8e');
    }
    ctx.restore();
    ctx.scale(scale,scale);ctx.translate(-450,-320);
    // First discover devices, then transmit the call and relay a reply.
    const ps=points.map(([x,y])=>[x,y-38]);
    for(let i=0;i<6;i++){
      if(i<connected)link(ps[i],ps[i+1],clamp(connected-i),blue,false);
      if(i<sent)link(ps[i],ps[i+1],clamp(sent-i),orange,sent-i<=1);
      const j=5-i;
      if(j<reply)link(ps[i+1],ps[i],clamp(reply-j),mint,reply-j<=1);
    }
    points.forEach(([x,y],i)=>{
      const lit=i===0 || i<=connected;
      const returning=stage===4&&6-i<=reply;
      const color=returning?mint:i===0?red:sent>=i?orange:lit?blue:'#93a2bb';
      ctx.save();ctx.translate(x,y);
      if(!lit)ctx.globalAlpha=.57;
      if(lit){
        halo(0,-22,54,color);
        ctx.save();ctx.scale(1,.42);ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(0,0,26,0,tau);ctx.strokeStyle=color;ctx.stroke();
        ctx.beginPath();ctx.arc(0,0,30+ripple*48,0,tau);ctx.globalAlpha=1-ripple;ctx.stroke();
        ctx.restore();
      }
      const m=Math.max(1,.57/scale);
      ctx.scale(m,m);
      box(-16,-65,32,55,7,'#060f1c',color);
      box(-12,-59,24,42,3,color+'35');
      disk(0,-38,7,color);disk(0,-38,3,'#eff7ff');
      box(-5,-15,10,2,1,'#e7f3ff');
      ctx.restore();
    });
    label(142,scale<.56?226:250,stage===0?L('Sen','You'):reply===6?L('Yanıt geldi','Reply here'):L('Yardım','Help'),reply===6?mint:red);
    if(stage>=3)label(743,scale<.56?132:158,stage===4?L('Yoldayım','On my way'):sent===6?L('Çağrı ulaştı','Call arrived'):L('Yardımcı','Helper'),stage===4?mint:orange);
    ctx.restore();
    if(stage===2&&connected===6)status(L('7 telefon bağlı','7 phones linked'));
    if(stage===3&&sent===6)status(L('6 atlama tamamlandı','6 hops done'));
    if(stage===4&&reply===6)status(L('1 kişi yolda','1 person on the way'));
  }
  // While playing, show just the matching paragraph alongside the canvas.
  // Preserve each step's layout box, so the page never jumps on play or pause.
  const trackArea=$('.steps');
  function alignCopy(){
    const manual=mode==='manual' && innerHeight>625;
    trackArea.classList.toggle('following',manual);
    if(!manual)return;
    const scene=$('.scene').getBoundingClientRect();
    const text=steps[stage];
    const origin=trackArea.getBoundingClientRect().top;
    const baseY=text.offsetTop+text.offsetHeight/2;
    const midpoint=small.matches ? Math.max($('.sticky').getBoundingClientRect().bottom+text.offsetHeight*.43,centerY()) : scene.top+scene.height/2;
    const offset=midpoint-origin-baseY;
    text.style.setProperty('--follow',Math.round(offset)+'px');
  }
  function select(n,force=false){
    if(n===stage && !force)return;
    stage=n;elapsed=0;
    steps.forEach((step,i)=>{
      step.classList.toggle('current',i===stage);
      if(i===stage)dots[i].setAttribute('aria-current','step');else dots[i].removeAttribute('aria-current');
    });
    prev.disabled=!stage;next.disabled=stage===4;
    status(labels[n]);alignCopy();draw();
  }
  function playState(v){
    running=v;auto.classList.toggle('playing',v);
    auto.title=v?L('Duraklat','Pause'):L('Oynat','Play');
    auto.setAttribute('aria-label',v?L('Simülasyonu duraklat','Pause the simulation'):L('Simülasyonu oynat','Play the simulation'));
  }
  const HOLD=1300; // same as HOLD_MS in the app
  const prompt=L('1,3 sn basılı tut ve dene','Hold for 1.3 s to try');
  function frame(now){
    const delta=last?Math.min(850,now-last):0;
    last=now;time+=delta;
    if(mode==='scroll'||running)elapsed+=delta;
    if(holdStart)ring.style.strokeDashoffset=String(100*(1-clamp((now-holdStart)/HOLD)));
    if(running&&elapsed>=durations[stage]){
      if(stage===4){
        playState(false);
        hint.textContent=L('Deneme bitti · 1 kişi yolda','Demo done · 1 person on the way');
      }else select(stage+1);
    }
    if(!reduced()&&(mode==='scroll'||running)){
      const z=stage===1?1.16:stage===0?1.045:1;
      zoom+=(z-zoom)*.055;
      focus+=((stage===1?44:0)-focus)*.055;
    }
    draw();
    raf=0;
    if(holdStart || running || (mode==='scroll'&&!reduced()))raf=requestAnimationFrame(frame);
  }
  function sync(){
    const active=visible&&!document.hidden&&!document.querySelector('dialog[open]');
    if(!active){cancelAnimationFrame(raf);raf=last=0;return}
    if(reduced()){zoom=1;focus=0;draw()}
    if(!raf){last=0;raf=requestAnimationFrame(frame)}
  }
  function play(from){
    mode='manual';
    if(from!==undefined)select(from,true);
    hint.textContent=L('Simülasyon oynatılıyor','Simulation playing');
    playState(true);alignCopy();sync();
  }
  function pause(){
    mode='manual';playState(false);alignCopy();hint.textContent=L('Simülasyon duraklatıldı','Simulation paused');
  }
  const small=matchMedia('(max-width:820px)');
  function centerY(){
    if(innerHeight<=625)return innerHeight/2;
    if(small.matches)return (parseFloat(getComputedStyle($('.sticky')).top)+$('.sticky').offsetHeight+innerHeight)/2;
    return innerHeight*.53;
  }
  function go(n){
    if(n<0||n>=steps.length)return;
    mode='scroll';playState(false);hint.textContent=prompt;
    select(n,true);sync();
    if(innerHeight<=625)return;
    const r=steps[n].getBoundingClientRect();
    window.scrollBy({top:r.top+r.height/2-centerY(),behavior:reduced()?'instant':'smooth'});
  }
  function track(){
    scrollQueued=false;
    if(!visible||holdStart)return;
    if(innerHeight<=625){trackArea.classList.remove('following');return}
    const center=centerY();
    const distances=steps.map(step=>{
      const r=step.getBoundingClientRect();
      return Math.abs(r.top+r.height/2-center);
    });
    const nearest=distances.indexOf(Math.min(...distances));
    if(mode==='manual'){playState(false);mode='scroll';hint.textContent=prompt;alignCopy()}
    select(nearest);sync();
  }
  const schedule=()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(track)}};
  function begin(){
    if(holdStart)return;
    playState(false);holdStart=performance.now();
    hint.textContent=L('Basılı tutmaya devam et…','Keep holding…');sync();
    holdTimer=setTimeout(()=>{
      holdStart=0;ring.style.strokeDashoffset='100';
      play(1);
    },HOLD);
  }
  function end(){
    if(!holdStart)return;
    clearTimeout(holdTimer);holdStart=0;ring.style.strokeDashoffset='100';
    hint.textContent=prompt;mode='scroll';alignCopy();sync();
  }
  hold.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary)return;
    hold.setPointerCapture(e.pointerId);begin();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>hold.addEventListener(name,end));
  hold.addEventListener('contextmenu',e=>e.preventDefault());
  hold.addEventListener('keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)begin()}
  });
  hold.addEventListener('keyup',end);
  hold.addEventListener('blur',end);
  hold.addEventListener('click',e=>{if(e.detail===0&&!holdStart)play(1)});
  prev.addEventListener('click',()=>go(stage-1));
  next.addEventListener('click',()=>go(stage+1));
  $('#replay').addEventListener('click',()=>play(0));
  auto.addEventListener('click',()=>{
    if(running)pause();
    else if(mode==='manual'&&elapsed<durations[stage])play();
    else play(stage===4?0:stage);
  });
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)end();sync()});
  document.addEventListener('motionchange',()=>{if(reduced()&&running)pause();sync()});
  new ResizeObserver(()=>{if(visible){resize();sync()}}).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){resize();track()}else end();
    sync();
  },{rootMargin:'100px 0px'}).observe(canvas);
  select(0);
})();
