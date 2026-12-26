import * as THREE from 'three';
import {createAtmosphere} from './cinematic.js';
import {STAGES,stageLocations,sectorBounds,campaignPositionValid} from './campaign.js';

// Seven streamed original environments. Materials from the base facility are shared;
// sector-owned buffers and textures are explicitly released on transfer.
export function createCampaignScene(stage,{materials:M,geoms,environment,entity}){
 const info=STAGES[stage-1],loc=stageLocations(stage),b=sectorBounds(stage),scene=new THREE.Scene();
 if(!info||!loc||!b)throw new Error('Invalid campaign scene');
 const accent=new THREE.Color(info.color),darkAccent=accent.clone().multiplyScalar(.25);
 scene.background=new THREE.Color(0x071018);scene.fog=new THREE.FogExp2(new THREE.Color(0x0b141d).lerp(accent,.045),.035);
 scene.environment=environment;scene.environmentIntensity=.43;
 const ownedMaterials=[],ownedGeometries=[],ownedTextures=[],instances=new Map();
 const ownMat=mat=>{ownedMaterials.push(mat);return mat};
 const ownGeom=g=>{ownedGeometries.push(g);return g};
 const theme=ownMat(new THREE.MeshStandardMaterial({color:accent,emissive:accent,emissiveIntensity:2.5,roughness:.35}));
 const panel=ownMat(new THREE.MeshStandardMaterial({color:darkAccent,metalness:.55,roughness:.5,map:M.metal.map,bumpMap:M.metal.bumpMap,bumpScale:.018}));
 const off=ownMat(new THREE.MeshStandardMaterial({color:0xdc5b42,emissive:0xdc5b42,emissiveIntensity:2,roughness:.4}));
 const coreMat=ownMat(new THREE.MeshPhysicalMaterial({color:accent,metalness:.65,roughness:.23,emissive:accent,emissiveIntensity:.31}));
 const glass=ownMat(new THREE.MeshPhysicalMaterial({color:accent,metalness:.18,roughness:.18,transparent:true,opacity:.27,depthWrite:false}));
 const sphere=ownGeom(new THREE.SphereGeometry(.5,20,14)),ring=ownGeom(new THREE.TorusGeometry(.5,.027,6,38)),cone=ownGeom(new THREE.CylinderGeometry(.38,.5,1,8));
 const shapes={...geoms,sphere,ring,cone};
 const pos=new THREE.Vector3(),quat=new THREE.Quaternion(),scale=new THREE.Vector3(),matrix=new THREE.Matrix4();
 function add(shape,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){const key=shape+mat.uuid;let group=instances.get(key);if(!group){group={shape,mat,matrices:[]};instances.set(key,group)}
  matrix.compose(pos.set(x,y,z),quat.setFromEuler(new THREE.Euler(rx,ry,rz)),scale.set(w,h,d));group.matrices.push(matrix.clone());
 }
 const box=(x,y,z,w,h,d,mat,rx=0,ry=0,rz=0)=>add('box',mat,x,y,z,w,h,d,rx,ry,rz);
 const cyl=(x,y,z,r,h,mat,rx=0,rz=0)=>add('cyl',mat,x,y,z,r*2,h,r*2,rx,0,rz);
 const mid=(b.end+b.back)/2,len=b.back-b.end,half=b.half,height=stage===8?5.1:4.1;
 // Shared facility architecture, with variable height, room proportions, door treatments and themed lighting.
 box(0,-.15,mid,half*2,.30,len,M.dark);box(0,height+.12,mid,half*2,.25,len,M.panel);
 for(let x=-half+.5;x<half;x+=1)for(let z=b.end+.5;z<b.back;z+=1)box(x,-.027,z,.976,.054,.976,M.floor);
 for(const side of [-1,1]){
  const x=side*half;box(x,height/2,mid,.24,height,len,M.panel);
  for(let z=b.end+.55;z<b.back;z+=1.1){box(x-side*.16,1.75,z,.08,2.82,.99,panel);box(x-side*.21,.2,z,.10,.32,.99,M.dark);box(x-side*.21,3.54,z,.095,.27,.98,M.steel);box(x-side*.22,1.72,z,.035,.045,.8,M.metal)}
  for(let z=b.end+.35;z<b.back;z+=3.3){box(x-side*.28,height/2,z,.45,height,.32,M.steel);box(x-side*.53,height-.55,z,.075,.65,.21,theme);box(x-side*.34,.34,z,.22,.36,.40,M.bronze)}
  for(let i=0;i<4;i++)cyl(x-side*(.29+i*.18),height-.23-i*.12,mid,.06,len-.12,i===0?M.bronze:M.steel,Math.PI/2);
  box(x-side*.32,.02,mid,.08,.035,len-.10,M.yellow);box(x-side*.49,.018,mid,.045,.03,len-.10,theme);
 }
 box(0,height/2,b.back,half*2,height,.3,M.panel);box(0,height/2,b.end,half*2,height,.3,M.panel);
 for(let z=b.end+.65;z<b.back;z+=2.75){box(0,height-.2,z,half*2-.2,.36,.35,M.dark);box(0,height-.43,z,2.25,.07,.16,theme);for(const side of [-1,1]){box(side*half*.7,height-.42,z,1.25,.075,.12,M.cold);box(side*half*.47,height-.2,z,.9,.1,.12,M.steel)}}
 // Central floor pathway and visible coordinates mark the three traversable milestones.
 for(let z=b.end+1;z<b.back-1;z+=.68){box(0,.03,z,1.55,.018,.12,M.dark);box(-.76,.039,z,.06,.024,.29,theme);box(.76,.039,z,.06,.024,.29,theme)}
 // Theme-specific equipment remains inside side colliders.
 function furniture(x,z,i){
  if(info.theme==='office'){
   box(x,.7,z,1.22,.11,1.18,M.steel);box(x,.34,z,1.12,.65,1.05,panel);
   box(x,1.19,z-.35,.93,.65,.10,M.dark);box(x,1.19,z-.288,.80,.47,.035,theme);box(x,.78,z+.14,.66,.04,.25,M.dark);
   box(x,.93,z+.34,.30,.20,.16,M.metal);box(x,1.7,z-.58,1.25,.95,.045,glass);
  }else if(info.theme==='forensics'){
   box(x,.58,z,1.24,1.08,1.18,M.steel);box(x,1.18,z,1.27,.12,1.21,M.dark);
   box(x,1.51,z,.88,.55,.64,panel);box(x,1.74,z+.04,.67,.06,.45,theme);
   for(let v=0;v<3;v++)cyl(x-.32+v*.32,1.30,z+.41,.07,.22,M.steel);
  }else if(info.theme==='quarantine'||info.theme==='vault'){
   cyl(x,.19,z,.62,.36,M.steel);cyl(x,1.51,z,.52,2.40,glass);cyl(x,1.5,z,.16,2.35,coreMat);cyl(x,2.73,z,.65,.24,M.steel);
   for(let y=.43;y<2.7;y+=.54)add('ring',theme,x,y,z,1.09,1.09,1.09,Math.PI/2);
   for(const side of [-1,1])box(x+side*.55,1.46,z,.11,2.75,.12,M.dark);
  }else{
   box(x,1.43,z,1.22,2.86,1.22,M.dark);box(x,2.85,z,1.28,.12,1.26,M.steel);
   for(let shelf=0;shelf<11;shelf++){const y=.26+shelf*.237;box(x,y,z+.63,1.10,.20,.10,panel);box(x-.18,y,z+.69,.57,.06,.04,M.steel);
    for(let k=0;k<5;k++)box(x-.43+k*.08,y-.05,z+.695,.045,.04,.022,M.dark);
    box(x+.42,y,z+.70,.07,.04,.022,i%4===0&&shelf===4?M.red:theme);
   }
   box(x-.56,1.4,z+.67,.11,2.6,.08,M.steel);box(x+.56,1.4,z+.67,.11,2.6,.08,M.steel);
  }
 }
 let count=0;for(const side of [-1,1])for(let z=3;z>b.end+3;z-=3.3){
  const x=side*(half-1);
  if(Math.hypot(x-loc.clue.x,z-loc.clue.z)>1.8&&Math.hypot(x-loc.console.x,z-loc.console.z)>1.8)furniture(x,z,count++);
 }
 // Each stage has a real evidence display and interactive operations workstation.
 function station(p,large,material){
  box(p.x,.75,p.z,2.08,.14,1.16,M.steel);box(p.x,.34,p.z,1.88,.65,1.08,panel);
  for(const side of [-1,1]){box(p.x+side*.88,.40,p.z,.15,.70,1.15,M.dark);box(p.x+side*.95,.84,p.z,.08,.08,1.10,material)}
  box(p.x,1.02,p.z-.22,.23,.39,.23,M.steel);box(p.x,1.48,p.z-.26,1.84,1.04,.15,M.dark);box(p.x,1.48,p.z-.165,1.72,.92,.04,M.steel);
  box(p.x,.84,p.z+.24,.96,.055,.34,M.dark);for(let row=0;row<3;row++)for(let k=0;k<11;k++)box(p.x-.43+k*.080,.88,p.z+.12+row*.09,.055,.025,.06,M.steel);
  box(p.x,.85,p.z+.57,1.90,.045,.07,material);
  if(large)for(const side of [-1,1]){box(p.x+side*1.02,1.28,p.z-.23,.28,.52,.17,M.panel);box(p.x+side*1.02,1.27,p.z-.12,.16,.23,.03,material);}
 }
 station(loc.clue,false,M.amber);station(loc.console,true,theme);
 if(info.obstacle){const[x,z,w,d]=info.obstacle;
  box(x,.14,z,w,.25,d,M.steel);
  if(info.theme==='core'){
   cyl(x,1.47,z,w*.31,2.7,glass);add('sphere',coreMat,x,2.2,z,w*.54,w*.54,w*.54);
   for(let i=0;i<5;i++)add('ring',theme,x,2.2-i*.20,z,w*.85,w*.85,w*.85,Math.PI/2,i*.26);
   for(const side of [-1,1]){box(x+side*w*.45,2.05,z,.19,3.7,.36,M.steel);box(x+side*w*.43,2.05,z+.24,.07,3.35,.05,theme)}
   add('ring',M.cold,x,4.12,z,w*.95,w*.95,w*.95,Math.PI/2);
  }else if(info.theme==='vault'){
   for(const side of [-1,1]){cyl(x+side*w*.23,1.53,z,.46,2.65,glass);cyl(x+side*w*.23,1.53,z,.15,2.4,coreMat);for(let v=0;v<4;v++)add('ring',theme,x+side*w*.23,.58+v*.65,z,1.0,1.0,1.0,Math.PI/2);}
   box(x,3.05,z,w,.25,d,M.steel);
  }else if(info.theme==='quarantine'){
   box(x,1.4,z,w*.92,2.50,d*.94,glass);
   for(const side of [-1,1])for(const end of [-1,1]){box(x+side*w*.46,1.53,z+end*d*.46,.14,3.0,.14,M.steel);box(x+side*w*.42,1.60,z+end*d*.43,.09,2.55,.09,M.red)}
   cyl(x,1.55,z,.60,2.50,glass);add('sphere',coreMat,x,1.75,z,.68,1.6,.68);box(x,3.06,z,w,.20,d,M.dark);
  }else{
   box(x,1.35,z,w*.83,2.42,d*.83,M.dark);
   for(let y=.4;y<2.5;y+=.26)for(const side of [-1,1]){box(x+side*w*.43,y,z,.075,.15,d*.72,panel);box(x+side*w*.49,y,z,.032,.045,d*.5,theme)}
   box(x,2.65,z,w,.16,d,M.steel);
  }
 }
 // Transfer airlock: physical frame, access lamps and distinct illuminated status.
 const exitZ=b.end+.36;
 for(const side of [-1,1]){box(side*1.69,1.77,exitZ,.34,3.54,.55,M.steel);box(side*1.72,2.95,exitZ+.3,.57,.85,.13,M.dark);box(side*1.66,1.7,exitZ+.32,.08,2.9,.055,off);}
 box(0,3.65,exitZ,3.72,.28,.52,M.steel);box(0,1.75,exitZ,3.1,3.44,.28,M.dark);box(0,1.75,exitZ+.17,2.81,3.05,.06,panel);
 box(0,1.75,exitZ+.22,.04,3.0,.065,M.dark);box(0,2.1,exitZ+.25,2.56,.12,.06,off);box(0,.015,exitZ+.25,3.15,.08,.58,M.steel);
 for(const g of instances.values()){const inst=new THREE.InstancedMesh(shapes[g.shape],g.mat,g.matrices.length);g.matrices.forEach((m,i)=>inst.setMatrixAt(i,m));inst.castShadow=true;inst.receiveShadow=true;inst.computeBoundingSphere();scene.add(inst)}
 function sign(x,y,z,width,height,heading,title,subtitle,color=accent){
  const can=document.createElement('canvas');can.width=768;can.height=384;const c=can.getContext('2d');
  c.fillStyle='#07141c';c.fillRect(0,0,768,384);c.fillStyle='#122631';for(let v=0;v<384;v+=24)c.fillRect(0,v,768,1);
  c.strokeStyle='#75979b';c.lineWidth=4;c.strokeRect(7,7,754,370);c.fillStyle='#'+color.getHexString();c.fillRect(26,25,8,334);c.font='bold 28px monospace';c.fillText(heading,57,66);
  c.fillStyle='#dbeee9';c.font='bold 50px Arial';c.fillText(title,57,148,660);c.font='24px monospace';c.fillText(subtitle,57,206,660);
  c.fillStyle='#'+color.getHexString();for(let i=0;i<24;i++)c.fillRect(57+i*24,302,12,i%3===0?33:16);c.fillStyle='#799d9e';c.font='20px monospace';c.fillText('NEXUS INDUSTRIES / AIR-GAPPED',57,265);
  const tex=new THREE.CanvasTexture(can);tex.colorSpace=THREE.SRGBColorSpace;ownedTextures.push(tex);
  const geo=ownGeom(new THREE.PlaneGeometry(width,height)),mat=ownMat(new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide})),mesh=new THREE.Mesh(geo,mat);
  mesh.position.set(x,y,z);scene.add(mesh);return mesh;
 }
 sign(loc.clue.x,1.48,loc.clue.z-.13,1.62,.84,'EVIDENCE / RECOVER',info.clue.toUpperCase(),'PRESS E TO OPEN DOSSIER',new THREE.Color(0xf1bd72));
 sign(loc.console.x,1.48,loc.console.z-.13,1.62,.84,'CIPHER OS / WORKSTATION',info.skill.toUpperCase(),'INTERACT / RESTORE CLEARANCE');
 sign(0,2.88,b.end+.68,2.62,.68,`SECTOR ${String(stage).padStart(2,'0')} // TRANSFER`,stage===8?'EXTRACTION':'AIRLOCK','VERIFY CLEARANCE BEFORE EXIT');
 sign(-3.85,2.75,b.end+.67,Math.min(3.4,half*.55),1.08,'RESTRICTED FACILITY',info.sector.toUpperCase(),info.title.toUpperCase());
 const entrySign=sign(0,2.85,b.back-.23,3.7,1.1,'NEXUS INDUSTRIES',info.sector.toUpperCase(),'OPERATOR GUIDANCE ACTIVE');entrySign.rotation.y=Math.PI;
 // Atmosphere, dynamic lighting and sector-specific ambient color.
 scene.add(new THREE.HemisphereLight(0xc8e8ed,0x25313b,1.5),new THREE.AmbientLight(0x5f798d,.24));
 const point=(color,power,x,y,z,dist)=>{const l=new THREE.PointLight(color,power,dist,2);l.position.set(x,y,z);scene.add(l);return l};
 point(0xff3525,34,0,height-.65,2.6,13);point(info.color,48,loc.clue.x,height-.5,loc.clue.z,11);point(0x9ddfff,45,loc.console.x,height-.42,loc.console.z,13);
 const emergency=point(0xff4636,28,0,height-.5,b.end+1.4,11);
 const keyLight=new THREE.SpotLight(0xbbdeef,46,22,.67,.66,2);keyLight.position.set(0,height-.38,4.4);keyLight.target.position.set(0,.8,mid);keyLight.shadow.normalBias=.03;keyLight.shadow.bias=-.0003;scene.add(keyLight,keyLight.target);
 const flash=new THREE.SpotLight(0xe4f9ff,0,14,.35,.55,2);scene.add(flash,flash.target);
 const dustPositions=new Float32Array(550*3);let seed=stage*9991;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<550;i++){dustPositions[i*3]=(random()-.5)*half*1.8;dustPositions[i*3+1]=.3+random()*(height-.5);dustPositions[i*3+2]=b.end+random()*len}
 const dustGeo=ownGeom(new THREE.BufferGeometry());dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));const dustMat=ownMat(new THREE.PointsMaterial({color:accent,size:.025,transparent:true,opacity:.40,depthWrite:false,blending:THREE.AdditiveBlending}));const dust=new THREE.Points(dustGeo,dustMat);scene.add(dust);
 const atmosphere=createAtmosphere(scene,[[half,height,b.back,b.end]]);
 const shadow=entity.clone(true);shadow.visible=false;shadow.position.set(0,0,b.end+4.0);scene.add(shadow);
 // Objective marker is physically positioned over the active object, not a screenshot.
 const markerMat=ownMat(new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.8,depthWrite:false}));
 const marker=new THREE.Mesh(ownGeom(new THREE.TorusGeometry(.22,.024,8,28)),markerMat);marker.position.set(loc.clue.x,2.16,loc.clue.z);scene.add(marker);
 function update(cam,dir,state,settings,now,config){
  atmosphere.update(now,settings,config);
  const target=!state.clueRead?loc.clue:!state.challengeSolved?loc.console:loc.exit;
  marker.position.set(target.x,target.y+.85+(config.reducedMotion?0:Math.sin(now*.003)*.06),target.z+.05);marker.lookAt(cam.x,cam.y,cam.z);marker.visible=!state.complete;
  const c=state.challengeSolved?0x6bf0b7:0xff604a;off.color.setHex(c);off.emissive.setHex(c);
  emergency.color.setHex(state.challengeSolved?0x42dba6:0xff4636);emergency.intensity=(state.pulse??1)*(state.challengeSolved?20:28);
  flash.position.set(cam.x,cam.y,cam.z);flash.target.position.set(cam.x+dir[0]*10,cam.y+dir[1]*10,cam.z+dir[2]*10);flash.intensity=state.flash?130:0;
  if(keyLight.castShadow!==settings.shadows||keyLight.shadow.mapSize.x!==settings.shadow){keyLight.castShadow=settings.shadows;keyLight.shadow.map?.dispose();keyLight.shadow.map=null;keyLight.shadow.mapSize.set(settings.shadow,settings.shadow);keyLight.shadow.needsUpdate=true;}
  dust.geometry.setDrawRange(0,Math.min(settings.dust,550));dust.rotation.y=config.reducedMotion?0:Math.sin(now*.0001)*.018;
  shadow.visible=!!state.silhouette;const sx=cam.x+dir[0]*3,sz=cam.z+dir[2]*3;if(state.silhouette&&campaignPositionValid(stage,sx,sz)){shadow.position.set(sx,0,sz);shadow.rotation.y=Math.atan2(cam.x-sx,cam.z-sz)}else{shadow.position.set(config.reducedMotion?0:Math.sin(now*.005)*.17,0,b.end+4.0)}
 }
 function dispose(){atmosphere.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()});ownedMaterials.forEach(m=>m.dispose());ownedTextures.forEach(t=>t.dispose());ownedGeometries.forEach(g=>g.dispose());keyLight.shadow.map?.dispose();scene.clear()}
 return {scene,update,dispose};
}
