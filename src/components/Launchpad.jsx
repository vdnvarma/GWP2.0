import React, { useMemo, useState } from 'react';
import { links } from '../links.js';
import HolographicGlobe from './HolographicGlobe.jsx';
import WheelBackdrop from './WheelBackdrop.jsx';
import './navigation.css';

const GROUPS = [
  { name: 'Daily', icon: 'fa-briefcase' },
  { name: 'Develop', icon: 'fa-terminal' },
  { name: 'Social', icon: 'fa-users' }
];
const HUB={forge:'JARVIS',void:'LATVERIA',superior:'ENDOSYM'};
function iconClass(icon) {return icon.startsWith('brands ') ? 'fa-brands fa-' + icon.slice(7) : 'fa-solid fa-' + icon;}
function AppIcon({app}) { return <i className={iconClass(app.icon)} aria-hidden="true"/>; }
function CategoryIcon({group}) { return <i className={'fa-solid '+group.icon} aria-hidden="true"/>; }
function position(i,n,radius,offset=-Math.PI/2){
 const angle=i*Math.PI*2/n+offset;
 return {'--node-x':50+radius*Math.cos(angle)+'%','--node-y':50+radius*Math.sin(angle)+'%',
   '--node-angle':angle*180/Math.PI+'deg','--spoke-length':radius+'%','--delay':Math.min(i,10)*30+'ms'};
}
function layoutNodes(nodes,isRoot){
 const dense=nodes.length>8;
 if(!dense)return nodes.map((node,i)=>({node,style:position(i,nodes.length,isRoot?35:39)}));
 const inner=Math.min(6,Math.max(3,Math.floor(nodes.length/3))),outer=nodes.length-inner;
 return nodes.map((node,i)=>({node,style:i<outer?position(i,outer,40):position(i-outer,inner,22,-Math.PI/2+Math.PI/inner)}));
}

function CommandWheel({groups,list,filter,query,setFilter,theme,showAll,setShowAll}){
 const searching=Boolean(query.trim());
 const isRoot=filter==='All'&&!searching&&!showAll;
 const selected=GROUPS.find(g=>g.name===filter);
 const activeNodes=isRoot?groups:list;
 const dense=activeNodes.length>8;
 const positions=layoutNodes(activeNodes,isRoot);
 const coreTitle=isRoot?HUB[theme]:selected?.name||(searching?'Search results':'All applications');
 const coreSubtitle=isRoot?'View all apps':searching?(selected?'← All results':`${list.length} matches`):'← Categories';
 const coreAction=()=>{
   if(isRoot){setShowAll(true);return;}
   if(filter!=='All'){setFilter('All');setShowAll(false);}
   else if(!searching)setShowAll(false);
 };
 const canAct=!searching||filter!=='All';
 const coreLabel=isRoot?'View all '+list.length+' applications':selected?(searching?'Show all matching applications':'Back to categories'):searching?list.length+' matching applications':'Back to categories';
 const GlobeContent=<><HolographicGlobe theme={theme}/><span className="wheel-core-caption"><strong>{coreTitle}</strong><small>{coreSubtitle}</small></span></>;
 return <div className={'wheel-stage theme-'+theme+(dense?' stage-dense':'')}>
    <WheelBackdrop theme={theme}/>
    <div className="wheel-stage-shade" aria-hidden="true"/>
    <div className="wheel-scroll">
     <div className={'wheel-wrap'+(dense?' wheel-wrap-dense':'')}>
       <div className={'command-wheel '+(isRoot?'wheel-root':'wheel-expanded')+(dense?' wheel-dense':'')} role="region" aria-label={isRoot?'Select an application category':'Applications'}>
        <div className="wheel-orbit wheel-orbit-outer" aria-hidden="true"/>
        <div className="wheel-orbit wheel-orbit-inner" aria-hidden="true"/>
        {dense&&<div className="wheel-orbit wheel-orbit-dense" aria-hidden="true"/>}
        <div className="wheel-ticks" aria-hidden="true"/>
        {positions.map(({node,style})=><span className="wheel-spoke" key={'line-'+node.name} style={style} aria-hidden="true"/>)}
        {canAct?<button className="wheel-core wheel-back" type="button" onClick={coreAction} aria-label={coreLabel}>{GlobeContent}</button>:<div className="wheel-core" aria-label={coreLabel}>{GlobeContent}</div>}
        {positions.map(({node,style})=>isRoot?
          <button type="button" key={node.name} className="wheel-node wheel-category" style={style}
           onClick={()=>{setShowAll(false);setFilter(node.name);}} aria-label={node.name+', '+node.apps.length+' applications'}>
           <span className="wheel-node-icon"><CategoryIcon group={node}/></span>
           <strong>{node.name}</strong><small>{node.apps.length} apps</small>
          </button>:
          <a key={node.name} className="wheel-node wheel-app" style={style} href={node.url} aria-label={node.name} title={node.name}>
           <span className="wheel-node-icon"><AppIcon app={node}/></span><strong>{node.name}</strong>
          </a>)}
       </div>
     </div>
    </div>
    {dense&&<div className="wheel-scroll-hint">Swipe or scroll to explore every application</div>}
 </div>;
}

export default function Launchpad({query,theme}){
 const [filter,setFilter]=useState('All'),[showAll,setShowAll]=useState(false);
 const list=useMemo(()=>{
   const q=query.trim().toLowerCase();
   return links.filter(a=>(filter==='All'||a.group===filter)&&(!q||a.name.toLowerCase().includes(q)||a.url.toLowerCase().includes(q)));
 },[filter,query]);
 const groups=GROUPS.map(g=>({...g,apps:list.filter(a=>a.group===g.name)})).filter(g=>g.apps.length);
 const changeFilter=f=>{setFilter(f);setShowAll(f==='All');};
 return <main className="launchpad command-launchpad">
    <div className="section-head"><h2>Launchpad <span className="muted"> / {list.length}</span></h2>
      <div className="filters" aria-label="Filter applications">
       {['All',...GROUPS.map(g=>g.name)].map(f=><button type="button" key={f} aria-pressed={f===filter}
          className={f===filter?'active':''} onClick={()=>changeFilter(f)}>{f}</button>)}
      </div>
    </div>
    {!list.length?<div className="empty">No matching apps. Press Enter to search Google.</div>:
       <CommandWheel groups={groups} list={list} filter={filter} query={query} setFilter={setFilter} theme={theme} showAll={showAll} setShowAll={setShowAll}/>}
 </main>;
}
