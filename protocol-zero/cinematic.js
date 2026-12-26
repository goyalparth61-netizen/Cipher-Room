import * as THREE from 'three';
const PI=Math.PI;
const color=(hex)=>new THREE.Color(hex);
// Original low-cost atmospheric geometry. No imported third-party models.
export function createAtmosphere(scene,sections) {
 const root=new THREE.Group();scene.add(root);const geometries=[],materials=[];
 const geo=g=>(geometries.push(g),g),mat=m=>(materials.push(m),m);
 const cableMat=mat(new THREE.MeshStandardMaterial({color:0x101319,metalness:.55,roughness:.48}));
 const steel=mat(new THREE.MeshStandardMaterial({color:0x4e555c,metalness:.82,roughness:.28}));
 const red=mat(new THREE.MeshBasicMaterial({color:0xff2619,toneMapped:false}));
 const casing=geo(new THREE.SphereGeometry(.25,16,10));
 const lens=geo(new THREE.CylinderGeometry(.11,.14,.10,16));
 const beamGeo=geo(new THREE.CylinderGeometry(.08,1.0,1,24,1,true));
 const floorGeo=geo(new THREE.PlaneGeometry(1,1));
 const wetMaterial=mat(new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{tint:{value:color(0xff3a28)}},
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv; uniform vec3 tint; void main(){vec2 p=(vUv-.5)*2.; float edge=pow(max(0.,1.-dot(p,p)),2.); float bands=.2+.8*pow(abs(sin(p.y*25.+sin(p.x*21.)*2.)),8.); gl_FragColor=vec4(tint,edge*bands*.18);}'
 }));
 const beamMat=mat(new THREE.ShaderMaterial({
  transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{tint:{value:color(0x83cbff)},strength:{value:.045}},
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv; uniform vec3 tint; uniform float strength; void main(){float fade=sin(vUv.y*3.14159);gl_FragColor=vec4(tint,fade*strength);}'
 }));
 const drones=[],beams=[];
 for(const [half,height,zStart,zEnd] of sections){
  const span=zStart-zEnd;const mid=(zStart+zEnd)/2;
  for(let i=0;i<4;i++){
   const z=zStart-(i+.6)*span/4,side=i%2?1:-1;
   // Sagging overhead cable bundles, kept outside the player's collision height.
   for(let j=0;j<2;j++){
    const x=side*(half*.63)+j*.16,curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x,height-.12,z+1.2),new THREE.Vector3(x*.75,height-.40,z+.45),new THREE.Vector3(x*.54,height-.57,z-.30),new THREE.Vector3(x*.8,height-.15,z-1.16)]);
    const mesh=new THREE.Mesh(geo(new THREE.TubeGeometry(curve,14,.035+j*.013,6,false)),cableMat);root.add(mesh);
   }
   const beam=new THREE.Mesh(beamGeo,beamMat);beam.position.set(side*half*.45,height*.52,z);beam.scale.set(.65,height*.83,.65);root.add(beam);beams.push(beam);
   // Specular-looking wet floor streaks (decorative, not screen-space reflections).
   const patch=new THREE.Mesh(floorGeo,wetMaterial);patch.rotation.x=-PI/2;patch.position.set(side*.48,.045,z);patch.scale.set(Math.min(2.4,half*.9),3.6,1);root.add(patch);
  }
  const drone=new THREE.Group();drone.position.set(half*.60,height-.33,mid);root.add(drone);
  const housing=new THREE.Mesh(casing,steel);housing.scale.set(1.15,.67,1);drone.add(housing);
  const eye=new THREE.Group();eye.position.z=.22;drone.add(eye);
  const barrel=new THREE.Mesh(lens,cableMat);barrel.rotation.x=PI/2;eye.add(barrel);
  const emitter=new THREE.Mesh(lens,red);emitter.rotation.x=PI/2;emitter.scale.set(.65,.2,.65);emitter.position.z=.075;eye.add(emitter);
  const scanGeometry=geo(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,.09),new THREE.Vector3(0,-1.15,3.4)]));
  const scan=new THREE.Line(scanGeometry,mat(new THREE.LineBasicMaterial({color:0xff2b19,transparent:true,opacity:.38})));eye.add(scan);drones.push({drone,eye,scan});
 }
 return {update(now,settings,config){const enabled=settings.bloom&&!config.reducedFlashing;beams.forEach(b=>b.visible=settings.bloom);beamMat.uniforms.strength.value=config.reducedFlashing?.035:.055;drones.forEach(({drone,eye,scan},i)=>{drone.rotation.y=config.reducedMotion?0:Math.sin(now*.0008+i)*.72;eye.rotation.x=.22;scan.visible=enabled;});},dispose(){root.removeFromParent();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
// First-person equipment, rendered independently so it can never clip into walls.
export function createViewModel(){
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.01,8),root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xaee6ff,0x252029,2.0));
 const rim=new THREE.DirectionalLight(0xff5d42,2.3);rim.position.set(-2,2,1);scene.add(rim);
 const key=new THREE.DirectionalLight(0x94c6ff,2.5);key.position.set(2,3,2);scene.add(key);
 const rubber=new THREE.MeshStandardMaterial({color:0x11171d,roughness:.78});
 const fabric=new THREE.MeshStandardMaterial({color:0x151d24,roughness:.92});
 const alloy=new THREE.MeshStandardMaterial({color:0x53616e,metalness:.75,roughness:.32});
 const glass=new THREE.MeshStandardMaterial({color:0x7ca3af,emissive:0x5bcaef,emissiveIntensity:.24,metalness:.55,roughness:.10});
 const button=new THREE.MeshStandardMaterial({color:0xff3127,emissive:0x991000,emissiveIntensity:.5});
 const mesh=(geometry,material,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);root.add(m);return m;};
 mesh(new THREE.CapsuleGeometry(.105,.56,5,12),fabric,.31,-.40,-.51,PI/2-.25,0,.15);
 mesh(new THREE.CapsuleGeometry(.083,.18,5,12),rubber,.25,-.24,-.69,PI/2,0,.12);
 for(let i=0;i<4;i++)mesh(new THREE.CapsuleGeometry(.022,.075,3,8),rubber,.19+i*.038,-.18,-.69,0,0,.1);
 const cyl=(r1,r2,h,m,z)=>mesh(new THREE.CylinderGeometry(r1,r2,h,24),m,.25,-.15,z,PI/2);
 cyl(.060,.060,.31,rubber,-.80);cyl(.075,.06,.09,alloy,-.97);cyl(.093,.075,.11,alloy,-1.06);cyl(.096,.096,.035,rubber,-1.12);
 cyl(.073,.073,.013,glass,-1.144);cyl(.065,.065,.025,alloy,-.643);
 for(let i=0;i<6;i++)cyl(.064,.064,.012,alloy,-.70-i*.035);
 mesh(new THREE.BoxGeometry(.045,.018,.06),button,.25,-.086,-.81);
 return {scene,camera,root,update(cam,state,config,now,aspect){camera.aspect=aspect;camera.updateProjectionMatrix();const move=config.reducedMotion?0:(state.moving||0)*.009;root.position.set(.03+Math.sin(now*.012)*move,-.07+Math.cos(now*.024)*move,0);root.rotation.set(-cam.pitch*.065,Math.sin(now*.007)*move,-.04);glass.emissiveIntensity=state.flash?2.2:.1;root.visible=true;}};
}

