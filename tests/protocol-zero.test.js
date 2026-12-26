import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newState,runCommand,objective,seedCode,tick,finish,loadSave,save,verifyRelay,missionStep} from '../protocol-zero/mission.js';
import {validPosition} from '../protocol-zero/collision.js';
test('hidden directories are excluded by default and discoverable with -a',()=>{const s=newState('story',17);assert.ok(!runCommand(s,'ls').output.includes('.maintenance'));assert.match(runCommand(s,'ls -a').output,/\.maintenance/);assert.match(runCommand(s,'ls -la').output,/dr-xr-xr-x/)});
test('virtual terminal unlock needs physical and investigated credentials',()=>{let s=newState('story',17);assert.equal(runCommand(s,'unlock '+seedCode(17)).state.unlocked,false);s.card=true;assert.equal(runCommand(s,'unlock '+seedCode(17)).state.unlocked,false);s=runCommand(s,'cd .maintenance').state;const r=runCommand(s,'cat access.txt');assert.ok(r.output.includes(seedCode(17)));s=r.state;assert.equal(runCommand(s,'unlock 0000').state.unlocked,false);s=runCommand(s,'unlock '+seedCode(17)).state;assert.ok(s.unlocked);assert.equal(finish(s).complete,false);s=verifyRelay(s,'192.0.2.91').state;assert.ok(finish(s).complete)});
test('untrusted commands are rejected and only fictional data is visible',()=>{const s=newState();assert.match(runCommand(s,'curl https://example.com').output,/restricted/);assert.match(runCommand(s,'cat /etc/passwd').output,/not found/);assert.match(runCommand(s,'cd ../../..').state.cwd,/^\/$/)});
test('story expires, training remains untimed',()=>{let s=newState();s.seconds=1;assert.equal(tick(s,2).failed,true);s=newState('training');assert.equal(tick(s,3601).failed,false);assert.equal(tick(s,3601).seconds,3600)});
test('mission exit requires unlocked bulkhead and collision constraints',()=>{assert.equal(finish(newState()).complete,false);assert.equal(validPosition(0,-6,false),false);assert.equal(validPosition(0,-6,true),true);assert.equal(validPosition(2,-7,true),false);assert.equal(validPosition(-3.25,-1.9,true),false)});
test('save/load round trip with versioned local checkpoint',()=>{let v;const storage={setItem:(k,s)=>v=s,getItem:()=>v};const s=newState('hardcore',8);save(storage,s);assert.deepEqual(loadSave(storage),s);v='{"version":0}';assert.equal(loadSave(storage),null);assert.match(objective(s)[0],/keycard/)});


test('larger incident wing is inaccessible before clearance and exit requires forensic evidence',()=>{let s=newState();assert.equal(validPosition(0,-20,false),false);assert.equal(validPosition(0,-20,true),true);assert.equal(validPosition(0,-25.3,true),false);s={...s,unlocked:true,card:true};assert.equal(missionStep(s),2);assert.equal(verifyRelay(s,'192.0.2.14').state.relayVerified,false);s=verifyRelay(s,'192.0.2.91').state;assert.equal(s.relayVerified,true);assert.equal(missionStep(s),3);assert.ok(finish(s).complete)});
test('waypoint follows progress, corridor routing and updated extraction location',async()=>{const{waypoint,LOCATIONS}=await import('../protocol-zero/collision.js');let s=newState();assert.equal(waypoint(s,{x:0,z:3.75,yaw:0}).key,'card');s.card=true;assert.equal(waypoint(s,{x:0,z:0,yaw:0}).key,'terminal');s.unlocked=true;assert.equal(waypoint(s,{x:0,z:-8,yaw:0}).label,'Sector 02 entrance');assert.equal(waypoint(s,{x:0,z:-15,yaw:0}).key,'relay');s.relayVerified=true;assert.equal(waypoint(s,{x:0,z:-24,yaw:0}).z,LOCATIONS.exit.z)});
test('legacy checkpoint can resume with new incident objective',()=>{let legacy=newState();delete legacy.relayVerified;legacy.card=true;legacy.unlocked=true;const s=loadSave({getItem:()=>JSON.stringify(legacy)});assert.equal(s.relayVerified,false);assert.equal(missionStep(s),2)});

