// Opening: the lit city loses power district by district, then the YANKI mesh comes on in the dark.
// The mesh is projected in normalized screen coordinates. Without motion the page starts at the end state.
(() => {
  const canvas = document.getElementById('mesh');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = 2 * Math.PI;
  const mobile = matchMedia('(max-width:820px)');
  // x, y, scale
  const desktop = [[.71,.625,1.5],[.535,.52,.88],[.628,.367,.76],[.805,.413,.84],[.919,.545,.97],[.865,.756,1.12],[.547,.775,1.05],[.975,.311,.6],[.742,.259,.55],[.526,.312,.48],[1.055,.693,.87],[.49,.65,.45]];
  const portrait = [[.51,.604,1.4],[.15,.47,.84],[.366,.322,.65],[.72,.392,.73],[.926,.556,.85],[.824,.754,1.13],[.21,.766,.91],[1.13,.297,.6],[.575,.264,.45],[-.07,.33,.55],[1.14,.69,.8],[-.109,.638,.5]];
  // Edges are quadratic curves in projected space. A packet follows the same curve as the beam.
  const edges = [[0,1,1],[0,2,1],[0,3,1],[0,4,.88],[0,5,1],[0,6,1],[1,2,.68],[2,3,.65],[3,4,.8],[4,5,.68],[1,6,.65],[4,7,.54],[3,7,.45],[2,8,.42],[3,8,.42],[1,9,.32],[2,9,.34],[4,10,.65],[5,10,.57],[1,11,.4],[6,11,.38]];
  let W,H,ratio,S,points,paths,visible=false,raf=0,last=0,t=700,dx=0,dy=0,tx=0,ty=0;
  const root=document.documentElement;
  const lit=document.querySelector('.panorama .lit'),unlit=document.querySelector('.panorama .unlit'),power=document.getElementById('power');
  const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>1-Math.pow(1-clamp(n),3);
  const HOLD=1000,OUT=2300,GAP=380; // ms: city lit, power failing, dark
  // The mesh grows out of the caller: first its own links, then the links between the others.
  const born=desktop.map((_,i)=>i?Infinity:0),starts=[];
  edges.forEach(([a,b],i)=>{
    starts[i]=a===0?420+i*130:Math.max(born[a],Number.isFinite(born[b])?born[b]:0)+120+(i%3)*90;
    born[b]=Math.min(born[b],starts[i]+(a===0?620:480));
  });
  const GROWN=Math.max(...starts)+1200;
  let phase=root.classList.contains('intro')&&lit&&power?'wait':'on',clock=0,grown=phase==='on'?GROWN:0;
  const stopped=()=>document.documentElement.classList.contains('stopped') || document.hidden || !!document.querySelector('dialog[open]');
  function resize(){
    const rect=canvas.getBoundingClientRect();
    W=rect.width; H=rect.height;
    if(!W||!H)return;
    ratio=Math.min(devicePixelRatio || 1, 2, Math.sqrt(4200000/(W*H)));
    canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
    S=mobile.matches? Math.min(1,W/515) : Math.min(1.4,W/1370);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    points=(mobile.matches?portrait:desktop).map(([x,y,s])=>[x*W,y*H,s]);
    paths=edges.map(([a,b,power])=>{
      const [x,y]=points[a], [u,v]=points[b];
      const h=Math.min(H*.24, Math.abs(x-u)*.53+Math.abs(y-v)*.29);
      const mx=(x+u)*.5+(y-v)*.11, my=Math.min(y,v)-h;
      const path=new Path2D();
      path.moveTo(x,y); path.quadraticCurveTo(mx,my,u,v);
      return {path,x,y,u,v,mx,my,power};
    });
    if(phase==='out')dim();
    paint();
  }
  // City blocks as a coarse map in picture coordinates: small in the distance, large in front.
  const MW=209,MH=118;
  let blocks,offAt,mask,maskCtx,maskData;
  function plan(){
    let seed=77;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
    const seeds=[];
    for(let i=0;i<120;i++){const d=Math.pow(rand(),1.7);seeds.push([rand()*MW,MH*(.13+.95*d),.45+d])}
    blocks=new Uint8Array(MW*MH);
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
      let best=1e9,id=0;
      seeds.forEach(([a,b,s],i)=>{const u=(x-a)/s,v=(y-b)*1.7/s,q=u*u+v*v;if(q<best){best=q;id=i}});
      blocks[y*MW+x]=y<MH*.155?120:id;
    }
    // The failure starts at the skyline on the right and runs towards the viewer.
    offAt=seeds.map(([a,b])=>(Math.hypot((a-MW*.94)/MW,(b-MH*.2)/MH*.8)/1.15*.8+rand()*.2)*(OUT-260));
    mask=document.createElement('canvas');mask.width=MW;mask.height=MH;
    maskCtx=mask.getContext('2d');maskData=maskCtx.createImageData(MW,MH);
  }
  function dim(){
    const c=power.getContext('2d'),w=power.clientWidth,h=power.clientHeight;
    if(!w||!h)return;
    const q=Math.min(devicePixelRatio||1,1.5),pw=Math.round(w*q),ph=Math.round(h*q);
    if(power.width!==pw||power.height!==ph){power.width=pw;power.height=ph}
    const at=getComputedStyle(lit).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const k=Math.max(pw/lit.naturalWidth,ph/lit.naturalHeight),iw=lit.naturalWidth*k,ih=lit.naturalHeight*k;
    const box=[(pw-iw)*at[0],(ph-ih)*at[1],iw,ih];
    const level=offAt.map(o=>255*(1-ease((clock-o)/260)));
    level.push(255*(1-clamp(clock/(OUT*.8)))); // the sky only loses its glow
    for(let i=0;i<blocks.length;i++)maskData.data[i*4+3]=level[blocks[i]];
    maskCtx.putImageData(maskData,0,0);
    c.globalCompositeOperation='copy';c.drawImage(lit,...box);
    c.globalCompositeOperation='destination-in';c.imageSmoothingQuality='high';c.drawImage(mask,...box);
  }
  function lightsOn(){ // the mesh takes over
    phase='on';clock=0;root.classList.remove('intro','failing');
    if(power)power.width=power.height=0;
  }
  function finish(){lightsOn();grown=GROWN}
  function advance(delta){
    if(phase==='on'){grown=Math.min(GROWN,grown+delta);return}
    if(phase==='wait')return;
    clock+=delta;
    if(phase==='lit'&&clock>=HOLD){phase='out';clock=0;dim();root.classList.add('failing')}
    else if(phase==='out'){
      if(clock>=OUT+GAP)lightsOn();else if(clock<=OUT+60)dim();
    }
  }
  if(phase==='wait'){
    const ready=img=>img.decode?img.decode().catch(()=>{}):Promise.resolve();
    const start=ok=>{if(phase!=='wait')return;if(!ok||!lit.naturalWidth||stopped()&&root.classList.contains('stopped'))finish();else{plan();phase='lit';clock=0}};
    Promise.all([ready(lit),ready(unlit)]).then(()=>start(true));
    setTimeout(()=>start(false),6000); // very slow connection: no show, straight to the network
  }
  function disk(x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  function glow(x,y,r,intensity){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,200,107,'+intensity+')');
    g.addColorStop(.22,'rgba(255,110,14,'+intensity*.72+')');
    g.addColorStop(1,'rgba(255,95,0,0)');
    disk(x,y,r,g);
  }
  function paint(){
    if(!points)return;
    ctx.clearRect(0,0,W,H);
    if(phase!=='on')return;
    ctx.save();ctx.translate(dx,dy);ctx.lineCap='round';
    paths.forEach(({path,x,y,u,v,mx,my,power},i)=>{
      const done=ease((grown-starts[i])/(i<6?620:480));
      if(done<=0)return;
      ctx.globalAlpha=power;
      let line=path;
      if(done<1){ // the first part of the same curve
        line=new Path2D();const k=1-done;
        line.moveTo(x,y);line.quadraticCurveTo(k*x+done*mx,k*y+done*my,k*k*x+2*k*done*mx+done*done*u,k*k*y+2*k*done*my+done*done*v);
      }
      ctx.lineWidth=Math.max(.8,1.45*S)*Math.max(.65,power);
      ctx.strokeStyle='#ff973fe6';ctx.stroke(line);
      ctx.lineWidth=5*S;ctx.strokeStyle='rgba(255,95,0,.15)';ctx.stroke(line);
      if(done<1)return;
      const f=(t/(2550+i%4*300)+i*.618)%1,k=1-f;
      const px=k*k*x+2*k*f*mx+f*f*u,py=k*k*y+2*k*f*my+f*f*v;
      glow(px,py,15*S,.95);disk(px,py,2.25*S,'#ffefd0');
    });
    points.forEach(([x,y,s],i)=>{
      const shown=ease((grown-born[i])/520);
      if(shown<=0)return;
      const size=s*S*(.55+.45*shown);
      ctx.save();ctx.globalAlpha=shown;ctx.translate(x,y);ctx.scale(size,size);
      const pulse=(t/3000+i*.43)%1;
      ctx.save();ctx.scale(1,.39);
      glow(0,0,i===0?126:65,.86);
      for(let j=0;j<(i?2:4);j++){
        const radius=i?12+11*j:17+23*j;
        ctx.lineWidth=1.4;ctx.strokeStyle='rgba(255,137,57,'+(i?.85-j*.38:.98-j*.22)+')';
        ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.stroke();
      }
      ctx.beginPath();ctx.arc(0,0,pulse*(i?52:112),0,tau);
      ctx.strokeStyle='rgba(255,153,59,'+(1-pulse)*.83+')';ctx.lineWidth=1.5;ctx.stroke();
      ctx.restore();
      ctx.fillStyle='#fff1cf';ctx.fillRect(-.8,i?-13:-20,1.6,i?13:20);
      glow(0,0,20,1);disk(0,0,i?3:5,'#fff5d4');
      if(i){
        glow(0,-13,23,.96);disk(0,-13,5.9,'#ff781d');disk(0,-13,3.8,'white');
      }else{
        // Main source: illuminated locator, with a fine white target at its centre.
        const rise=-35+Math.sin(t/590)*1.5;
        ctx.translate(0,rise);glow(0,1,54,.94);
        ctx.fillStyle='#ff7626';ctx.strokeStyle='#ffd5a0';ctx.lineWidth=1.05;
        ctx.beginPath();ctx.moveTo(0,24);ctx.bezierCurveTo(-3,20,-17,9,-17,-2);ctx.arc(0,-2,17,Math.PI,tau);ctx.bezierCurveTo(17,9,3,20,0,24);ctx.closePath();ctx.fill();ctx.stroke();
        disk(0,-2,8.7,'#fff');disk(0,-2,4,'#ff7b27');
      }
      ctx.restore();
    });
    ctx.restore();
  }
  function frame(now){
    const delta=last?Math.min(50,now-last):0;t+=delta;last=now;advance(delta);
    dx+=(tx-dx)*.055;dy+=(ty-dy)*.055;
    paint();raf=requestAnimationFrame(frame);
  }
  function sync(){
    if(phase!=='on'&&root.classList.contains('stopped')){finish();paint()}
    if(!visible||stopped()){cancelAnimationFrame(raf);last=raf=0;return}
    if(!raf)raf=requestAnimationFrame(frame);
  }
  document.querySelector('.hero').addEventListener('pointermove',e=>{
    if(mobile.matches || e.pointerType!=='mouse')return;
    tx=(e.clientX/W-.5)*13;ty=(e.clientY/H-.5)*8;
  });
  document.querySelector('.hero').addEventListener('pointerleave',()=>{tx=ty=0});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('motionchange',sync);
  resize();
})();
