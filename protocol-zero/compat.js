import {goal} from './coach.js';
import {LOCATIONS,validPosition} from './collision.js';
import {stageLocations,STAGES} from './campaign.js';

// CPU perspective view for machines where WebGL 2 cannot create a context.
export class CompatibilityView {
 constructor(canvas){
 this.canvas=canvas; this.ctx=canvas.getContext('2d');
 if(!this.ctx)throw Error('Canvas rendering unavailable');
 }
 draw(cam,config,s){
 const ctx=this.ctx,w=720,h=Math.round(w*this.canvas.clientHeight/Math.max(1,this.canvas.clientWidth));
 if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
 const f=h*.77,horizon=h/2+Math.tan(cam.pitch)*f,objective=goal(s),accent='#'+STAGES[s.stage-1].color.toString(16).padStart(6,'0');
 const time=config.reducedMotion?0:performance.now()/500;
 const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)};
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#132b3e');sky.addColorStop(.5,'#050d14');sky.addColorStop(1,'#203d48');rect(0,0,w,h,sky);
 ctx.lineWidth=1;ctx.strokeStyle='#5498a435';
 for(let z=.3;z<24;z+=.7)rect(0,horizon+cam.y*f/z,w,1,'#6094b044');
 for(let x=-22;x<=22;x++){ctx.beginPath();ctx.moveTo(w/2,horizon);ctx.lineTo(w/2+x*w/7,h);ctx.stroke()}
 const sin=Math.sin(cam.yaw),cos=Math.cos(cam.yaw);
 for(let x=0;x<w;x+=3){
 const u=(x-w/2)/f,dx=sin+cos*u,dz=-cos+sin*u;
 let d=.045;
 for(;d<35;d+=.07)if(!validPosition(cam.x+dx*d,cam.z+dz*d,s.unlocked,s.stage))break;
 const wx=cam.x+dx*d,wz=cam.z+dz*d;
 const panel=Math.abs((wx+wz)*1.22%1),light=(s.flash?1.4:1)*Math.max(.12,1/(1+d*.16));
 const top=horizon-(3.4-cam.y)*f/d,bottom=horizon+cam.y*f/d,span=bottom-top;
 rect(x,top,3,span,'hsl(205 32% '+(light*(panel<.09?9:18+panel*7))+'%)');
 rect(x,top+span*.13,3,span*.025,panel<.78?accent:'#071219');
 rect(x,bottom-span*.065,3,span*.02,'#ef493d');
 rect(x,top+span*.31,3,span*.35,'#02081866');
 if(panel<.1)rect(x,top+span*.22,3,span*.56,'#4d6577');
 }
 const project=p=>{const a=p.x-cam.x,b=p.z-cam.z,d=a*sin-b*cos;return {x:w/2+f*(a*cos+b*sin)/d,y:horizon+f*(cam.y-p.y)/d,d}};
 for(const p of s.trail||[]){const pt=project({...p,y:.08});if(pt.d>.5)rect(pt.x-4,pt.y,8,3,'#77fff2')}
 const items=s.stage===1?Object.values(LOCATIONS).filter(p=>(p!==LOCATIONS.card||!s.card)&&(p.z>-6||s.unlocked)):Object.values(stageLocations(s.stage));
 for(const p of items.sort((a,b)=>project(b).d-project(a).d)){
 const {x,y,d}=project(p);if(d<.12||x<-180||x>w+180)continue;
 const active=objective.label===p.label,scale=Math.min(185,f/d),c=active?'#7dffed':'#be504a';
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 const gate=p.label.includes('gate')||p.label.includes('airlock')||p===LOCATIONS.bulkhead;
 if(gate&&p===LOCATIONS.bulkhead&&s.unlocked){ctx.restore();continue}
 if(gate){rect(-.95,-1.25,1.9,2.6,'#0a111b');for(const v of [-.94,.9])rect(v,-1.25,.04,2.6,c);rect(-.94,-1.27,1.88,.05,c);rect(-.015,-1,.03,2.3,'#46535c')}
 else {rect(-.61,.28,1.22,1.13,'#0a151f');rect(-.62,.27,1.24,.055,c);rect(-.54,-.32,1.08,.6,'#304451');rect(-.5,-.28,1,.53,'#04101a');for(let j=0;j<5;j++)rect(-.42,-.18+j*.07,.42+.16*Math.cos(j+time),.018,c)}
 if(active){ctx.fillStyle=c;ctx.font='bold .12px monospace';ctx.textAlign='center';ctx.fillText('◆',0,-.48+.035*Math.sin(time))}
 ctx.restore()
 }
 ctx.fillStyle='#b5e4ef';ctx.font='11px monospace';ctx.fillText('COMPATIBILITY VIEW',18,h-9);
 }
}