import {STAGES,ENDS,stageOf,stageLocations,stageSpawn,stageStep,stageObjective,collectDossier,validateChallenge,challengeFor,advanceCampaign,canAdvance,startStage,rankFor,campaignPositionValid,shiftText} from '../protocol-zero/campaign.js';
import {createCampaignScene} from '../protocol-zero/campaign-scenes.js';
import {challengeMarkup} from '../protocol-zero/challenge-ui.js';
import * as THREE from 'three';

const correctPayload=s=>({
  2:{message:'B',indicators:['domain','urgency','credentials']},
  3:{host:'192.0.2.52'},
  4:{file:'E-17'},
  5:{phrase:challengeFor(s)?.plain},
  6:{patches:['parameter','server','encode']},
  7:{sequence:['isolate','preserve','recover','verify']},
  8:{proofs:['auth','hash'],decision:'isolate'}
}[s.stage]);
test('all eight missions have sequential, gated completion and a final ending',()=>{
 let s=newState('story',88);
 assert.equal(STAGES.length,8);assert.equal(s.stage,1);assert.equal(advanceCampaign(s).advanced,false);
 s={...s,card:true};s=runCommand(s,'cd .maintenance').state;s=runCommand(s,'cat access.txt').state;s=runCommand(s,'unlock '+seedCode(s.seed)).state;s=verifyRelay(s,'192.0.2.91').state;
 assert.equal(canAdvance(s),true);s=advanceCampaign(s).state;assert.equal(s.stage,2);assert.deepEqual(s.completedMissions,[1]);
 for(let stage=2;stage<=8;stage++){
  assert.equal(s.stage,stage);assert.equal(stageOf(s).id,stage);assert.equal(stageStep(s),0);assert.equal(canAdvance(s),false);
  assert.equal(validateChallenge(s,correctPayload(s)).ok,false);
  s=collectDossier(s);assert.equal(stageStep(s),1);assert.equal(validateChallenge(s,{}).ok,false);
  const correct=validateChallenge(s,correctPayload(s));assert.equal(correct.ok,true,stageOf(s).title);s=correct.state;assert.equal(stageStep(s),2);
  assert.equal(canAdvance(s),true);const next=advanceCampaign({...s,elapsed:s.elapsed+10});
  assert.equal(next.advanced,true);assert.equal(next.finished,stage===8);s=next.state;
 }
 assert.equal(s.complete,true);assert.deepEqual(s.completedMissions,[1,2,3,4,5,6,7,8]);assert.equal(s.missionStats.length,8);assert.equal(s.decision,'isolate');assert.ok(ENDS[s.decision]);assert.ok(rankFor(s));assert.equal(advanceCampaign(s).advanced,false);
});
test('each distinct cybersecurity challenge rejects incorrect variants and accepts the supported answer',()=>{
 const wrong={2:{message:'A',indicators:['domain','urgency','credentials']},3:{host:'192.0.2.31'},4:{file:'E-42'},5:{phrase:'WRONG'},6:{patches:['browser','disable']},7:{sequence:['preserve','isolate','recover','verify']},8:{proofs:['rumor','claim'],decision:'shutdown'}};
 for(let i=2;i<=8;i++){
  let s=collectDossier(startStage(newState('story',122),i));
  assert.equal(validateChallenge(s,wrong[i]).ok,false,STAGES[i-1].title);assert.equal(validateChallenge(s,correctPayload(s)).ok,true);
  assert.ok(challengeMarkup(s).includes('challengeForm'));assert.ok(stageObjective(s)[1].length>10);
 }
});
test('cipher seed varies the puzzle and reverse decoding is correct',()=>{
 const encountered=new Set();for(let seed=1;seed<25;seed++){const c=challengeFor({...newState('training',seed),stage:5});encountered.add(c.encoded);assert.equal(shiftText(c.encoded,-c.shift),c.plain)}assert.ok(encountered.size>2);
});
test('final authority permits each of the three narrative endings, only after evidence proof',()=>{
 for(const decision of Object.keys(ENDS)){
  const s=collectDossier(startStage(newState('training',1),8,true));
  const r=validateChallenge(s,{proofs:['auth','hash'],decision});assert.equal(r.ok,true);assert.equal(r.state.decision,decision);const end=advanceCampaign(r.state);assert.equal(end.finished,true);assert.equal(end.state.complete,true);
 }
});
test('legacy completed vertical slice resumes in mission two; local checkpoint round-trips new campaign state',()=>{
 const legacy={...newState(),card:true,unlocked:true,relayVerified:true,complete:true};delete legacy.stage;
 const s=loadSave({getItem:()=>JSON.stringify(legacy)});assert.equal(s.stage,2);assert.equal(s.complete,false);assert.deepEqual(s.completedMissions,[1]);
 let store;const storage={getItem:()=>store,setItem:(k,v)=>store=v};const current=collectDossier(startStage(newState(),4));save(storage,current);assert.deepEqual(loadSave(storage),current);
});
test('practice mode completes only the selected sector, leaves campaign progression isolated',()=>{
 let s=collectDossier(startStage(newState('training',2),3,true));s=validateChallenge(s,correctPayload(s)).state;const r=advanceCampaign(s);assert.equal(r.finished,true);assert.equal(r.state.stage,3);assert.deepEqual(r.state.completedMissions,[3]);assert.equal(r.state.practice,true);
});
test('countdown expiration blocks progression, untimed practice remains active',()=>{
 let s=collectDossier(startStage(newState('hardcore',1),2));s=validateChallenge(s,correctPayload(s)).state;s=tick({...s,seconds:.1},2);assert.ok(s.failed);assert.equal(advanceCampaign(s).advanced,false);
 let train=startStage(newState('training',1),2,true);train=tick(train,5000);assert.equal(train.failed,false);
});
test('every sector has a walkable path from spawn to all three interaction points',()=>{
 const stride=.4;
 for(let stage=2;stage<=8;stage++){
  const loc=stageLocations(stage),spawn=stageSpawn(stage),queue=[[0,Math.round(spawn.z/stride)]],seen=new Set([queue[0].join(',')]),reachable=new Set();
  assert.ok(campaignPositionValid(stage,spawn.x,spawn.z));
  for(let i=0;i<queue.length;i++){
   const [ix,iz]=queue[i],x=ix*stride,z=iz*stride;
   for(const [key,p] of Object.entries(loc))if(Math.hypot(x-p.x,z-p.z)<1.8)reachable.add(key);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=ix+dx,nz=iz+dz,k=nx+','+nz;if(!seen.has(k)&&campaignPositionValid(stage,nx*stride,nz*stride)){seen.add(k);queue.push([nx,nz]);}}
  }
  assert.deepEqual([...reachable].sort(),['clue','console','exit'],STAGES[stage-1].title);
 }
});
test('all seven additional Three.js scenes construct, accept a render-state update and dispose resources',()=>{
 const original=globalThis.document;
 // Canvas stand-in exercises asset and geometry creation without claiming a WebGL/GPU render.
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})};
 const keys=['floor','metal','panel','dark','rubber','steel','bronze','yellow','cyan','cold','red','amber','green','glass'];
 const materials=Object.fromEntries(keys.map(k=>[k,new THREE.MeshStandardMaterial({color:0x667777})]));
 const geoms={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,12)};
 const entity=new THREE.Group();entity.add(new THREE.Mesh(geoms.box,materials.dark));
 try{
  for(let stage=2;stage<=8;stage++){
   const view=createCampaignScene(stage,{materials,geoms,environment:null,entity});let meshes=0;view.scene.traverse(m=>{if(m.isMesh)meshes++});assert.ok(meshes>9,STAGES[stage-1].title);
   const s=startStage(newState(),stage),cam={...stageSpawn(stage),y:1.64};view.update(cam,[0,0,-1],s,{shadows:false,shadow:512,dust:80},1,{reducedMotion:true});
   view.update(cam,[0,0,-1],{...s,clueRead:true,challengeSolved:true,flash:true,silhouette:true},{shadows:true,shadow:1024,dust:250},10,{reducedMotion:false});view.dispose();assert.equal(view.scene.children.length,0);
  }
 }finally{for(const m of Object.values(materials))m.dispose();for(const g of Object.values(geoms))g.dispose();globalThis.document=original;}
});

