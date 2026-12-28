import {learningContent,buildLearningPack} from './learning-content.js';
import {treeMarkup,createTreeScene} from './tree-art.js';
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const topics = [
  { title: 'Understand the system', ids: ['web', 'repo', 'stack'] },
  { title: 'Work with the code', ids: ['js', 'react', 'trace'] },
  { title: 'Ship with a team', ids: ['git', 'ship'] },
];
const learningIds = topics.flatMap(topic => topic.ids);

const summaries={web:'Follow a Save click from the browser to the backend and back.',repo:'Understand your codebase and find the right place for a small change.',git:'Follow your work from local files to commits, branches and a reviewed PR.',ship:'Understand how merged code becomes an update users can actually see.',stack:'See how HTML, CSS, JavaScript and TypeScript work together.',js:'Read short JavaScript examples and follow data into the UI.',react:'Follow a user action through events, state and a new render.',trace:'Trace a wrong value from the page to the component that displays it.'};
const flows={web:['Click Save','API request','Backend checks','Saved data','UI confirms'],repo:['README + package.json','Find the screen','Follow the call site','Verify behavior'],git:['Working files','Stage','Commit','Push branch','PR + review'],ship:['Merge','Build','Deploy','Release','Verify'],stack:['TSX source','Build tools','HTML / CSS / JS','Browser + DOM'],js:['Input data','filter: select','map: transform','UI output'],react:['User action','Event handler','Update state','Render with new values'],trace:['Page ID','Props passed down','Local draft / lookup','Displayed value']};
function diagram(id){return `<figure class="lesson-diagram"><figcaption>Follow the flow</figcaption><ol>${flows[id].map(step=>`<li>${escapeHTML(step)}</li>`).join('')}</ol></figure>`;}

const practiceIds = ['debug', 'feature', 'test'];

export function atlasView(lessons, records) {
  const completed = learningIds.filter(id=>records[id]?.done).length;
  const practiced = practiceIds.filter(id=>records[id]?.done).length;
  return `<div class="winter-snow" aria-hidden="true">${Array.from({length:620},(_,i)=>`<i style="--x:${i%3===0?25+(i*23.71)%50:(i*37.7)%100}%;--drift:${(i%2?1:-1)*(20+i%7*9)}px;--size:${i%9===0?5+i%3:1.2+i%5*.6}px;--duration:${i%9===0?10+i%5:17+i%13}s;--delay:-${i*1.71}s;--opacity:${.25+i%6*.12}"></i>`).join('')}</div><svg class="ink-filter-defs" aria-hidden="true" width="0" height="0"><defs><filter id="letter-brush" x="-5%" y="-15%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".13" numOctaves="3" seed="7" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="2.8" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg><section class="merry-intro"><p class="story-brand">Merry Little Commits</p><h1 data-story-title>Welcome. Here’s a gift.</h1><p data-story-caption>A little code, a little courage. Make it yours, one lesson at a time.</p></section>
  <section class="tree-workspace" aria-label="Learning tree">
    <div class="tree-canvas">${treeMarkup(lessons,records)}<div class="start-nudge" aria-hidden="true"><span>Pick a little branch to begin</span><svg viewBox="0 0 100 75"><path d="M12 9C73-2 88 30 58 60M57 43l-1 20 20-5"/></svg></div><div class="tree-group-labels">${topics.map((topic,index)=>`<button data-group="${index}" style="top:${[25,41.5,58][index]}%"><span>0${index+1}</span>${topic.title}</button>`).join('')}</div><div class="tree-rotation"><button data-rotate="-1" aria-label="Rotate tree left">↶</button><span>Drag to turn your tree</span><button data-rotate="1" aria-label="Rotate tree right">↷</button><button data-reset-view>Start from the beginning</button><button data-restore-progress hidden>Back to my progress</button><button data-auto-rotate>Pause rotation</button></div></div>
    <aside id="tree-reader" class="tree-reader" aria-label="Lesson reading area" hidden></aside>
  </section>
  <div class="tree-progress" aria-live="polite"><span><b data-learning-count>${completed}</b> of ${learningIds.length} lessons</span><span hidden><b data-practice-count>${practiced}</b></span></div>
  <section class="tree-gifts" aria-label="Your learning gifts"><p class="merry-eyebrow">A LITTLE SOMETHING TO KEEP</p><div class="gift-row">${[['notes','My learning collection'],['project','Things I made'],['audio','My listening collection']].map(([id,label],index)=>`<button class="learning-gift gift-${id}" data-gift="${id}"><svg viewBox="0 0 80 65" aria-hidden="true"><path d="M12 22h56v37H12z" fill="${['#eee5d6','#b9d8c5','#e5e8d5'][index]}"/><path d="M8 15h64v12H8z" fill="${['#e8decc','#abcdb9','#dadfc4'][index]}"/><path d="M37 15h6v44h-6z" fill="#e44c2d"/><path d="M40 15C16 15 25-4 40 15M40 15C64 15 55-4 40 15" fill="none" stroke="#e44c2d" stroke-width="2"/></svg><span>${label} ↗</span></button>`).join('')}</div><div class="gift-result" aria-live="polite" hidden></div></section>
  <section class="atlas-practice" aria-label="Keep going"><a class="practice-next" href="#day3">Put it into practice →</a></section>`;
}

