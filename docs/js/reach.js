// "Mahallen": how far a call travels when more neighbours have the app. A plain model, stated under the slider:
// 2,000 people in about 600 x 420 m, 40 m between two phones, six hops at most (the app's own limit).
(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const canvas=$('#reach'),range=$('#share-range');
  const ctx=canvas&&canvas.getContext('2d');
  if(!ctx)return;
  const en=document.documentElement.lang==='en';
  const LONG=600,SHORT=420,PEOPLE=2000,LINK=40,HOPS=6,tau=2*Math.PI;
  const bw=62,bh=44,road=13;
  let seed=40; // of 400 random neighbourhoods, the one closest to the average result
  const random=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  // Homes stand inside the blocks. Each person has a fixed "installs at" value, so moving the slider only adds phones.
  const blocks=[],homes=[];
  for(let x=-20;x<LONG;x+=bw+road)for(let y=-14;y<SHORT;y+=bh+road)blocks.push([x,y,random()<.09]);
  while(homes.length<PEOPLE){
    const b=blocks[Math.floor(random()*blocks.length)],x=b[0]+4+random()*(bw-8),y=b[1]+4+random()*(bh-8);
    if(!b[2]&&x>4&&y>4&&x<LONG-4&&y<SHORT-4)homes.push({x,y,at:random()*100});
  }
  let me={x:LONG*.47,y:SHORT*.52},W=0,H=0,k=1,flip=false,ratio=1,active=[],links=[],count=0,far=0;
  let wave=HOPS+1,raf=0,last=0,visible=false,backdrop=document.createElement('canvas');
  const still=()=>document.documentElement.classList.contains('stopped');
  const px=p=>flip?[p.y*k,p.x*k]:[p.x*k,p.y*k];
  function solve(){
    const share=+range.value;
    active=homes.filter(h=>h.at<share);
    active.forEach(h=>h.hop=0);
    links=[];count=0;far=0;
    let edge=[{x:me.x,y:me.y}];
    for(let hop=1;hop<=HOPS&&edge.length;hop++){
      const next=[];
      for(const a of edge)for(const b of active){
        if(b.hop)continue;
        const d=(a.x-b.x)**2+(a.y-b.y)**2;
        if(d>LINK*LINK)continue;
        b.hop=hop;next.push(b);links.push([a,b,hop]);count++;
        far=Math.max(far,Math.hypot(b.x-me.x,b.y-me.y));
      }
      edge=next;
    }
    $('#share-out').textContent=share;
    $('#reach-count').textContent=count;
    $('#reach-far').textContent=Math.round(far)+' m';
    $('#reach-word').textContent=en
      ? count===0?'Nobody near you has it. One neighbour is enough to change that.':count<12?'The call stays with a few phones around you.':count<70?'The call leaves your street.':'The call spreads across the neighbourhood. Many people who could help hear it.'
      : count===0?'Çevrende kimsede yok. Tek bir komşun bile bunu değiştirir.':count<12?'Çağrı yakınındaki birkaç telefonda kalıyor.':count<70?'Çağrı sokağının dışına çıkıyor.':'Çağrı mahalleye yayılıyor. Yardım edebilecek çok kişi duyuyor.';
    range.style.setProperty('--fill',(share-1)/39*100+'%');
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    W=w;H=h;flip=h>w;
    ratio=Math.min(devicePixelRatio||1,2);
    k=flip?Math.max(W/SHORT,H/LONG):Math.max(W/LONG,H/SHORT);
    canvas.width=backdrop.width=Math.round(W*ratio);canvas.height=backdrop.height=Math.round(H*ratio);
    const c=backdrop.getContext('2d');
    c.scale(ratio,ratio);
    c.fillStyle='#22324a';c.fillRect(0,0,W,H);
    for(const [x,y,park] of blocks){
      const [a,b]=px({x,y}),w=(flip?bh:bw)*k,h=(flip?bw:bh)*k;
      c.beginPath();
      if(c.roundRect)c.roundRect(a,b,w,h,5);else c.rect(a,b,w,h);
      c.fillStyle=park?'#15352f':'#0f1a29';c.fill();
    }
    c.fillStyle='rgba(170,190,220,.2)';
    for(const h of homes){const [x,y]=px(h);c.fillRect(x-.8,y-.8,1.6,1.6)}
    draw();
  }
  function draw(){
    if(!W)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backdrop,0,0);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const dot=Math.max(2,Math.min(3.4,W/230));
    ctx.fillStyle='#8fa6c6';
    for(const h of active)if(!h.hop||h.hop>wave){const [x,y]=px(h);ctx.beginPath();ctx.arc(x,y,dot*.8,0,tau);ctx.fill()}
    ctx.lineCap='round';
    for(const [a,b,hop] of links){
      const f=Math.min(1,wave-hop+1);
      if(f<=0)continue;
      const [x,y]=px(a),[u,v]=px(b);
      ctx.strokeStyle='rgba(255,140,60,'+(.72-hop*.06)+')';ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(u-x)*f,y+(v-y)*f);ctx.stroke();
    }
    for(const h of active)if(h.hop&&h.hop<=wave){
      const [x,y]=px(h);
      ctx.fillStyle='rgba(255,130,45,.22)';ctx.beginPath();ctx.arc(x,y,dot*2.5,0,tau);ctx.fill();
      ctx.fillStyle='#ffb070';ctx.beginPath();ctx.arc(x,y,dot,0,tau);ctx.fill();
    }
    const [x,y]=px(me);
    ctx.fillStyle='rgba(255,92,75,.13)';ctx.strokeStyle='rgba(255,120,100,.55)';ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(x,y,LINK*k,0,tau);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ff5b48';ctx.strokeStyle='#fff';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.arc(x,y,7.5,0,tau);ctx.fill();ctx.stroke();
    ctx.font='600 13px "Instrument Sans", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const word=en?'You':'Sen',tw=ctx.measureText(word).width+18;
    ctx.fillStyle='#070d17ee';ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x-tw/2,y+13,tw,23,8);else ctx.rect(x-tw/2,y+13,tw,23);
    ctx.fill();ctx.fillStyle='#fff';ctx.fillText(word,x,y+25);
  }
  function frame(now){
    wave+=last?Math.min(60,now-last)/230:0;last=now;
    draw();
    raf=wave<HOPS+1&&visible?requestAnimationFrame(frame):0;
  }
  function play(){
    if(still()){wave=HOPS+1;draw();return}
    wave=0;last=0;
    if(!raf)raf=requestAnimationFrame(frame);
  }
  range.addEventListener('input',()=>{wave=HOPS+1;solve();draw()});
  range.addEventListener('change',play);
  canvas.addEventListener('click',e=>{
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k;
    me=flip?{x:y,y:x}:{x,y};
    solve();play();
  });
  new ResizeObserver(resize).observe(canvas);
  let seen=false;
  new IntersectionObserver(([e])=>{
    visible=e.isIntersecting;
    if(visible&&!seen){seen=true;play()}
  },{threshold:.3}).observe(canvas);
  document.addEventListener('motionchange',()=>{if(still()){wave=HOPS+1;draw()}});
  solve();resize();
})();
