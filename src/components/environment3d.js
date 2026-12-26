import * as THREE from 'three';

function seeded(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
function texture(canvas){const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function path(ctx,points){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}
function patch(ctx,x,y,r,center,end='transparent'){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,center);g.addColorStop(1,end);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);}

// A dark, etched physical surface, designed for viewing in perspective.
export function makeFloorTexture(kind){
 const blue=kind==='blue',size=1536,c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),rand=seeded(917);
 g.fillStyle=blue?'#080f19':'#07130d';g.fillRect(0,0,size,size);
 if(blue){
  const tile=192;
  for(let y=0;y<size;y+=tile)for(let x=0;x<size;x+=tile){
   const shade=rand(),gradient=g.createLinearGradient(x,y,x+tile,y+tile);
   gradient.addColorStop(0,shade>.5?'#142536':'#101d2a');gradient.addColorStop(.4,'#0c1724');gradient.addColorStop(1,'#060c14');
   g.fillStyle=gradient;
   g.beginPath();[[x+9,y+24],[x+24,y+9],[x+tile-14,y+9],[x+tile-9,y+24],[x+tile-9,y+tile-24],[x+tile-24,y+tile-9],[x+24,y+tile-9],[x+9,y+tile-24]].forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();
   g.strokeStyle='#30506c';g.lineWidth=1.8;g.stroke();
   g.strokeStyle='#42647d50';g.lineWidth=1;path(g,[[x+23,y+35],[x+23,y+23],[x+37,y+15],[x+tile-48,y+15]]);
   for(let i=0;i<4;i++){const xx=x+29+i*10;g.fillStyle=i%3?'#28475e':'#34759b';g.fillRect(xx,y+tile-28,5,8);}
   for(const [xx,yy] of [[x+23,y+23],[x+tile-23,y+23],[x+23,y+tile-23],[x+tile-23,y+tile-23]]){
    g.fillStyle='#050b11';g.beginPath();g.arc(xx,yy,3,0,Math.PI*2);g.fill();g.strokeStyle='#7ca4b335';g.stroke();
   }
   // Fine, engraved data paths with right-angle / 45-degree bends.
   for(let i=0;i<6;i++){
    const a=x+34+i*12,b=y+44+i*10,end=x+tile-16;
    g.strokeStyle=i===2?'#3896bc65':'#2e627b58';g.lineWidth=i===2?2.1:1.1;
    path(g,[[a,y+14],[a,b],[a+22,b+22],[end,b+22]]);
    g.strokeStyle='#5ca8c570';circle(g,a,y+14,2.5);
   }
   if(shade>.52){g.fillStyle='#122b3d';g.fillRect(x+104,y+112,59,38);g.strokeStyle='#2e789b70';g.strokeRect(x+103,y+111,61,40);for(let i=0;i<5;i++){g.fillStyle=i===2?'#58c4ff87':'#31566d';g.fillRect(x+111,y+118+i*6,27+rand()*15,1.8);}}
  }
  // Long recessed illuminated lanes traverse the floor, beneath the application network.
  for(let i=0;i<11;i++){
    const x=70+i*138,delta=(i%2?1:-1)*45;
    g.strokeStyle='#08121c';g.lineWidth=8;path(g,[[x,0],[x,410],[x+delta,455],[x+delta,1110],[x,1155],[x,size]]);
    g.strokeStyle='#164b675f';g.lineWidth=2;path(g,[[x,0],[x,410],[x+delta,455],[x+delta,1110],[x,1155],[x,size]]);
  }
 }else{
  // Irregular dark stone slabs, worn edges and an etched occult diagram.
  const tile=192;
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*tile,y=j*tile,shade=rand();
   const grad=g.createLinearGradient(x,y,x+tile,y+tile);
   grad.addColorStop(0,shade>.5?'#1a3023':'#13271b');grad.addColorStop(.45,'#102219');grad.addColorStop(1,'#08130d');
   g.fillStyle=grad;g.fillRect(x+3,y+3,tile-6,tile-6);
   g.strokeStyle='#3a634540';g.lineWidth=1.5;g.strokeRect(x+5,y+5,tile-10,tile-10);
   for(let k=0;k<15;k++){const xx=x+rand()*tile,yy=y+rand()*tile;g.strokeStyle='#47785628';g.lineWidth=.65;path(g,[[xx,yy],[xx+rand()*16,yy+rand()*8],[xx+rand()*25,yy+rand()*20]]);}
  }
  const cx=size/2,cy=size/2;
  for(const r of [160,203,286,302,370,412,510,548]){
   g.strokeStyle=r%2===0?'#67975b65':'#4a815465';g.lineWidth=r===370||r===510?3:1.8;circle(g,cx,cy,r);
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,xx=cx+Math.cos(a)*466,yy=cy+Math.sin(a)*466;
   g.save();g.translate(xx,yy);g.rotate(a+Math.PI/2);g.strokeStyle='#9bd78270';g.lineWidth=2;
   path(g,[[-14,11],[0,-18],[14,11],[0,4],[-14,11]]);
   path(g,[[0,-18],[0,23]]);g.restore();
  }
  g.strokeStyle='#6ab65a50';g.lineWidth=2;
  for(let i=0;i<2;i++){const pts=[];for(let j=0;j<4;j++){const a=i*Math.PI/4+j*Math.PI/2;pts.push([cx+Math.cos(a)*347,cy+Math.sin(a)*347]);}pts.push(pts[0]);path(g,pts);}
  for(let i=0;i<28;i++){const x=rand()*size,y=rand()*size;patch(g,x,y,40+rand()*80,'#448c3b16');}
 }
 // Micrograin gives the material depth without a distracting photographic pattern.
 for(let i=0;i<18000;i++){g.fillStyle=rand()>.55?'#c1dded0b':'#00000014';g.fillRect(rand()*size,rand()*size,rand()*2+1,rand()*2+1);}
 const t=texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;
}

