// Dependency-free original WebGL2 scene. Geometry is built at startup and drawn in batches.
const VERT = `#version 300 es
precision highp float;
in vec3 aPosition;in vec3 aNormal;in vec3 aColor;in float aEmission;
uniform mat4 uViewProjection;
out vec3 vPosition;out vec3 vNormal;out vec3 vColor;out float vEmission;
void main(){vPosition=aPosition;vNormal=aNormal;vColor=aColor;vEmission=aEmission;gl_Position=uViewProjection*vec4(aPosition,1.);}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 vPosition;in vec3 vNormal;in vec3 vColor;in float vEmission;
uniform vec3 uCamera;uniform vec3 uDirection;uniform float uFlash;uniform float uPulse;
out vec4 outColor;
vec3 light(vec3 pos,vec3 col,float power,vec3 n){vec3 d=pos-vPosition;float r=length(d);return col*max(dot(n,normalize(d)),.05)*power/(1.+r*r*.35);}
void main(){vec3 n=normalize(vNormal);vec3 vd=normalize(uCamera-vPosition);
vec3 illumination=vec3(.14,.19,.24)+light(vec3(-3.7,3.0,-2.2),vec3(.19,.88,1.),3.8,n)+light(vec3(3.5,3.15,3.8),vec3(.34,.72,.83),4.5,n)+light(vec3(0.,3.05,-5.2),vec3(1.,.12,.1),7.*uPulse,n)+light(vec3(0.,2.8,-11.),vec3(.13,.8,.74),3.,n);
vec3 toFrag=vPosition-uCamera;float dist=length(toFrag);float cone=smoothstep(.84,.97,dot(normalize(toFrag),uDirection));illumination+=vec3(.85,.93,1.)*uFlash*cone*max(dot(n,-normalize(toFrag)),.1)*5./(1.+dist*dist*.22);
float edge=pow(1.-max(dot(n,vd),0.),3.);float textureNoise=fract(sin(dot(floor(vPosition*95.),vec3(12.9898,78.233,49.23)))*43758.5453)*.07;
vec3 c=vColor*(illumination+vec3(textureNoise))+vColor*vEmission*1.6+edge*vec3(.02,.025,.03);
float fog=1.-exp(-dist*.043);c=mix(c,vec3(.021,.044,.052),fog);
c=pow(max(c,vec3(0.)),vec3(.77));outColor=vec4(c,1.);}`;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
export function direction(yaw,pitch){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}
function view(eye,forward){const z=norm(forward.map(x=>-x)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function perspective(aspect){const f=1/Math.tan(66*Math.PI/360),n=.05,far=50;return [f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]}
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o}
const color=hex=>[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];
class Mesh {
 constructor(){this.vertices=[]}
 box(x,y,z,w,h,d,c,em=0){const col=color(c),p=[[x-w/2,y-h/2,z-d/2],[x+w/2,y-h/2,z-d/2],[x+w/2,y+h/2,z-d/2],[x-w/2,y+h/2,z-d/2],[x-w/2,y-h/2,z+d/2],[x+w/2,y-h/2,z+d/2],[x+w/2,y+h/2,z+d/2],[x-w/2,y+h/2,z+d/2]];for(const [face,n] of [[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]])for(const i of [0,1,2,0,2,3])this.vertices.push(...p[face[i]],...n,...col,em)}
}
function room(){let m=new Mesh();const b=(...a)=>m.box(...a); // Containment chamber and maintenance passage
 b(0,-.15,0,10,.3,12,'232a2c'); b(0,3.4,0,10,.24,12,'22282b');
 b(-5,1.65,0,.3,3.3,12,'343e42');b(5,1.65,0,.3,3.3,12,'343e42');b(0,1.65,6,10,3.3,.3,'30393c');
 b(-3.05,1.65,-6,3.9,3.3,.3,'30393c');b(3.05,1.65,-6,3.9,3.3,.3,'30393c');b(0,3.15,-6,2.2,.3,.3,'3a4245');
 b(0,-.15,-9.9,3.2,.3,8,'283136');b(0,3.1,-9.9,3.2,.2,8,'293234');b(-1.6,1.5,-10,.22,3,8,'374348');b(1.6,1.5,-10,.22,3,8,'374348');b(0,1.5,-14,3.2,3,.25,'343f43');
 // modular floor seams, structural ribs, skirting and ceiling cabling
 for(let x=-4.5;x<5;x++){b(x,.004,0,.025,.01,12,'111719');for(let z=-5.5;z<=5.5;z++)b(x,.012,z,.9,.016,.025,'101719')}
 for(let z=-5;z<=5;z+=2){for(const s of [-1,1]){b(s*4.81,1.65,z,.23,3.3,.23,'222b30');b(s*4.78,.27,z,.19,.12,1.75,'647275');b(s*4.77,2.76,z,.18,.095,1.6,'53666b')}b(0,3.19,z,9.7,.19,.23,'263338');b(0,3.03,z,2.4,.045,.12,z===-5?'ac302d':'69b8b3',z===-5?1.2:.65)}
 for(let i=0;i<8;i++){b(-3.8+i*.17,3.23,0,.08,.08,11.8,'111b1e');b(4.45,2.95,-4.5+i*1.22,.12,.1,1.1,'131d21')}
 // bulkhead threshold and access panel
 b(-1.18,1.43,-5.78,.23,2.86,.42,'657173');b(1.18,1.43,-5.78,.23,2.86,.42,'657173');b(0,2.9,-5.78,2.55,.23,.42,'657173');b(0,.04,-5.78,2.1,.08,.5,'656e70');
 b(1.45,1.43,-5.51,.33,.49,.12,'182126');b(1.45,1.53,-5.43,.2,.09,.02,'b53632',1.3);for(let i=0;i<3;i++)b(1.45,1.38-i*.065,-5.43,.15,.025,.02,'727f7f');
 // pneumatic containment bed and broken suspension tubes
 b(-3.45,.36,3.2,1.8,.5,2.8,'202b31');b(-3.45,.68,3.2,1.6,.13,2.6,'667c82');b(-3.45,.81,4.15,1.35,.14,.5,'3c565f');b(-4.35,1.1,3.2,.12,.7,2.75,'3c4c52');b(-2.55,1.1,3.2,.12,.7,2.75,'3c4c52');b(-3.45,1.7,4.6,1.9,.12,.25,'526970');
 // maintenance terminal desk; monitor faces the playable area
 b(3.3,.78,-2.7,2.25,.15,.95,'48595e');for(const x of [2.35,4.25])b(x,.39,-2.7,.12,.78,.74,'263237');b(3.3,.97,-2.91,.18,.25,.22,'53666b');b(3.3,1.32,-2.92,1.38,.79,.13,'1e2d31');b(3.3,1.32,-2.84,1.22,.64,.025,'24514a',.75);
 for(let i=0;i<7;i++){b(3.13,1.55-i*.068,-2.818,.74-(i%3)*.14,.019,.008,'6cc0a9',.9);b(3.79,1.55-i*.068,-2.818,.16,.019,.008,i===2?'b84c40':'4c877c',.9)} b(3.3,.88,-2.47,.85,.035,.32,'1b292d');for(let i=0;i<9;i++)for(let j=0;j<3;j++)b(2.95+i*.085,.905,-2.55+j*.08,.055,.015,.05,'596e71');
 // maintenance card on crate
 b(-3.25,.52,-1.9,1.45,1.04,1.25,'384549');b(-3.25,1.06,-1.9,1.49,.07,1.28,'586568');for(const x of [-3.8,-2.7])b(x,.5,-1.24,.075,.9,.05,'829093');b(-3.25,.76,-1.23,.56,.19,.035,'1c2c31');
 // densely detailed server racks on each wing with emissive signals
 for(const [x,z] of [[-4.03,-4.45],[4.03,-4.55],[4.03,2.5],[4.03,4.1],[-4.02,4.85]]){b(x,1.36,z,1.25,2.58,1.3,'1e292e');b(x,1.39,z+.68,1.08,2.35,.06,'10191e');for(let i=0;i<11;i++){b(x,.37+i*.2,z+.73,.89,.115,.03,'2b3c41');b(x+.32,.37+i*.2,z+.75,.07,.03,.012,i%7===0?'c45042':'69b6a8',1.2);b(x-.27,.37+i*.2,z+.75,.19,.017,.013,'455c61')}b(x-.59,1.36,z+.74,.075,2.55,.05,'697b7c');b(x+.59,1.36,z+.74,.075,2.55,.05,'697b7c')}
 // warning stripes and industrial fabrications
 for(const side of [-1,1])for(let i=0;i<5;i++){b(side*(1.45+i*.42),.02,-5.25,.2,.022,.4,'a7783b');b(side*1.45,.06,-7-i*1.4,.21,.11,.7,'69a9a1',.65)}
 for(let z=-7;z>-13.9;z-=1.5){b(-1.43,1.5,z,.18,3,.18,'526369');b(1.43,1.5,z,.18,3,.18,'526369');b(0,2.93,z,2.9,.13,.18,'536368');b(0,2.82,z,1.2,.04,.1,'76c5b9',.8)}
 b(0,1.45,-13.76,2.5,2.82,.15,'485960');b(0,1.45,-13.65,.045,2.72,.06,'111e23');b(0,2.77,-13.61,1.7,.09,.045,'70d1af',1.3);b(.82,1.45,-13.61,.22,.35,.07,'17252b');b(.82,1.54,-13.56,.12,.06,.03,'69e8ae',1.3);
 // observation window and cables visible behind it
 b(-4.81,2.02,.35,.13,1.25,3.5,'101d24');b(-4.72,2.02,.35,.035,1.05,3.3,'24383d');for(let z=-1.1;z<1.9;z+=.55)b(-4.69,2.02,z,.026,1.03,.025,'405e62');
 return m;
}
function door(open){const m=new Mesh(),offset=open?1.1:0;for(const s of [-1,1]){const x=s*(.53+offset);m.box(x,1.43,-5.93,1.04,2.78,.2,'4c5e62');m.box(x,1.42,-5.81,.79,2.45,.055,'293b41');m.box(x,1.6,-5.77,.68,.11,.035,open?'63bca4':'a43d36',.75);for(let i=0;i<5;i++)m.box(x,.2+i*.055,-5.77,.72,.025,.025,'626868')}return m}
function card(){const m=new Mesh();m.box(-3.25,1.118,-1.82,.36,.027,.24,'9ba5a3');m.box(-3.25,1.139,-1.82,.28,.009,.05,'63e0ce',1.3);return m}
function silhouette(){const m=new Mesh();m.box(0,1.92,-10.6,.30,.40,.27,'040709');m.box(0,1.35,-10.6,.49,.78,.25,'040709');for(let i of [-1,1]){m.box(i*.34,1.31,-10.6,.16,.66,.15,'040709');m.box(i*.13,.55,-10.6,.2,1.03,.18,'040709');m.box(i*.065,1.95,-10.44,.045,.025,.012,'d34135',1.6)}return m}
export class Renderer{
 constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw new Error('WebGL2 not available');const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};const p=this.program=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,VERT));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);this.uniform={};for(const key of ['uViewProjection','uCamera','uDirection','uFlash','uPulse'])this.uniform[key]=gl.getUniformLocation(p,key);this.meshes={room:this.upload(room()),closed:this.upload(door(false)),open:this.upload(door(true)),card:this.upload(card()),silhouette:this.upload(silhouette())};gl.enable(gl.DEPTH_TEST);gl.clearColor(.011,.021,.025,1)}
 upload(mesh){const g=this.gl,vao=g.createVertexArray(),buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(mesh.vertices),g.STATIC_DRAW);for(const [name,size,offset] of [['aPosition',3,0],['aNormal',3,12],['aColor',3,24],['aEmission',1,36]]){const loc=g.getAttribLocation(this.program,name);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,size,g.FLOAT,false,40,offset)}return {vao,count:mesh.vertices.length/10}}
 draw(cam,config,state){const gl=this.gl,scale={Low:.65,Medium:.9,High:1,Ultra:1.4}[config.graphics]||.9,w=Math.max(1,Math.floor(this.canvas.clientWidth*Math.min(devicePixelRatio,scale))),h=Math.max(1,Math.floor(this.canvas.clientHeight*Math.min(devicePixelRatio,scale)));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);const forward=direction(cam.yaw,cam.pitch),eye=[cam.x,cam.y,cam.z];gl.uniformMatrix4fv(this.uniform.uViewProjection,false,mul(perspective(w/h),view(eye,forward)));gl.uniform3fv(this.uniform.uCamera,eye);gl.uniform3fv(this.uniform.uDirection,forward);gl.uniform1f(this.uniform.uFlash,state.flash?1:0);gl.uniform1f(this.uniform.uPulse,state.pulse??1);for(const key of ['room',state.unlocked?'open':'closed',...(!state.card?['card']:[]),...(state.silhouette?['silhouette']:[])]){const mesh=this.meshes[key];gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.count)}}
}
export const colliders=[[-4.45,-2.45,1.65,4.7],[-4,-2.5,-2.6,-1.25],[2.12,4.48,-3.3,-2.1],...[[ -4.03,-4.45],[4.03,-4.55],[4.03,2.5],[4.03,4.1],[-4.02,4.85]].map(([x,z])=>[x-.7,x+.7,z-.72,z+.72])];
export function validPosition(x,z,unlocked){const r=.25;if(z>5.7-r||z<-13.65+r)return false;if(z<=-5.55){if(!unlocked||Math.abs(x)>1.15-r)return false;}else if(Math.abs(x)>4.7-r)return false;return !colliders.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)}
