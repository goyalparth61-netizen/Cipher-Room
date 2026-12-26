import {campaignPositionValid,stageLocations} from './campaign.js';
// World dimensions are shared with the rendering and objective coordinates.
export const LOCATIONS = Object.freeze({
  card:{x:-3.25,y:1.12,z:-1.82,label:'Maintenance keycard'},
  terminal:{x:3.3,y:1.32,z:-2.7,label:'Maintenance terminal'},
  bulkhead:{x:0,y:1.4,z:-5.6,label:'Containment bulkhead'},
  relay:{x:-3.2,y:1.42,z:-19.1,label:'Incident evidence relay'},
  exit:{x:0,y:1.45,z:-25.25,label:'Emergency extraction gate'}
});
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}
export const colliders=[
  [-4.45,-2.45,1.65,4.7],[-4,-2.5,-2.6,-1.25],[2.12,4.48,-3.3,-2.1],
  ...[[-4.03,-4.45],[4.03,-4.55],[4.03,2.5],[4.03,4.1],[-4.02,4.85]].map(([x,z])=>[x-.7,x+.7,z-.72,z+.72]),
  [-4.35,-2.1,-19.8,-18.25],...[[4.1,-16.1],[4.1,-18.2],[4.1,-20.4],[-4.1,-23.2],[4.1,-23.2]].map(([x,z])=>[x-.6,x+.6,z-.7,z+.7])
];
export function validPosition(x,z,unlocked,stage=1){
  if(stage>1)return campaignPositionValid(stage,x,z);
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const r=.25;
  if(z>5.45||z<-25.0)return false;
  if(z<=-5.55&&z>=-14.1){if(!unlocked||Math.abs(x)>.9)return false;}
  else if(z<-14.1){if(!unlocked||Math.abs(x)>4.45)return false;}
  else if(Math.abs(x)>4.45)return false;
  return !colliders.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
}
export function waypoint(state,cam){
  if(state.stage>1){const loc=stageLocations(state.stage),key=!state.clueRead?'clue':!state.challengeSolved?'console':'exit',p=loc[key],dx=p.x-cam.x,dz=p.z-cam.z,angle=Math.atan2(dx,-dz)-cam.yaw;return {...p,key,distance:Math.hypot(dx,dz),angle:Math.atan2(Math.sin(angle),Math.cos(angle))};}
  const k=!state.card?'card':!state.unlocked?'terminal':!state.relayVerified?(cam.z>-14.1?'bulkhead':'relay'):'exit';
  const p=k==='bulkhead'&&cam.z<-5.7?{x:0,y:1.45,z:-14.6,label:'Sector 02 entrance'}:LOCATIONS[k],dx=p.x-cam.x,dz=p.z-cam.z;
  const angle=Math.atan2(dx,-dz)-cam.yaw;
  return {...p,angle:Math.atan2(Math.sin(angle),Math.cos(angle)),distance:Math.hypot(dx,dz),key:k};
}

// Collision-aware route for the guided HUD. Shortest walkable grid path, never
// a teleport; the player always remains in control of movement.
export function guideRoute(state,cam,target=waypoint(state,cam),smooth=true){
 const step=.45,valid=(x,z)=>validPosition(x,z,state.unlocked,state.stage),dist=(x,z)=>Math.hypot(x-target.x,z-target.z);
 const direct=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.18));for(let i=1;i<=n;i++){const t=i/n;if(!valid(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;};
 if(dist(cam.x,cam.z)<1.65&&target.key!=='bulkhead')return [];
 const gridX=Math.round(cam.x/step),gridZ=Math.round(cam.z/step);
 let start=null,best=Infinity;
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=gridX+dx,z=gridZ+dz,p={x:x*step,z:z*step},d=Math.hypot(cam.x-p.x,cam.z-p.z);if(d<best&&valid(p.x,p.z)&&direct(cam,p)){start={x,z,parent:null};best=d}}
 if(!start)return [];
 const queue=[start],seen=new Set([start.x+','+start.z]);let end=null,closest=Infinity;
 for(let i=0;i<queue.length&&i<10000;i++){
  const node=queue[i],x=node.x*step,z=node.z*step,d=dist(x,z);
  if(d<closest){closest=d;end=node;}
  if(d<(target.key==='bulkhead'?.35:1.15))break;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=node.x+dx,nz=node.z+dz,key=nx+','+nz;
   if(!seen.has(key)&&valid(nx*step,nz*step)){seen.add(key);queue.push({x:nx,z:nz,parent:node});}
  }
 }
 if(!end||closest>2.1)return [];
 const reverse=[];while(end){reverse.push({x:end.x*step,y:.30,z:end.z*step});end=end.parent;}
 const path=reverse.reverse();if(!smooth)return path;
 // Smooth the first segment only when a swept collider check permits it.
 let next=0;for(let i=1;i<path.length;i++){if(!direct(cam,path[i]))break;next=i;}
 return path.slice(next);
}
