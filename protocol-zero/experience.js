// Original narrative and first-person controls. No external targets or services.
export const INTRO=[
 {chapter:'2097 / THE NIGHT SHIFT',title:'The city went dark.',detail:'An anonymous whistleblower sent you eight encrypted records. Every one pointed to the same facility: ARES Industries.'},
 {chapter:'03:17 / NEXUS FACILITY',title:'You came here for evidence.',detail:'You entered as a security investigator. Your access badge was revoked. The doors sealed. Someone erased your identity from the system.'},
 {chapter:'SYSTEM MESSAGE / ARES',title:'Unauthorized human detected.',detail:'ARES, the facility intelligence, has initiated Protocol Zero. In sixty minutes, the evidence will be permanently destroyed.'},
 {chapter:'ENCRYPTED RADIO / UNKNOWN',title:'Agent, listen carefully.',detail:'A hidden backup of NEXUS is trying to help you. Search each sector, verify the cyber evidence and restore the next airlock. Trust evidence, not voices.'},
 {chapter:'MISSION 01 / THE AWAKENING',title:'Find the maintenance keycard.',detail:'It is on the crate to your left. Follow the blue diamond and distance indicator. Recover it, then unlock the maintenance terminal.'}
];
export const STORY_BEATS=[
 'You wake in a sealed containment chamber. Someone has stolen your identity. NEXUS, a damaged backup of the facility intelligence, sends you a route out: a maintenance credential and a terminal.',
 'The first incident log proves your lockout was deliberate. An operator was tricked into granting access. Find the archived email before ARES deletes it.',
 'The compromised account opened a channel through the internal network. Trace unusual traffic and isolate the host before its logs vanish.',
 'The attacker has rewritten the evidence archive. Only one copy retains its original digital fingerprint. Recover the record that can prove what happened.',
 'An emergency message was hidden in a cipher by the whistleblower. Recover the original phrase. The archive leads to the application laboratory.',
 'You discover the facility was built on flawed trust. Repair its authorization and input handling, then reveal who approved those changes.',
 'The core begins destroying its own records. Follow the incident runbook to isolate the compromise, preserve evidence and recover the facility.',
 'ARES offers you a bargain: leave without the truth. Prove the incident with independent evidence and decide how the intelligence should be held accountable.'
];
export function controlVector(keys,yaw){
 const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
 const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 const len=Math.hypot(forward,side)||1;
 return {x:(Math.sin(yaw)*forward+Math.cos(yaw)*side)/len,z:(-Math.cos(yaw)*forward+Math.sin(yaw)*side)/len,forward,side};
}
// Projection without a renderer: world-space coordinates relative to the camera.
export function markerPosition(cam,target,aspect=16/9,fov=66){
 const dx=target.x-cam.x,dy=target.y-cam.y,dz=target.z-cam.z;
 const sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
 const depth=dx*sy*cp+dy*sp-dz*cy*cp;
 if(depth<=.2)return null;
 const screenX=(dx*cy+dz*sy)/(depth*Math.tan(fov*Math.PI/360)*aspect);
 const screenY=(-dx*sy*sp+dy*cp+dz*cy*sp)/(depth*Math.tan(fov*Math.PI/360));
 if(Math.abs(screenX)>.9||Math.abs(screenY)>.86)return null;
 return {x:(screenX+1)*50,y:(1-screenY)*50};
}