import {INTRO,STORY_BEATS,controlVector,markerPosition} from '../protocol-zero/experience.js';
import {guideRoute,waypoint} from '../protocol-zero/collision.js';
import {createAtmosphere,createViewModel} from '../protocol-zero/cinematic.js';
test('first-person controls use camera-relative normalized movement',()=>{
 assert.deepEqual(controlVector(new Set(['KeyW']),0),{x:0,z:-1,forward:1,side:0});
 const diagonal=controlVector(new Set(['KeyW','KeyD']),0);assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-8);
 const turn=controlVector(new Set(['KeyW']),Math.PI/2);assert.ok(turn.x>.99&&Math.abs(turn.z)<1e-8);
});
test('world marker projects ahead, hides behind the player, and follows yaw',()=>{
 const cam={x:0,y:1.6,z:0,yaw:0,pitch:0};
 assert.deepEqual(markerPosition(cam,{x:0,y:1.6,z:-5}),{x:50,y:50});
 assert.equal(markerPosition(cam,{x:0,y:1.6,z:5}),null);
 const left=markerPosition(cam,{x:-1,y:1.6,z:-5});assert.ok(left.x<50);
 assert.ok(Math.abs(markerPosition({...cam,yaw:Math.PI/2},{x:5,y:1.6,z:0}).x-50)<1e-8);
});
test('navigation guidance returns walkable routes for every mission',()=>{
 for(let stage=1;stage<=8;stage++){
  const s=startStage(newState(),stage),cam={...stageSpawn(stage),y:1.64},wp=waypoint(s,cam),route=guideRoute(s,cam,wp);
  assert.ok(route.length,STAGES[stage-1].title);
  assert.ok(route.every(p=>validPosition(p.x,p.z,s.unlocked,stage)));
  const end=route.at(-1);assert.ok(Math.hypot(end.x-wp.x,end.z-wp.z)<2.1);
 }
});
test('cinematic story covers all eight missions and equipment/atmosphere update on CPU',()=>{
 assert.equal(INTRO.length,5);assert.equal(STORY_BEATS.length,8);
 const scene=new THREE.Scene(),fx=createAtmosphere(scene,[[5,3.35,6,-6]]);
 fx.update(100,{bloom:true},{reducedMotion:false,reducedFlashing:false});
 assert.ok(scene.children.length);fx.dispose();assert.equal(scene.children.length,0);
 const vm=createViewModel();vm.update({pitch:.3},{flash:true,moving:2},{reducedMotion:false},100,1.7);
 assert.ok(vm.root.children.length>10);assert.equal(vm.camera.aspect,1.7);
 vm.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
});

