import {seedCode} from './mission.js';
import {challengeFor,stageLocations} from './campaign.js';
import {LOCATIONS,guideRoute,validPosition} from './collision.js';

export function nextCommand(s){
 if(!s.card)return ['Pehle crate se keycard lo.',''];
 if(s.unlocked)return ['Door khul gaya. Ab tunnel se IR-02 tak jao.',''];
 if(s.read)return ['Token mil gaya. Ab door unlock karo.','unlock '+seedCode(s.seed)];
 if(s.cwd==='/home/subject/.maintenance')return ['File padho aur apna access token dekho.','cat access.txt'];
 if(s.cwd!=='/home/subject')return ['Home folder mein wapas jao.','cd'];
 if(!s.listed)return ['Chhupe hue folders dikhao.','ls -a'];
 return ['Dot se shuru hone wala folder kholo.','cd .maintenance'];
}
export function goal(s){
 if(s.stage>1){const p=stageLocations(s.stage);return !s.clueRead?{...p.clue,id:'clue',action:'Evidence padho'}:!s.challengeSolved?{...p.console,id:'challenge',action:'Puzzle kholo'}:{...p.exit,id:'exit',action:'Gate kholo'};}
 const id=!s.card?'card':!s.unlocked?'terminal':!s.relayVerified?'relay':'exit';
 return {...LOCATIONS[id],id,action:{card:'Keycard uthao',terminal:'Computer kholo',relay:'Login records dekho',exit:'Gate kholo'}[id]};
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
 return [null,'Jis source ke DENIED ke baad LOGIN OK aaya, uska IP select karo.',
 'Sender mein nexu5 dekho. Fake domain, urgency aur credentials ke teen boxes tick karo.',
 '17 denied logins aur 870 MB transfer wali row ka host select karo.',
 'Reference ke saare digits match karo. E-17 ko dhyaan se dekho.',
 s.stage===5?'Slider ko '+challengeFor(s).shift+' par lao. Preview mein jo phrase dikhe use neeche likho.':'',
 'Parameterized queries, server authorization aur output encoding select karo.',
 'Pehle isolate, phir preserve, phir recover, phir verify. Galti ho to Reset queue dabao.',
 'Authentication record aur matching digest select karo. ARES ka faisla tumhara hai.'][s.stage];
}
