import React,{useLayoutEffect,useRef} from 'react';
import { makeFloorTexture,makeBackdrop } from './environment3d.js';

// Reuse the existing cinematic scene textures as ambient wheel backgrounds.
export default function WheelBackdrop({theme}){
 const canvas=useRef(null);
 useLayoutEffect(()=>{
  if(!canvas.current||theme==='forge')return;
  const kind=theme==='void'?'green':'blue',floor=makeFloorTexture(kind),back=makeBackdrop(kind);
  const el=canvas.current,ctx=el.getContext('2d');
  if(!ctx){floor.dispose();back.dispose();return;}
  function paint(){
   const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
   const dpr=Math.min(devicePixelRatio||1,1.5);el.width=Math.ceil(w*dpr);el.height=Math.ceil(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.drawImage(back.image,0,0,w,h);
   const img=floor.image;
   // Draw a shallow isometric floor, narrow at the horizon, broad at the front.
   const horizon=h*.09,step=2;
   for(let y=horizon;y<h;y+=step){
    const q=(y-horizon)/(h-horizon),ys=(1-Math.pow(1-q,2))*img.height;
    const span=w*(.42+q*1.5),x=(w-span)/2;
    ctx.drawImage(img,0,Math.min(img.height-2,ys),img.width,2,x,y,span,step+1);
   }
   const vignette=ctx.createRadialGradient(w*.5,h*.5,w*.08,w*.5,h*.5,Math.max(w,h)*.70);
   vignette.addColorStop(0,'rgba(0,0,0,.06)');vignette.addColorStop(1,'rgba(0,0,0,.88)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
  }
  const resize=new ResizeObserver(paint);resize.observe(el);paint();
  return()=>{resize.disconnect();floor.dispose();back.dispose();};
 },[theme]);
 return <canvas ref={canvas} className="wheel-background-canvas" aria-hidden="true"/>;
}