import {walkPlan,walkStep,goal,nextCommand} from '../protocol-zero/coach.js';
test('guided walking reaches every required station in order without crossing walls',()=>{
 for(let stage=1;stage<=8;stage++){
 const s=startStage(newState(),stage),cam={...stageSpawn(stage),y:1.64};
 for(const flag of stage===1?['card','unlocked','relayVerified','complete']:['clueRead','challengeSolved','complete']){
 const plan=walkPlan(s,cam);let result;
 for(let i=0;i<1500;i++){result=walkStep(s,cam,plan,1/60);assert.ok(validPosition(cam.x,cam.z,s.unlocked,s.stage));if(result!=='walking')break}
 assert.equal(result,'ready',stage+' '+goal(s).label+' '+JSON.stringify(cam));s[flag]=true;
 }
 }
});
test('guided terminal takes four actions and respects the physical card',()=>{
 let s=newState();assert.equal(nextCommand(s)[1],'');s.card=true;
 for(let i=0;i<4;i++){const cmd=nextCommand(s)[1];s=runCommand(s,cmd).state;if(cmd==='ls -a')s.listed=true}
 assert.ok(s.unlocked);
});

import {coachTip} from '../protocol-zero/coach.js';
test('English objective, terminal and puzzle coaching is available for every mission',()=>{
 let s=newState();assert.match(nextCommand(s)[0],/First collect/);s.card=true;
 for(let i=0;i<4;i++){const [hint,cmd]=nextCommand(s);assert.match(hint,/^(Show|Open|Read|Token)/);s=runCommand(s,cmd).state;if(cmd==='ls -a')s.listed=true}
 assert.match(nextCommand(s)[0],/Door unlocked/);
 for(let stage=1;stage<=8;stage++){const m=startStage(newState(),stage);assert.match(coachTip(m),/^(Select|Look|Match|Set|First)/);assert.match(goal(m).action,/^(Collect|Read|Open|Inspect)/)}
});
