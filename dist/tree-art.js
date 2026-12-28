const groups = [['web','repo','stack'], ['js','react','trace'], ['git','ship']];
const tiers = [
  {top:188,height:145,radius:120},
  {top:298,height:165,radius:188},
  {top:425,height:190,radius:263},
];
const colors = ['#075e45','#06b5bb','#61b8a3'];
const svgNS = 'http://www.w3.org/2000/svg';
const noise = (index,seed) => {
  const value = Math.sin(index*78.233+seed*17.197)*43758.5453;
  return value-Math.floor(value);
};
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function treeMarkup(lessons,records) {
  return `<svg class="learning-tree rotatable-tree" viewBox="0 0 820 960" tabindex="0" role="group" aria-label="Your coding tree. Drag to rotate, or use the left and right arrow keys.">
  <defs><linearGradient id="plate-porcelain" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffcf2"/><stop offset=".5" stop-color="#f8f0e2"/><stop offset="1" stop-color="#e4d3c5"/></linearGradient><linearGradient id="plate-well" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ead8ca"/><stop offset=".35" stop-color="#fff9ea"/><stop offset="1" stop-color="#f8f4e7"/></linearGradient><filter id="porcelain-grain" x="-5%" y="-15%" width="110%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="9" result="grain"/><feColorMatrix in="grain" type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="soft-light"/></filter></defs><g class="tree-plate" aria-hidden="true" filter="url(#porcelain-grain)" transform="translate(0 -101) scale(1 1.2)"><ellipse cx="430" cy="683" rx="382" ry="120" fill="#e7d6ca"/><ellipse cx="430" cy="672" rx="390" ry="118" fill="url(#plate-porcelain)"/><ellipse cx="430" cy="669" rx="330" ry="87" fill="none" stroke="#efddd1" stroke-width="9" opacity=".65"/><ellipse cx="430" cy="670" rx="312" ry="77" fill="url(#plate-well)"/><g fill="#fffdf7" stroke="#cedde6" stroke-width="1.2"><path d="M140 694Q167 671 198 682Q229 653 265 675Q296 669 324 695Q251 734 140 694Z"/><path d="M519 707Q549 677 581 692Q612 660 647 686Q680 675 710 705Q632 748 519 707Z"/><path d="M325 737Q343 725 368 731Q386 722 409 734Q382 748 325 737Z"/></g></g>
  <g class="tree-leaders" aria-hidden="true">${tiers.map((tier,index)=>`<path data-leader="${index}"/><circle data-anchor="${index}" r="3"/>`).join('')}</g>
  <g class="tree-ghosts" aria-hidden="true"></g>
  <g class="tree-batches">${groups.flat().map(id=>`<g class="tree-branch ${records[id]?.done?'placed':'loose'}" data-lesson="${id}" role="button" tabindex="0" aria-label="${escape(lessons.find(lesson=>lesson.id===id).title)}${records[id]?.done?', completed':''}" aria-pressed="false" aria-controls="tree-reader"><title>${escape(lessons.find(lesson=>lesson.id===id).title)}</title><g class="brush-leaves"></g></g>`).join('')}</g>
  <g class="tree-lights">${['debug','feature','test'].map(id=>`<a href="#${id}" aria-label="${escape(lessons.find(lesson=>lesson.id===id).title)}"><path class="practice-lamp brush-bauble ${records[id]?.done?'lit':''}" data-practice="${id}"/></a>`).join('')}</g>
  <g class="tree-ornaments" aria-hidden="true"><path class="brush-bauble" data-ornament="0"/><path class="brush-bauble" data-ornament="1"/><path class="brush-bauble" data-ornament="2"/><path class="brush-bauble" data-ornament="3"/></g>
  <g class="tree-fairy-lights" aria-hidden="true"></g>
  <g class="tree-star" aria-label="Complete lessons and practice to light the star"></g>

  </svg>`;
}

