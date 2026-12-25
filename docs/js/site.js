(() => {
  'use strict';
  const $ = (q, parent=document) => parent.querySelector(q);
  const $$ = (q, parent=document) => Array.from(parent.querySelectorAll(q));
  const en=document.documentElement.lang==='en',L=(tr,e)=>en?e:tr;
  const icon = name => '<svg class="icon '+name+'" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const header=$('#topbar'), menu=$('#menu'), motion=$('#motion');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const notify=()=>document.dispatchEvent(new Event('motionchange'));
  function setMotion(stop) {
    document.documentElement.classList.toggle('stopped',stop);
    motion.setAttribute('aria-label',stop?L('Animasyonları oynat','Play animations'):L('Animasyonları duraklat','Pause animations'));
    motion.title=motion.getAttribute('aria-label');
    notify();
  }
  setMotion(reduced.matches);
  reduced.addEventListener('change',e=>setMotion(e.matches));
  motion.addEventListener('click',()=>setMotion(!document.documentElement.classList.contains('stopped')));
  function toggleMenu(open){
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?L('Menüyü kapat','Close menu'):L('Menüyü aç','Open menu'));
  }
  menu.addEventListener('click',()=>toggleMenu(!header.classList.contains('open')));
  document.addEventListener('click',e=>{
    if(!e.target.closest('#menu'))toggleMenu(false);
  });
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggleMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('open')){toggleMenu(false);menu.focus()}
  });
  matchMedia('(max-width:820px)').addEventListener('change',()=>toggleMenu(false));
  const nav=$$('#navigation a[href^="#"]');
  function onScroll(){
    header.classList.toggle('scrolled',scrollY>24);
    const active=nav.find(a=>{
      const rect=$(a.hash).getBoundingClientRect();
      return rect.top<=innerHeight*.33 && rect.bottom>innerHeight*.33;
    });
    nav.forEach(a=>{
      if(a===active)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let queued=false;
  addEventListener('scroll',()=>{
    if(!queued)requestAnimationFrame(()=>{onScroll();queued=false});
    queued=true;
  },{passive:true});
  onScroll();
  const reveal=new IntersectionObserver(items=>{
    items.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter');reveal.unobserve(e.target)}});
  },{threshold:.1});
  $$('.reveal').forEach(el=>reveal.observe(el));
  document.addEventListener('animationend',e=>{
    if(e.animationName==='arrive')e.target.classList.add('arrived');
  });
  // The original MP4 remains a normal direct link without native dialog support.
  const viewer=$('#viewer'), video=$('video',viewer);
  if(viewer.showModal) {
    $$('[data-video]').forEach(link=>link.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault();
      viewer.showModal();notify();
      video.play().catch(()=>{});
    }));
    $('button',viewer).addEventListener('click',()=>viewer.close());
    viewer.addEventListener('close',()=>{video.pause();notify()});
    viewer.addEventListener('click',e=>{
      const r=viewer.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)viewer.close();
    });
  }
  // Features remain readable next to their matching example, also on touch screens.
  const screens=$$('.screen'),features=$$('.feature button');
  const groups=$$('.groups button'),blocks=$$('.feature-group');
  const groupOf=i=>blocks.findIndex(b=>b.contains(features[i]));
  function openGroup(g){
    groups.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===g)));
    blocks.forEach((b,i)=>b.hidden=i!==g);
  }
  features.forEach((button,i)=>button.addEventListener('click',()=>{
    openGroup(groupOf(i));
    const wasExpanded=button.getAttribute('aria-expanded')==='true';
    features.forEach((b,j)=>{
      const active=i===j && !wasExpanded;
      b.setAttribute('aria-expanded',String(active));$('#f'+j).hidden=!active;
      screens[j].classList.toggle('current',i===j);
    });
  }));
  let slide=0;
  const slider=$('.showcase');
  const slideLabel=$('#screen-name');
  features.forEach((button,i)=>button.addEventListener('click',()=>{
    slide=i;slideLabel.textContent=button.textContent;
  }));
  groups.forEach((b,g)=>b.addEventListener('click',()=>{
    const first=features.findIndex((_,i)=>groupOf(i)===g);
    if(blocks[g].hidden){features[first].setAttribute('aria-expanded','false');features[first].click()}
  }));
  const advance=delta=>features[(slide+delta+features.length)%features.length].click();
  $('#screen-prev').addEventListener('click',()=>advance(-1));
  $('#screen-next').addEventListener('click',()=>advance(1));
  let touch;
  slider.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
  slider.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.35)advance(dx<0?1:-1);
    touch=null;
  },{passive:true});
  for(let i=0;i<31;i++){
    const bar=document.createElement('i');
    bar.style.height=15+Math.abs(Math.sin(i*1.17)*Math.cos(i*.3))*85+'%';
    bar.style.animationDelay=(-.15*i)+'s';$('.bars').append(bar);
  }
  // Local samples only. No permissions, device data or remote map service.
  const samples=[
    {name:'Ayşe',text:L('Enkaz altındayım','Under rubble'),meters:120,time:4,x:32,y:30,status:0,priority:0},
    {name:'Mehmet',text:L('Yaralıyım','Injured'),meters:38,time:1,x:63,y:49,status:0,priority:1},
    {name:'Zeynep',text:L('Mahsur kaldım','Trapped'),meters:310,time:9,x:23,y:66,status:1,priority:2}
  ];
  let calls,selected,sort;
  const labels=en?['Waiting','On the way','Reached']:['Bekliyor','Yolda','Ulaşıldı'];
  const change=$('#change');
  const sorts=$$('.sort button');
  const list=$('#call-list'), pins=$('.pins');
  function choose(index){
    selected=index;
    $$('[data-id]',document.querySelector('.support')).forEach(el=>{
      el.setAttribute('aria-pressed',String(+el.dataset.id===selected));
    });
    const call=calls[selected];
    $('#selected').textContent=call.name+' · '+labels[call.status];
    change.textContent=(en?['I’m on my way','I’m here','Reopen']:['Yoldayım','Ulaştım','Yeniden aç'])[call.status];
  }
  function render(){
    sorts.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sort)));
    const order=[0,1,2].sort((i,j)=>{
      const a=calls[i],b=calls[j];
      if(sort===1)return a.meters-b.meters;
      if(sort===2)return a.time-b.time;
      return a.status-b.status||a.priority-b.priority;
    });
    list.replaceChildren();pins.replaceChildren();
    order.forEach(i=>{
      const c=calls[i],state=labels[c.status];
      const row=document.createElement('button'),pin=document.createElement('button');
      row.className='case';pin.className='pin-button';
      row.innerHTML='<span class="person">'+c.name[0]+'</span><span><b>'+c.name+'</b><small>'+c.text+'</small></span><span class="numbers">'+c.meters+' m<small>'+c.time+L(' dk önce',' min ago')+'</small></span>';
      pin.style.left=c.x+'%';pin.style.top=c.y+'%';
      pin.innerHTML=icon(['sos','arrow','check'][c.status])+'<span>'+c.name+' · '+state+'</span>';
      for(const el of [row,pin]){
        el.dataset.id=i;el.dataset.status=c.status;
        el.setAttribute('aria-label',[c.name,c.text,state,c.meters+L(' metre',' metres'),c.time+L(' dakika önce',' minutes ago')].join(', '));
        el.addEventListener('click',()=>choose(i));
      }
      list.append(row);pins.append(pin);
    });
    choose(selected);
  }
  function reset(){calls=samples.map(c=>({...c}));selected=0;sort=0;render()}
  change.addEventListener('click',()=>{const c=calls[selected];c.status=(c.status+1)%3;render()});
  sorts.forEach((b,i)=>b.addEventListener('click',()=>{sort=i;render()}));
  $('#reset').addEventListener('click',reset);
  reset();

  // If GitHub is unavailable, both download links keep their static releases/latest URL.
  async function latest(){
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),5500);
    try{
      const response=await fetch('https://api.github.com/repos/boragorkemsel/YANKI/releases/latest',
        {headers:{Accept:'application/vnd.github+json'},signal:abort.signal});
      if(!response.ok)return;
      const data=await response.json();
      const apk=data.assets?.find(a=>/\.apk$/i.test(a.name) &&
        /^https:\/\/github\.com\/boragorkemsel\/YANKI\/releases\/download\//i.test(a.browser_download_url));
      const info=[data.tag_name];
      if(data.published_at)info.push(new Date(data.published_at).toLocaleDateString(L('tr-TR','en-GB'),{day:'numeric',month:'long',year:'numeric'}));
      if(apk){
        $$('.apk').forEach(a=>a.href=apk.browser_download_url);
        if(apk.size)info.push((apk.size/1048576).toLocaleString(L('tr-TR','en-GB'),{maximumFractionDigits:1})+' MB');
      }
      if(data.tag_name)$('#version').textContent=L('Son sürüm ','Latest version ')+info.filter(Boolean).join(' · ');
    } catch { /* Offline, rate limited or no published release. */ }
    finally{clearTimeout(timer)}
  }
  latest();
})();