// Shared, movable scanner. The floor lights mark the approach to the active station.
export function buildScanner(){
 const root=new THREE.Group(), beacon=new THREE.Group();root.add(beacon);
 const light=new THREE.MeshBasicMaterial({color:0x57edff,toneMapped:false,transparent:true,opacity:.9});
 const ring=new THREE.TorusGeometry(.29,.009,6,46,Math.PI*1.48);
 for(let i=0;i<2;i++){const m=new THREE.Mesh(ring,light);m.scale.setScalar(1+i*.18);beacon.add(m)}
 const shard=new THREE.Mesh(new THREE.OctahedronGeometry(.115),light);beacon.add(shard);
 const marks=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,.012,.052),light,32);
 marks.frustumCulled=false;root.add(marks);
 const tmp=new THREE.Object3D();
 return function(scene,point,path,cam,now,reduce){
 if(root.parent!==scene)scene.add(root);
 const t=reduce?0:now*.001;
 beacon.position.set(point.x,point.y+.57+.055*Math.sin(t*2),point.z+.08);
 beacon.lookAt(cam.x,cam.y,cam.z);beacon.children[0].rotation.z=t;beacon.children[1].rotation.z=3-t;
 shard.rotation.y=t*1.7;shard.scale.y=1.35;
 let n=0;
 for(let i=0;i<path.length&&n<32;i+=2){
 const p=path[i],q=path[i+1]||point;
 tmp.position.set(p.x,.078,p.z);tmp.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
 tmp.scale.setScalar(reduce?1:1+.4*Math.sin(i*.5-t*5));tmp.updateMatrix();marks.setMatrixAt(n++,tmp.matrix);
 }
 marks.count=n;marks.instanceMatrix.needsUpdate=true;
 };
}
