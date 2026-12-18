// Draw the static neighbourhood once per resolution. Coordinates are city blocks and elevations.
function drawDistrict(ctx, streetLights) {
  let seed=529;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const project=(u,v,z=0)=>[450+(u-v)*100,337+(u+v)*51-z];
  function shape(points,fill,stroke,width=1){
    ctx.beginPath();
    points.forEach(([x,y],i)=> i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function polygon(vertices,...style){shape(vertices.map(p=>project(...p)),...style)}
  function face(u,v,w,d,z,fill,edge){
    polygon([[u,v,z],[u+w,v,z],[u+w,v+d,z],[u,v+d,z]],fill,edge);
  }
  function ellipse(x,y,w,h,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
  }
  function halo(x,y,r,col){
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,col);glow.addColorStop(1,'#ff9b2d00');
    ellipse(x,y,r,r,glow);
  }
  function cuboid(u,v,w,d,z,h,front,side,top){
    polygon([[u,v+d,z],[u+w,v+d,z],[u+w,v+d,z+h],[u,v+d,z+h]],front);
    polygon([[u+w,v,z],[u+w,v+d,z],[u+w,v+d,z+h],[u+w,v,z+h]],side);
    face(u,v,w,d,z+h,top);
  }
  function tree(u,v,size){
    const [x,y]=project(u,v,3);
    ellipse(x+3,y,12,5,'#040c1699');
    shape([[x,y],[x,y-size/2]],null,'#1d2c32',3);
    const t=size*.3;
    for(let j=0;j<2;j++){
      const a=y-4-j*size*.2,b=a-size*.72,w=t*(1-j*.26);
      shape([[x-w,a],[x,b],[x,a+3]],'#184343');
      shape([[x+w,a],[x,b],[x,a+3]],'#0b2a32');
    }
  }
  function streetLamp(u,v){
    const [x,y]=project(u,v);
    shape([[x,y],[x,y-29]],null,'#657384',1.4);
    ellipse(x,y,17,7,'#ed983724');
    halo(x,y-28,20,'#ffb94492');
    ellipse(x,y-29,3.2,1.7,'#ffe5b2');
  }
  function block(u,v,w,d,floors){
    const height=floors*13+5, base=4;
    const blue=rand()>.5;
    const top=blue?'#3d536e':'#4e6075';
    cuboid(u,v,w,d,base,height,blue?'#263750':'#324358',blue?'#0f1d31':'#182739',top);
    for(let floor=0;floor<floors;floor++){
      const z=base+floor*13+3;
      for(let k=0;k<2;k++){
        const length=k?d:w,cols=Math.floor(length*9);
        for(let i=0;i<cols;i++){
          const a=(i+.21)*length/cols,b=(i+.74)*length/cols;
          const p=(t,h)=>k?[u+w,v+t,h]:[u+t,v+d,h];
          const active=rand()<.26;
          const color=active?['#ffb553','#ffe2a4','#ffb675','#9dbfdf','#d79b57'][Math.floor(rand()*5)]:(k?'#071222':'#0c192a');
          polygon([p(a,z),p(b,z),p(b,z+7),p(a,z+7)],color);
          if(active){
            const [x,y]=project(...p((a+b)/2,z+3));
            halo(x,y,10,'#ffd38831');streetLights.push([x,y]);
          }
        }
      }
      polygon([[u,v+d,z+10],[u+w,v+d,z+10],[u+w,v,z+10]],null,'#7492b126');
    }
    const topZ=base+height;
    face(u+.032,v+.032,w-.064,d-.064,topZ,'#283c53','#68809a80');
    cuboid(u+.08,v+.1,.14,.18,topZ,9,'#33445a','#182638','#62738a');
    if(w>.47) cuboid(u+w-.21,v+d-.22,.12,.13,topZ,5,'#213045','#132138','#41526d');
    if(floors>=6){
      const [x,y]=project(u+.14,v+.18,topZ+9);
      shape([[x,y],[x,y-17]],null,'#758399',1.3);ellipse(x,y-17,1.7,1.7,'#ff6552');
    }
  }
  // Streets, footpaths, road markings and intersections
  ctx.fillStyle='#0a1220';ctx.fillRect(0,0,900,640);
  const parcels=[];
  for(let sum=-13;sum<=15;sum++){
    for(let u=-11;u<=11;u++){
      const v=sum-u;
      const [x,y]=project(u,v);
      if(x< -130||x>1030||y< -115||y>790)continue;
      parcels.push([u,v]);
      face(u+.117,v+.117,.766,.766,0,'#33435a');
      face(u+.136,v+.136,.728,.728,2,'#1d2e41');
      for(let j=.19;j<.85;j+=.16){
        face(u+j,v,.073,.009,0,'#cfd2cc55');
        face(u,v+j,.009,.073,0,'#cfd2cc55');
      }
      if((u+v)%2===0){
        for(let j=-.078;j<.08;j+=.033){
          face(u+.133,v+j,.043,.016,0,'#8791a17a');
          face(u+j,v+.133,.016,.043,0,'#8791a17a');
        }
      }
      if(rand()>.6){
        const hue=rand()>.4?'#415774':'#918578';
        cuboid(u+.33,v+.045,.12,.055,1,5,hue,'#192739','#8391a6');
        cuboid(u+.36,v+.045,.065,.055,6,4,'#263849','#192739','#566578');
        halo(...project(u+.45,v+.07,4),8,'#ffcf72ba');
      }
    }
  }
  for(const [u,v] of parcels){
    const n=rand();
    const floors=()=>2+Math.floor(rand()*((u+v)<0?5:3));
    if(n<.18){
      face(u+.16,v+.16,.68,.68,3,'#0d282f');
      for(let i=0;i<9;i++) tree(u+.22+rand()*.55,v+.22+rand()*.55,20+rand()*26);
    }else if(n<.57){
      block(u+.2,v+.17,.57,.64,floors());
      tree(u+.813,v+.8,22+rand()*13);
    }else{
      block(u+.18,v+.2,.29,.56,floors());
      block(u+.535,v+.2,.27,.49,floors());
      tree(u+.71,v+.813,25);
    }
    streetLamp(u+.16,v+.83);
    if(n<.42)streetLamp(u+.84,v+.25);
  }
  const fog=ctx.createLinearGradient(0,0,0,640);
  fog.addColorStop(0,'#0b1627c7');fog.addColorStop(.32,'#152a4428');
  fog.addColorStop(.62,'#050e1d16');fog.addColorStop(1,'#040812de');
  ctx.fillStyle=fog;ctx.fillRect(0,0,900,640);
}
