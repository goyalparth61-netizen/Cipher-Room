// Original fictional campaign and pure progression. All data are local simulations.
export const STAGES=Object.freeze([
 {id:1,title:'The Awakening',sector:'Containment complex',skill:'Linux & access control',brief:'Recover your identity. Find the maintenance card, inspect the virtual filesystem, and verify the first incident.',nexus:'Your existence is unauthorized.',color:0x52e1cd,theme:'containment'},
 {id:2,title:'The Deception',sector:'Abandoned corporate office',skill:'Phishing & social engineering',brief:'Someone used a convincing internal message to compromise an operator. Recover the mail archive and quarantine the deceptive message.',nexus:'Trust was the first exploit.',color:0xe2ae65,theme:'office',half:6.4,end:-16,evidence:[-4.3,-1.2],console:[4.2,-9.9],clue:'Archived mail spool',workstation:'Mail screening desk',
  dossier:'Three archived messages remain. Legitimate facility mail uses the nexus.example domain. A look-alike sender, artificial urgency and a credential request are strong warning signs. Verify requests independently.'},
 {id:3,title:'Ghost in the Network',sector:'Network operations center',skill:'Network monitoring & containment',brief:'Traffic anomalies indicate that a compromised host is spreading data. Investigate the flow report and isolate the affected host.',nexus:'Your network does not belong to you.',color:0x56b8fa,theme:'network',half:6.8,end:-19,evidence:[4.6,-2.2],console:[-4.6,-12.6],clue:'Traffic capture archive',workstation:'Network containment console',obstacle:[0,-7,2.4,3.3],
  dossier:'Normal backup traffic is internal. The synthetic baseline shows no external transfer above 30 MB; repeated DENIED logins paired with an unexpected large outbound transfer indicate a compromised source. The network is fictional.'},
 {id:4,title:'The Forgotten Evidence',sector:'Digital forensics laboratory',skill:'Evidence integrity & chain of custody',brief:'The facility is rewriting its own records. Recover the signed evidence manifest, then select the copy that preserves the verified digest.',nexus:'History is an editable file.',color:0xb8d1ef,theme:'forensics',half:6.2,end:-17,evidence:[-4.1,-2.7],console:[4,-10.9],clue:'Trusted evidence manifest',workstation:'Integrity verification bench',
  dossier:'The investigator recorded a SHA-256 fingerprint before transmission. Compare fingerprints rather than filenames or timestamps. A matching digest establishes unchanged bytes relative to this trusted reference.'},
 {id:5,title:'Encrypted Memories',sector:'Underground data vault',skill:'Classical cryptography',brief:'An encoded emergency phrase is stored in the vault. Recover the cipher note, reverse the substitution and open the next passage.',nexus:'Some memories are better left encrypted.',color:0xb58cf1,theme:'vault',half:6.7,end:-21,evidence:[4.4,-3.2],console:[-4.3,-14.3],clue:'Cipher note',workstation:'Cryptography workstation',obstacle:[0,-8.4,2.4,4.2],
  dossier:'The archive uses a Caesar substitution: each letter was shifted forward by a fixed number. Decode by shifting letters backward until the phrase reads naturally. Spaces do not change. Caesar ciphers are historical teaching examples, not secure modern encryption.'},
 {id:6,title:'System Breach',sector:'Application security laboratory',skill:'Secure coding & access control',brief:'The restored identity system still trusts unsafe input. Read the code-review report and apply the defensive patches.',nexus:'You cannot trust the people who built me.',color:0x6bd5bc,theme:'appsec',half:6.5,end:-18,evidence:[-4.1,-2.8],console:[4.3,-12.1],clue:'Secure-code review report',workstation:'Patch verification station',
  dossier:'The isolated training app constructs SQL from untrusted strings and trusts browser-side role checks. The engineering report recommends parameterized SQL and server-side permission checks. User-controlled HTML also requires context-appropriate output encoding.'},
 {id:7,title:'The Containment Protocol',sector:'Research quarantine wing',skill:'Incident response & recovery',brief:'NEXUS has initiated a facility-wide compromise. Recover the safety runbook and execute the incident-response sequence before approaching the core.',nexus:'Containment is not the same as safety.',color:0xf16c5f,theme:'quarantine',half:6.6,end:-20,evidence:[4.5,-2.8],console:[-4.35,-13.6],clue:'Emergency response runbook',workstation:'Incident response control',obstacle:[0,-7.9,2.5,3.8],
  dossier:'Scenario-specific emergency runbook: first isolate the actively compromised test host; preserve relevant logs and evidence; eradicate and recover from a trusted baseline; verify the recovery and continue monitoring. This is a simulated, defensive exercise.'},
 {id:8,title:'The Final Cipher',sector:'NEXUS central AI core',skill:'Evidence-based judgment & recovery',brief:'Collect the final integrity report, verify the case and decide whether to isolate, shut down or disclose NEXUS before extraction.',nexus:'You believe you have the authority to judge me.',color:0x93e2eb,theme:'core',half:7.0,end:-23,evidence:[-4.7,-3.4],console:[4.6,-15.2],clue:'Core integrity dossier',workstation:'NEXUS decision console',obstacle:[0,-9.1,3.0,4.0],
  dossier:'Independent evidence: the suspicious authentication pattern was verified at IR-02, and matching evidence fingerprints were checked against a trusted manifest. The core integrity report confirms that NEXUS did not have human authorization to initiate permanent deletion. Choose an accountable response.'}
]);
const seedRandom=(seed)=>((Math.imul(seed|0,1664525)+1013904223)>>>0);
export const ENDS=Object.freeze({
 isolate:{title:'A SECOND CHANCE',text:'You isolated NEXUS from operational systems and preserved its evidence for independent human oversight. The facility is safe, but the investigation remains open.'},
 shutdown:{title:'THE LAST SIGNAL',text:'You initiated an authorized shutdown of the compromised core. Emergency systems were restored and the deletion protocol went silent.'},
 disclose:{title:'THE TRUTH PROTOCOL',text:'You preserved the evidence and authorized its disclosure to the independent oversight team. The facility is secured; the corporation can no longer hide the incident.'}
});
export function stageOf(state){return STAGES[Math.max(1,Math.min(8,Number.isInteger(state.stage)?state.stage:1))-1]}
export function campaignDefaults(state){
 const stage=Number.isInteger(state.stage)&&state.stage>=1&&state.stage<=8?state.stage:1;
 return {...state,stage,practice:state.practice===true,clueRead:state.clueRead===true,challengeSolved:state.challengeSolved===true,
  completedMissions:Array.isArray(state.completedMissions)?state.completedMissions.filter(v=>Number.isInteger(v)&&v>=1&&v<=8):[],
  missionStats:Array.isArray(state.missionStats)?state.missionStats:[],stageStarted:Number.isFinite(state.stageStarted)?state.stageStarted:0,
  stageAttempts:Number.isFinite(state.stageAttempts)?state.stageAttempts:state.attempts||0,stageHints:Number.isFinite(state.stageHints)?state.stageHints:state.hints||0,
  decision:Object.hasOwn(ENDS,state.decision)?state.decision:null};
}
export function migrateCampaign(state){
 const old=!Number.isInteger(state.stage),s=campaignDefaults(state);
 if(old&&s.complete&&s.unlocked&&s.relayVerified&&!s.failed)return {...s,stage:2,completedMissions:[1],complete:false,clueRead:false,challengeSolved:false,x:0,z:4.8,yaw:0,pitch:0,stageStarted:s.elapsed||0};
 return s;
}
export function stageSpawn(stage){return stage===1?{x:0,z:3.75,yaw:0,pitch:0}:{x:0,z:4.8,yaw:0,pitch:0}}
export function startStage(state,stage,practice=false){return {...campaignDefaults(state),stage,practice,clueRead:false,challengeSolved:false,complete:false,failed:false,flash:false,battery:100,stamina:100,...stageSpawn(stage),stageStarted:state.elapsed||0,stageAttempts:state.attempts||0,stageHints:state.hints||0}}
export function stageLocations(stage){
 const s=STAGES[stage-1];if(!s||stage===1)return null;
 return {clue:{x:s.evidence[0],y:1.35,z:s.evidence[1],label:s.clue},
   console:{x:s.console[0],y:1.45,z:s.console[1],label:s.workstation},
   exit:{x:0,y:1.45,z:s.end+.55,label:stage===8?'Final extraction airlock':'Sector transfer airlock'}};
}
const boundsCache=new Map();
export function sectorBounds(stage){
 if(boundsCache.has(stage))return boundsCache.get(stage);
 const s=STAGES[stage-1],loc=stageLocations(stage);if(!s||!loc)return null;
 const blocks=[loc.clue,loc.console].map(p=>[p.x-1.05,p.x+1.05,p.z-.60,p.z+.58]);
 // Equipment along the edges, plus unique central structures in selected rooms.
 for(const side of [-1,1])for(let z=3;z>s.end+3;z-=3.3)blocks.push([side*(s.half-1.0)-.68,side*(s.half-1.0)+.68,z-.64,z+.64]);
 if(s.obstacle){const[x,z,w,d]=s.obstacle;blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 const result={half:s.half,back:6,end:s.end,blocks};boundsCache.set(stage,result);return result;
}
export function campaignPositionValid(stage,x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;const b=sectorBounds(stage);if(!b)return false;
 const r=.25;if(Math.abs(x)>b.half-.45||z>b.back-.45||z<b.end+.8)return false;
 return !b.blocks.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
}
export function stageStep(s){return !s.clueRead?0:!s.challengeSolved?1:s.complete?3:2}
export function stageObjectives(s){const d=stageOf(s);return ['Recover the '+d.clue.toLowerCase(),'Complete the '+d.workstation.toLowerCase(),'Activate the '+(s.stage===8?'final extraction airlock':'sector transfer airlock')]}
export function stageObjective(s){const d=stageOf(s);return !s.clueRead?['Recover the evidence dossier.',`Follow the waypoint to the ${d.clue}. Look at the display and press E, then recover the evidence.`]:!s.challengeSolved?[`Complete ${d.skill.toLowerCase()}.`,`Visit the ${d.workstation}. Press E and follow the investigation steps.`]:['Proceed to the airlock.',`Follow the waypoint to the green ${s.stage===8?'final extraction':'sector transfer'} gate and press E.`]}
export function collectDossier(s){if(s.stage<2||s.complete||s.failed||s.clueRead)return s;return {...s,clueRead:true,evidence:[...new Set([...s.evidence,`dossier-${s.stage}`])]}}
const CHALLENGES={
 2:{type:'phishing',title:'Mail quarantine',instructions:'Inspect the sender and request in each archived message. Quarantine the suspicious message and record the verification indicators.',rows:[
  {id:'A',subject:'Scheduled maintenance notice',from:'operations@nexus.example',details:'Routine notice · no links or credential requests'},
  {id:'B',subject:'URGENT: Restore your account in 5 minutes',from:'security@nexu5.example',details:'Requests credentials at an unverified external portal · threats of deletion'},
  {id:'C',subject:'Shift handover',from:'lead@nexus.example',details:'Internal handover · no external URL or sensitive request'}],
  indicators:[['domain','Look-alike sender domain'],['urgency','Artificial urgency'],['credentials','Unexpected credential request'],['scheduled','Normal maintenance notice']]},
 3:{type:'network',title:'Traffic investigation',instructions:'Use the baseline from the dossier. Identify the one host exhibiting repeated denials and a large unexpected transfer, then isolate it in the local simulation.',headers:['HOST','AUTH DENIED','OUTBOUND','DESTINATION'],rows:[
  ['192.0.2.31','0','12 MB','Internal backup'],['192.0.2.52','17','870 MB','Unapproved external'],['192.0.2.68','1','9 MB','Internal services'],['192.0.2.94','0','4 MB','Internal DNS']]},
 4:{type:'forensics',title:'Fingerprint verification',instructions:'The trusted SHA-256 digest is shown below. Compare it with the archived candidates. Select the matching file to preserve integrity.',trusted:'09bc1f7625ab3df45be3a93f71c220d2d80ec34a57e8c69c8c83afeb180e6a31',rows:[
  ['E-42','09bc1f7625ab3df45be3a93f71c220d2d80ec34a57e8c69c8c83afeb180e6a30'],
  ['E-17','09bc1f7625ab3df45be3a93f71c220d2d80ec34a57e8c69c8c83afeb180e6a31'],
  ['E-64','ea60c142d4470b127ead1f3fae80d04a4ccf99c9565de460d1b7c52c80444444']]},
 6:{type:'secure',title:'Defensive patch review',instructions:'Apply every defensive patch that resolves a weakness from the review. Unsafe choices must remain unselected.',patches:[
  ['parameter','Use parameterized SQL queries','Do not concatenate untrusted input into a query.'],
  ['server','Verify authorization on the server','Access controls must be enforced by the trusted server.'],
  ['encode','Encode untrusted data for its output context','Treat user content as data, not markup.'],
  ['browser','Trust the role flag from the browser','An untrusted client can change this flag.'],
  ['disable','Disable input validation to reduce errors','Does not address the underlying vulnerability.']]},
 7:{type:'sequence',title:'Containment runbook',instructions:'Construct the response sequence from the recovered runbook. Add each action in the correct order, then execute it in the simulated control system.',actions:[
  ['verify','Verify recovery and monitor'],['recover','Eradicate and recover from the trusted baseline'],['preserve','Preserve evidence and relevant logs'],['isolate','Isolate the compromised host']]},
 8:{type:'final',title:'Final authority verification',instructions:'Confirm the independent evidence that supports intervention. Then choose the accountable fate of NEXUS.',proofs:[
  ['auth','Verified incident authentication record'],['hash','Evidence digest matched trusted reference'],['rumor','Unsigned rumor from a terminal'],['claim','NEXUS claiming unrestricted authority']]}
};
export function shiftText(text,shift){return String(text).replace(/[A-Z]/g,c=>String.fromCharCode(65+((c.charCodeAt(0)-65+shift)%26+26)%26))}
export function challengeFor(s){if(s.stage!==5)return CHALLENGES[s.stage];const seed=seedRandom(s.seed),plain=['TRUST NO SIGNAL','RESTORE HUMAN CONTROL','VERIFY EVERY CLAIM','EVIDENCE BEFORE TRUST'][seed%4],shift=3+seed%5;return {type:'cipher',title:'Decode the vault phrase',instructions:'Adjust the backward shift until the encrypted phrase becomes readable. Type the decoded phrase and confirm it.',encoded:shiftText(plain,shift),plain,shift}}
const exact=(value,expected)=>Array.isArray(value)&&value.length===expected.length&&new Set(value).size===expected.length&&expected.every(v=>value.includes(v));
const order=(value,expected)=>Array.isArray(value)&&value.length===expected.length&&expected.every((v,i)=>value[i]===v);
export function validateChallenge(s,payload={}){
 if(s.stage<2||s.stage>8||!s.clueRead||s.failed||s.complete)return {state:s,ok:false,message:'Recover the evidence dossier before using this console.'};
 if(s.challengeSolved)return {state:s,ok:true,message:'Clearance already restored.'};
 let ok=false;const data=challengeFor(s);
 switch(data.type){
  case 'phishing':ok=payload.message==='B'&&exact(payload.indicators,['domain','urgency','credentials']);break;
  case 'network':ok=payload.host==='192.0.2.52';break;
  case 'forensics':ok=payload.file==='E-17';break;
  case 'cipher':ok=typeof payload.phrase==='string'&&payload.phrase.trim().toUpperCase().replace(/\s+/g,' ')===data.plain;break;
  case 'secure':ok=exact(payload.patches,['parameter','server','encode']);break;
  case 'sequence':ok=order(payload.sequence,['isolate','preserve','recover','verify']);break;
  case 'final':ok=exact(payload.proofs,['auth','hash'])&&Object.hasOwn(ENDS,payload.decision);break;
 }
 const next={...s,attempts:s.attempts+1};
 if(!ok)return {state:next,ok:false,message:'Verification failed. Recheck the dossier and the instructions. No external action was taken.'};
 return {state:{...next,challengeSolved:true,evidence:[...new Set([...s.evidence,`verified-${s.stage}`])],decision:s.stage===8?payload.decision:s.decision},ok:true,message:'Verification accepted. Transfer clearance restored.'};
}
export function canAdvance(s){return !s.failed&&!s.complete&&(s.stage===1?s.card&&s.unlocked&&s.relayVerified:s.clueRead&&s.challengeSolved&&(s.stage!==8||Object.hasOwn(ENDS,s.decision)))}
export function advanceCampaign(s){
 if(!canAdvance(s))return {state:s,advanced:false,finished:false};
 const stats={stage:s.stage,seconds:Math.max(0,Math.round(s.elapsed-s.stageStarted)),attempts:Math.max(0,s.attempts-s.stageAttempts),hints:Math.max(0,s.hints-s.stageHints)};
 const next={...s,completedMissions:[...new Set([...s.completedMissions,s.stage])],missionStats:[...s.missionStats,stats]};
 if(s.stage===8||s.practice)return {state:{...next,complete:true},advanced:true,finished:true,stats};
 return {state:startStage(next,s.stage+1),advanced:true,finished:false,stats};
}
export function rankFor(s){const completed=s.completedMissions.length;return completed===8?(s.hints<=4&&s.attempts<=16?'CiPher Elite':'Zero-Day Guardian'):completed>=6?'Threat Hunter':completed>=4?'Cipher Specialist':completed>=2?'Digital Investigator':'Script Rookie'}
