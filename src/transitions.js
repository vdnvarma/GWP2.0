// The viewport mask is outside the dashboard stacking context. A new theme is
// committed beneath a completely opaque frame, then revealed by the effect.
export function runTransition(to, canvas, label, setTheme, done) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canvas?.getContext('2d')) {
    setTheme(to); done(); return () => {};
  }
  const ctx = canvas.getContext('2d');
  const cell=8, band=72;
  let w=0,h=0,dpr=0,cols=0,rows=0,jitter,frameId,stopped=false,changed=false;
  const mode=to==='void'?'portal':to==='superior'?'laser':'nano';
  const duration=mode==='portal'?2150:mode==='laser'?1870:2240;
  const smoke=Array.from({length:64},()=>({a:Math.random()*Math.PI*2,k:Math.random(),s:35+Math.random()*100}));
  const sparks=Array.from({length:220},()=>({a:Math.random()*Math.PI*2,k:Math.random(),s:Math.random()*2+1}));
  const previousOverflow=document.documentElement.style.overflow;
  document.documentElement.style.overflow='hidden';
  canvas.style.display='block';
  label.textContent='';
  function size(){
    const nw=innerWidth,nh=innerHeight,nd=Math.min(devicePixelRatio||1,2);
    if(nw===w&&nh===h&&nd===dpr)return;
    w=nw;h=nh;dpr=nd;
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cols=Math.ceil(w/cell);rows=Math.ceil(h/cell);
    jitter=new Float32Array(cols*rows);
    for(let i=0;i<jitter.length;i++)jitter[i]=Math.random();
  }
  function black(){size();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);}
  function cleanup(){
    if(stopped)return;
    stopped=true;cancelAnimationFrame(frameId);canvas.style.display='none';
    label.textContent='';document.documentElement.style.overflow=previousOverflow;
  }
  function finish(){cleanup();done();}
  function nano(q){
    const front=q*(h+band);
    ctx.fillStyle='#000';
    ctx.fillRect(0,Math.min(h,front),w,Math.max(0,h-front));
    const first=Math.max(0,Math.floor((front-band)/cell)),last=Math.min(rows,Math.ceil(front/cell));
    for(let r=first;r<last;r++)for(let c=0;c<cols;c++){
      const x=c*cell,y=r*cell,age=(front-y)/band,threshold=.12+.78*jitter[r*cols+c];
      if(age<threshold){ctx.fillStyle='#000';ctx.fillRect(x,y,cell,cell);}
      else if(age-threshold<.12){ctx.fillStyle=`rgba(255,184,77,${(1-(age-threshold)/.12)*.72})`;ctx.fillRect(x,y,cell-1,cell-1);}
    }
    if(front<h){
      const g=ctx.createLinearGradient(0,Math.max(0,front-22),0,front+2);
      g.addColorStop(0,'transparent');g.addColorStop(.82,'rgba(240,92,42,.30)');g.addColorStop(1,'#ffe6ad');
      ctx.fillStyle=g;ctx.fillRect(0,Math.max(0,front-22),w,24);
    }
  }
  function laser(q){
    const x=q*w;ctx.fillStyle='#000';ctx.fillRect(x,0,w-x,h);
    const fade=Math.min(1,(1-q)*12,q*15);
    ctx.save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='screen';
    const g=ctx.createLinearGradient(x-100,0,x+100,0);g.addColorStop(0,'transparent');g.addColorStop(.43,'rgba(20,115,255,.16)');g.addColorStop(.49,'rgba(65,206,255,.9)');g.addColorStop(.5,'#fff');g.addColorStop(.51,'rgba(65,206,255,.9)');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-100,0,200,h);
    ctx.shadowColor='#50cfff';ctx.shadowBlur=25;ctx.fillStyle='#efffff';ctx.fillRect(x-2,0,4,h);ctx.shadowBlur=0;
    for(let i=0;i<3;i++){const y=h*(.18+i*.32),flare=ctx.createRadialGradient(x,y,0,x,y,94);flare.addColorStop(0,'rgba(210,245,255,.65)');flare.addColorStop(.18,'rgba(60,175,255,.25)');flare.addColorStop(1,'transparent');ctx.fillStyle=flare;ctx.fillRect(x-94,y-94,188,188);}
    ctx.restore();
  }
  function portal(q){
    const cx=w/2,cy=h/2,R=Math.hypot(cx,cy)+85,e=q*q*(3-2*q),radius=R*e,fade=Math.min(1,(1-q)*8,q*12);
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.moveTo(cx+radius,cy);ctx.arc(cx,cy,Math.max(0.001,radius),0,Math.PI*2,true);ctx.fillStyle='#010503';ctx.fill('evenodd');
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const p of smoke){
      const a=p.a+q*1.6,rr=radius*(.82+p.k*.35),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr,sz=p.s*(.65+q);
      const g=ctx.createRadialGradient(x,y,0,x,y,sz);g.addColorStop(0,`rgba(45,255,125,${.22*fade})`);g.addColorStop(.42,`rgba(8,120,45,${.18*fade})`);g.addColorStop(1,'rgba(0,40,12,0)');ctx.fillStyle=g;ctx.fillRect(x-sz,y-sz,sz*2,sz*2);
    }
    ctx.strokeStyle=`rgba(145,255,183,${fade})`;ctx.shadowColor='#00ff69';ctx.shadowBlur=30;ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,Math.max(1,radius),0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
    for(const p of sparks){const rr=radius*(.73+p.k*.45),a=p.a+q*2;ctx.fillStyle=`rgba(120,255,175,${fade*p.k})`;ctx.fillRect(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,p.s,p.s);}
    ctx.restore();
  }
  let elapsed=0,last=null;
  function paint(now){
    if(stopped)return;
    // Do not skip sections of the reveal when a GPU or a tab is temporarily slow.
    if(last!==null)elapsed+=Math.min(85,now-last);
    last=now;size();ctx.clearRect(0,0,w,h);
    const q=Math.min(1,elapsed/duration);
    if(q===0)black();else if(mode==='nano')nano(q);else if(mode==='laser')laser(q);else portal(q);
    if(q<1)frameId=requestAnimationFrame(paint);else finish();
  }
  black();
  const start=performance.now();
  function prepare(now){
    if(stopped)return;
    black();
    if(now-start<190){frameId=requestAnimationFrame(prepare);return;}
    if(!changed){changed=true;setTheme(to);}
    // The commit, including the first WebGL render, happens behind solid black.
    // Give the browser a paint before the new theme can become visible.
    frameId=requestAnimationFrame(()=>{black();frameId=requestAnimationFrame(paint);});
  }
  frameId=requestAnimationFrame(prepare);
  return cleanup;
}
