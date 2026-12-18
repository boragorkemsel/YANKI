// A projected mesh in normalized screen coordinates. All lights live on the same canvas.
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
    paint();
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
    ctx.save();ctx.translate(dx,dy);ctx.lineCap='round';
    paths.forEach(({path,x,y,u,v,mx,my,power},i)=>{
      ctx.globalAlpha=power;
      ctx.lineWidth=Math.max(.8,1.45*S)*Math.max(.65,power);
      ctx.strokeStyle='#ff973fe6';ctx.stroke(path);
      ctx.lineWidth=5*S;ctx.strokeStyle='rgba(255,95,0,.15)';ctx.stroke(path);
      const f=(t/(2550+i%4*300)+i*.618)%1,k=1-f;
      const px=k*k*x+2*k*f*mx+f*f*u,py=k*k*y+2*k*f*my+f*f*v;
      glow(px,py,15*S,.95);disk(px,py,2.25*S,'#ffefd0');
    });
    points.forEach(([x,y,s],i)=>{
      ctx.save();ctx.globalAlpha=1;ctx.translate(x,y);ctx.scale(s*S,s*S);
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
    if(last)t+=Math.min(50,now-last);last=now;
    dx+=(tx-dx)*.055;dy+=(ty-dy)*.055;
    paint();raf=requestAnimationFrame(frame);
  }
  function sync(){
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