export function wireAtlas(root, lessons, initialRecords, tools) {
  const workspace = root.querySelector('.tree-workspace');
  const reader = root.querySelector('.tree-reader');
  const branches = [...workspace.querySelectorAll('.tree-branch')];
  const topicPicker=document.createElement('aside');topicPicker.className='topic-picker';topicPicker.hidden=true;topicPicker.setAttribute('aria-label','Lessons in this topic');workspace.append(topicPicker);
  let currentTopic=null;
  function dismissTopic(){topicPicker.hidden=true;currentTopic=null;scene.focusTopic(null);workspace.classList.remove('topic-open');root.querySelectorAll('[data-group]').forEach(button=>button.classList.remove('active'));}

  let celebrationRevealed=false;
  function updateStory(count){
    if(count<8)celebrationRevealed=false;
    else if(!workspace.classList.contains('reading'))celebrationRevealed=true;
    const celebrating=count===8&&celebrationRevealed;
    workspace.classList.toggle('is-unstarted',count===0);
    root.querySelector('.merry-intro').classList.toggle('is-unstarted',count===0);
    const title=root.querySelector('[data-story-title]'),caption=root.querySelector('[data-story-caption]');
    const nextTitle=count===0?'Welcome. Here’s a gift.':celebrating?'You made yourself a gift.':count>=6?'You’re almost there.':'Keep going. You’ve got this.';
    if(title.getAttribute('aria-label')!==nextTitle){
      title.setAttribute('aria-label',nextTitle);
      title.innerHTML=nextTitle.split(' ').map((word,index)=>`<span class="story-word" aria-hidden="true" style="animation-delay:${index*.28}s">${escapeHTML(word)}</span>`).join(' ');
    }
    caption.textContent=count===0?'A little code, a little courage. Make it yours, one lesson at a time.':celebrating?'Look what you’ve grown. A little coding confidence, all yours.':'One lesson, one little win. Your gift is taking shape.';
    root.querySelector('.winter-snow').hidden=!celebrating;
    root.querySelector('.tree-gifts').hidden=count!==8;
    root.querySelector('.atlas-practice').hidden=count!==8;
  }
  updateStory(learningIds.filter(id=>initialRecords[id]?.done).length);
  const entryView=new URLSearchParams(location.search).get('view');
  const sceneRecords=structuredClone(initialRecords);
  const scene=createTreeScene(workspace.querySelector('.learning-tree'),sceneRecords,entryView);
  if(['start','finished','almost'].includes(entryView)){scene.preview(entryView==='start'?'new':entryView==='almost'?'almost':'complete');updateStory(entryView==='start'?0:entryView==='almost'?7:8);root.querySelector('[data-learning-count]').textContent=scene.completedCount;}
  root.querySelectorAll('[data-rotate]').forEach(button=>button.onclick=()=>scene.rotate(Number(button.dataset.rotate)*.35));
  const restoreProgress=root.querySelector('[data-restore-progress]');
  root.querySelector('[data-reset-view]').onclick=()=>{closeReader();scene.reset();scene.preview('new');updateStory(0);restoreProgress.hidden=false;tools.notify('Previewing the beginning. Your saved progress is safe.');};
  restoreProgress.onclick=()=>{scene.preview('actual');updateStory(learningIds.filter(id=>records()[id]?.done).length);restoreProgress.hidden=true;};
  root.querySelectorAll('[data-preview]').forEach(button=>button.onclick=()=>{closeReader();scene.preview(button.dataset.preview);updateStory(button.dataset.preview==='new'?0:button.dataset.preview==='growing'?4:button.dataset.preview==='complete'?8:learningIds.filter(id=>records()[id]?.done).length);root.querySelector('.tree-canvas').scrollIntoView({behavior:'smooth',block:'center'});});
  const autoButton=root.querySelector('[data-auto-rotate]');
  const updateAutoButton=()=>{autoButton.textContent=scene.autoRotation?'Pause rotation':'Resume rotation';autoButton.setAttribute('aria-pressed',String(!scene.autoRotation));};
  autoButton.onclick=()=>{scene.setAutoRotation(!scene.autoRotation);updateAutoButton();};
  updateAutoButton();
  const diagramObserver=new ResizeObserver(()=>{
    root.querySelectorAll('.lesson-diagram ol').forEach(list=>{
      let lastTop=null;
      [...list.children].forEach(item=>{
        const top=item.offsetTop;
        item.classList.toggle('flow-row-start',lastTop===null||Math.abs(top-lastTop)>5);
        lastTop=top;
      });
    });
  });
  function observeDiagrams(){root.querySelectorAll('.lesson-diagram ol').forEach(list=>diagramObserver.observe(list));}
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let closeTimer;
  let openFrame;
  let selected = null;
  let editing = false;
  const records = () => tools.getRecords();

  function closeReader() {
    if(editing){tools.notify('Save your learning content before closing.');return;}
    tools.stopAudio();
    scene.select(null);
    selected = null;
    scene.setReading(false);
    root.querySelector('.merry-intro').inert=false;
    if(openFrame)cancelAnimationFrame(openFrame);
    workspace.classList.remove('reading');
    document.body.classList.remove('lesson-open');
    window.scrollTo({top:0,left:0,behavior:'instant'});
    updateStory(scene.completedCount);
    reader.inert=true;
    closeTimer=setTimeout(()=>{if(selected===null)reader.hidden=true;},media.matches?0:650);
    branches.forEach(branch=>branch.setAttribute('aria-pressed','false'));
    root.querySelectorAll('[data-group], [data-leader]').forEach(item=>item.classList.remove('active'));
  }

  function refreshProgress() {
    updateStory(scene.completedCount);
    root.querySelector('[data-learning-count]').textContent = scene.completedCount;
    root.querySelector('[data-practice-count]').textContent = practiceIds.filter(id=>records()[id]?.done).length;
    const allComplete=learningIds.concat(practiceIds).every(id=>records()[id]?.done);
    const star=root.querySelector('.tree-star');
    star.classList.toggle('lit',allComplete);
    star.setAttribute('aria-label',allComplete?'Learning and practice complete':'Complete lessons and practice to light the star');
  }

  function openLesson(id) {
    if(editing){tools.notify('Save your learning content before switching lessons.');return;}
    dismissTopic();
    scene.select(id);
    const lesson = lessons.find(item=>item.id===id);
    const record = {...(records()[id] ?? {}),done:scene.isPlaced(id)};
    tools.stopAudio();
    selected = id;
    scene.setReading(true);
    root.querySelector('.merry-intro').inert=true;
    editing = false;
    clearTimeout(closeTimer);
    reader.hidden = false;
    reader.inert=false;
    openFrame=requestAnimationFrame(()=>{
      openFrame=requestAnimationFrame(()=>{if(workspace.isConnected&&selected!==null){workspace.classList.add('reading');document.body.classList.add('lesson-open');updateStory(scene.completedCount);window.scrollTo({top:0,left:0,behavior:'instant'});}});
    });
    branches.forEach(branch=>branch.setAttribute('aria-pressed',String(branch.dataset.lesson===id)));
    const topic = topics.find(item=>item.ids.includes(id));
    root.querySelectorAll('[data-group]').forEach(button=>button.classList.toggle('active',topics[Number(button.dataset.group)]===topic));
    workspace.querySelectorAll('[data-leader]').forEach(line=>line.classList.toggle('active',topics[Number(line.dataset.leader)]===topic));
    reader.innerHTML = `<div class="tree-reader-top"><p class="merry-eyebrow">${topic.title}</p></div><h2 tabindex="-1">${escapeHTML(lesson.title)}</h2><p class="reader-goal">${summaries[id]}</p>${tools.audioBriefing()}<article class="lesson-paper"><h3>Learning content</h3><div class="lesson-scroll" tabindex="0" role="region" aria-label="Learning content">${diagram(id)}<div class="learning-text">${escapeHTML(learningContent[id]||lesson.idea)}</div><h4>In practice</h4><p>${escapeHTML(lesson.practice)}</p></div><button class="deeper-button">Go a little deeper ↗</button></article><div class="reader-completion"><button class="ready-check">${record.done?'Try the quick check again':'I think I’m ready →'}</button><p class="completion-help">${record.done?'This branch is already part of your tree.':'Take a quick check to place this branch on your tree.'}</p></div><section class="reader-check" hidden><div class="check-header"><h3>Quick check</h3><p class="check-feedback" role="status"></p></div><p class="check-question">${escapeHTML(lesson.question)}</p><div class="check-options">${lesson.options.map((option,index)=>`<button data-answer="${index}">${escapeHTML(option)}</button>`).join('')}</div></section><dialog class="deeper-dialog"><button class="deeper-close" aria-label="Close deeper explanation">← Back to the lesson</button><p class="merry-eyebrow">A LITTLE DEEPER</p><h2>${escapeHTML(lesson.title)}</h2>${diagram(id)}<h3>How it fits together</h3><p>${escapeHTML(lesson.deep)}</p><h3>A common misunderstanding</h3><p>${escapeHTML(lesson.trap)}</p><h3>Try connecting it to your work</h3><p>${escapeHTML(lesson.practice)}</p></dialog>`;
    const deeper=reader.querySelector('.deeper-dialog');
    reader.querySelector('.deeper-button').onclick=event=>{event.stopPropagation();deeper.showModal();observeDiagrams();};
    observeDiagrams();
    reader.querySelector('.deeper-close').onclick=()=>deeper.close();
    deeper.onclick=event=>{if(event.target===deeper)deeper.close();};
    reader.querySelector('.ready-check').onclick=()=>{
      const check=reader.querySelector('.reader-check');check.hidden=false;
      if(matchMedia('(max-width:900px)').matches)check.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'center'});
    };
    tools.wireAudio(lesson,reader);
    const player=reader.querySelector('#podcast-player');
    const activeBranch=branches.find(branch=>branch.dataset.lesson===id);
    player.addEventListener('play',()=>activeBranch.classList.add('listening'));
    for(const event of ['pause','ended','error'])player.addEventListener(event,()=>activeBranch.classList.remove('listening'));
    reader.querySelectorAll('[data-answer]').forEach(button=>button.onclick=async()=>{
      const feedback=reader.querySelector('.check-feedback');
      const choice=Number(button.dataset.answer);
      const options=[...reader.querySelectorAll('[data-answer]')];
      options.forEach(item=>item.disabled=true);
      try{
        await tools.update(id,'quiz',choice);
        if(choice!==lesson.correct){
          feedback.textContent='Not quite. '+lesson.why+' Try another answer.';
          options.forEach(item=>item.disabled=false);return;
        }
        if(!records()[id]?.done){
          await tools.update(id,'done');
          const branch=branches.find(item=>item.dataset.lesson===id);
          branch.classList.remove('loose');branch.classList.add('placed','just-placed');
          branch.setAttribute('aria-label',lesson.title+', completed');
        }
        scene.complete(id);refreshProgress();feedback.textContent='That’s it! '+lesson.why;
        reader.querySelector('.completion-help').textContent='A little win, saved. Your branch has found its place.';
        tools.notify('Quick check passed. Your branch is on the tree.');
      }catch(error){options.forEach(item=>item.disabled=false);feedback.textContent=error.message;}
    });
  }

  branches.forEach(branch=>{
    branch.onclick=()=>selected===branch.dataset.lesson?closeReader():openLesson(branch.dataset.lesson);
    branch.onkeydown=event=>{
      if(event.key==='Enter'||event.key===' '){event.preventDefault();selected===branch.dataset.lesson?closeReader():openLesson(branch.dataset.lesson);}
    };
  });
  root.querySelectorAll('[data-group]').forEach(button=>button.onclick=()=>{
    const index=Number(button.dataset.group),topic=topics[index];
    if(currentTopic===index){dismissTopic();return;}
    if(selected!==null)closeReader();
    currentTopic=index;scene.focusTopic(index);workspace.classList.add('topic-open');
    root.querySelectorAll('[data-group]').forEach(item=>item.classList.toggle('active',item===button));
    topicPicker.innerHTML=`<p class="merry-eyebrow">${topic.ids.length} LITTLE LESSONS</p><h2>${topic.title}</h2><p class="topic-intro">${['See how a website works, from the codebase to a saved change.','Read the code, follow an interaction, and trace a bug.','Collaborate on a change and get it safely to users.'][index]}</p><ol>${topic.ids.map((id,i)=>`<li><button data-topic-lesson="${id}"><span>0${i+1}</span><div>${escapeHTML(lessons.find(item=>item.id===id).title)}<small>${lessons.find(item=>item.id===id).mins} min · ${scene.isPlaced(id)?'Completed':'Ready to explore'}</small></div><b>↗</b></button></li>`).join('')}</ol>`;
    topicPicker.hidden=false;
    if(matchMedia('(max-width:900px)').matches)topicPicker.scrollIntoView({behavior:media.matches?'instant':'smooth',block:'start'});
    topicPicker.querySelectorAll('[data-topic-lesson]').forEach(item=>item.onclick=()=>openLesson(item.dataset.topicLesson));
  });
  document.onclick=event=>{
    if(!workspace.isConnected||editing)return;
    if(!topicPicker.hidden&&!event.target.closest('.topic-picker,[data-group],.tree-branch')){dismissTopic();}
    if(reader.hidden)return;
    if(!event.target.closest('.tree-branch,.tree-lights a,.tree-reader,.topic-picker,[data-group],[data-open-audio],.tree-rotation'))closeReader();
  };
  document.onkeydown=event=>{if(event.key==='Escape'&&!topicPicker.hidden){dismissTopic();return;}if(event.key==='Escape'&&workspace.isConnected&&!editing&&!reader.querySelector('dialog[open]'))closeReader();};

  const downloadDialog=document.createElement('dialog');
  downloadDialog.className='download-gift-dialog';
  downloadDialog.setAttribute('aria-labelledby','download-gift-title');
  downloadDialog.innerHTML=`<p class="merry-eyebrow">A GIFT TO KEEP</p><h2 id="download-gift-title">Take your little wins with you.</h2><p>想把整个课程带走吗？</p><p>下载一份 Markdown 学习包，包含 8 节课的内容、图解的文字脉络、深入解释、自测答案，以及和 coding agent 合作的提示词。你可以随时复习，也可以把它交给新的 AI 对话作为背景。</p><div class="download-actions"><button data-confirm-download>下载 Markdown ↓</button><button data-dismiss-download>再看看这棵树</button></div><p class="download-result" role="status"></p>`;
  root.append(downloadDialog);
  const openGift=()=>{if(!downloadDialog.open)downloadDialog.showModal();};
  downloadDialog.querySelector('[data-dismiss-download]').onclick=()=>downloadDialog.close();
  downloadDialog.onclick=event=>{event.stopPropagation();if(event.target===downloadDialog)downloadDialog.close();};
  downloadDialog.querySelector('[data-confirm-download]').onclick=()=>{
    const url=URL.createObjectURL(new Blob([buildLearningPack(lessons)],{type:'text/markdown;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='merry-little-commits-learning-pack.md';downloadDialog.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    downloadDialog.querySelector('.download-result').textContent='已发起下载：merry-little-commits-learning-pack.md';
  };
  const giftStar=root.querySelector('.tree-star');
  giftStar.setAttribute('role','button');giftStar.setAttribute('tabindex','0');giftStar.setAttribute('aria-haspopup','dialog');
  giftStar.addEventListener('pointerdown',event=>event.stopPropagation());
  giftStar.onclick=event=>{event.stopPropagation();if(scene.completedCount===8)openGift();};
  giftStar.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(scene.completedCount===8)openGift();}};
  root.querySelectorAll('[data-gift]').forEach(button=>button.onclick=()=>{
    const result=root.querySelector('.gift-result');
    result.hidden=false;
    result.innerHTML='';
    if(button.dataset.gift==='notes'){
      result.hidden=true;openGift();
    } else if(button.dataset.gift==='project') {
      result.innerHTML=`<h3>Things I made</h3><p>Your practice workspace and saved exercise results.</p><a href="./practice/" target="_blank" rel="noopener">Agent Directory project ↗</a><div class="gift-links">${practiceIds.map(id=>`<a href="#${id}">${lessons.find(item=>item.id===id).title} · ${records()[id]?.done?'complete':'continue'} ↗</a>`).join('')}</div>`;
    } else {
      result.innerHTML=`<h3>My listening collection</h3><p>Select a lesson to listen to its episode.</p><div class="gift-links">${learningIds.map(id=>`<button data-open-audio="${id}">${lessons.find(item=>item.id===id).title} ↗</button>`).join('')}</div>`;
      result.querySelectorAll('[data-open-audio]').forEach(item=>item.onclick=()=>{openLesson(item.dataset.openAudio);reader.scrollIntoView({behavior:'smooth',block:'start'});});
    }
  });
  return ()=>{downloadDialog.remove();document.body.classList.remove('lesson-open');diagramObserver.disconnect();scene.dispose();clearTimeout(closeTimer);if(openFrame)cancelAnimationFrame(openFrame);};
}