// The stripes live on radial curves in 3D. Rotation reprojects their actual points.
export function createTreeScene(svg, records, initialMode) {
  const savedRecords=structuredClone(records);
  if(initialMode==='start')groups.flat().forEach(id=>{records[id]={...records[id],done:false};});
  let yaw = -.16;
  let dragging = false;
  let pointer = null;
  let frame = null;
  let settleFrame = null;
  let lifted=null;
  let focusedTopic=null;
  let focusAmount=0;
  let focusFrame=null;
  const moving=new Map();
  let disposed = false;
  let autoFrame=null;
  let lastTime=null;
  let hovering=false;
  let brushPointer=null;
  let brushSpeed=0;
  let lastBrushX=null;
  let reading=false;
  let celebrationRevealed=groups.flat().every(id=>records[id]?.done);
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  let autoRotation=!motionPreference.matches;
  // Near branches sit lower on screen: the camera looks down onto the tree.
  const pitch = -.48;
  const branches = [...svg.querySelectorAll('.tree-branch')];
  const batchRoot = svg.querySelector('.tree-batches');
  const ghostRoot = svg.querySelector('.tree-ghosts');
  const star = svg.querySelector('.tree-star');
  const placements = Object.fromEntries(groups.flat().map(id=>[id,records[id]?.done?1:0]));
  const brushModels = [];
  const loosePositions = [[165,650],[340,650],[535,650],[700,650],[165,805],[340,825],[535,825],[700,805]];

  groups.forEach((ids,tierIndex)=>{
    const tier=tiers[tierIndex];
    ids.forEach((id,index)=>{
      const strokes=[];
      const count=tierIndex===0?42:tierIndex===2?44:30;
      for(let stroke=0;stroke<count/ids.length;stroke++) {
        const number=index*(count/ids.length)+stroke;
        const seed=number+tierIndex*35;
        const angle=(number+(noise(number,7)-.5)*.3)/count*Math.PI*2;
        const start=.02+noise(number,12+tierIndex)*.20;
        const end=.83+noise(number,21+tierIndex)*.17;
        const points=[];
        for(let sample=0;sample<=72;sample++) {
          const t=start+(end-start)*sample/72;
          const radius=tier.radius*(.14+.86*t**1.28);
          const y=tier.top+(noise(number,33)-.5)*22+tier.height*(1-(1-t)**1.58);
          points.push({x:Math.cos(angle)*radius,y,z:Math.sin(angle)*radius,t});
        }
        strokes.push({points,color:colors[number%3],width:(tierIndex===0?8.8:7+tierIndex*1.2)*(.75+noise(number,18)*.55),seed:number+tierIndex*35});
      }
      const branch=branches.find(item=>item.dataset.lesson===id);
      const ghost=document.createElementNS(svgNS,'g');
      ghost.classList.add('tree-ghost');ghostRoot.append(ghost);
      brushModels.push({id,tierIndex,strokes,branch,ghost,slot:index,slotCount:ids.length,looseRotation:(index+.5)/ids.length*Math.PI*2-Math.PI/2,loose:loosePositions[groups.flat().indexOf(id)]});
    });
  });

  function project(point,rotation=yaw) {
    const x=point.x*Math.cos(rotation)+point.z*Math.sin(rotation);
    const z=-point.x*Math.sin(rotation)+point.z*Math.cos(rotation);
    const perspective=1200/(1200-z);
    return {x:430+x*perspective*.9,y:355+((point.y-370)*Math.cos(pitch)-z*Math.sin(pitch))*perspective*.82,z,scale:perspective};
  }

  function ribbon(stroke,rotation=yaw) {
    const points=stroke.points.map(point=>project(point,rotation));
    const left=[],right=[];
    points.forEach((point,index)=>{
      const previous=points[Math.max(0,index-1)],next=points[Math.min(points.length-1,index+1)];
      const dx=next.x-previous.x,dy=next.y-previous.y,length=Math.hypot(dx,dy)||1;
      const t=index/(points.length-1);
      const radius=stroke.width*(.48+.52*Math.sin(Math.PI*t)**.7)*( .85+noise(Math.floor(index/7),stroke.seed)*.3)*point.scale/2;
      const fiber=(noise(index,stroke.seed)-.3)*2.4;
      left.push([point.x-dy/length*(radius+fiber),point.y+dx/length*(radius+fiber)]);
      right.push([point.x+dy/length*(radius+fiber*.8),point.y-dx/length*(radius+fiber*.8)]);
    });
    const d='M'+left.concat(right.reverse()).map(point=>point.map(value=>value.toFixed(2)).join(',')).join('L')+'Z';
    // Small broken snow caps follow the same projected branch as it rotates.
    let snow='';
    if(stroke.seed%4===0){
      const cap=points.slice(Math.floor(points.length*.62),Math.floor(points.length*.86));
      const top=cap.map((p,i)=>[p.x,p.y-4.8-Math.sin(i/25*Math.PI)*3.8-noise(i,stroke.seed)*1.3]);
      const bottom=cap.map((p,i)=>[p.x,p.y-.4+noise(i,stroke.seed+3)*1.1]).reverse();
      snow='M'+top.concat(bottom).map(p=>p.map(v=>v.toFixed(2)).join(',')).join('L')+'Z';
    }
    return {d,snow,depth:points.reduce((sum,point)=>sum+point.z,0)/points.length,color:stroke.color};
  }

  function drawStar() {
    const complete=groups.flat().concat(['debug','feature','test']).every(id=>records[id]?.done);
    star.classList.toggle('lit',complete);
    const corners=[];
    for(let i=0;i<10;i++) {
      const angles=[-1.68,-1.03,-.35,.23,.94,1.55,2.24,2.89,3.51,4.10];
      const radii=[44,20,40,18,37,20,43,17,35,21];
      const angle=angles[i],radius=radii[i];
      corners.push([430+Math.cos(angle)*radius,119+Math.sin(angle)*radius]);
    }
    const edge=[];
    const appendSegment=(start,control,end,seed)=>{
      for(let sample=0;sample<20;sample++) {
        const t=sample/20;
        const x=(1-t)**2*start[0]+2*(1-t)*t*control[0]+t*t*end[0];
        const y=(1-t)**2*start[1]+2*(1-t)*t*control[1]+t*t*end[1];
        const dx=2*(1-t)*(control[0]-start[0])+2*t*(end[0]-control[0]);
        const dy=2*(1-t)*(control[1]-start[1])+2*t*(end[1]-control[1]);
        const length=Math.hypot(dx,dy)||1;
        const fuzz=(noise(sample,seed)-.5)*3.3;
        edge.push([x-dy/length*fuzz,y+dx/length*fuzz]);
      }
    };
    corners.forEach((point,index)=>{
      const previous=corners[(index+9)%10];
      const next=corners[(index+1)%10];
      const entry=[point[0]+(previous[0]-point[0])*.15,point[1]+(previous[1]-point[1])*.15];
      const exit=[point[0]+(next[0]-point[0])*.15,point[1]+(next[1]-point[1])*.15];
      const nextEntry=[next[0]+(point[0]-next[0])*.15,next[1]+(point[1]-next[1])*.15];
      appendSegment(entry,point,exit,index);
      appendSegment(exit,[(exit[0]+nextEntry[0])/2,(exit[1]+nextEntry[1])/2],nextEntry,index+20);
    });
    const d='M'+edge.map(point=>point.map(value=>value.toFixed(2)).join(',')).join('L')+'Z';
    // Short pigment marks add a drawn surface without a decorative glow.
    star.innerHTML=`<defs><clipPath id="star-ink"><path d="${d}"/></clipPath></defs><path d="${d}"/><g clip-path="url(#star-ink)" aria-hidden="true">${Array.from({length:45},(_,i)=>`<path class="star-pigment" d="M${397+noise(i,2)*65} ${86+noise(i,4)*66}l${2+noise(i,8)*4} ${noise(i,9)*3}"/>`).join('')}</g>`;
  }

  function draw() {
    frame=null;
    if(disposed||!svg.isConnected)return;
    const ordered=[];
    brushModels.forEach(model=>{
      const progress=placements[model.id];
      const rotation=model.looseRotation+(yaw-model.looseRotation)*progress;
      const shapes=model.strokes.map(stroke=>ribbon(stroke,rotation)).sort((a,b)=>a.depth-b.depth);
      const markup=shapes.map(shape=>`<path d="${shape.d}" fill="${shape.color}"/>${shape.snow?`<path d="${shape.snow}" fill="#fffdf4" stroke="#d8e5ed" stroke-width=".6" opacity=".98"/>`:""}`).join('');
      model.branch.querySelector('.brush-leaves').innerHTML=markup;
      model.ghost.innerHTML='';
      const projectedPoints=progress>=1?[project({x:0,y:tiers[model.tierIndex].top+80,z:0})]:model.strokes.flatMap(stroke=>stroke.points.map(point=>project(point,rotation)));
      const center={x:(Math.min(...projectedPoints.map(p=>p.x))+Math.max(...projectedPoints.map(p=>p.x)))/2,y:(Math.min(...projectedPoints.map(p=>p.y))+Math.max(...projectedPoints.map(p=>p.y)))/2};
      const x=model.loose[0]+(center.x-model.loose[0])*progress;
      const y=model.loose[1]+(center.y-model.loose[1])*progress;
      const focus=focusedTopic===model.tierIndex?focusAmount:0;
      const spread=(model.slot-(model.slotCount-1)/2)*36*focus;
      const separation=focusedTopic===null?0:Math.sign(model.tierIndex-focusedTopic)*(matchMedia('(max-width: 900px)').matches?78:42)*focusAmount;
      const scale=(.62+.38*progress)*(1+focus*.13);
      model.branch.setAttribute('transform',`translate(${x+spread} ${y+separation-focus*12}) scale(${scale}) rotate(${(1-progress)*(model.tierIndex%2?82:-76)}) translate(${-center.x} ${-center.y})`);
      ordered.push({branch:model.branch,depth:shapes.reduce((sum,shape)=>sum+shape.depth,0)/shapes.length});
    });
    ordered.sort((a,b)=>a.depth-b.depth).forEach(item=>batchRoot.append(item.branch));
    const selectedBranch=branches.find(branch=>branch.getAttribute('aria-pressed')==='true');
    if(selectedBranch)batchRoot.append(selectedBranch);
    const positions=[
      {tier:0,angle:1.4,progress:.8,radius:12},
      {tier:1,angle:.7,progress:.78,radius:13},
      {tier:2,angle:1.8,progress:.72,radius:13},
      {tier:1,angle:3.3,progress:.94,radius:9},
      {tier:2,angle:-.35,progress:.87,radius:13},
      {tier:2,angle:2.55,progress:.73,radius:11},
      {tier:2,angle:2.15,progress:.94,radius:10},
    ];
    positions.forEach((position,index)=>{
      const tier=tiers[position.tier];
      const t=position.progress;
      const radius=tier.radius*(.14+.86*t**1.28)+4;
      const projected=project({x:Math.cos(position.angle)*radius,y:tier.top+tier.height*(1-(1-t)**1.58),z:Math.sin(position.angle)*radius});
      const shape=index<3?svg.querySelectorAll('.practice-lamp')[index]:svg.querySelector(`[data-ornament="${index-3}"]`);
      const edge=[];
      for(let i=0;i<64;i++){
        const angle=i/64*Math.PI*2;
        const r=(position.radius+(noise(i,index+11)-.5)*1.15)*projected.scale;
        edge.push([(Math.cos(angle)*r).toFixed(2),(Math.sin(angle)*r).toFixed(2)]);
      }
      shape.setAttribute('d','M'+edge.map(point=>point.join(',')).join('L')+'Z');
      shape.setAttribute('transform',`translate(${projected.x} ${projected.y})`);
    });
    svg.querySelector('.tree-fairy-lights').innerHTML=Array.from({length:23},(_,i)=>{
      const tier=tiers[i%3],angle=i*2.39996,t=.4+noise(i,47)*.48;
      const radius=tier.radius*(.14+.86*t**1.28);
      const p=project({x:Math.cos(angle)*radius,y:tier.top+tier.height*(1-(1-t)**1.58),z:Math.sin(angle)*radius});
      const r=(2.1+noise(i,91)*1.1)*p.scale;
      return `<circle cx="${p.x}" cy="${p.y}" r="${r+2}" fill="#ffcf60" opacity=".12"/><circle cx="${p.x}" cy="${p.y}" r="${r}" fill="#ffe19a"/><circle cx="${p.x-.5}" cy="${p.y-.6}" r="${r*.4}" fill="#fff6ce"/>`;
    }).join('');
    const treeTip=project({x:0,y:188,z:0});
    star.setAttribute("transform",`translate(0 ${treeTip.y-158})`);
    const treeComplete=groups.flat().every(id=>records[id]?.done)&&Object.values(placements).every(value=>value>=1);
    if(treeComplete&&!reading)celebrationRevealed=true;
    const hasPlaced=treeComplete&&celebrationRevealed;
    svg.classList.toggle('celebration-ready',hasPlaced);
    svg.classList.toggle('decorations-hidden',!hasPlaced);
    svg.closest('.tree-canvas').classList.toggle('no-placed',!Object.values(records).some(record=>record.done));
    for(const selector of ['.tree-lights','.tree-ornaments','.tree-fairy-lights','.tree-star'])svg.querySelector(selector).style.opacity=hasPlaced?'1':'0';
    svg.dataset.rotation=yaw.toFixed(3);
  }
  function schedule() {if(frame===null)frame=requestAnimationFrame(draw);}
  function rotate(amount) {yaw+=amount;schedule();}

  svg.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('a'))return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,yaw};
  });
  svg.addEventListener('pointermove',event=>{
    if(!reading&&!pointer&&!motionPreference.matches){
      const matrix=svg.getScreenCTM();
      if(matrix){
        const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
        brushSpeed=Math.max(-16,Math.min(16,lastBrushX===null?0:(point.x-lastBrushX)*.7));
        lastBrushX=point.x;brushPointer=point;
      }
    }
    if(!pointer||event.pointerId!==pointer.id)return;
    const distance=event.clientX-pointer.x;
    if(!dragging&&Math.abs(distance)<6)return;
    dragging=true;svg.classList.add('dragging');svg.setPointerCapture(event.pointerId);
    yaw=pointer.yaw+distance*.008;schedule();
  });
  function release() {
    if(dragging)svg.dataset.suppressClickUntil=String(Date.now()+350);
    dragging=false;pointer=null;svg.classList.remove('dragging');
  }
  svg.addEventListener('pointerup',release);
  svg.addEventListener('pointercancel',release);
  svg.addEventListener('lostpointercapture',release);
  svg.addEventListener('click',event=>{
    if(Date.now()<Number(svg.dataset.suppressClickUntil||0)){event.preventDefault();event.stopImmediatePropagation();}
  },true);
  svg.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();rotate(event.key==='ArrowLeft'?-.3:.3);
    }
  });
  tiers.forEach((tier,index)=>{
    const y=[240,365,490][index];
    const endX=[300,280,260][index];
    svg.querySelector(`[data-leader="${index}"]`).setAttribute('d',`M182 ${y}H${endX}`);
    const anchor=svg.querySelector(`[data-anchor="${index}"]`);
    anchor.setAttribute('cx',endX);anchor.setAttribute('cy',y);
  });
  svg.addEventListener('pointerenter',()=>{hovering=true;});
  svg.addEventListener('pointerleave',()=>{hovering=false;brushPointer=null;lastBrushX=null;});
  function spin(time){
    if(disposed)return;
    const elapsed=lastTime===null?0:Math.min(100,time-lastTime);
    if(lastTime===null||time-lastTime>=40){
      lastTime=time;
      brushModels.forEach(model=>{
        let distance=Infinity;
        if(brushPointer&&!reading&&!pointer){
          const localTransform=model.branch.transform.baseVal.consolidate()?.matrix;
          const localPointer=localTransform?new DOMPoint(brushPointer.x,brushPointer.y).matrixTransform(localTransform.inverse()):brushPointer;
          const progress=placements[model.id],rotation=model.looseRotation+(yaw-model.looseRotation)*progress;
          model.strokes.forEach(stroke=>{for(let i=12;i<stroke.points.length;i+=12){const p=project(stroke.points[i],rotation);distance=Math.min(distance,Math.hypot(p.x-localPointer.x,p.y-localPointer.y));}});
        }
        const influence=Math.max(0,1-distance/100);
        const target=influence*(brushSpeed*.65+(brushSpeed>=0?2:-2));
        model.touchVelocity=(model.touchVelocity||0)*.72+(target-(model.touchAngle||0))*.15;
        model.touchAngle=(model.touchAngle||0)+model.touchVelocity;
        model.branch.style.setProperty('--touch-angle',model.touchAngle.toFixed(3)+'deg');
        model.branch.style.setProperty('--touch-shift',(model.touchAngle*.6).toFixed(3)+'px');
      });
      brushSpeed*=.85;
      if(autoRotation&&!motionPreference.matches&&!document.hidden&&!hovering&&!pointer&&!reading&&focusedTopic===null&&groups.flat().some(id=>records[id]?.done)){yaw+=elapsed*.000035;schedule();}
    }
    autoFrame=requestAnimationFrame(spin);
  }
  drawStar();draw();
  autoFrame=requestAnimationFrame(spin);

  function moveBranch(id,target){
    const from=placements[id],started=performance.now();
    if(moving.has(id))cancelAnimationFrame(moving.get(id));
    function step(now){
      const t=motionPreference.matches?1:Math.min(1,(now-started)/1100);
      placements[id]=from+(target-from)*(t*t*(3-2*t));schedule();
      if(t<1)moving.set(id,requestAnimationFrame(step));else moving.delete(id);
    }
    moving.set(id,requestAnimationFrame(step));
  }
  return {
    rotate,
    focusTopic(index){
      if(focusFrame!==null)cancelAnimationFrame(focusFrame);
      const from=focusAmount,target=index===null?0:1;
      if(index!==null){focusedTopic=index;focusAmount=0;}
      const initial=index===null?from:0,started=performance.now();
      function focusStep(now){
        const t=motionPreference.matches?1:Math.min(1,(now-started)/750);
        focusAmount=initial+(target-initial)*(t*t*(3-2*t));schedule();
        if(t<1)focusFrame=requestAnimationFrame(focusStep);else{focusFrame=null;if(index===null)focusedTopic=null;}
      }
      focusFrame=requestAnimationFrame(focusStep);
    },
    select(id){
      if(lifted&&lifted.id!==id){moveBranch(lifted.id,lifted.from);lifted=null;}
      if(id&&placements[id]<1){lifted={id,from:placements[id]};moveBranch(id,1);}
    },
    preview(mode){
      celebrationRevealed=mode==='complete'||(mode==='actual'&&groups.flat().every(id=>savedRecords[id]?.done));
      moving.forEach(frame=>cancelAnimationFrame(frame));moving.clear();lifted=null;
      groups.flat().forEach((id,index)=>{
        const done=(mode==='almost'&&id!=='trace')||mode==='complete'||(mode==='growing'&&index<4)||(mode==='actual'&&savedRecords[id]?.done);
        placements[id]=done?1:0;records[id]={...records[id],done};
        const branch=branches.find(b=>b.dataset.lesson===id);branch.classList.toggle('placed',!!done);branch.classList.toggle('loose',!done);branch.setAttribute('aria-label',branch.querySelector('title').textContent+(done?', completed':''));
      });drawStar();schedule();
    },
    isPlaced(id){return !!records[id]?.done;},
    get completedCount(){return groups.flat().filter(id=>records[id]?.done).length;},
    get autoRotation(){return autoRotation;},
    setAutoRotation(enabled){autoRotation=enabled;},
    setReading(value){reading=value;schedule();},
    reset(){yaw=-.16;schedule();},
    complete(id){
      if(lifted?.id===id)lifted=null;
      savedRecords[id]={...savedRecords[id],done:true};
      records[id]={...records[id],done:true};
      const start=performance.now();
      const initial=placements[id];
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:650;
      function settle(now){
        const t=duration?Math.min(1,(now-start)/duration):1;
        placements[id]=initial+(1-initial)*(1-(1-t)**3);schedule();
        if(t<1)settleFrame=requestAnimationFrame(settle);else drawStar();
      }
      settleFrame=requestAnimationFrame(settle);
    },
    dispose(){if(focusFrame!==null)cancelAnimationFrame(focusFrame);moving.forEach(frame=>cancelAnimationFrame(frame));moving.clear();disposed=true;if(autoFrame!==null)cancelAnimationFrame(autoFrame);if(frame!==null)cancelAnimationFrame(frame);if(settleFrame!==null)cancelAnimationFrame(settleFrame);},
  };
}
