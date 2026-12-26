import {seedCode} from './mission.js';
import {challengeFor,stageLocations} from './campaign.js';
import {LOCATIONS,guideRoute,validPosition} from './collision.js';

export function nextCommand(s){
 if(!s.card)return ['First collect the keycard from the crate.',''];
 if(s.unlocked)return ['Door unlocked. Follow the tunnel to IR-02.',''];
 if(s.read)return ['Token recovered. Unlock the door.','unlock '+seedCode(s.seed)];
 if(s.cwd==='/home/subject/.maintenance')return ['Read the file to reveal your access token.','cat access.txt'];
 if(s.cwd!=='/home/subject')return ['Return to the home directory.','cd'];
 if(!s.listed)return ['Show hidden files and folders.','ls -a'];
 return ['Open the hidden maintenance directory.','cd .maintenance'];
}
export function goal(s){
 if(s.stage>1){const p=stageLocations(s.stage);return !s.clueRead?{...p.clue,id:'clue',action:'Read evidence'}:!s.challengeSolved?{...p.console,id:'challenge',action:'Open puzzle'}:{...p.exit,id:'exit',action:'Open gate'};}
 const id=!s.card?'card':!s.unlocked?'terminal':!s.relayVerified?'relay':'exit';
 return {...LOCATIONS[id],id,action:{card:'Collect keycard',terminal:'Open terminal',relay:'Inspect login records',exit:'Open gate'}[id]};
}
export function walkPlan(s,cam){
 const dest=goal(s);
 const path=guideRoute(s,cam,dest,false);
 return {dest,path};
}
export function walkStep(s,cam,plan,dt){
 const {dest,path}=plan;
 while(path.length&&Math.hypot(path[0].x-cam.x,path[0].z-cam.z)<.001)path.shift();
 const p=path[0]||dest, dx=p.x-cam.x,dz=p.z-cam.z,d=Math.hypot(dx,dz);
 const look=path[Math.min(3,path.length-1)]||dest;
 const angle=Math.atan2(look.x-cam.x,cam.z-look.z)-cam.yaw;
 cam.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*8);
 cam.pitch+=((path.length?-.07:Math.atan2(dest.y-cam.y,d))-cam.pitch)*Math.min(1,dt*8);
 if(!path.length)return d<2.25?(Math.abs(Math.sin(angle/2))<.05?'ready':'walking'):'blocked';
 const k=Math.min(1,dt*3.6/d),x=cam.x+k*dx,z=cam.z+k*dz;
 if(!validPosition(x,z,s.unlocked,s.stage))return 'blocked';
 cam.x=x;cam.z=z;return 'walking';
}
export function coachTip(s){
 return [null,'Select the source IP with denied attempts followed by LOGIN OK.',
 'Look for nexu5 in the sender address. Check the fake domain, urgency, and credential request.',
 'Select the host with 17 denied logins and an 870 MB transfer.',
 'Match every digit of the reference digest. Examine E-17 carefully.',
 s.stage===5?'Set the slider to '+challengeFor(s).shift+'. Type the decoded phrase shown in the preview into the field below.':'',
 'Select parameterized queries, server authorization, and output encoding.',
 'First isolate, then preserve, recover, and verify. Use Reset queue if you make a mistake.',
 'Select the authentication record and matching digest. The fate of ARES is your choice.'][s.stage];
}
