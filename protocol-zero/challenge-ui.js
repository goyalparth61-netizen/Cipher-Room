import {challengeFor,shiftText,ENDS,stageOf} from './campaign.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(name,value,title,description='')=>`<label class="challenge-option"><input type="radio" name="${esc(name)}" value="${esc(value)}"><span><strong>${esc(title)}</strong>${description?`<small>${esc(description)}</small>`:''}</span></label>`;
const check=(name,value,title,description='')=>`<label class="challenge-option"><input type="checkbox" name="${esc(name)}" value="${esc(value)}"><span><strong>${esc(title)}</strong>${description?`<small>${esc(description)}</small>`:''}</span></label>`;
function table(headers,rows){return `<div class="log-table"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
export function challengeMarkup(state){
 const c=challengeFor(state),d=stageOf(state);let body='';
 if(!state.clueRead)body='<div class="challenge-lock"><strong>ACCESS BLOCKED</strong><p>Recover the evidence dossier first. Follow the waypoint to the marked display.</p></div>';
 else if(state.challengeSolved)body='<div class="challenge-lock ok"><strong>VERIFIED</strong><p>Clearance restored. Disconnect and follow the waypoint to the transfer airlock.</p></div>';
 else switch(c.type){
  case 'phishing':body=`<div class="challenge-group"><h3>Archived inbox · select a message to quarantine</h3><div class="choice-list">${c.rows.map(r=>option('message',r.id,r.subject,r.from+' · '+r.details)).join('')}</div><h3>Record all warning indicators</h3><div class="choice-list">${c.indicators.map(([id,label])=>check('indicators',id,label)).join('')}</div></div>`;break;
  case 'network':body=table(c.headers,c.rows)+`<h3>Isolate the compromised host</h3><div class="choice-list compact">${c.rows.map(r=>option('host',r[0],r[0])).join('')}</div>`;break;
  case 'forensics':body=`<h3>Trusted reference · SHA-256</h3><code class="hash-reference">${esc(c.trusted)}</code><h3>Select the unchanged copy</h3><div class="choice-list">${c.rows.map(([id,hash])=>option('file',id,hash,id+' · archived evidence')).join('')}</div>`;break;
  case 'cipher':body=`<div class="cipher-display"><small>ENCRYPTED ARCHIVE</small><strong>${esc(c.encoded)}</strong></div><label class="range-row">Backward shift <input type="range" min="0" max="25" value="0" id="cipherShift"><output id="shiftValue">0</output></label><div class="cipher-display"><small>DECODER PREVIEW</small><strong id="cipherPreview">${esc(c.encoded)}</strong></div><label class="phrase-label">Decoded phrase<input id="decodedPhrase" name="phrase" placeholder="Enter the readable phrase" autocomplete="off" spellcheck="false"></label>`;break;
  case 'secure':body=`<h3>Defensive code-review patches</h3><div class="choice-list">${c.patches.map(([id,title,desc])=>check('patches',id,title,desc)).join('')}</div>`;break;
  case 'sequence':body=`<h3>Build the runbook in order</h3><div id="sequencePool" class="choice-list">${c.actions.map(([id,label])=>`<button type="button" class="small-btn sequence-option" data-action="${esc(id)}">${esc(label)}</button>`).join('')}</div><h3>Execution queue</h3><ol id="sequenceQueue" class="sequence-queue"></ol><button type="button" class="small-btn" id="sequenceReset">Reset queue</button>`;break;
  case 'final':body=`<h3>Confirm the independent evidence</h3><div class="choice-list">${c.proofs.map(([id,label])=>check('proofs',id,label)).join('')}</div><h3>Choose NEXUS's fate</h3><div class="choice-list">${Object.entries(ENDS).map(([id,outcome])=>option('decision',id,id==='isolate'?'Isolate under human oversight':id==='shutdown'?'Authorize a controlled shutdown':'Preserve and disclose the evidence',outcome.text)).join('')}</div>`;break;
 }
 return `<div class="eyebrow">CiPher OS / ${esc(d.workstation)}</div><h2>${esc(c.title)}</h2><p>${esc(c.instructions)}</p><details class="dossier-reference"><summary>Recovered evidence dossier</summary><p>${esc(d.dossier)}</p></details><form id="challengeForm">${body}<p id="challengeFeedback" class="relay-feedback" role="status">${state.challengeSolved?'✓ Complete':state.clueRead?'Select or enter the required evidence.':'Evidence not recovered.'}</p><div class="actions">${state.clueRead&&!state.challengeSolved?'<button class="primary" type="submit" id="challengeSubmit">Verify & restore access</button>':''}<button type="button" class="small-btn" id="challengeClose">Disconnect</button></div></form>`;
}
export function wireChallenge(root,state,onSubmit,onClose){
 const c=challengeFor(state),form=root.querySelector('#challengeForm'),feedback=root.querySelector('#challengeFeedback');
 let sequence=[];
 root.querySelector('#challengeClose').addEventListener('click',onClose);
 if(c.type==='cipher'&&root.querySelector('#cipherShift')){
  const slider=root.querySelector('#cipherShift');slider.addEventListener('input',()=>{root.querySelector('#shiftValue').textContent=slider.value;root.querySelector('#cipherPreview').textContent=shiftText(c.encoded,-Number(slider.value));});
 }
 if(c.type==='sequence'&&root.querySelector('#sequencePool')){
  const draw=()=>{root.querySelector('#sequenceQueue').innerHTML=sequence.map(id=>`<li>${esc(c.actions.find(a=>a[0]===id)[1])}</li>`).join('');root.querySelectorAll('.sequence-option').forEach(b=>b.disabled=sequence.includes(b.dataset.action));};
  root.querySelectorAll('.sequence-option').forEach(b=>b.onclick=()=>{if(!sequence.includes(b.dataset.action)){sequence.push(b.dataset.action);draw()}});
  root.querySelector('#sequenceReset').onclick=()=>{sequence=[];draw()};
 }
 form.addEventListener('submit',event=>{
  event.preventDefault();const data=new FormData(form),p={message:data.get('message'),indicators:data.getAll('indicators'),host:data.get('host'),file:data.get('file'),phrase:data.get('phrase'),patches:data.getAll('patches'),proofs:data.getAll('proofs'),decision:data.get('decision'),sequence:[...sequence]};
  const result=onSubmit(p);feedback.textContent=result.message;feedback.classList.toggle('ok',result.ok);feedback.classList.toggle('danger',!result.ok);
  if(result.ok){root.querySelectorAll('#challengeForm input,#challengeForm button[type="submit"],.sequence-option,#sequenceReset').forEach(el=>el.disabled=true);root.querySelector('#challengeSubmit')?.remove();root.querySelector('#challengeClose').textContent='Disconnect · follow waypoint';}
 });
}
