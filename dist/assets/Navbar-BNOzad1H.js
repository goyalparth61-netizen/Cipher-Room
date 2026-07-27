import{r as s,j as e,L as i,m as f}from"./index-D0S1NMrq.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),c=(...a)=>a.filter((r,t,o)=>!!r&&r.trim()!==""&&o.indexOf(r)===t).join(" ").trim();/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var j={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=s.forwardRef(({color:a="currentColor",size:r=24,strokeWidth:t=2,absoluteStrokeWidth:o,className:n="",children:l,iconNode:m,...p},b)=>s.createElement("svg",{ref:b,...j,width:r,height:r,stroke:a,strokeWidth:o?Number(t)*24/Number(r):t,className:c("lucide",n),...p},[...m.map(([u,h])=>s.createElement(u,h)),...Array.isArray(l)?l:[l]]));/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=(a,r)=>{const t=s.forwardRef(({className:o,...n},l)=>s.createElement(y,{ref:l,iconNode:r,className:c(`lucide-${g(a)}`,o),...n}));return t.displayName=`${a}`,t};/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=x("Menu",[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=x("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),d=[{label:"Login",path:"/login"},{label:"Signup",path:"/signup"},{label:"Leaderboard",path:"/leaderboard"},{label:"Profile",path:"/profile"}];function N(){const[a,r]=s.useState(!1);return e.jsxs("nav",{className:"fixed top-0 inset-x-0 z-50 px-6 py-4",children:[e.jsxs("div",{className:"max-w-7xl mx-auto flex items-center justify-between",children:[e.jsxs(i,{to:"/",className:"flex items-center gap-3 group",children:[e.jsx("div",{className:"w-8 h-8 border border-red-500/40 rounded-sm flex items-center justify-center bg-black/50",children:e.jsx("span",{className:"text-red-500 text-xs font-bold font-orbitron",children:"CR"})}),e.jsx("span",{className:"text-sm font-orbitron tracking-[0.2em] text-[#eeeeee]/80 group-hover:text-red-400 transition-colors",children:"CIPHER ROOM"})]}),e.jsx("div",{className:"hidden md:flex items-center gap-8",children:d.map(t=>e.jsxs(i,{to:t.path,className:"relative text-xs tracking-[0.15em] text-[#8d8d8d] hover:text-[#eeeeee] transition-colors duration-300 group",children:[t.label,e.jsx("span",{className:"absolute -bottom-1 left-0 w-0 h-[1px] bg-red-500/70 group-hover:w-full transition-all duration-300"}),e.jsx("span",{className:"absolute -bottom-1 left-0 w-full h-[1px] bg-red-500/0 group-hover:shadow-[0_0_6px_rgba(255,27,27,0.5)]"})]},t.label))}),e.jsx("button",{className:"md:hidden text-[#eeeeee]",onClick:()=>r(!a),"aria-label":"Toggle menu",children:a?e.jsx(v,{size:20}):e.jsx(k,{size:20})})]}),a&&e.jsx(f.div,{className:"md:hidden absolute top-full left-0 right-0 bg-[#0a0a0a]/95 border-b border-red-900/20 backdrop-blur-md",initial:{opacity:0,y:-10},animate:{opacity:1,y:0},transition:{duration:.2},children:e.jsx("div",{className:"flex flex-col py-4 px-6 gap-4",children:d.map(t=>e.jsx(i,{to:t.path,className:"text-xs tracking-[0.15em] text-[#8d8d8d] hover:text-[#eeeeee] transition-colors",onClick:()=>r(!1),children:t.label},t.label))})})]})}export{N as default};
