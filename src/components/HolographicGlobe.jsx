import React,{useLayoutEffect,useRef,useState} from 'react';
import * as THREE from 'three';

const PALETTES={
 forge:{energy:0xffaf48,white:0xffe6ab,metal:0x6b3030},
 void:{energy:0x54f58b,white:0xc8ffd3,metal:0x1b4931},
 superior:{energy:0x28bfff,white:0xb3ecff,metal:0x263e56}
};

function makeGlobe(canvas,theme){
 const colors=PALETTES[theme]||PALETTES.forge;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,30);
 camera.position.set(0,2.1,5.7);camera.lookAt(0,.93,0);
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const ambient=new THREE.AmbientLight(0xffffff,1.5),key=new THREE.DirectionalLight(colors.white,2.5);
 key.position.set(-2,5,5);scene.add(ambient,key);
 const group=new THREE.Group();scene.add(group);
 const metal=new THREE.MeshStandardMaterial({color:colors.metal,metalness:.65,roughness:.38});
 const dark=new THREE.MeshStandardMaterial({color:0x090b0f,metalness:.48,roughness:.44});
 const luminous=new THREE.MeshBasicMaterial({color:colors.white});
 const energy=new THREE.MeshBasicMaterial({color:colors.energy,transparent:true,opacity:.25});
 function mesh(geo,mat,parent=group,y=0){const m=new THREE.Mesh(geo,mat);m.position.y=y;parent.add(m);return m;}
 function cylinder(r1,r2,h,y,mat){return mesh(new THREE.CylinderGeometry(r1,r2,h,8),mat,group,y);}
 // Same layered octagonal projector and faceted wire globe as the original
 // Superior Iron Man central processor, recolored per theme.
 cylinder(1.13,1.21,.16,.08,dark);
 cylinder(1.08,1.13,.08,.20,metal);
 cylinder(1.065,1.08,.025,.252,luminous);
 cylinder(.93,1.02,.13,.33,dark);
 cylinder(.88,.92,.06,.425,metal);
 cylinder(.78,.85,.025,.465,luminous);
 cylinder(.76,.76,.02,.49,dark);
 const baseRing=mesh(new THREE.TorusGeometry(.68,.014,8,64),luminous,group,.515);baseRing.rotation.x=Math.PI/2;
 const orb=new THREE.Group();orb.position.y=1.36;group.add(orb);
 mesh(new THREE.IcosahedronGeometry(.73,1),new THREE.MeshBasicMaterial({color:colors.energy,transparent:true,opacity:.24,wireframe:true}),orb);
 const wire=mesh(new THREE.IcosahedronGeometry(.79,1),new THREE.MeshBasicMaterial({color:colors.white,wireframe:true,transparent:true,opacity:.9}),orb);
 mesh(new THREE.SphereGeometry(.48,24,18),new THREE.MeshPhysicalMaterial({color:colors.energy,transparent:true,opacity:.18,metalness:.25,roughness:.15,emissive:colors.energy,emissiveIntensity:.2,depthWrite:false}),orb);
 for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(.91,.012,7,72),luminous,orb);ring.rotation.set(i*.6+.5,i*.75,i*.9);}
 const verts=wire.geometry.attributes.position;
 for(let i=0;i<verts.count;i+=29){const dot=mesh(new THREE.SphereGeometry(.028,6,5),luminous,orb);dot.position.set(verts.getX(i),verts.getY(i),verts.getZ(i));}
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=128;
 const ctx=haloCanvas.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,63);
 glow.addColorStop(0,'rgba(255,255,255,.72)');glow.addColorStop(.25,'rgba(255,255,255,.24)');glow.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=glow;ctx.fillRect(0,0,128,128);
 const tex=new THREE.CanvasTexture(haloCanvas);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:colors.energy,opacity:.45,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
 halo.position.y=1.18;halo.scale.set(3.3,3.3,1);group.add(halo);
 let frame=0,last=0,visible=true,disposed=false;
 function resize(){if(disposed)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);}
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;});io.observe(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function tick(time){if(disposed)return;if(visible&&!reduced.matches&&!document.hidden&&time-last>35){
   orb.rotation.y=time*.00027;orb.rotation.z=Math.sin(time*.00045)*.15;
   halo.material.opacity=.43+Math.sin(time*.0018)*.07;
   renderer.render(scene,camera);last=time;
  }frame=requestAnimationFrame(tick);}
 resize();frame=requestAnimationFrame(tick);
 return ()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();const geos=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)mats.add(o.material);});geos.forEach(x=>x.dispose());mats.forEach(x=>x.dispose());energy.dispose();tex.dispose();renderer.dispose();renderer.forceContextLoss();};
}
export default function HolographicGlobe({theme}){
 const canvas=useRef(null),[fallback,setFallback]=useState(false);
 useLayoutEffect(()=>{
   if(!canvas.current)return;
   let cleanup;setFallback(false);
   try{cleanup=makeGlobe(canvas.current,theme);}catch(e){console.warn('Globe renderer not available:',e);setFallback(true);}
   return ()=>cleanup?.();
 },[theme]);
 return <span className={'holographic-globe'+(fallback?' globe-fallback':'')} aria-hidden="true">
   <canvas ref={canvas} key={theme} className="globe-canvas"/>
   {fallback&&<span className="fallback-orb"><span/><span/><span/></span>}
 </span>;
}
