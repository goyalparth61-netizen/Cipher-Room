import * as THREE from 'three';
import {goal} from './coach.js';
import {createAtmosphere,createViewModel,buildScanner} from './cinematic.js';
import {createCampaignScene} from './campaign-scenes.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {direction,LOCATIONS,validPosition as walkable} from './collision.js';
export {direction,validPosition} from './collision.js';
const {Vector3,Matrix4,Quaternion,Euler,Color}=THREE;
const presets={
 Low:{scale:.67,bloom:false,shadows:false,shadow:512,dust:80},
 Medium:{scale:.85,bloom:true,shadows:false,shadow:512,dust:220},
 High:{scale:1,bloom:true,shadows:true,shadow:1024,dust:450},
 Ultra:{scale:1.25,bloom:true,shadows:true,shadow:2048,dust:700}
};
export const GRAPHICS_PRESETS=Object.freeze(presets);
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rng=seeded(12381);
function canvasTex(w,h,paint,srgb=true){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');paint(ctx,w,h);
 const tex=new THREE.CanvasTexture(canvas);if(srgb)tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
}
function textures(kind){
 const random=seeded(kind==='floor'?8143:1032);
 const paint=(ctx,w,h,gray=false)=>{
  ctx.fillStyle=gray?'#777':kind==='floor'?'#5d6669':'#7a8387';ctx.fillRect(0,0,w,h);
  for(let i=0;i<13000;i++){let x=random()*w,y=random()*h,v=gray?Math.floor(random()*90+85):Math.floor(random()*48+80);ctx.fillStyle='rgba('+v+','+v+','+v+','+(.15+random()*.22)+')';ctx.fillRect(x,y,1+random()*4,.5+random()*2)}
  for(let i=0;i<120;i++){const x=random()*w,y=random()*h;ctx.strokeStyle=gray?'#8a8a8a':'rgba(210,218,218,0.28)';ctx.lineWidth=random()*.8+.25;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*90,y+random()*6);ctx.stroke()}
  ctx.strokeStyle=gray?'#3b3b3b':'#303b3e';ctx.lineWidth=3;ctx.strokeRect(3,3,w-6,h-6);ctx.strokeStyle=gray?'#ababab':'#899599';ctx.lineWidth=1;ctx.strokeRect(8,8,w-16,h-16);
  for(const x of [14,w-14])for(const y of [14,h-14]){ctx.fillStyle=gray?'#333':'#161c1e';ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle=gray?'#aaa':'#c0ccce';ctx.stroke()}
 };
 return {map:canvasTex(256,256,(c,w,h)=>paint(c,w,h,false)),bumpMap:canvasTex(256,256,(c,w,h)=>paint(c,w,h,true),false)};
}
function signTexture(lines,{background='#101a1f',foreground='#c6e6e4',accent='#ff9f43'}={}){
 return canvasTex(768,352,(ctx,w,h)=>{
  ctx.fillStyle=background;ctx.fillRect(0,0,w,h);ctx.strokeStyle='#526467';ctx.lineWidth=3;ctx.strokeRect(9,9,w-18,h-18);ctx.fillStyle=accent;ctx.fillRect(22,22,6,h-44);
  ctx.font='bold 28px monospace';ctx.fillStyle=accent;ctx.fillText(lines[0],50,62);
  ctx.fillStyle=foreground;ctx.font='bold 66px Arial';ctx.fillText(lines[1],50,150);ctx.font='27px monospace';ctx.fillText(lines[2]||'',50,204);
  ctx.strokeStyle='#526467';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(50,235);ctx.lineTo(w-50,235);ctx.stroke();
  ctx.font='20px monospace';ctx.fillStyle='#87a6a4';ctx.fillText('NEXUS // RESTRICTED FACILITY',50,285);
  for(let i=0;i<14;i++){ctx.fillStyle=i%3?'#637f80':accent;ctx.fillRect(50+i*18,304,9,17)}
 });
}
function screenTexture(label){
 return canvasTex(512,320,(c,w,h)=>{c.fillStyle='#05171c';c.fillRect(0,0,w,h);c.strokeStyle='#184c50';for(let x=0;x<w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 c.fillStyle='#9bf5db';c.font='bold 30px monospace';c.fillText(label,25,44);c.fillStyle='#398480';c.fillRect(25,65,w-50,2);c.font='15px monospace';for(let i=0;i<7;i++){c.fillStyle=i===3?'#ff9b66':'#71c1b2';c.fillText(['> SIGNAL ESTABLISHED','> ENDPOINT LOCAL','> NETWORK ISOLATED','! AUTH VERIFICATION REQUIRED','> SECURE STORAGE ONLINE','> EVENT STREAM ACTIVE','> WAITING FOR OPERATOR'][i],25,90+i*29)}c.fillStyle='#72e0ce';c.fillRect(25,290,70,8);});
}
function mat(color,metalness=.45,roughness=.55,maps={}){return new THREE.MeshStandardMaterial({color,metalness,roughness,...maps})}
function glow(color,intensity=2.3){return new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:intensity,metalness:.1,roughness:.37})}
function geometry(){return {box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,16),bolt:new THREE.CylinderGeometry(.5,.5,1,6)}}
const v=new Vector3(),q=new Quaternion(),m=new Matrix4(),s=new Vector3();
class Batcher{
 constructor(scene,geoms){this.scene=scene;this.geoms=geoms;this.groups=new Map()}
 add(type,material,x,y,z,w,h,d,rx=0,ry=0,rz=0){const k=type+':'+material.uuid;let batch=this.groups.get(k);if(!batch){batch={type,material,matrices:[]};this.groups.set(k,batch)}
  m.compose(v.set(x,y,z),q.setFromEuler(new Euler(rx,ry,rz)),s.set(w,h,d));batch.matrices.push(m.clone());}
 build(){for(const g of this.groups.values()){const mesh=new THREE.InstancedMesh(this.geoms[g.type],g.material,g.matrices.length);g.matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();this.scene.add(mesh)}}
}
export class Renderer{
 constructor(canvas){
  this.canvas=canvas;this.scene=new THREE.Scene();this.scene.background=new Color(0x050c10);this.scene.fog=new THREE.FogExp2(0x101623,.029);
  this.camera=new THREE.PerspectiveCamera(66,1,.06,70);
  this.renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.02;
  this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  this.renderer.shadowMap.enabled=false;this.renderer.shadowMap.autoUpdate=false;
  const pmrem=new THREE.PMREMGenerator(this.renderer),envScene=new RoomEnvironment();
  this.envTarget=pmrem.fromScene(envScene,.065);this.scene.environment=this.envTarget.texture;this.scene.environmentIntensity=.46;envScene.dispose();pmrem.dispose();
  this.geoms=geometry();const metalTex=textures('metal'),floorTex=textures('floor');
  this.materials={
    floor:mat(0x606971,.83,.23,{...floorTex,bumpScale:.025}),
    metal:mat(0x64747e,.78,.32,{...metalTex,bumpScale:.024}),
    panel:mat(0x293940,.60,.45,{...metalTex,bumpScale:.026}),
    dark:mat(0x14252e,.56,.48),rubber:mat(0x101b20,.05,.83),steel:mat(0x82959b,.82,.33,{...metalTex,bumpScale:.014}),
    bronze:mat(0x7f5938,.52,.42),yellow:mat(0xcf953e,.22,.47),
    cyan:glow(0x59e6d1,2.4),cold:glow(0x9ce9ff,2),red:glow(0xff3b35,2.4),amber:glow(0xffb253,1.8),green:glow(0x48ffb3,2.5),
    glass:new THREE.MeshPhysicalMaterial({color:0x4c818e,metalness:.13,roughness:.17,transparent:true,opacity:.31,depthWrite:false})
  };
  this.buildWorld();this.addLights();this.atmosphere=createAtmosphere(this.scene,[[5,3.35,6,-6],[1.6,3.05,-6,-13.8],[5,3.9,-13.8,-25.7]]);this.viewModel=createViewModel();this.scan=buildScanner();this.createDust();this.createDynamic();this.desiredScale=.85;this.activePreset='';this.lastRender=performance.now();this.average=16.7;this.frameCount=0;this.width=0;this.height=0;
  this.composer=new EffectComposer(this.renderer);
  this.renderPass=new RenderPass(this.scene,this.camera);this.composer.addPass(this.renderPass);this.campaignView=null;this.currentStage=1;
  this.bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.25,.32,1.16);this.composer.addPass(this.bloom);this.composer.addPass(new OutputPass());
 }
 buildWorld(){
  const scene=this.scene,M=this.materials,G=this.geoms,batch=new Batcher(scene,G);
  const box=(x,y,z,w,h,d,mat,rx=0,ry=0,rz=0)=>batch.add('box',mat,x,y,z,w,h,d,rx,ry,rz);
  const pipe=(x,y,z,r,len,mat,axis='y')=>batch.add('cyl',mat,x,y,z,r*2,len,r*2,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0);
  const bolts=(x,y,z,w,h,rot=0)=>{for(const dx of [-1,1])for(const dy of [-1,1])box(x+dx*w*.42,y+dy*h*.42,z,.05,.05,.035,M.steel,0,rot,0)};
  // Modular halls, tiled floors, ceiling relief and industrial cross-bracing.
  function hall(cx,z0,z1,half,height,wall=true){
   const mid=(z0+z1)/2,depth=z1-z0;
   box(cx,-.17,mid,half*2,.3,depth,M.dark);box(cx,height+.10,mid,half*2,.22,depth,M.panel);
   for(let x=-half+.5;x<half;x+=1)for(let z=z0+.5;z<z1;z+=1)box(cx+x,-.028,z,.978,.055,.978,M.floor);
   if(wall)for(const side of [-1,1]){
    const x=cx+side*half;box(x,height/2,mid,.20,height,depth,M.panel);
    for(let z=z0+.55;z<z1;z+=1.04){box(x-side*.13,1.7,z,.07,2.65,.94,M.metal);box(x-side*.19,.16,z,.08,.30,.99,M.dark);box(x-side*.19,2.95,z,.09,.22,.99,M.steel);box(x-side*.20,1.75,z,.045,.052,.8,M.dark)}
    for(let z=z0+.25;z<z1;z+=2.05){box(x-side*.25,height/2,z,.31,height,.26,M.dark);box(x-side*.42,2.68,z,.09,.60,.24,M.steel);box(x-side*.43,2.68,z,.04,.47,.09,side>0?M.cold:M.cyan);box(x-side*.28,.35,z,.21,.28,.45,M.bronze)}
    for(let i=0;i<3;i++)pipe(x-side*(.25+i*.16),height-.32-i*.095,mid,.052,depth-.1,i===1?M.bronze:M.steel,'z');
   }
   for(let z=z0+.6;z<z1;z+=2.2){box(cx,height-.20,z,half*2-.15,.34,.33,M.dark);for(const side of [-1,1]){box(cx+side*(half*.74),height-.39,z,.7,.06,.13,M.cold);box(cx+side*(half*.40),height-.17,z,1.0,.07,.12,M.steel)}}
   for(const side of [-1,1]){box(cx+side*(half-.42),.015,mid,.09,.03,depth-.2,M.yellow);box(cx+side*(half-.30),.018,mid,.045,.025,depth-.2,M.dark)}
  }
  hall(0,-6,6,5,3.35);hall(0,-13.8,-6,1.6,3.05);hall(0,-25.7,-13.8,5,3.9);
  box(0,1.65,6,10,3.3,.3,M.panel);
  for(const side of [-1,1]){box(side*3.1,1.65,-6,3.8,3.3,.32,M.panel);box(side*3.28,1.95,-5.78,2.65,1.5,.08,M.metal);box(side*3.28,1.95,-5.72,2.40,1.25,.045,M.dark);
   box(side*3.3,1.93,-5.69,2.10,.08,.025,M.cold);box(side*3.3,1.70,-5.69,1.72,.045,.025,M.steel);
   box(side*3.3,2.95,-5.65,2.65,.09,.05,M.yellow);
   for(let i=0;i<6;i++)box(side*(1.7+i*.42),.025,-5.28,.30,.025,.45,M.yellow,0,side*.55);
  }
  // Door frame has chamfered corners formed from angled beams and illuminated threshold.
  for(const side of [-1,1]){box(side*1.19,1.37,-5.82,.31,2.7,.60,M.steel);box(side*1.20,1.42,-5.46,.13,2.35,.08,M.dark);box(side*1.16,1.45,-5.40,.055,2.20,.035,M.red);box(side*.94,2.62,-5.78,.28,.72,.58,M.steel,0,0,side*Math.PI/4)}
  box(0,2.99,-5.85,2.72,.28,.68,M.steel);box(0,2.87,-5.47,1.73,.065,.065,M.red);box(0,.015,-5.8,2.16,.04,.70,M.steel);
  // Hydraulic containment pod
  box(-3.45,.34,3.2,1.86,.62,2.85,M.dark);box(-3.45,.70,3.2,1.63,.11,2.62,M.steel);box(-3.45,.79,3.2,1.44,.12,2.4,M.rubber);box(-3.45,.89,4.18,1.18,.23,.54,M.panel);
  for(const side of [-1,1]){box(-3.45+side*.84,1.12,3.2,.15,.50,2.76,M.metal);pipe(-3.45+side*.87,.42,3.2,.11,2.6,M.bronze,'z');box(-3.45+side*.89,.57,3.1,.045,.11,2.34,M.cyan);box(-3.45+side*.77,1.64,4.57,.14,1.6,.18,M.steel,0,0,side*.15)}
  box(-3.45,1.72,4.54,1.88,.26,.35,M.steel);box(-3.45,1.68,4.34,1.60,.12,.025,M.cold);
  // Equipment rack: layered vent bays, piping, indicators, handles and anchor hardware.
  function rack(x,z,back=false){const face=back?-1:1;box(x,1.35,z,1.22,2.7,1.3,M.dark);for(const side of [-1,1]){box(x+side*.59,1.36,z+face*.61,.10,2.62,.11,M.steel);box(x+side*.62,1.35,z,.06,2.55,1.13,M.panel);pipe(x+side*.42,1.35,z-face*.07,.035,2.33,M.bronze)}
   box(x,2.67,z,1.22,.14,1.36,M.steel);box(x,.1,z,1.35,.19,1.45,M.panel);
   for(let i=0;i<10;i++){const y=.34+i*.229;box(x,y,z+face*.67,1.0,.198,.14,M.panel);box(x-.15,y,z+face*.75,.66,.12,.035,M.dark);
    for(let k=0;k<7;k++)box(x-.42+k*.086,y,z+face*.775,.045,.066,.012,M.steel);
    box(x+.39,y+.035,z+face*.78,.09,.034,.024,i%6===0?M.amber:M.green);box(x+.39,y-.035,z+face*.78,.07,.025,.024,M.cold);
    if(i%3===0)box(x-.44,y,z+face*.81,.045,.14,.06,M.yellow);
   }
  }
  for(const [x,z] of [[-4.03,-4.45],[4.03,-4.55],[4.03,2.5],[4.03,4.1],[-4.02,4.85],[4.1,-16.1],[4.1,-18.2],[4.1,-20.4],[-4.1,-23.2],[4.1,-23.2]])rack(x,z);
  // Card crate with ribbed casing and strong visual clue.
  box(-3.25,.52,-1.9,1.45,1.04,1.25,M.panel);box(-3.25,1.055,-1.9,1.49,.065,1.28,M.steel);
  for(const side of [-1,1]){box(-3.25+side*.59,.52,-1.23,.12,.92,.10,M.steel);box(-3.25+side*.60,.95,-1.85,.14,.05,1.08,M.yellow);box(-3.25+side*.64,.48,-1.90,.08,.72,1.13,M.dark)}
  box(-3.25,.72,-1.22,.56,.24,.04,M.dark);box(-3.25,.74,-1.19,.42,.09,.02,M.cyan);
  function consoleDesk(x,z,size,screenLabel){
   box(x,.79,z,size,.14,1.05,M.steel);box(x,.70,z,size-.12,.10,1.03,M.dark);
   for(const side of [-1,1]){box(x+side*(size/2-.15),.36,z,.19,.72,.88,M.panel);box(x+side*(size/2-.15),.26,z+.45,.20,.17,.1,M.steel)}
   box(x,1.04,z-.28,.18,.40,.24,M.dark);box(x,1.49,z-.29,1.47,.94,.13,M.steel);box(x,1.49,z-.20,1.37,.84,.05,M.dark);
   const map=screenTexture(screenLabel),screen=new THREE.Mesh(new THREE.PlaneGeometry(1.26,.74),new THREE.MeshBasicMaterial({map,color:0xc4fff4}));screen.position.set(x,1.49,z-.163);scene.add(screen);
   box(x,.89,z+.20,.94,.055,.36,M.dark);for(let row=0;row<3;row++)for(let k=0;k<10;k++)box(x-.41+k*.084,.924,z+.08+row*.095,.055,.028,.061,k===9?M.cyan:M.steel);
   box(x+.74,.94,z+.25,.22,.14,.25,M.rubber);box(x+.74,1.02,z+.25,.13,.025,.12,M.amber);
   box(x,.83,z+.53,size-.15,.06,.055,M.cyan);
  }
  consoleDesk(3.3,-2.7,2.25,'B-01 // ACCESS');
  consoleDesk(-3.2,-19.1,2.2,'IR-02 // FORENSICS');
  // Incident wing entrance, lateral service framing and extraction gate.
  for(const side of [-1,1]){box(side*3.3,1.95,-13.8,3.4,3.9,.30,M.panel);box(side*1.55,1.5,-13.7,.20,3,.30,M.steel);box(side*1.56,1.5,-13.51,.07,2.55,.07,M.cyan);box(side*3.12,2.75,-14.02,2.2,.52,.10,M.dark);
   box(side*2.15,.021,-15.2,.12,.03,2.60,M.yellow);box(side*1.45,.019,-10,.06,.025,7.1,M.cyan);
  }
  box(0,3.0,-13.7,3.2,.31,.30,M.steel);box(0,2.82,-13.6,2.8,.07,.11,M.cold);
  box(0,1.95,-25.7,10,3.9,.30,M.panel);
  for(const side of [-1,1]){box(side*1.65,1.65,-25.43,.30,3.3,.46,M.steel);box(side*1.57,1.58,-25.17,.09,2.80,.045,M.green)}
  box(0,3.34,-25.43,3.50,.26,.46,M.steel);box(0,3.16,-25.14,2.92,.09,.09,M.green);
  box(0,1.62,-25.40,2.99,3.15,.21,M.dark);box(0,1.62,-25.26,2.65,2.77,.07,M.metal);box(0,1.62,-25.20,.035,2.7,.055,M.dark);box(0,1.92,-25.19,2.38,.14,.035,M.green);
  // Observation panel and transparent protective screen.
  box(-4.78,2.05,.35,.13,1.38,3.52,M.dark);box(-4.68,2.05,.35,.035,1.16,3.25,M.glass);
  for(let z=-1.12;z<1.95;z+=.55)box(-4.64,2.05,z,.04,1.18,.035,M.steel);
  // Exposed conduit bends, cable bundles and caution markings.
  for(let i=0;i<6;i++){const x=-2.0+i*.30;pipe(x,3.04,-.15,.06,9.9,i%3===0?M.bronze:M.steel,'z');for(let z=-4.5;z<5;z+=1.8)box(x,3.05,z,.16,.10,.12,M.dark)}
  for(let z=-7;z>-13.4;z-=1.3){box(0,.028,z,1.0,.03,.09,M.dark);box(-1.25,.038,z,.13,.03,.67,M.yellow);box(1.25,.038,z,.13,.03,.67,M.yellow)}
  // Floor cable trays and grated central aisle in the incident wing.
  for(let z=-15.1;z>-24.5;z-=.31){box(0,.018,z,1.08,.032,.16,M.dark);box(-.54,.028,z,.045,.04,.19,M.steel);box(.54,.028,z,.045,.04,.19,M.steel)}
  for(let i=0;i<7;i++){const z=-17+i*.38;pipe(3.75,.14,z,.044,1.7,M.bronze,'x')}
  batch.build();
  const signage=(lines,x,y,z,w,h,rot=0,options={})=>{const map=signTexture(lines,options),mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide}));mesh.position.set(x,y,z);mesh.rotation.y=rot;scene.add(mesh)};
  signage(['SECURITY DIVISION / 001','CONTAINMENT','LEVEL 01 · ACCESS A-01'],0,2.40,-5.36,1.82,.70,0,{accent:'#f36b52'});
  signage(['MAINTENANCE SYSTEM','B-01','AUTHORIZED OPERATORS'],3.24,2.52,-5.67,2.46,1.05);
  signage(['SECURITY INFRASTRUCTURE','SECTOR 02','INCIDENT RESPONSE WING'],0,3.52,-14.03,3.0,1.07,Math.PI);
  signage(['EVIDENCE LAB','IR-02','IDENTIFY COMPROMISED SOURCE'], -3.23,2.73,-20.01,2.5,1.05);
  signage(['EXTRACTION POINT','EXIT 07','CLEARANCE REQUIRED'],0,3.57,-25.1,2.2,.74,0,{accent:'#6bf9d5'});
  // A readable floor/wall trail replaces detached HUD magic.
  signage(['AUTHORIZED EQUIPMENT','KEYCARD','B-01 ACCESS CREDENTIAL'], -3.25,.74,-1.185,.48,.21);
 }
 addLights(){
  const scene=this.scene;scene.add(new THREE.HemisphereLight(0xc6dfff,0x291b24,.85));
  const ambient=new THREE.AmbientLight(0x507e91,.32);scene.add(ambient);
  const point=(color,intensity,x,y,z,distance=10)=>{const light=new THREE.PointLight(color,intensity,distance,2);light.position.set(x,y,z);scene.add(light);return light};
  point(0xff3425,19,-3.7,2.9,1.0,11);point(0x52bdff,28,3.45,2.9,-1.4,11);point(0xcce9ff,19,0,2.9,3.5,8);
  this.emergency=point(0xff2618,45,0,2.8,-5.12,9);
  point(0xff3125,23,0,2.75,-10.4,10);point(0x56b9ec,46,-3.2,3.25,-18.1,12);point(0xff3022,38,3.2,3.3,-22,12);
  this.shadowLight=new THREE.SpotLight(0xa5d9e7,48,17,Math.PI/5,.65,2);this.shadowLight.position.set(1.1,3.05,4.7);this.shadowLight.target.position.set(1,1.1,-4.5);this.shadowLight.shadow.mapSize.set(1024,1024);this.shadowLight.shadow.bias=-.0003;this.shadowLight.shadow.normalBias=.025;scene.add(this.shadowLight,this.shadowLight.target);
  this.flash=new THREE.SpotLight(0xe4f9ff,0,13,.34,.53,2);scene.add(this.flash,this.flash.target);
 }
 createDust(){const p=new Float32Array(700*3),random=seeded(86);for(let i=0;i<700;i++){p[i*3]=(random()-.5)*9;p[i*3+1]=.2+random()*3;p[i*3+2]=6-random()*31}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setDrawRange(0,220);this.dust=new THREE.Points(g,new THREE.PointsMaterial({color:0xb0c8bc,size:.027,transparent:true,opacity:.46,depthWrite:false,blending:THREE.AdditiveBlending}));this.scene.add(this.dust)}
 meshBox(parent,x,y,z,w,h,d,material){const mesh=new THREE.Mesh(this.geoms.box,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 createDynamic(){
  const M=this.materials;this.doors=[];
  for(const side of [-1,1]){
   const group=new THREE.Group();group.position.set(side*.52,0,-5.80);this.scene.add(group);this.doors.push({side,group});this.meshBox(group,0,1.42,0,1.045,2.78,.32,M.steel);this.meshBox(group,0,1.42,.185,.82,2.45,.055,M.panel);this.meshBox(group,0,1.45,.221,.68,1.95,.035,M.dark);const led=this.meshBox(group,0,1.62,.25,.59,.11,.02,M.red.clone());this.doors[this.doors.length-1].led=led;for(let i=0;i<6;i++)this.meshBox(group,0,.34+i*.13,.246,.70,.052,.035,M.steel);
  }
  this.card=new THREE.Group();this.card.position.set(LOCATIONS.card.x,LOCATIONS.card.y,LOCATIONS.card.z);this.scene.add(this.card);this.meshBox(this.card,0,.008,0,.39,.03,.26,M.steel);this.meshBox(this.card,0,.033,0,.31,.012,.18,M.dark);this.meshBox(this.card,0,.044,.036,.27,.008,.06,M.cyan);this.cardGlow=new THREE.PointLight(0x2effcd,1.5,1.5,2);this.cardGlow.position.set(0,.17,0);this.card.add(this.cardGlow);
  this.entity=new THREE.Group();this.entity.position.set(0,0,-11.0);
  const black=mat(0x060c10,.7,.4),armor=mat(0x152731,.68,.43),sensor=glow(0xff6247,2.6);
  const addShape=(g,material,x,y,z,sx=1,sy=1,sz=1,rx=0,rz=0)=>{const mesh=new THREE.Mesh(g,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.set(rx,0,rz);this.entity.add(mesh);return mesh};
  const capsule=new THREE.CapsuleGeometry(.10,.44,4,8),joint=new THREE.SphereGeometry(.105,12,8),head=new THREE.IcosahedronGeometry(.22,1);
  addShape(head,black,0,2.03,0,.76,1.02,.77);
  addShape(new THREE.CapsuleGeometry(.025,.16,3,6),sensor,0,2.04,.17,1,.7,1,0,Math.PI/2);
  addShape(new THREE.IcosahedronGeometry(.36,0),armor,0,1.56,0,.91,1.42,.55);
  addShape(capsule,black,0,1.20,0,.85,.9,.85);
  for(const side of [-1,1]){
    addShape(joint,armor,side*.29,1.73,0,1.12,1.12,1.12);
    addShape(capsule,black,side*.35,1.46,0,.85,.88,.8,0,side*.15);
    addShape(joint,armor,side*.42,1.20,0,.8,.8,.8);
    addShape(capsule,armor,side*.43,1.0,.015,.66,.83,.68,0,-side*.08);
    addShape(capsule,black,side*.13,.78,0,.92,1.22,.92,0,-side*.10);
    addShape(joint,armor,side*.16,.46,0,.82,.82,.82);
    addShape(capsule,black,side*.16,.27,.015,.82,.96,.82,0,side*.07);
    this.meshBox(this.entity,side*.16,.06,.08,.19,.12,.31,armor);
  }
  this.entity.visible=false;this.scene.add(this.entity);

 }
 applyPreset(preset){const p=presets[preset]||presets.Medium;if(this.activePreset===preset)return;this.activePreset=preset;this.settings=p;this.desiredScale=p.scale;this.renderer.shadowMap.enabled=p.shadows;this.shadowLight.castShadow=p.shadows;this.shadowLight.shadow.map?.dispose();this.shadowLight.shadow.map=null;this.shadowLight.shadow.mapSize.set(p.shadow,p.shadow);this.renderer.shadowMap.needsUpdate=true;this.dust.geometry.setDrawRange(0,p.dust);this.width=0;}
 draw(cam,config,state){
  this.applyPreset(config.graphics);const now=performance.now(),elapsed=Math.min(100,now-this.lastRender);this.lastRender=now;this.average=this.average*.96+elapsed*.04;this.frameCount++;
  if(this.frameCount%100===0){const min=this.settings.scale*.72;if(this.average>30)this.desiredScale=Math.max(min,this.desiredScale-.08);else if(this.average<19)this.desiredScale=Math.min(this.settings.scale,this.desiredScale+.04)}
  const w=Math.max(1,this.canvas.clientWidth),h=Math.max(1,this.canvas.clientHeight),ratio=Math.min(window.devicePixelRatio||1,this.desiredScale);
  if(w!==this.width||h!==this.height||Math.abs(ratio-(this.ratio||0))>.01){this.width=w;this.height=h;this.ratio=ratio;this.renderer.setPixelRatio(ratio);this.renderer.setSize(w,h,false);this.composer.setPixelRatio(ratio);this.composer.setSize(w,h);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
  const dir=direction(cam.yaw,cam.pitch);this.camera.position.set(cam.x,cam.y,cam.z);this.camera.lookAt(cam.x+dir[0],cam.y+dir[1],cam.z+dir[2]);
  const stage=state.stage||1;
  if(stage!==this.currentStage){this.campaignView?.dispose();this.campaignView=null;this.currentStage=stage;if(stage>1)this.campaignView=createCampaignScene(stage,{materials:this.materials,geoms:this.geoms,environment:this.scene.environment,entity:this.entity});this.renderPass.scene=this.campaignView?.scene||this.scene;this.renderer.shadowMap.needsUpdate=true;}
  this.scan(this.renderPass.scene,goal(state),state.trail||[],cam,now,config.reducedMotion);
  if(this.campaignView){this.campaignView.update(cam,dir,state,this.settings,now,config);if(this.settings.shadows)this.renderer.shadowMap.needsUpdate=true;if(this.settings.bloom)this.composer.render();else this.renderer.render(this.campaignView.scene,this.camera);this.drawEquipment(cam,config,state,now);return;}
  this.emergency.intensity=(state.pulse??1)*21;this.flash.position.copy(this.camera.position);this.flash.target.position.set(cam.x+dir[0]*10,cam.y+dir[1]*10,cam.z+dir[2]*10);this.flash.intensity=state.flash?55:0;
  this.card.rotation.y=config.reducedMotion?0:now*.0008;
  this.card.position.y=1.22+(config.reducedMotion?0:.06*Math.sin(now*.003));this.card.rotation.x=.48;
  this.card.visible=!state.card;this.cardGlow.intensity=config.reducedFlashing?1.4:1.4+Math.sin(now*.0025)*.38;
  let moved=false;for(const {group,side,led} of this.doors){const c=state.unlocked?0x48ffb3:0xff3b35;led.material.color.setHex(c);led.material.emissive.setHex(c);const x=side*(state.unlocked?1.7:.52);if(Math.abs(group.position.x-x)>.004){group.position.x+=(x-group.position.x)*.16;moved=true}}
  if(moved&&this.settings.shadows)this.renderer.shadowMap.needsUpdate=true;this.dust.rotation.y=config.reducedMotion?0:Math.sin(now*.00010)*.025;
  this.entity.visible=!!state.silhouette;const apparition={x:cam.x+dir[0]*3,z:cam.z+dir[2]*3};if(state.silhouette&&walkable(apparition.x,apparition.z,state.unlocked,1)){this.entity.position.set(apparition.x,0,apparition.z);this.entity.rotation.y=Math.atan2(cam.x-apparition.x,cam.z-apparition.z)}else{this.entity.position.z=cam.z<-13.9?-23.7:-11.0;this.entity.position.x=config.reducedMotion?0:Math.sin(now*.007)*.11;}
  this.atmosphere.update(now,this.settings,config);if(this.settings.bloom)this.composer.render();else this.renderer.render(this.scene,this.camera);this.drawEquipment(cam,config,state,now);
 }
 drawEquipment(cam,config,state,now){const vm=this.viewModel;vm.update(cam,state,config,now,this.camera.aspect);const old=this.renderer.autoClear;this.renderer.autoClear=false;this.renderer.clearDepth();this.renderer.render(vm.scene,vm.camera);this.renderer.autoClear=old;}
}
