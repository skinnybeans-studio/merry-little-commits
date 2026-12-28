import {browserAPI} from './browser-state.js';
import {atlasView,wireAtlas} from './atlas.js';
import {days,lessons} from './course.js';
import {flows,files,agents,cases,starter,stages,scenarios} from './labs.js';
const $=(s,r=document)=>r.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lnk=(id,label,cls='')=>`<a class="${cls}" href="#${id}">${label}</a>`;
const stamp=(s)=>`<div class="eyebrow">${s}</div>`;
let state,timer,queue=Promise.resolve(),disposeAtlas;
const rec=id=>state.records[id]||{quiz:[],thread:[]};
const completed=()=>lessons.filter(x=>rec(x.id).done).length;
const resume=()=>!rec(state.last).done?state.last:lessons.find(x=>!rec(x.id).done)?.id||'review';
async function api(path,data){return browserAPI(path,data);}

function notify(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',5500);}
function update(id,action,value){
 const request=queue.then(async()=>{const result=await api('update',{id,action,value});state=result.state;});
 queue=request.catch(()=>{});return request;
}
function bind(root,selector,fn){$(selector,root)?.addEventListener('click',async e=>{try{await fn(e);}catch(err){notify(err.message);}});}
const track=(p)=>`<div class="track" role="progressbar" aria-label="Lessons completed" aria-valuenow="${p}"><i style="width:${p}%"></i></div>`;
function nav(route){
 const home=route==='overview'||route==='map';
 $('#nav').replaceChildren();
 $('#top').innerHTML=home?'':`<a href="#overview">← My learning tree</a><span>${h(lessons.find(l=>l.id===route)?.title||({review:'Progress & review'}[route]||days[Number(route.at(-1))-1]))}</span>`;
 $('#top').hidden=home;
 document.body.classList.toggle('atlas-home',home);
}
const dayRows=i=>lessons.filter(l=>l.day===i).map(l=>lnk(l.id,`<span class="lesson-dot ${rec(l.id).done?'done':''}">${rec(l.id).done?'✓':'○'}</span><strong>${l.title}</strong><small>${l.mins} min</small><span>→</span>`,'lesson-row')).join('');
function overview(){
 const p=Math.round(completed()/lessons.length*100);
 return `<section class="hero"><div>${stamp('THE FOUR-DAY INTENSIVE')}<h1>Engineering<br>for designers<span>.</span></h1><p>Go from reading a production codebase to shipping a scoped change. Learn the system, practice the workflow, then teach it back.</p>${lnk(resume(),'Continue learning &nbsp; →','primary')}</div><div class="hero-art" aria-hidden="true"><svg viewBox="0 0 310 230"><path d="M40 115H105L154 45H270M105 115L154 185H270M105 115H270" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 5"/><g fill="#eff2fb" stroke="currentColor" stroke-width="1.4"><rect x="23" y="98" width="34" height="34" rx="5"/><circle cx="105" cy="115" r="9"/><rect x="154" y="24" width="102" height="42" rx="5"/><rect x="154" y="94" width="102" height="42" rx="5"/><rect x="154" y="164" width="102" height="42" rx="5"/></g><g fill="currentColor" font-size="11" font-family="monospace"><text x="33" y="119">↗</text><text x="174" y="49">01 · READ</text><text x="174" y="119">02 · BUILD</text><text x="174" y="189">03 · SHIP</text></g></svg></div></section><section class="progress-bar"><div>${stamp('BOOTCAMP PROGRESS')}<b>${completed()} of ${lessons.length} lessons complete</b></div>${track(p)}<strong>${p}%</strong></section><div class="section-head"><div>${stamp('THE CURRICULUM')}<h2>Your learning path</h2></div>${lnk('map','Explore knowledge map →','subtle')}</div><div class="day-grid">${days.map((d,i)=>`<section class="panel"><div class="day-head">${stamp('DAY 0'+(i+1))}<h3>${d}</h3></div>${dayRows(i+1)}</section>`).join('')}</div>`;
}
const mapIds=['web','repo','git','ship','stack','js','react','trace','debug','feature','test','capstone'];
function mapView(){
 return `${stamp('SYSTEMS THINKING')}<h1>Knowledge map</h1><p class="lede">Follow the connections from a browser interaction to a verified release. Pick a node to explore it at three depths.</p><section class="panel map">${[0,1,2].map((x)=>`<div class="map-row">${mapIds.slice(x*4,x*4+4).map((id,j)=>`<button class="node" data-node="${id}">${lessons.find(l=>l.id===id).title}</button>${j<3?'<span aria-hidden="true">→</span>':''}`).join('')}</div>${x<2?'<div class="map-link" aria-hidden="true">↓</div>':''}`).join('')}</section><section id="node-detail" class="panel pad"></section>`;
}
function review(){
 return `${stamp('LEARNING RECORD')}<h1>Progress & review</h1><p class="lede">Completion tracks practice. Tutor assessments record the understanding you demonstrated in an explanation.</p><div class="metrics"><div><b>${completed()} / ${lessons.length}</b>Lessons completed</div><div><b>${lessons.filter(l=>rec(l.id).mastery?.level==='demonstrated').length}</b>Concepts demonstrated</div><div><b>${lessons.filter(l=>rec(l.id).lab?.passed).length}</b>Passing exercise runs</div></div><section class="panel pad"><h2>Revisit concepts</h2>${lessons.map(l=>{const r=rec(l.id);return `<div class="review-row">${lnk(l.id,h(l.title))}<span class="pill">${h(r.mastery?.level||'unassessed')}</span>${r.mastery?.gaps?.length?`<p>${r.mastery.gaps.map(h).join(' · ')}</p>`:''}</div>`;}).join('')}</section><section class="panel pad"><h2>Your data</h2><p>${state.usage.calls} tutor calls · ${state.usage.input.toLocaleString()} input tokens · ${state.usage.output.toLocaleString()} output tokens</p><button id="export">Export JSON</button> <button id="reset">Reset progress</button></section>`;
}
const flowIcons=[
 '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-15-2h1"/>',
 '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16"/>',
 '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M6 7h2m-2 9h2"/>',
 '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
 '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
];
function flowDiagram(lesson, steps){
 const isWeb=lesson.id==='web';
 return `<div class="flow-board">
  <div class="flow-caption"><span>${isWeb?'REQUEST TRACE':'WORKFLOW TRACE'}</span><span id="flow-count">01 / ${String(steps.length).padStart(2,'0')}</span></div>
  ${isWeb?'<div class="outcomes" aria-label="Request outcome"><button data-outcome="success" aria-pressed="true">200 · Saved</button><button data-outcome="denied" aria-pressed="false">403 · Denied</button></div>':''}
  <div class="flow" aria-label="Interactive diagram">${steps.map(([name],i)=>`<button data-step="${i}" aria-pressed="${!i}"><svg viewBox="0 0 24 24" aria-hidden="true">${flowIcons[i%flowIcons.length]}</svg><span>${name}</span></button>`).join('')}</div>
  <p id="flow-text" aria-live="polite">${h(steps[0][1])}</p>
 </div>`;
}
const deniedSteps=[
 'The browser sends the same Save request and shows a pending state.',
 'The API routes the request to the backend.',
 'The backend checks edit permission and returns 403 Forbidden.',
 'No write occurs. The stored record stays the same.',
 'The browser clears pending state, restores any optimistic edit, and explains that Save was denied.'
];
function practice(l){
 const scenario=scenarios[l.id],flow=flows[l.id];
 const git=l.id==='git'?`<div class="git-lab"><h3>Three-way merge lab</h3><p>Both branches start at <code>a0</code> and edit the same line.</p><pre>main        a0 ── b1   label = 'Team agents'
                ╲
your branch      c1   label = 'Shared agents'</pre><button id="integrate">Merge main into your branch</button><div id="conflict" aria-live="polite"></div></div>`:' ';
 const code=['debug','feature','capstone'].includes(l.id);
 const explorer=['repo','stack','react','trace','capstone'].includes(l.id);
 return `${flow?flowDiagram(l,flow):''}
 ${git}
 ${scenario?`<div class="scenario"><p>${h(scenario[0])}</p><div class="actions">${scenario[1].map(([a],i)=>`<button data-scenario="${i}" aria-pressed="false">${h(a)}</button>`).join('')}</div><p id="scenario-result" aria-live="polite"></p></div>`:''}
 ${explorer?`<div class="explorer"><div id="files" aria-label="Project files">${Object.keys(files).map((f,i)=>`<button data-file="${i}" aria-pressed="${f==='App.tsx'}">${h(f)}</button>`).join('')}</div><div class="source"><p id="annotation"></p><pre id="source-code"></pre></div></div><div class="preview"><label>Search agents <input id="query" placeholder="Try atlas"></label><div id="agents" aria-live="polite"></div><p id="data-flow" class="muted"></p></div>`:''}
 ${code?`<div class="exercise"><h3>Fix the existing search function</h3><p>Keep the existing function name. Make search case insensitive, trim the query, preserve all records for blank search, and handle a missing name. Run the fixtures to see the result.</p><label class="sr" for="code">JavaScript search function</label><textarea spellcheck="false" maxlength="6000" id="code" class="code">${h(rec(l.id).lab?.code||starter)}</textarea><div class="actions"><button id="run" class="primary">Run tests</button></div><div id="test-output" aria-live="polite">${rec(l.id).lab?.passed?'Last saved run: all cases passed.':''}</div></div>`:''}`;
}
const foundations={
 repo:[
  ['README.md · Start here','A README is written for people. Look for what the project does, how to run it, and where the main parts live. It gives you a starting map.'],
  ['package.json · Commands and dependencies','Open scripts to see named commands like dev and test. Open dependencies to see what the application uses. The lockfile records the resolved versions so installations can be reproduced.'],
  ['.ts and .tsx · Read the file’s role','Both are TypeScript. A .tsx file can contain JSX, the markup-like syntax React uses for UI. A page and a shared component can both be .tsx. Read what each file exports and where it is used.'],
  ['Routes, screens and shared components','A route connects a URL to a screen. The screen can assemble shared components and pass them different inputs. Follow imports to see what the screen uses, then search for callers to see what else shares it.']
 ],
 git:[['Working files, commits and branches','Your working files are what you can edit now. A commit records a snapshot. A branch is a named pointer that moves as you commit. Two branches can start from the same snapshot and then diverge.'],['Local and remote','Commit records work in your local repository. Push sends commits and updates a branch on a remote. A pull request proposes bringing one branch into another and gives teammates a place to review it.']],
 ship:[['Build, deploy and release','A build produces runnable output. Deploy puts a version into an environment. Release makes a feature available to users. A deployed feature can remain hidden behind a flag.']],
 stack:[['What the browser receives','HTML describes structure, CSS styles it, and JavaScript runs behavior. TypeScript is transformed into JavaScript. React helps describe UI, and a framework can add conventions for routing and building the app.']],
 js:[['Read the data before the expression','An agent is an object with fields like name. A list of agents is an array. A filter checks each object and keeps the objects whose check returns true. A TypeScript type describes the expected shape, but data from an API can still arrive in a different shape.']],
 react:[['Component, props and state','A component describes a piece of UI. Props are inputs from its caller. State is information React remembers between renders. When search text changes, React renders again with the new state.']],
 trace:[['Find who owns the behavior','The input captures what the user typed. The component that owns the query decides which records match. The list displays the result it receives. Locate the decision before editing.']],
 debug:[['Expected, observed, and evidence','Write down what should happen and what actually happens. Reproduce it with the smallest example. The error tells you where the program failed. The input helps you find why.']],
 feature:[['Turn the ticket into examples','Acceptance criteria describe visible outcomes. For search, compare mixed case, extra spaces, a blank query, and an empty result before you decide what logic to change.']],
 test:[['Choose a test by what it proves','A unit test checks one function in isolation. An integration test checks that parts work together. A smoke test checks that the deployed app can still perform a basic task.']],
 capstone:[['Know the checkpoints','A ticket describes the change. A branch holds your edits. A pull request invites review. Merge puts the approved change into the shared branch. Deploy and validate it in an environment before calling it shipped.']]
};
function foundationPanel(lesson){
 const items=foundations[lesson.id];
 if(!items)return '';
 return `<div class="foundation-panel"><h3>Before you start</h3>
 <p class="muted">${lesson.id==='repo'?'Read the project from the root, then follow one screen into the code. This is an example layout.':'Get familiar with the pieces you’ll use in the example.'}</p>
 ${lesson.id==='repo'?'<pre aria-label="Example project structure">agent-dashboard/\n├── README.md\n├── package.json\n├── package-lock.json\n└── src/\n    ├── pages/AgentSettings.tsx\n    ├── components/ErrorBanner.tsx\n    └── api/agents.ts</pre>':''}
 ${items.map(([title,body])=>`<details open><summary>${h(title)}</summary><p>${h(body)}</p></details>`).join('')}</div>`;
}

const webConcepts=[
 ['Caching · Why the list can show Scout', 'After the rename succeeds, the detail view may show Atlas from the save response while the list still uses a previously loaded copy. A cache can speed up reads. The rename still has to reach the service that owns the record.'],
 ['Optimistic updates · What the UI can show early', 'The interface can show Atlas while Save is pending. If the server rejects the write, restore the confirmed Scout in the list and keep Atlas in the edit form as a draft. If the connection drops, the outcome is unknown until the app checks the server again.'],
 ['Hosting · Where the request goes', 'Hosting is where the page and backend run. A staging build can send its Save request to a staging backend and database, while production uses separate data. The same screen can look identical in both environments.']
];
const extraReview={
 web:[
  ['The save response confirms Atlas, but the list shows Scout. What do you know?', 'The rename was confirmed and the views disagree. The list may still be using older data. The difference alone does not identify which cache or state is responsible.'],
  ['The connection drops after Save. Is the new name stored?', 'The outcome is unknown. The request may not have arrived, or the reply may have been lost after the write. Keep the draft and check the current record after reconnecting.'],
  ['A rename works in staging. Will it change production data?', 'Usually no. The two environments can run the same code with separate backends or databases. Check which environment the request used.']
 ],
 repo:[
  ['Where would you find the command that runs tests?', 'Check the scripts section of package.json. The README may explain when and how to run it.'],
  ['Does a .tsx filename tell you whether it is a shared component?', 'It tells you the file can contain JSX. Check its export and callers to find its role.'],
  ['Where do you start when opening an unfamiliar repo?', 'Read the README and package scripts. Use the visible label or route to locate the screen, then follow its imports.'],
  ['A shared component renders the label. What should you check before editing it?', 'Check its callers and nearby tests. If only one screen should change, prefer changing what that screen passes to the shared component.']
 ]
};
function reviewCards(lesson){
 const cards=[
  [lesson.question,lesson.options[lesson.correct]+'. '+lesson.why],
  ...(extraReview[lesson.id]||[['What is a common mistake in this workflow?',lesson.trap]])
 ];
 return `<section class="panel pad"><div class="section-label">02 / REVIEW</div>
 <h2>Knowledge check</h2><p class="muted">Think of an answer, then flip the card to compare.</p>
 <div class="review-cards">${cards.map(([question,answer],index)=>`
 <details class="review-card">
  <summary><span class="card-number">${String(index+1).padStart(2,'0')}</span>
  <span>${h(question)}</span><span class="flip-label" aria-hidden="true"></span></summary>
  <p>${h(answer)}</p>
 </details>`).join('')}</div></section>`;
}

function audioBriefing(){
 return `<section class="audio-briefing" aria-labelledby="audio-title">
 <div class="audio-heading"><span aria-hidden="true">♫</span><div>
 <h2 id="audio-title" class="sr">Lesson podcast</h2><p id="audio-description">Listen at your own pace.</p>
 </div></div>
 <audio id="podcast-player" aria-label="Lesson podcast" preload="metadata" hidden></audio><div class="minimal-player" hidden><div class="player-seek"><input class="audio-seek" type="range" min="0" max="100" step=".1" value="0" aria-label="Audio progress"><div class="player-times"><span data-elapsed>0:00</span><span data-duration>—:—</span></div></div><div class="player-transport"><button data-audio-back aria-label="Back 15 seconds"><svg viewBox="0 0 28 28" aria-hidden="true"><g transform="translate(2 2)"><path d="M8 7H3V2M3 7a10 10 0 1 1-1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif" font-size="8">15</text></g></svg></button><button data-audio-play aria-label="Play podcast"><span>▶</span></button><button data-audio-forward aria-label="Forward 15 seconds"><svg viewBox="0 0 28 28" aria-hidden="true"><g transform="translate(2 2)"><path d="M16 7h5V2M21 7a10 10 0 1 0 1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif" font-size="8">15</text></g></svg></button></div></div>

 <p id="audio-status" role="status"></p></section>`;
}

function stopAudio(){
 $('#podcast-player')?.pause();
 if(podcastUrl){URL.revokeObjectURL(podcastUrl);podcastUrl=null;}
}

let podcastUrl;
let podcastDatabase;
async function podcastStore(lessonId,file){
 podcastDatabase??=new Promise((resolve,reject)=>{
  const request=indexedDB.open('fieldwork-podcasts',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('episodes');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
 const database=await podcastDatabase;
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction('episodes',file?'readwrite':'readonly');
  const episodes=transaction.objectStore('episodes');
  const request=file?episodes.put(file,lessonId):episodes.get(lessonId);
  transaction.oncomplete=()=>resolve(file||request.result);
  transaction.onabort=()=>reject(transaction.error);
 });
}

function wireAudio(lesson,root){
 const picker=$('#podcast-file',root),player=$('#podcast-player',root);
 const status=$('#audio-status',root),description=$('#audio-description',root);
 const ui=$('.minimal-player',root),seek=$('.audio-seek',root),play=$('[data-audio-play]',root);
 const clock=seconds=>{if(!Number.isFinite(seconds))return '—:—';return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');};
 const sync=()=>{if(!player.src)return;ui.hidden=false;const duration=player.duration;seek.disabled=!Number.isFinite(duration);seek.value=duration?player.currentTime/duration*100:0;$('[data-elapsed]',root).textContent=clock(player.currentTime);$('[data-duration]',root).textContent=clock(duration);play.querySelector('span').textContent=player.paused?'▶':'Ⅱ';play.setAttribute('aria-label',player.paused?'Play podcast':'Pause podcast');};
 for(const event of ['loadedmetadata','timeupdate','play','pause','ended','durationchange'])player.addEventListener(event,sync);
 play.onclick=async()=>{if(player.paused){try{await player.play();}catch{status.textContent='Could not start playback. Please try again.';}}else player.pause();};
 $('[data-audio-back]',root).onclick=()=>{player.currentTime=Math.max(0,player.currentTime-15);};
 $('[data-audio-forward]',root).onclick=()=>{if(Number.isFinite(player.duration))player.currentTime=Math.min(player.duration,player.currentTime+15);};
 seek.oninput=()=>{if(Number.isFinite(player.duration))player.currentTime=Number(seek.value)/100*player.duration;};
 const show=file=>{
  if(!file||!player.isConnected)return;
  if(podcastUrl)URL.revokeObjectURL(podcastUrl);
  podcastUrl=URL.createObjectURL(file);
  player.src=podcastUrl;
  player.hidden=true;ui.hidden=false;
  description.textContent='想听着学？这是这节课的播客版。';
 };
 player.onerror=()=>{status.textContent='This audio could not play. Try a different file format.';};
 const included={stack:'现代前端工程',js:'TSX 代码与降级 UI',react:'React 状态更新与重新渲染',trace:'追踪数据流',web:'点击 Save 后数据去哪了',repo:'安全改报错文案',git:'改的代码去哪了',ship:'代码合并后如何真正上线'};
 if(included[lesson.id]){
  player.src='./audio/'+lesson.id+'.m4a';player.hidden=true;ui.hidden=false;
  description.textContent='想听着学？这是这节课的播客版。';

 }
 const restore=included[lesson.id]?Promise.resolve():podcastStore(lesson.id).then(file=>{if(file)show(file);else description.textContent='Audio for this lesson is coming soon.';}).catch(()=>{
  status.textContent='Saved audio could not be loaded in this browser.';
 });
 if(picker)picker.onchange=async()=>{
  const file=picker.files[0];
  if(!file)return;
  picker.disabled=true;
  try{
   await restore;
   show(await podcastStore(lesson.id,file));
   status.textContent='Podcast saved in this browser.';
  }catch{
   status.textContent='Podcast could not be saved. Try again or choose a smaller file.';
  }finally{
   picker.value='';
   picker.disabled=false;
  }
 };
}

function lesson(l){
 const r=rec(l.id),next=lessons[lessons.indexOf(l)+1]?.id||'review';
 return `${lnk('day'+l.day,'← Day '+l.day+' overview','subtle')}${stamp('DAY 0'+l.day+' &nbsp; / &nbsp; '+l.mins+' MIN EST.')}<h1>${l.title}</h1><p class="lede">${h(l.idea)}</p><div class="lesson-layout"><div class="lesson-body"><section class="panel pad"><div class="section-label">01 / CORE LESSON</div><h2>${l.id==='web'?'What happens after Save?':l.id==='repo'?'Find where a change belongs':'In the workflow'}</h2><p class="muted">Follow the example and connect each concept to the work.</p>${foundationPanel(l)}${r.notes?`<section class="integrated-learning"><h3>Learning content</h3><div class="learning-text">${h(r.notes)}</div></section>`:''}<p>${h(l.practice)}</p>${practice(l)}${l.id==='web'?`<div class="workflow-concepts"><h3>Three concepts in this workflow</h3>${webConcepts.map(([title,body])=>`<details><summary>${h(title)}</summary><p>${h(body)}</p></details>`).join('')}</div>`:''}<details><summary>Deep dive</summary><p>${h(l.deep)}</p></details><div class="callout"><b>Watch for this misconception</b><p>${h(l.trap)}</p></div></section>
 ${l.id==='capstone'?'<section class="panel pad" id="delivery"></section>':''}
 ${reviewCards(l)}
 <div class="actions end"><button id="done" class="primary" ${r.done?'disabled':''}>${r.done?'✓ Complete':'Mark lesson complete'}</button>${lnk(next,'Next lesson →','subtle')}</div>${['debug','feature','capstone'].includes(l.id)?`<p class="muted">Pass the code exercise${l.id==='capstone'?' and finish the delivery simulation':''} before marking this lesson complete.</p>`:''}</div>
 <div class="lesson-sidebar">${audioBriefing()}<details class="panel pad lesson-notes"><summary>Edit learning content</summary><label class="sr" for="notes">Learning content</label><textarea maxlength="6000" id="notes" placeholder="Your learning content">${h(r.notes)}</textarea><button id="save-notes">Save learning content</button></details></div></div>`;
}
function delivery(l){
 const el=$('#delivery'),stage=rec(l.id).stage||0,s=stages[stage];
 el.innerHTML=`<div class="section-label">DELIVERY LAB · SIMULATED</div><h2>From issue to staging</h2><p class="muted">${stage} / 14 steps complete. Commands here illustrate the workflow.</p><div class="stage-list">${stages.map(([title],i)=>`<button data-stage-view="${i}" ${i>stage?'disabled':''} aria-pressed="${i===stage}">${i<stage?'✓ ':''}${title}</button>`).join('')}</div><div id="stage-detail">${s?`<h3>${s[0]}</h3><small>${s[1]}</small><p>${h(s[2])}</p>${stage===10?'<label for="revision">Review response</label><textarea maxlength="6000" id="revision"></textarea>':''}<div class="actions"><button id="good">${h(s[3])}</button><button id="bad">${h(s[4])}</button></div><p id="stage-feedback" aria-live="polite"></p>`:'<p>Staging validated in the simulation. Finish your PR summary and rollout plan below.</p>'}</div>`;
 el.querySelectorAll('[data-stage-view]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.stageView);if(i===stage){delivery(l);return;}const v=stages[i];$('#stage-detail').innerHTML=`<h3>${h(v[0])}</h3><p>${h(v[1])} · ${h(v[2])}</p><p>Recorded: ${h(v[3])}</p>`;});
 bind(el,'#bad',()=>$('#stage-feedback').textContent=s[5]);
 bind(el,'#good',async e=>{
 e.currentTarget.disabled=true;
 try{
 if([3,5].includes(stage)&&!rec(l.id).lab?.passed)throw Error('Pass the code lab before continuing.');
 if(stage===10){const v=$('#revision').value.trim();if(!v)throw Error('Write your review response first.');await update(l.id,'revision',v);}
 await update(l.id,'stage',stage+1);delivery(l);
 }finally{if($('#good',el))$('#good',el).disabled=false;}
 });
}
async function runCode(code){
 const frame=document.createElement('iframe');frame.hidden=true;frame.title='Isolated code runner';frame.sandbox='allow-scripts';frame.src='./runner.html';
 const token=crypto.randomUUID();
 return new Promise((resolve,reject)=>{
 const done=(err,result)=>{clearTimeout(timeout);removeEventListener('message',receive);frame.remove();err?reject(Error(err)):resolve(result);};
 const receive=e=>{if(e.source!==frame.contentWindow||e.data?.token!==token)return;const v=e.data.result;if(!Array.isArray(v)||v.length!==cases.length)return done(typeof v==='string'?v:'The runner returned invalid results.');done(null,v);};
 const timeout=setTimeout(()=>done('Runner timed out. Check for loops or syntax errors.'),4200);
 addEventListener('message',receive);frame.onload=()=>frame.contentWindow.postMessage({code,cases,token},'*');document.body.append(frame);
 });
}
function wireLesson(l,root){
 wireAudio(l,root);
 if(l.id==='capstone')delivery(l);
 bind(root,'#integrate',()=>{
  const el=$('#conflict');
  el.innerHTML='<p><b>Merge paused:</b> resolve the conflict and retain both meanings.</p><pre>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD\n label = Shared agents\n=======\n label = Team agents\n&gt;&gt;&gt;&gt;&gt;&gt;&gt; main</pre><label for="resolution">Resolved label</label> <input id="resolution" maxlength="100"> <button id="resolve">Stage and check</button><p id="merge-result" aria-live="polite"></p>';
  bind(el,'#resolve',()=>{
   const label=$('#resolution').value.trim();
   $('#merge-result').textContent=!label?'Provide a label first.':/shared/i.test(label)&&/team/i.test(label)?'Simulated check passed: both requested terms are present. You can commit the resolution to finish the merge. Confirm the final wording with the other author.':'Simulated check failed: include both “shared” and “team” to preserve the ticket requirements.';
  });
 });

 root.querySelectorAll('[data-scenario]').forEach(button=>button.onclick=()=>{
  $('#scenario-result',root).textContent=scenarios[l.id][1][Number(button.dataset.scenario)][1];
  root.querySelectorAll('[data-scenario]').forEach(option=>option.setAttribute('aria-pressed',option===button));
 });
 const steps=flows[l.id];
 if(steps){
  let outcome='success',step=0;
  const board=$('.flow-board',root);
  const drawFlow=()=>{
   board.dataset.outcome=outcome;
   board.querySelectorAll('[data-step]').forEach(button=>{
    const index=Number(button.dataset.step);
    button.setAttribute('aria-pressed',index===step);
    button.classList.toggle('blocked',outcome==='denied'&&index===3);
   });
   $('#flow-count',board).textContent=String(step+1).padStart(2,'0')+' / '+String(steps.length).padStart(2,'0');
   $('#flow-text',board).textContent=outcome==='denied'?deniedSteps[step]:steps[step][1];
  };
  board.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{step=Number(button.dataset.step);drawFlow();});
  board.querySelectorAll('[data-outcome]').forEach(button=>button.onclick=()=>{
   outcome=button.dataset.outcome;
   board.querySelectorAll('[data-outcome]').forEach(option=>option.setAttribute('aria-pressed',option===button));
   step=outcome==='denied'?2:0;
   drawFlow();
  });
 }
 if($('#query')){
 const draw=()=>{
 const q=$('#query').value.toLowerCase().trim(),list=agents.filter(a=>!q||a.name?.toLowerCase().includes(q));
 $('#agents').innerHTML=list.length?list.map(a=>`<span class="agent"><i></i>${h(a.name??'Unnamed agent')}</span>`).join(''):'<span>No matching agents</span>';
 $('#data-flow').textContent='SearchBar event → App query '+JSON.stringify($('#query').value)+' → AgentList receives '+list.length+' records';
 };
 $('#query').oninput=draw;draw();
 const select=i=>{const [a,code]=Object.values(files)[i];$('#annotation').textContent=a;$('#source-code').textContent=code;
 const labels=['preview','preview','query','agents','agents','data-flow','data-flow'];
 root.querySelectorAll('.highlight').forEach(x=>x.classList.remove('highlight'));
 (labels[i]==='preview'?$('.preview'):$('#'+labels[i]))?.classList.add('highlight');
 root.querySelectorAll('[data-file]').forEach(x=>x.setAttribute('aria-pressed',Number(x.dataset.file)===i));
 };
 root.querySelectorAll('[data-file]').forEach(x=>x.onclick=()=>select(Number(x.dataset.file)));select(1);
 }
 const notes=$('#notes'),code=$('#code');
 bind(root,'#save-notes',async()=>{await update(l.id,'notes',notes.value);const text=$('.integrated-learning .learning-text',root);if(text)text.textContent=notes.value;notify('Learning content saved.');});
 bind(root,'#done',async e=>{await update(l.id,'done');e.target.textContent='✓ Complete';e.target.disabled=true;notify('Lesson completed.');});
 bind(root,'#run',async e=>{
 const button=e.currentTarget,output=$('#test-output'),submission=code.value;button.disabled=true;output.textContent='Running fixtures…';
 try{
 const results=await runCode(submission),passed=results.every(x=>x.ok===true);
 output.innerHTML=results.map((x,i)=>`<p class="${x.ok?'pass':'fail'}"><b>${x.ok?'✓':'×'} ${h(cases[i].label)}</b>${x.ok?'':' · '+h(x.error||('Expected '+JSON.stringify(cases[i].expected)+', got '+JSON.stringify(x.actual)))}</p>`).join('');
 await update(l.id,'lab',{code:submission,passed});
 }catch(err){output.textContent=err.message;await update(l.id,'lab',{code:submission,passed:false});}finally{button.disabled=false;}
 });
}
function render(){
 disposeAtlas?.();disposeAtlas=null;
 if(podcastUrl){
  $('#podcast-player')?.pause();
  URL.revokeObjectURL(podcastUrl);
  podcastUrl=null;
 }
 let route=location.hash.slice(1)||'overview';
 if(!['overview','map','review','day1','day2','day3','day4',...mapIds].includes(route))route='overview';
 const root=$('#main'),l=lessons.find(l=>l.id===route);
 nav(route);
 root.innerHTML=l?lesson(l):(route==='overview'||route==='map')?atlasView(lessons,state.records):route==='review'?review():`${stamp('DAY 0'+route.at(-1))}<h1>${days[Number(route.at(-1))-1]}</h1><p class="lede">${['Build a mental model of the web and the delivery lifecycle.','Trace an unfamiliar application and change the right file.','Investigate failures, scope a change and prove it works.','Take a scoped search fix through a complete delivery rehearsal.'][Number(route.at(-1))-1]}</p><section class="panel">${dayRows(Number(route.at(-1)))}</section>`;
 if(l){wireLesson(l,root);update(l.id,'visit').catch(e=>notify(e.message));}
 if(route==='overview'||route==='map')disposeAtlas=wireAtlas(root,lessons,state.records,{getRecords:()=>state.records,update,notify,audioBriefing,wireAudio,stopAudio});
 bind(root,'#export',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='fieldwork-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 bind(root,'#reset',async()=>{if(!confirm('Erase local learning progress, answers and tutor conversations?'))return;await queue;state=(await api('reset',{})).state;render();notify('Progress reset.');});
}
try{({state}=await api('state'));render();addEventListener('hashchange',()=>{if(location.hash==='#main')return;render();scrollTo(0,0);$('#main').focus({preventScroll:true});});}catch(e){$('#main').textContent='Could not load the workspace: '+e.message;}
