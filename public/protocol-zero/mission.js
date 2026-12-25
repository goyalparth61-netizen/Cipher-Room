// Pure, deterministic mission model. The virtual terminal never executes host commands.
export const SAVE_KEY='cipher.protocol-zero.save.v1';
export const DEFAULT_SETTINGS={graphics:'Medium',sensitivity:1,volume:.45,horror:'Moderate',jumpscare:true,reducedMotion:false,reducedFlashing:false,subtitles:true};
export function seedCode(seed){return String(1000+((Math.imul(seed|0,1664525)+1013904223)>>>0)%9000)}
export function newState(mode='story',seed=Date.now()>>>0){return {version:1,mode,seed,seconds:3600,card:false,read:false,unlocked:false,complete:false,failed:false,hints:0,attempts:0,flash:false,battery:100,stamina:100,x:0,z:3.75,yaw:0,pitch:0,cwd:'/home/subject',evidence:[],elapsed:0}}
export function objective(s){if(!s.card)return ['Recover the maintenance keycard.','Search the containment chamber for a cyan access card.'];if(!s.unlocked)return ['Bypass the containment lock.','Find the maintenance station. Investigate its virtual filesystem.'];return ['Reach the emergency exit.','Proceed through the unlocked bulkhead to the end of the passage.']}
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
 case 'unlock':s.attempts++;if(!s.card)output='DENIED — physical maintenance keycard required.';else if(!s.read)output='DENIED — investigate and read the access token first.';else if(args[0]===seedCode(s.seed)){s.unlocked=true;output='ACCESS GRANTED\nContainment bulkhead unlocked. Proceed to emergency exit.'}else output='DENIED — token mismatch.';break;
 case 'clear':return {state:s,output:'',clear:true};
 default:output='Unknown or restricted command. Type help. This shell is an isolated simulation.';
 }return {state:s,output};
}
export function finish(s){return s.unlocked&&!s.failed?{...s,complete:true}:s}
export function tick(s,dt){if(s.complete||s.failed)return s;const n={...s,elapsed:s.elapsed+dt};if(n.mode!=='training'){n.seconds=Math.max(0,n.seconds-dt);if(n.seconds===0)n.failed=true}return n}
export function loadSave(storage){try{const s=JSON.parse(storage.getItem(SAVE_KEY));if(!s||s.version!==1||!Number.isFinite(s.seconds)||!Number.isFinite(s.seed)||!Number.isFinite(s.x)||!Number.isFinite(s.z)||!Array.isArray(s.evidence)||!['story','training','hardcore'].includes(s.mode))return null;return s}catch{return null}}
export function save(storage,state){try{storage.setItem(SAVE_KEY,JSON.stringify(state))}catch{/* Storage may be disabled */}}
