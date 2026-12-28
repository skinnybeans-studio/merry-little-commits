import {lessons} from './course.js';
const key='merry-little-commits-progress-v1';
const blank=()=>({last:'web',records:{},usage:{input:0,output:0,calls:0}});
function read(){try{const value=JSON.parse(localStorage.getItem(key));if(value&&value.records&&value.usage)return value;}catch{}return blank();}
function save(value){try{localStorage.setItem(key,JSON.stringify(value));}catch{throw new Error('Your browser could not save progress. Check available storage and try again.');}}
export async function browserAPI(path,data){
 let state=read();
 if(path==='state')return {state,tutor:{configured:false}};
 if(path==='reset'){state=blank();save(state);return {state};}
 if(path==='tutor')throw new Error('Live tutoring is available in the local project. You can use the lesson explanations and quick checks here.');
 if(path!=='update')throw new Error('Unknown action.');
 const lesson=lessons.find(l=>l.id===data.id);if(!lesson)throw new Error('Unknown lesson.');
 const r=state.records[data.id]??={quiz:[],thread:[],done:false,notes:'',draft:'',lab:null,mastery:null};
 switch(data.action){
 case 'visit':state.last=data.id;break;
 case 'quiz':if(!Number.isInteger(data.value)||!lesson.options[data.value])throw new Error('Invalid choice.');r.quiz.push({choice:data.value,correct:data.value===lesson.correct,at:new Date().toISOString()});break;
 case 'done':
  if(['web','repo','stack','js','react','trace','git','ship'].includes(data.id)&&!r.quiz.some(q=>q.correct))throw new Error('Pass the quick check first.');
  if(['debug','feature','capstone'].includes(data.id)&&!r.lab?.passed)throw new Error('Complete the practice first.');
  if(data.id==='capstone'&&r.stage!==14)throw new Error('Complete the delivery rehearsal first.');
  r.done=true;break;
 case 'notes':case 'revision':case 'draft':if(typeof data.value!=='string'||data.value.length>6000)throw new Error('Text too long.');r[data.action]=data.value;break;
 case 'lab':if(typeof data.value?.code!=='string'||typeof data.value?.passed!=='boolean')throw new Error('Invalid practice result.');r.lab=data.value;break;
 case 'stage':if(data.value!==(r.stage||0)+1||data.value>14)throw new Error('Invalid stage.');r.stage=data.value;break;
 default:throw new Error('Unknown action.');
 }
 save(state);return {state};
}