export function makeBackdrop(kind){
 const blue=kind==='blue',c=document.createElement('canvas');c.width=1280;c.height=900;
 const g=c.getContext('2d'),rand=seeded(87);
 const base=g.createLinearGradient(0,0,0,900);base.addColorStop(0,blue?'#030913':'#020604');base.addColorStop(.6,blue?'#071927':'#0b2417');base.addColorStop(1,blue?'#02070d':'#030804');g.fillStyle=base;g.fillRect(0,0,1280,900);
 for(let i=0;i<16;i++){const x=rand()*1280,y=180+rand()*500;patch(g,x,y,160+rand()*270,blue?'#17619b19':'#2f9a4d15');}
 if(!blue){
  // Distant pointed arch framing, ghostly light through ancient stone.
  g.strokeStyle='#294d3355';g.lineWidth=12;
  g.beginPath();g.moveTo(420,760);g.lineTo(420,265);g.quadraticCurveTo(420,100,640,28);g.quadraticCurveTo(860,100,860,265);g.lineTo(860,760);g.stroke();
  g.strokeStyle='#52865a30';g.lineWidth=3;g.beginPath();g.moveTo(395,760);g.lineTo(395,263);g.quadraticCurveTo(395,84,640,8);g.quadraticCurveTo(885,84,885,263);g.lineTo(885,760);g.stroke();
  for(let i=0;i<14;i++){const x=(i%2?1:-1)*(160+Math.floor(i/2)*81)+640;g.fillStyle='#030a06';g.fillRect(x-14,80,28,700);g.fillStyle='#294b343d';g.fillRect(x-15,80,2,700);}
 }else{
  for(let i=0;i<20;i++){const x=24+i*68,y=60+rand()*140;g.fillStyle='#081423';g.fillRect(x,y,44,500);g.strokeStyle='#31577936';g.strokeRect(x,y,44,500);for(let j=0;j<16;j++){if(rand()>.45){g.fillStyle='#488bc53b';g.fillRect(x+6,y+13+j*22,13+rand()*15,2);}}}
 }
 for(let i=0;i<120;i++){const x=rand()*1280,y=rand()*900;g.fillStyle=blue?'#7bd2ff24':'#bdf4a827';g.fillRect(x,y,1+rand()*1.7,1+rand()*1.7);}
 return texture(c);
}
function lineRing(parent,r,mat,center,vertical=false,start=0,end=Math.PI*2){
 const pts=[];for(let i=0;i<=100;i++){const a=start+(end-start)*i/100;pts.push(new THREE.Vector3(center.x+Math.cos(a)*r,center.y+(vertical?Math.sin(a)*r:0),center.z+(vertical?0:Math.sin(a)*r)));}
 parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat));
}
function floorGlow(parent,tex,color,x,y,z,size,opacity){
 const m=new THREE.MeshBasicMaterial({map:tex,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(size,size),m);p.rotation.x=-Math.PI/2;p.position.set(x,y,z);parent.add(p);
}
export function addEnvironment(parent,kind,rootY,root,tex,glowTex){
 const blue=kind==='blue';
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(135,135),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
 floor.rotation.x=-Math.PI/2;floor.position.y=rootY-.035;parent.add(floor);
 const thin=new THREE.LineBasicMaterial({color:blue?0x35b4e9:0x76bf70,transparent:true,opacity:blue?.23:.16,depthWrite:false});
 const segment=new THREE.LineBasicMaterial({color:blue?0x80dfff:0xa9ef9d,transparent:true,opacity:.24,depthWrite:false});
 floorGlow(parent,glowTex,blue?0x0870bc:0x238f3d,root.x,rootY-.015,root.z,blue?34:29,blue?.27:.23);
 for(const r of [3.7,4.0,8.4,8.65,13.2]){
  lineRing(parent,r,thin,new THREE.Vector3(root.x,rootY+.015,root.z));
 }
 for(let i=0;i<12;i++)lineRing(parent,8.1,segment,new THREE.Vector3(root.x,rootY+.019,root.z),false,i*Math.PI/6+.05,i*Math.PI/6+.19);
 if(!blue){
  // Faint celestial geometry behind the tree, with physical placement in the scene.
  const center=new THREE.Vector3(0,rootY+12,-4.5),rim=new THREE.LineBasicMaterial({color:0x4e9f59,transparent:true,opacity:.17,depthWrite:false});
  for(const r of [7.3,7.6,9.5,9.8])lineRing(parent,r,rim,center,true);
  for(let k=0;k<2;k++){
   const pts=[];for(let i=0;i<=4;i++){const a=k*Math.PI/4+i*Math.PI/2;pts.push(new THREE.Vector3(center.x+Math.cos(a)*7.6,center.y+Math.sin(a)*7.6,center.z));}
   parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),rim));
  }
  // Subtle floating emerald motes give the chamber depth.
  const rand=seeded(441),positions=[];
  for(let i=0;i<130;i++)positions.push((rand()-.5)*37,rootY+rand()*27,-3-rand()*8);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  parent.add(new THREE.Points(geometry,new THREE.PointsMaterial({color:0x9ee9aa,size:.045,transparent:true,opacity:.52,depthWrite:false})));
 }
}
