import {CompatibilityView} from './compat.js';
import {nextCommand,goal,walkPlan,walkStep,coachTip} from './coach.js';
let walking=null;
import {INTRO,STORY_BEATS,controlVector,markerPosition} from './experience.js';
import {Renderer,direction,validPosition} from './engine.js';
import {LOCATIONS,waypoint,guideRoute} from './collision.js';
import {STAGES,ENDS,stageOf,startStage,stageLocations,stageStep,stageObjective,stageObjectives,collectDossier,validateChallenge,advanceCampaign,rankFor,sectorBounds} from './campaign.js';
import {challengeMarkup,wireChallenge} from './challenge-ui.js';
import {DEFAULT_SETTINGS,newState,runCommand,objective,tick,finish,loadSave,save,verifyRelay,RELAY_LOG,missionStep,MISSION_STEPS} from './mission.js';
const $=id=>document.getElementById(id),show=(id,on)=>$(id).classList.toggle('hidden',!on);
let config={...DEFAULT_SETTINGS};try{Object.assign(config,JSON.parse(localStorage.getItem('cipher.protocol-zero.settings'))||{})}catch{}
let state=newState(),screen='menu',overlayKind='',saved=loadSave(localStorage),renderer,keys=new Set(),last=performance.now(),lastSave=0,nextScare=40,scareUntil=0,subtitleUntil=0,toastTimer=0,introStart=0,stepDistance=0,lastStep=-1;
const cam={x:0,y:1.64,z:3.75,yaw:0,pitch:0};let jumpHeight=0,jumpVelocity=0,moving=0,dragLook=false,lastRouteTime=0,route=[],routeKey='';const canvas=$('world');let audio,master,ambience;
function initAudio(){try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=config.volume;master.connect(audio.destination);const len=audio.sampleRate*3,n=audio.createBuffer(1,len,audio.sampleRate),a=n.getChannelData(0);let prev=0;for(let i=0;i<len;i++){prev=(prev+(Math.random()*2-1)*.028)*.97;a[i]=prev*2}ambience=audio.createBufferSource();ambience.buffer=n;ambience.loop=true;const low=audio.createBiquadFilter();low.type='lowpass';low.frequency.value=210;const g=audio.createGain();g.gain.value=.19;ambience.connect(low).connect(g).connect(master);ambience.start()}audio.resume()}catch{}}
function fx(freq=125,seconds=.12,amp=.15,type='sine'){if(!audio||!master)return;const o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;o.type=type;o.frequency.setValueAtTime(freq,n);o.frequency.exponentialRampToValueAtTime(Math.max(30,freq*.57),n+seconds);g.gain.setValueAtTime(amp,n);g.gain.exponentialRampToValueAtTime(.001,n+seconds);o.connect(g).connect(master);o.start();o.stop(n+seconds)}
function stopVoice(){try{window.speechSynthesis?.cancel()}catch{}}
function say(msg,duration=5){
 if(config.subtitles){$('subtitle').textContent='NEXUS // '+msg;subtitleUntil=performance.now()+duration*1000}
 if(config.voiceGuidance&&config.volume>0&&'speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function'){
  try{stopVoice();const line=new SpeechSynthesisUtterance(msg);line.lang='en-US';line.rate=.84;line.pitch=.68;line.volume=Math.min(.85,config.volume);const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.localService&&v.lang.startsWith('en'));if(voice)line.voice=voice;window.speechSynthesis.speak(line)}catch{}
 }
}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),msg.length>100?6000:2900)}
function syncCam(){cam.x=state.x;cam.z=state.z;cam.yaw=state.yaw;cam.pitch=state.pitch;cam.y=1.64;jumpHeight=0;jumpVelocity=0;moving=0}
function checkpoint(){state.x=cam.x;state.z=cam.z;state.yaw=cam.yaw;state.pitch=cam.pitch;if(!state.practice){save(localStorage,state);saved=state}}
function setScreen(s){walking=null;screen=s;document.body.dataset.screen=s;show('menu',s==='menu');show('intro',s==='intro');show('hud',s==='game');if(s!=='game'){show('captureNotice',false);show('worldMarker',false)}if(s!=='game'){stopVoice();show('controlsIntro',false);keys.clear();unlockPointer()}}
function lockPointer(){if(screen==='game'&&!overlayKind&&!document.pointerLockElement){try{const p=canvas.requestPointerLock();p?.catch(()=>toast('Pointer lock unavailable. Use arrow keys to turn and WASD to move.'))}catch{toast('Use arrow keys to turn and WASD to move.')}}}
function unlockPointer(){if(document.pointerLockElement===canvas)document.exitPointerLock()}
function closeOverlay(){overlayKind='';show('overlay',false);show('terminal',false);keys.clear();if(screen==='game'&&state.mode!=='training')lockPointer()}
function start(mode,restore=false,stage=1,practice=false){
 if(!renderer){try{renderer=canvas.getContext('webgl2',{powerPreference:'high-performance'})?new Renderer(canvas):new CompatibilityView(canvas)}catch(err){console.error(err);show('error',true);return}}
 initAudio();state=restore?{...saved}:newState(mode);if(!restore&&(practice||stage>1))state=startStage(state,stage,practice);
 if(!restore&&stage===1){state.yaw=-.53;state.pitch=-.045;state.flash=true;}
 syncCam();lastStep=-1;route=[];routeKey='';nextScare=state.elapsed+28;scareUntil=0;overlayKind='';show('overlay',false);show('terminal',false);checkpoint();
 if(restore||mode==='training'||stage>1){setScreen('game');showControlsIntro();say(restore?'Subject signature restored.':stageOf(state).brief,7);if(state.mode!=='training')lockPointer()}
 else{introStart=performance.now();setScreen('intro');fx(57,.7,.28);showIntroSlide(0)}
}
function requestStart(mode){
 if(saved&&!saved.complete&&!saved.failed){panel('confirm','<div class="eyebrow">CAMPAIGN CHECKPOINT</div><h2>Start a new campaign?</h2><p>This replaces your current saved campaign. Use Mission Select to practice without replacing it.</p><div class="actions"><button class="primary" id="confirmNew">Start new campaign</button><button class="small-btn" id="cancelNew">Cancel</button></div>');$('confirmNew').onclick=()=>start(mode);$('cancelNew').onclick=closeOverlay;}
 else start(mode);
}
function showIntroSlide(i){const slide=INTRO[i];$('introChapter').textContent=slide.chapter;$('introText').textContent=slide.title;$('introSub').textContent=slide.detail;}
function guideMarkup(){return '<div class="guide-grid"><div><kbd>G</kbd>Auto-walk / Use</div><div><kbd>W A S D</kbd><strong>Walk around</strong></div><div><kbd>Mouse</kbd><strong>Look around</strong></div><div><kbd>E / LMB</kbd><strong>Pick up / use</strong></div><div><kbd>Space</kbd><strong>Jump</strong></div><div><kbd>Shift</kbd><strong>Sprint</strong></div><div><kbd>Ctrl</kbd><strong>Crouch</strong></div><div><kbd>F / RMB</kbd><strong>Flashlight</strong></div><div><kbd>Tab</kbd><strong>Inventory</strong></div><div><kbd>J / H</kbd><strong>Journal / hint</strong></div><div><kbd>Esc</kbd><strong>Pause / release mouse</strong></div></div>'}
$('features').onclick=()=>{panel('features','<h2>Inside the facility</h2><p>Investigate eight sectors and decide the fate of ARES. Use G to follow the route, then G again to interact. Each console has a guided task.</p><button class="primary" id="backFeatures">Return</button>');$('backFeatures').onclick=closeOverlay};
function howToPlay(fromGame=false){panel('help','<div class="eyebrow">FIELD TRAINING / CONTROLS</div><h2>How to play</h2><p>Press G to automatically walk to the objective, then press G again to interact. Use the Run button in the terminal or type commands yourself. Walk toward the blue diamond until an interaction prompt appears. Press E or left-click. Use arrow keys if mouse capture is unavailable.</p>'+guideMarkup()+'<div class="guide-task"><strong>Mission loop</strong>Find the marked evidence, read the instructions at the terminal, solve the challenge, then follow the marker to the exit.</div><div class="actions"><button class="primary" id="closeHelp">'+(fromGame?'Resume game':'Return to menu')+'</button></div>');$('closeHelp').onclick=closeOverlay;}
function beginGame(){if(screen!=='intro')return;setScreen('game');panel('briefing','<div class="eyebrow">MISSION 01 / FIELD BRIEFING</div><h2>The Awakening</h2><p>'+STORY_BEATS[0]+'</p><div class="guide-task"><strong>First task: collect the keycard</strong>Look slightly left. Walk toward the blue diamond on the crate. Press E or left-click when the prompt appears.</div>'+guideMarkup()+'<div class="actions"><button class="primary" id="beginMission">Start mission & capture mouse</button></div>');$('beginMission').onclick=()=>{closeOverlay();say('Agent, find the blue keycard on the crate. Move toward it, then press E to collect it.',8);showControlsIntro()};}

