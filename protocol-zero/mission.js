import {campaignDefaults,migrateCampaign} from './campaign.js';
// Pure, deterministic mission model. The virtual terminal never executes host commands.
export const SAVE_KEY='cipher.protocol-zero.save.v1';
export const DEFAULT_SETTINGS={graphics:'Medium',sensitivity:1,volume:.45,horror:'Moderate',jumpscare:true,reducedMotion:false,reducedFlashing:false,subtitles:true,voiceGuidance:true};
export function seedCode(seed){return String(1000+((Math.imul(seed|0,1664525)+1013904223)>>>0)%9000)}
export function newState(mode='story',seed=Date.now()>>>0){return campaignDefaults({version:1,mode,seed,seconds:3600,card:false,read:false,unlocked:false,relayVerified:false,complete:false,failed:false,hints:0,attempts:0,flash:false,battery:100,stamina:100,x:0,z:3.75,yaw:0,pitch:0,cwd:'/home/subject',evidence:[],elapsed:0})}
export const RELAY_LOG = Object.freeze([
  {time:'02:07:12',source:'192.0.2.14',account:'maintenance',event:'LOGIN OK'},
  {time:'02:09:48',source:'192.0.2.91',account:'service',event:'DENIED'},
  {time:'02:09:50',source:'192.0.2.91',account:'service',event:'DENIED'},
  {time:'02:09:52',source:'192.0.2.91',account:'service',event:'DENIED'},
  {time:'02:10:03',source:'192.0.2.91',account:'service',event:'LOGIN OK'},
  {time:'02:11:30',source:'192.0.2.14',account:'maintenance',event:'SESSION CLOSED'},
]);
export function missionStep(s){return !s.card?0:!s.unlocked?1:!s.relayVerified?2:s.complete?4:3}
export const MISSION_STEPS = Object.freeze([
  'Find the maintenance keycard',
  'Unlock the containment bulkhead',
  'Investigate the suspicious login',
  'Reach the extraction gate'
]);
export function objective(s){
  if(!s.card)return ['Recover the maintenance keycard.','Follow the waypoint to the equipment crate. Look at the glowing card and press E.'];
  if(!s.unlocked)return ['Unlock the containment bulkhead.','Follow the waypoint to terminal B-01. Press E, then follow the terminal walkthrough.'];
  if(!s.relayVerified)return ['Investigate the incident relay.','Walk through the unlocked bulkhead and tunnel into Sector 02. Approach the IR-02 console and press E.'];
  return ['Reach the emergency extraction gate.','Follow the waypoint to EXIT 07. Approach the green door and press E to escape.'];
}
export function verifyRelay(s,source){
  if(!s.unlocked)return {state:s,output:'Containment access required.'};
  if(s.relayVerified)return {state:s,output:'Evidence already verified.'};
  const correct=RELAY_LOG.some((entry)=>entry.source===source&&entry.event==='LOGIN OK')&&RELAY_LOG.filter((entry)=>entry.source===source&&entry.event==='DENIED').length>=3;
  const next={...s,attempts:s.attempts+1,evidence:[...s.evidence]};
  if(correct){next.relayVerified=true;if(!next.evidence.includes('relay'))next.evidence.push('relay');return {state:next,output:'Evidence verified. Extraction clearance restored.'}}
  return {state:next,output:'Not quite. Find the source with repeated DENIED events followed by a successful LOGIN OK.'};
}
const dirs=['/','/home','/home/subject','/home/subject/.maintenance','/var','/var/log'];
function files(s){return {'/home/subject/README.txt':'SUBJECT 019. The access token moved to a hidden maintenance directory. Use ls -a to find files beginning with a dot.','/home/subject/.maintenance/access.txt':`ACCESS TOKEN: ${seedCode(s.seed)}\nUse unlock <token> after recovering physical maintenance credentials.`,'/home/subject/.maintenance/nexus.log':'NEXUS: Human authorization revoked by autonomous risk index.\nInvestigator 019 signed a dissent report.','/var/log/auth.log':'2097-10-19 02:11 AUTH subject=019 result=DENIED\n2097-10-19 02:14 MAINT fallback credential created'} }
export function pathResolve(cwd,path){let out=(path.startsWith('/')?[]:cwd.split('/').filter(Boolean));for(const part of path.split('/')){if(part==='..')out.pop();else if(part&&part!=='.')out.push(part)}return '/'+out.join('/')}
export function runCommand(state,input){const s={...state,evidence:[...state.evidence]};const raw=input.trim();if(!raw)return {state:s,output:''};const [cmd,...args]=raw.split(/\s+/);const fs=files(s);let output='';
 switch(cmd){
 case 'help':output='pwd · ls [-a|-l|-la] [path] · cd <directory> · cat <file> · grep <word> <file> · find [path] · unlock <token> · clear\nOnly virtual files and game commands are supported.';break;
 case 'pwd':output=s.cwd;break;
 case 'ls':{const flags=args.filter(x=>x.startsWith('-')).join(''),path=pathResolve(s.cwd,args.find(x=>!x.startsWith('-'))||'.');if(!dirs.includes(path)){output='ls: directory not found';break}const prefix=path==='/'?'/':path+'/';const entries=[...dirs,...Object.keys(fs)].filter(x=>x.startsWith(prefix)&&x!==path&&!x.slice(prefix.length).includes('/')).map(x=>({name:x.slice(prefix.length),dir:dirs.includes(x)})).filter(x=>flags.includes('a')||!x.name.startsWith('.'));output=entries.map(x=>flags.includes('l')?`${x.dir?'dr-xr-xr-x':'-r--r--r--'}  subject  ${x.name}`:x.name+(x.dir?'/':'')).join(flags.includes('l')?'\n':'  ')||'(empty)';break;}
 case 'cd':{const path=pathResolve(s.cwd,args[0]||'/home/subject');if(dirs.includes(path))s.cwd=path;else output='cd: directory not found';break}
 case 'cat':case 'grep':{const path=pathResolve(s.cwd,args[cmd==='cat'?0:1]||'');if(!(path in fs)){output='File not found. Use ls -a or find.';break}output=cmd==='cat'?fs[path]:fs[path].split('\n').filter(x=>x.toLowerCase().includes((args[0]||'').toLowerCase())).join('\n')||'(no matching lines)';if(path.endsWith('/access.txt')&&output.includes(seedCode(s.seed)))s.read=true;if(path.endsWith('nexus.log')&&!s.evidence.includes('dissent'))s.evidence.push('dissent');break}
 case 'find':{const base=pathResolve(s.cwd,args[0]||'.'),prefix=base==='/'?'/':base+'/';output=[...dirs,...Object.keys(fs)].filter(x=>x===base||x.startsWith(prefix)).join('\n')||'No such path';break}
 case 'unlock':s.attempts++;if(!s.card)output='DENIED — physical maintenance keycard required.';else if(!s.read)output='DENIED — investigate and read the access token first.';else if(args[0]===seedCode(s.seed)){s.unlocked=true;output='ACCESS GRANTED\nContainment bulkhead unlocked. Proceed to Sector 02 and investigate IR-02.'}else output='DENIED — token mismatch.';break;
 case 'clear':return {state:s,output:'',clear:true};
 default:output='Unknown or restricted command. Type help. This shell is an isolated simulation.';
 }return {state:s,output};
}
export function finish(s){return s.unlocked&&s.relayVerified&&!s.failed?{...s,complete:true}:s}
export function tick(s,dt){if(s.complete||s.failed)return s;const n={...s,elapsed:s.elapsed+dt};if(n.mode!=='training'){n.seconds=Math.max(0,n.seconds-dt);if(n.seconds===0)n.failed=true}return n}
export function loadSave(storage){try{const s=JSON.parse(storage.getItem(SAVE_KEY));if(!s||s.version!==1||!Number.isFinite(s.seconds)||!Number.isFinite(s.seed)||!Number.isFinite(s.x)||!Number.isFinite(s.z)||!Array.isArray(s.evidence)||!['story','training','hardcore'].includes(s.mode))return null;return migrateCampaign({...s,relayVerified:s.relayVerified===true})}catch{return null}}
export function save(storage,state){try{storage.setItem(SAVE_KEY,JSON.stringify(state))}catch{/* Storage may be disabled */}}