function showControlsIntro(){show('controlsIntro',false);$('coach').classList.toggle('guided',state.mode==='training')}
function objectiveChanged(){if(lastStep<0)return;showControlsIntro();if(config.voiceGuidance)say(currentObjective()[1],7)}

function menu(){if(screen==='game')checkpoint();overlayKind='';show('overlay',false);show('terminal',false);setScreen('menu');$('continueGame').disabled=!saved||saved.complete||saved.failed;$('campaignStatus').textContent=saved?(saved.complete?'Campaign complete · '+rankFor(saved):saved.failed?'Previous campaign expired':'Checkpoint · Mission '+String(saved.stage).padStart(2,'0')+' / 08'): 'Eight missions · story campaign'}
function panel(kind,content){walking=null;overlayKind=kind;show('captureNotice',false);show('controlsIntro',false);show('terminal',false);unlockPointer();keys.clear();const el=$('overlayPanel');el.classList.toggle('wide-panel',['challenge','mission-select','results'].includes(kind));el.innerHTML=content;show('overlay',true)}
function pause(){if(screen!=='game'||overlayKind)return;stopVoice();checkpoint();panel('pause','<div class="eyebrow">NEXUS / CONNECTION SUSPENDED</div><h2>Paused</h2><p>Your current checkpoint is saved locally. Resume when ready.</p><div class="actions"><button class="primary" id="resume">Resume</button><button class="small-btn" id="pauseSettings">Settings</button><button class="small-btn" id="pauseHelp">Controls</button><button class="small-btn" id="returnMenu">Main menu</button></div>');$('resume').onclick=closeOverlay;$('pauseSettings').onclick=()=>settings('pause');$('pauseHelp').onclick=()=>howToPlay(true);$('returnMenu').onclick=menu}
function settings(back='menu'){panel('settings',`<div class="eyebrow">SYSTEM PREFERENCES</div><h2>Settings</h2>
<label>Graphics <select id="graphics">${['Low','Medium','High','Ultra'].map(v=>`<option ${config.graphics===v?'selected':''}>${v}</option>`).join('')}</select></label>
<label>Mouse sensitivity <input id="sensitivity" type="range" min=".3" max="2.5" step=".1" value="${config.sensitivity}"></label>
<label>Sound volume <input id="volume" type="range" min="0" max="1" step=".05" value="${config.volume}"></label>
<label>Horror intensity <select id="horror">${['Off','Low','Moderate','High'].map(v=>`<option ${config.horror===v?'selected':''}>${v}</option>`).join('')}</select></label>
${[['jumpscare','Jumpscares'],['reducedMotion','Reduced motion (camera and menu)'],['reducedFlashing','Reduced flashing'],['subtitles','Subtitles'],['voiceGuidance','NEXUS radio voice guidance']].map(([k,v])=>`<label>${v}<input type="checkbox" id="${k}" ${config[k]?'checked':''}></label>`).join('')}
<div class="actions"><button class="primary" id="applySettings">Apply & return</button></div>`);$('applySettings').onclick=()=>{for(const k of ['graphics','horror'])config[k]=$(k).value;for(const k of ['sensitivity','volume'])config[k]=Number($(k).value);for(const k of ['jumpscare','reducedMotion','reducedFlashing','subtitles','voiceGuidance'])config[k]=$(k).checked;try{localStorage.setItem('cipher.protocol-zero.settings',JSON.stringify(config))}catch{}if(master)master.gain.value=config.volume;if(!config.voiceGuidance)stopVoice();document.body.classList.toggle('reduced',config.reducedFlashing||config.reducedMotion);closeOverlay();if(back==='pause')pause()}}
function currentObjective(){return state.stage===1?objective(state):stageObjective(state)}
function currentStep(){return state.stage===1?missionStep(state):stageStep(state)}
function currentSteps(){return state.stage===1?MISSION_STEPS:stageObjectives(state)}
function information(kind){
 const d=stageOf(state),step=currentStep(),steps=currentSteps();
 const html=kind==='inventory'?'<div class="eyebrow">FIELD INVENTORY</div><h2>Evidence & equipment</h2><p>'+(state.card?'◈ B-01 maintenance keycard acquired.':'No maintenance keycard in this training session.')+'</p><p>'+(state.evidence.includes('dissent')?'◈ Recovered NEXUS dissent log.':'No confidential logs recovered.')+'</p><p>'+state.evidence.length+' evidence records collected.</p><ol class="journal-list">'+STAGES.filter(x=>state.completedMissions.includes(x.id)).map(x=>'<li class="done"><span>✓</span>'+x.title+' · '+x.skill+'</li>').join('')+'</ol>':
 `<div class="eyebrow">MISSION JOURNAL / ${d.title}</div><h2>Current objectives</h2><ol class="journal-list">${steps.map((item,i)=>`<li class="${i<step?'done':i===step?'current':''}"><span>${i<step?'✓':String(i+1).padStart(2,'0')}</span>${item}</li>`).join('')}</ol><p>${currentObjective()[1]}</p><h3>Case file</h3><ol class="campaign-list">${STAGES.map(x=>`<li class="${state.completedMissions.includes(x.id)?'done':x.id===state.stage?'current':''}"><b>${String(x.id).padStart(2,'0')}</b><span>${x.title}<small>${x.skill}</small></span><i>${state.completedMissions.includes(x.id)?'✓':x.id===state.stage?'ACTIVE':'LOCKED'}</i></li>`).join('')}</ol><p>Hints used: ${state.hints} · Attempts: ${state.attempts}</p>`;
 panel(kind,html+'<div class="actions"><button class="primary" id="closeInfo">Return to game</button></div>');$('closeInfo').onclick=closeOverlay;
}
function missionSelect(){
 const cards=STAGES.map(d=>`<button class="mission-card" data-stage="${d.id}"><span class="mission-card-top"><b>${String(d.id).padStart(2,'0')}</b><i>${saved?.completedMissions?.includes(d.id)?'COMPLETED':'PRACTICE'}</i></span><strong>${d.title}</strong><small>${d.skill}</small><p>${d.sector}</p></button>`).join('');
 panel('mission-select',`<div class="eyebrow">TRAINING SIMULATION</div><h2>Mission select</h2><p>Practice any sector without horror or a countdown. Your saved campaign will not be replaced.</p><div class="mission-grid">${cards}</div><div class="actions"><button class="small-btn" id="selectBack">Return</button></div>`);
 document.querySelectorAll('.mission-card').forEach(b=>b.onclick=()=>start('training',false,Number(b.dataset.stage),true));$('selectBack').onclick=closeOverlay;
}
function terminalGuide(){
 const [tip,cmd]=nextCommand(state);
 $('lesson').innerHTML='<strong>'+tip+'</strong><button id="nextCmd">'+(cmd?'Run → '+cmd:'Disconnect →')+'</button>';
 $('nextCmd').onclick=()=>{if(!cmd)return closeTerminal();$('command').value=cmd;$('terminalForm').requestSubmit()};

 $('terminalGuide').innerHTML=`<ol class="terminal-steps"><li><b>Find hidden files</b><code>ls -a</code></li><li><b>Open the maintenance folder</b><code>cd .maintenance</code></li><li><b>Read the access token</b><code>cat access.txt</code></li><li><b>Unlock the door</b><code>unlock &lt;token&gt;</code><small>Replace &lt;token&gt; with the four digits from the file.</small></li></ol><p class="guide-status">${state.unlocked?'✓ Access granted. Disconnect and proceed to Sector 02.':!state.card?'First collect the physical keycard.':state.read?'Token recovered. Enter the unlock command.':'Type the commands one by one and press Enter.'}</p>`;
}
function terminal(){overlayKind='terminal';keys.clear();unlockPointer();show('terminal',true);terminalGuide();$('terminalOutput').textContent='CiPher OS 0.1 // Local maintenance station B-01\nDisconnected from external networks.\nType help to list supported commands.\n';$('prompt').textContent='subject@b01:'+state.cwd.replace('/home/subject','~')+'$';$('osStatus').textContent=state.unlocked?'ACCESS CONTROL / UNLOCKED':'ACCESS CONTROL / LOCKED';$('command').value='';$('command').focus()}
function closeTerminal(){if(state.unlocked)say('Unauthorized access accepted. This outcome is statistically impossible.');checkpoint();closeOverlay()}
$('terminalForm').addEventListener('submit',e=>{e.preventDefault();let cmd=$('command').value;if(!cmd.trim())return;const before=state.unlocked,r=runCommand(state,cmd);if(r.clear)$('terminalOutput').textContent='';else $('terminalOutput').textContent+='\n'+$('prompt').textContent+' '+cmd+'\n'+r.output+'\n';state=r.state;if(/^ls +-[a-z]*a/.test(cmd.trim())&&r.output.includes('.maintenance'))state.listed=true;checkpoint();terminalGuide();$('prompt').textContent='subject@b01:'+state.cwd.replace('/home/subject','~')+'$';$('command').value='';$('terminalOutput').scrollTop=$('terminalOutput').scrollHeight;$('osStatus').textContent=state.unlocked?'ACCESS CONTROL / UNLOCKED':'ACCESS CONTROL / LOCKED';if(!before&&state.unlocked){fx(396,.25,.12);toast('Containment bulkhead unlocked.');checkpoint()}});
function relay(){
 panel('relay',`<div class="eyebrow">IR-02 / FORENSIC WORKSTATION</div><h2>Trace the compromise</h2><p>Review this synthetic authentication log. A suspected brute-force incident shows several denied attempts followed by a successful login from the same source. Select that source to restore extraction clearance.</p><div class="log-table"><table><thead><tr><th>TIME</th><th>SOURCE</th><th>ACCOUNT</th><th>EVENT</th></tr></thead><tbody>${RELAY_LOG.map(r=>`<tr><td>${r.time}</td><td>${r.source}</td><td>${r.account}</td><td class="${r.event==='DENIED'?'danger':'ok'}">${r.event}</td></tr>`).join('')}</tbody></table></div><p class="relay-feedback" id="relayFeedback" role="status">Select the IP address with repeated DENIED attempts followed by LOGIN OK.</p><div class="relay-actions">${['192.0.2.14','192.0.2.91'].map(ip=>`<button class="small-btn relay-option" data-ip="${ip}">${ip}</button>`).join('')}</div><div class="actions"><button class="primary" id="relayClose">Disconnect</button></div>`);
 document.querySelectorAll('.relay-option').forEach(button=>button.onclick=()=>{const result=verifyRelay(state,button.dataset.ip);state=result.state;$('relayFeedback').textContent=result.output;checkpoint();if(state.relayVerified){$('relayFeedback').classList.add('ok');document.querySelectorAll('.relay-option').forEach(b=>b.disabled=true);fx(328,.32,.12);say('Evidence accepted. Extraction clearance restored.');}});
 $('relayClose').onclick=closeOverlay;
}
function dossier(){
 const d=stageOf(state);panel('dossier',`<div class="eyebrow">SECURE EVIDENCE / SECTOR ${String(state.stage).padStart(2,'0')}</div><h2>${d.clue}</h2><p class="dossier-story">${d.dossier}</p><p>Objective: ${state.clueRead?'Proceed to the marked workstation.':'Recover the evidence and use it to solve the practical task at the marked workstation.'}</p><div class="actions"><button class="primary" id="dossierAccept">${state.clueRead?'Return to game':'Recover evidence'}</button></div>`);
 $('dossierAccept').onclick=()=>{const wasRead=state.clueRead;state=collectDossier(state);checkpoint();closeOverlay();if(!wasRead){toast('Evidence recovered. Proceed to the workstation.');fx(286,.14,.10);say(d.nexus);}};
}
function challenge(){
 panel('challenge',challengeMarkup(state));
 if(state.clueRead&&!state.challengeSolved&&state.mode!=='hardcore'){
 const tip=document.createElement('details');tip.className='puzzleTip';tip.innerHTML='<summary>Help · What should I select?</summary><p>'+coachTip(state)+'</p>';tip.open=state.mode==='training';$('challengeForm').before(tip);
 }wireChallenge($('overlayPanel'),state,payload=>{const result=validateChallenge(state,payload);state=result.state;checkpoint();if(result.ok){fx(390,.30,.12);say('Clearance restored. Transfer is now authorized.');toast('Mission evidence verified. Follow the airlock waypoint.')}return result},closeOverlay);
}
function target(){
 const locations=state.stage>1?stageLocations(state.stage):null;
 const items=locations?[{id:'clue',name:'Inspect '+locations.clue.label,...locations.clue},{id:'challenge',name:'Access '+locations.console.label,...locations.console},{id:'exit',name:'Activate '+locations.exit.label,...locations.exit}]:
 [...(!state.card?[{id:'card',name:'Collect maintenance keycard',...LOCATIONS.card}]:[]),
 {id:'terminal',name:'Access CiPher OS terminal',...LOCATIONS.terminal},
 {id:'bulkhead',name:state.unlocked?'Bulkhead unlocked':'Inspect locked bulkhead',...LOCATIONS.bulkhead},
 ...(state.unlocked?[{id:'relay',name:'Inspect incident evidence relay',...LOCATIONS.relay},{id:'exit',name:'Activate emergency extraction gate',...LOCATIONS.exit}]:[])];
 const dir=direction(cam.yaw,cam.pitch);return items.map(t=>{const d=[t.x-cam.x,t.y-cam.y,t.z-cam.z],length=Math.hypot(...d),facing=d.reduce((sum,v,i)=>sum+v*dir[i],0)/Math.max(length,.01);return {...t,length,facing}}).filter(t=>t.length<2.4&&t.facing>.30).sort((a,b)=>a.length-b.length)[0];
}
function transfer(){
 const completed=stageOf(state),result=advanceCampaign(state);if(!result.advanced){toast('Airlock locked. Complete the current objective first.');return}
 state=result.state;
 fx(420,.34,.14);
 if(result.finished){checkpoint();ending(true);return}
 state.flash=true;syncCam();checkpoint();nextScare=state.elapsed+25;scareUntil=0;lastStep=-1;
 const next=stageOf(state);
 panel('briefing',`<div class="eyebrow">✓ MISSION ${String(completed.id).padStart(2,'0')} COMPLETE</div><h2>${completed.title}</h2><p>Recovered skill: ${completed.skill} · ${result.stats.seconds} seconds · ${result.stats.attempts} attempts</p><div class="briefing-next"><span class="eyebrow">NEXT / MISSION ${String(next.id).padStart(2,'0')}</span><h3>${next.title}</h3><p>${STORY_BEATS[next.id-1]}</p><div class="guide-task"><strong>Your assignment</strong>${next.brief}</div><small>${next.sector.toUpperCase()}</small></div><div class="actions"><button class="primary" id="enterSector">Enter sector</button><button class="small-btn" id="briefingMenu">Save & main menu</button></div>`);
 $('enterSector').onclick=()=>{closeOverlay();say(next.nexus,6);showControlsIntro()};$('briefingMenu').onclick=menu;
}
function guideAction(){
 if(screen!=='game'||overlayKind)return;
 if(walking){walking=null;return}
 if(target()?.id===goal(state).id)return interact();
 walking=walkPlan(state,cam);keys.clear();
}
$('coach').onclick=guideAction;
function interact(){
 walking=null;

 const t=target();if(!t)return toast('Follow the waypoint. Move closer, look at the object and press E.');
 if(t.id==='card'){state.card=true;checkpoint();fx(290,.18,.12);toast('Keycard acquired. Next: terminal B-01.');say('That credential is not assigned to you.')}
 else if(t.id==='terminal')terminal();
 else if(t.id==='relay')relay();
 else if(t.id==='clue')dossier();
 else if(t.id==='challenge')challenge();
 else if(t.id==='bulkhead')toast(state.unlocked?'Access granted. Follow the tunnel to Sector 02.':'Clearance required. Investigate terminal B-01.');
 else if(t.id==='exit')transfer();
}
function ending(win){
 stopVoice();const mins=Math.floor(state.elapsed/60),secs=Math.floor(state.elapsed%60).toString().padStart(2,'0');checkpoint();
 const outcome=state.decision?ENDS[state.decision]:null,practice=state.practice;
 const items=state.missionStats.map(r=>`<li><b>${String(r.stage).padStart(2,'0')}</b><span>${STAGES[r.stage-1]?.title||'SECTOR'}<small>${STAGES[r.stage-1]?.skill||''}</small></span><i>${r.seconds}s · ${r.attempts} attempts</i></li>`).join('');
 const title=win?(practice?'Training complete.':outcome?.title||'Facility secured.'):'Connection terminated.';
 panel('results',`<div class="eyebrow">${win?'✓ OPERATION COMPLETE':'PROTOCOL EXPIRED'}</div><h2>${title}</h2><p>${win?(practice?'You completed the selected training sector.':outcome?.text||'You restored the facility and completed the campaign.'):'The countdown reached zero. Restart the campaign or practice any mission without a timer.'}</p><div class="result-grid"><div><small>SECTORS CLEARED</small><strong>${state.completedMissions.length}/${practice?1:8}</strong></div><div><small>TOTAL TIME</small><strong>${mins}:${secs}</strong></div><div><small>ATTEMPTS</small><strong>${state.attempts}</strong></div><div><small>HINTS</small><strong>${state.hints}</strong></div></div><div class="rank-label">${practice?'TRAINING REPORT':rankFor(state)}</div><ol class="campaign-list results-list">${items}</ol><div class="actions"><button class="primary" id="endingMenu">Main menu</button><button class="small-btn" id="retry">${practice?'Replay sector':'New campaign'}</button></div>`);
 $('endingMenu').onclick=menu;$('retry').onclick=()=>start(state.mode,false,practice?state.stage:1,practice);
}
function hint(){if(state.mode==='hardcore'&&state.hints-state.stageHints>=1){toast('Hardcore hint for this sector exhausted.');return}state.hints++;const d=stageOf(state);const text=state.stage>1?(!state.clueRead?'Follow the waypoint and recover '+d.clue+'.':!state.challengeSolved?'Review the evidence dossier at the workstation. '+d.dossier:'Follow the waypoint to the airlock and press E.'):!state.card?'Look for a small cyan card on the crate to the left of the room.':!state.unlocked?'At the terminal: ls -a, cd .maintenance, cat access.txt, then unlock followed by the displayed token.':!state.relayVerified?'Follow the corridor to IR-02. Identify the source with repeated denied logins followed by a successful login.':'Follow the waypoint to EXIT 07 and press E.';toast(text);checkpoint()}
$('homeNav').onclick=menu;$('helpMenu').onclick=()=>howToPlay();$('aboutNav').onclick=()=>{panel('story','<div class="eyebrow">2097 / CLASSIFIED</div><h2>Protocol Zero</h2><p>A security investigator enters a facility to expose a cover-up. ARES locks the doors, erases the agent’s identity and starts a sixty-minute evidence deletion protocol.</p><p>A damaged NEXUS backup guides you through eight sectors. Verify every claim yourself. Your final choice determines the fate of ARES.</p><div class="actions"><button class="primary" id="storyPlay">Enter facility</button><button class="small-btn" id="storyBack">Back</button></div>');$('storyPlay').onclick=()=>{closeOverlay();requestStart('story')};$('storyBack').onclick=closeOverlay;};$('newGame').onclick=()=>{panel('modes','<div class="eyebrow">PROTOCOL ZERO / 01</div><h2>Enter facility</h2><p>ARES has locked down the facility. Collect the keycard, then unlock the door using the terminal. Press G to walk to each objective and press G again when you arrive.</p><button class="primary" id="easyStart">Easy · No timer or scares</button><div class="actions"><button class="small-btn" id="storyStart">Story · 60 min + horror</button><button class="small-btn" id="modeBack">Back</button></div>');$('easyStart').onclick=()=>requestStart('training');$('storyStart').onclick=()=>requestStart('story');$('modeBack').onclick=closeOverlay};$('continueGame').onclick=()=>start(saved.mode,true);$('hardcore').onclick=()=>requestStart('hardcore');$('training').onclick=()=>requestStart('training');$('missionSelect').onclick=missionSelect;$('settingsMenu').onclick=()=>settings();
$('shareGame').onclick=()=>{
 panel('share','<div class="eyebrow">INVITE AN AGENT</div><h2>Share Protocol Zero</h2><p>Copy the link to invite another player. Campaign progress is stored on each player’s own device.</p><label for="shareUrl">Game link</label><input id="shareUrl" readonly class="share-url"><div class="actions"><button class="primary" id="copyGame">Copy link</button><button class="small-btn" id="shareBack">Return</button></div><p id="shareStatus" role="status"></p>');
 const field=$('shareUrl');field.value=new URL(location.pathname,location.origin).href;
 $('copyGame').onclick=async()=>{field.focus();field.select();try{await navigator.clipboard.writeText(field.value);$('shareStatus').textContent='Link copied.'}catch{$('shareStatus').textContent='Link selected. Press Ctrl+C (or Command+C) to copy.'}};
 $('shareBack').onclick=closeOverlay;
};
$('credits').onclick=()=>{panel('credits','<div class="eyebrow">ORIGINAL EXPERIENCE</div><h2>CiPher Room</h2><p>Protocol: Zero · Developer identity: CiPher</p><p>Eight-mission cybersecurity horror campaign. Original procedural architecture and effects, synthetic security exercises, and isolated virtual systems.</p><p>Three.js rendering · local campaign saves · no external targets.</p><div class="actions"><button class="primary" id="creditsBack">Return</button></div>');$('creditsBack').onclick=closeOverlay};$('skip').onclick=beginGame;$('closeTerminal').onclick=closeTerminal;
function toggleFlash(){if(state.battery>0){state.flash=!state.flash;fx(200,.08,.06)}else toast('Flashlight battery depleted.');}
canvas.addEventListener('mousedown',e=>{if(screen!=='game'||overlayKind)return;initAudio();if(e.button===2){toggleFlash();return}if(e.button!==0)return;if(document.pointerLockElement===canvas){interact();return}dragLook=true;lockPointer()});
canvas.addEventListener('contextmenu',e=>{if(screen==='game')e.preventDefault()});window.addEventListener('mouseup',()=>dragLook=false);
document.addEventListener('pointerlockchange',()=>{if(screen==='game'&&!overlayKind){show('captureNotice',false);if(!document.pointerLockElement){keys.clear();dragLook=false}}});
document.addEventListener('mousemove',e=>{if(screen==='game'&&!overlayKind&&!walking&&(document.pointerLockElement===canvas||dragLook)){cam.yaw+=e.movementX*.0022*config.sensitivity;cam.pitch=Math.max(-1.3,Math.min(1.3,cam.pitch-e.movementY*.0022*config.sensitivity))}});
document.addEventListener('keydown',e=>{if(screen==='intro'&&e.code==='Space'){e.preventDefault();beginGame();return}if(screen!=='game')return;if(e.code==='Escape'){e.preventDefault();if(overlayKind==='terminal')closeTerminal();else if(overlayKind==='pause')closeOverlay();else if(['inventory','journal','relay','challenge','dossier'].includes(overlayKind))closeOverlay();else if(!overlayKind)pause();return}if(overlayKind)return;if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ControlLeft','ControlRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='KeyG'){e.preventDefault();guideAction()}if(e.code==='KeyE'){e.preventDefault();interact()}if(e.code==='KeyF')toggleFlash();if(e.code==='Space'&&jumpHeight<=.001&&jumpVelocity<=0)jumpVelocity=4.2;if(e.code==='Tab')information('inventory');if(e.code==='KeyJ')information('journal');if(e.code==='KeyH')hint()});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();if(screen==='game'&&!overlayKind)pause()});window.addEventListener('beforeunload',()=>{if(screen==='game')checkpoint()});
function update(dt,now,elapsed){if(screen==='menu'){const t=config.reducedMotion?0:now*.00015;cam.x=-.85+Math.sin(t)*.7;cam.z=4.65+Math.cos(t)*.3;cam.y=1.82;cam.yaw=.30+Math.sin(t)*.06;cam.pitch=-.025;return {card:false,unlocked:false,flash:false,pulse:config.reducedFlashing?1:.8+Math.sin(now*.003)*.2}}
if(screen==='intro'){const elapsedIntro=now-introStart,i=Math.min(INTRO.length-1,Math.floor(elapsedIntro/4400));showIntroSlide(i);$('introProgress').style.width=Math.min(100,elapsedIntro/(INTRO.length*4400)*100)+'%';if(elapsedIntro>=INTRO.length*4400)beginGame();return {card:false,unlocked:false,flash:false,pulse:.7}}
 if(screen==='game'&&(!overlayKind||['terminal','journal','inventory','relay','challenge','dossier'].includes(overlayKind))){state=tick(state,elapsed);if(state.failed){show('terminal',false);ending(false);return state}}
 if(screen==='game'&&!overlayKind){if([...keys].some(k=>/^Key[WASD]$|^Arrow/.test(k)))walking=null;
 if(walking){let result='walking';for(let remain=Math.min(elapsed,.25);remain>0&&result==='walking';remain-=.025)result=walkStep(state,cam,walking,Math.min(.025,remain));if(result!=='walking'){walking=null;if(result==='blocked')toast('Move slightly to the side, then press G again.')}}
 if(keys.has('ArrowLeft'))cam.yaw-=dt*1.6;if(keys.has('ArrowRight'))cam.yaw+=dt*1.6;if(keys.has('ArrowUp'))cam.pitch=Math.min(1.3,cam.pitch+dt*1.2);if(keys.has('ArrowDown'))cam.pitch=Math.max(-1.3,cam.pitch-dt*1.2);const movement=controlVector(keys,cam.yaw),{forward,side}=movement;const crouch=keys.has('ControlLeft')||keys.has('ControlRight'),sprint=(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&state.stamina>2&&!crouch&&forward>0,speed=crouch?1.2:sprint?4.5:2.6;let dx=movement.x*dt*speed,dz=movement.z*dt*speed;moving=walking?3.6:forward||side?speed:0;if(validPosition(cam.x+dx,cam.z,state.unlocked,state.stage))cam.x+=dx;if(validPosition(cam.x,cam.z+dz,state.unlocked,state.stage))cam.z+=dz;state.stamina=Math.max(0,Math.min(100,state.stamina+(sprint?-19:13)*dt));jumpVelocity-=9.81*dt;jumpHeight=Math.max(0,jumpHeight+jumpVelocity*dt);if(jumpHeight===0)jumpVelocity=0;cam.y+=((crouch?1.12:1.64)+jumpHeight+(!config.reducedMotion&&(forward||side)?Math.sin(now*.017)*.027:0)-cam.y)*Math.min(dt*12,1);if(forward||side){stepDistance+=Math.hypot(dx,dz);if(stepDistance>.73){stepDistance=0;fx(70,.07,.055,'triangle')}}if(state.flash){state.battery=Math.max(0,state.battery-dt*.38);if(state.battery===0)state.flash=false}
 const enabled=config.horror!=='Off'&&state.mode!=='training';if(enabled&&state.elapsed>nextScare){nextScare=state.elapsed+(config.horror==='High'||state.mode==='hardcore'?24:config.horror==='Low'?65:42);say(state.stage===1?'Motion detected behind the containment barrier. Remain calm.':stageOf(state).nexus);fx(48,.65,.16,'triangle');if(config.jumpscare&&!config.reducedFlashing&&config.horror!=='Low'){scareUntil=now+1100;show('scare',true);fx(112,.22,.13,'sawtooth')} }
 if(now>lastSave+5000){lastSave=now;checkpoint()}const t=target(),dest=goal(state);
 $('coach').textContent=walking?'G  ·  Stop walking':t?.id===dest.id?'G / E  ·  '+dest.action:'G  ·  Walk to '+dest.label;
 show('captureNotice',false);show('interaction',!!t&&t.id!==dest.id);if(t)$('interaction').innerHTML='<b>E</b> '+t.name;
 }
 if(now>scareUntil)show('scare',false);if(now>subtitleUntil)$('subtitle').textContent='';
 const [title,desc]=currentObjective(),d=stageOf(state);$('missionLabel').textContent='MISSION '+String(state.stage).padStart(2,'0')+' / '+d.title.toUpperCase();$('objective').textContent=title;$('objectiveDesc').textContent=state.mode==='training'?'Click the button below or press G to walk. Press G again when you arrive.':desc;
 const wp=waypoint(state,cam),key=state.stage+':'+wp.key+':'+wp.z;
 if(key!==routeKey||now-lastRouteTime>350){route=guideRoute(state,cam,wp);routeKey=key;lastRouteTime=now}
 const node=route.find(p=>Math.hypot(p.x-cam.x,p.z-cam.z)>.75),angle=node?Math.atan2(node.x-cam.x,-(node.z-cam.z))-cam.yaw:wp.angle,turn=Math.atan2(Math.sin(angle),Math.cos(angle));
 $('waypointArrow').style.transform='rotate('+turn+'rad)';$('waypointName').textContent=wp.label;$('waypointDistance').textContent=Math.max(0,Math.round(wp.distance))+' m · '+(Math.abs(turn)<.3?'straight ahead':turn>0?'turn right':'turn left');
 $('sectorName').textContent=state.stage>1?d.sector.toUpperCase():cam.z<-13.75?'INCIDENT RESPONSE':cam.z<-5.55?'SERVICE TUNNEL':'CONTAINMENT';$('sectorNumber').textContent='S'+String(state.stage).padStart(2,'0');const step=currentStep(),steps=currentSteps();$('objectiveStep').textContent='OBJECTIVE '+Math.min(step+1,steps.length)+' / '+steps.length;
 if(step!==lastStep){objectiveChanged();lastStep=step;$('missionProgress').innerHTML=steps.map((label,i)=>'<span class="'+(i<step?'done':i===step?'current':'')+'" title="'+label+'"></span>').join('');}
 const routeMarker=node&&Math.hypot(node.x-wp.x,node.z-wp.z)>2.2?{...node,y:1.0,label:'Follow route'}:null;const marker=markerPosition(cam,routeMarker||{...wp,y:wp.y+.45},Math.max(1,canvas.clientWidth)/Math.max(1,canvas.clientHeight),66);
 show('worldMarker',!!marker&&!overlayKind);if(marker){const el=$('worldMarker');el.style.left=marker.x+'%';el.style.top=marker.y+'%';$('worldMarkerLabel').textContent=routeMarker?.label||wp.label;$('worldMarkerDistance').textContent=Math.round(wp.distance)+' m';}
 if(overlayKind){show('captureNotice',false);show('interaction',false)}drawMinimap(wp,now);
 const t=Math.ceil(state.seconds);$('clock').textContent=state.mode==='training'?'∞':Math.floor(t/60).toString().padStart(2,'0')+':'+(t%60).toString().padStart(2,'0');$('timeFill').style.width=(state.seconds/36)+'%';$('stamina').style.width=state.stamina+'%';$('battery').style.width=state.battery+'%';return {...state,trail:walking?.path||route,moving:overlayKind?0:moving,pulse:config.reducedFlashing?1:now<scareUntil?.25:.85+Math.sin(now*.005)*.15,silhouette:now<scareUntil}}
let lastMap=0;
function drawMinimap(wp,now){
 if(now-lastMap<100)return;lastMap=now;const map=$('miniMap'),ctx=map.getContext('2d'),w=map.width,h=map.height;
 const b=state.stage===1?{half:5,back:6,end:-25.7,blocks:[]}:sectorBounds(state.stage);if(!b)return;
 const scale=Math.min((w-18)/(b.half*2),(h-20)/(b.back-b.end)),project=(x,z)=>[w/2+x*scale,10+(b.back-z)*scale];
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#0a191f';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#477879';ctx.lineWidth=1;
 const rect=(lx,rx,front,back)=>{const [x,y]=project(lx,front);ctx.fillStyle='#18383d';ctx.fillRect(x,y,(rx-lx)*scale,(front-back)*scale);ctx.strokeRect(x,y,(rx-lx)*scale,(front-back)*scale)};
 if(state.stage===1){rect(-5,5,6,-6);rect(-1.6,1.6,-6,-13.8);rect(-5,5,-13.8,-25.7)}
 else{rect(-b.half,b.half,b.back,b.end);ctx.fillStyle='#374b4d';for(const [a,c,z1,z2] of b.blocks){const[x,y]=project(a,z2);ctx.fillRect(x,y,(c-a)*scale,(z2-z1)*scale)}}
 const [tx,ty]=project(wp.x,wp.z),[px,py]=project(cam.x,cam.z);ctx.strokeStyle='#5c9c91';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(px,py);for(const p of route){const [x,y]=project(p.x,p.z);ctx.lineTo(x,y)}ctx.lineTo(tx,ty);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#6ff1d2';ctx.fillRect(tx-3,ty-3,6,6);ctx.save();ctx.translate(px,py);ctx.rotate(cam.yaw);ctx.fillStyle='#f4f7f0';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3.5,4);ctx.lineTo(-3.5,4);ctx.closePath();ctx.fill();ctx.restore();
}
function frame(now){const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(elapsed,.05);last=now;const visual=update(dt,now,elapsed);try{if(renderer&&screen==='game'&&!overlayKind)renderer.draw(cam,config,visual)}catch(err){console.error(err);if(screen==='game')checkpoint();show('hud',false);show('menu',false);show('error',true);return}requestAnimationFrame(frame)}
try{document.body.classList.toggle('reduced',config.reducedFlashing||config.reducedMotion);menu();requestAnimationFrame(frame)}catch(err){console.error(err);show('menu',false);show('error',true)}
