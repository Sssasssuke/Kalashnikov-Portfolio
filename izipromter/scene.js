import {blankPhysics,normalizePhysics,physicsGraph} from './physics.js';
import {blankColor,mapLook,normalizeColor,normalizeLight,validLight} from './look.js';
import {cues,sceneSuggestions} from './enrichment.js';
import {blankLayout,composeFrame,normalizeLayout} from './framing.js';
export {detectCues,sceneSuggestions} from './enrichment.js';
export {areas,lightTypes,newLight} from './look.js';
export {placements,scales} from './framing.js';

export const builderQuestions={
 subject:['Кто или что в кадре?','Who or what is in the frame?','Девушка с длинными тёмными волосами','A woman with long dark hair'],
 action:['Что происходит?','What is happening?','Она смотрит в экран ноутбука','She looks at a laptop screen'],
 position:['В какой позе герой или как стоит предмет?','How is the subject positioned?','Она полулежит в воде','She reclines in the water'],
 appearance:['Как это выглядит?','What does it look like?','На ней чёрная футболка','She wears a black T-shirt'],
 props:['Какие предметы важны?','What objects matter?','Ноутбук стоит на надувной подушке','The laptop rests on an inflatable cushion'],
 environment:['Что вокруг?','What is around the subject?','Улица затоплена, вдали густой туман','The street is flooded, with dense fog in the distance'],
 idea:['Что необычного в сцене?','What makes the scene unusual?','Она работает как будто ничего не случилось','She goes on working as if nothing happened']
};
export const blankScene=()=>({version:4,answers:{},priorText:[null,null],freedom:1,variant:0,automatic:false,decisions:{},layout:blankLayout(),lights:[],color:blankColor(),confirmed:[],opaqueWater:false,submersion:'',physics:blankPhysics()});
const pair=(v,max=20000)=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.length<=max);
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const own=(o,k)=>Object.hasOwn(o,k);
const choose=(v,allowed)=>allowed.includes(v)?v:'';
export function normalizeScene(extra){
 const out=blankScene();if(extra===undefined)return out;
 if(!record(extra)||extra.version!==undefined&&![1,2,3,4].includes(extra.version))throw Error('Invalid scene details');
 out.physics=normalizePhysics(extra.physics);
 out.color=normalizeColor(extra.color);
 if(record(extra.answers))for(const k of Object.keys(builderQuestions))if(own(extra.answers,k)){
  if(!pair(extra.answers[k],1800))throw Error('Invalid scene answer');out.answers[k]=[...extra.answers[k]];
 }
 if(Array.isArray(extra.priorText)&&extra.priorText.length===2)out.priorText=extra.priorText.map(x=>typeof x==='string'&&x.length<=20000?x:null);
 if(Number.isInteger(extra.freedom)&&extra.freedom>=0&&extra.freedom<=3)out.freedom=extra.freedom;
 if(Number.isSafeInteger(extra.variant)&&extra.variant>=0)out.variant=extra.variant;
 out.automatic=extra.automatic===true;
 if(record(extra.decisions))for(const [id,d] of Object.entries(extra.decisions).slice(0,100)){
  if(!/^[a-z0-9-]{1,60}$/.test(id)||!record(d)||!['accepted','rejected','locked'].includes(d.status))continue;
  out.decisions[id]={status:d.status,...(pair(d.text,400)?{text:[...d.text]}:{})};
 }
 out.layout=normalizeLayout(extra.layout);
 if(extra.lights!==undefined&&!Array.isArray(extra.lights))throw Error('Invalid lights');
 const ids=new Set();
 for(const l of (extra.lights??[]).slice(0,8)){
  if(!record(l)||!validLight(l.id)||ids.has(l.id)||!pair(l.description,400))throw Error('Invalid light');
  ids.add(l.id);out.lights.push(normalizeLight(l));
 }
 out.confirmed=Array.isArray(extra.confirmed)?[...new Set(extra.confirmed.filter(x=>Object.hasOwn(cues,x)))]:[];
 out.opaqueWater=extra.opaqueWater===true;
 out.submersion=choose(extra.submersion,['surface','partial','half','deep','full']);
 // Unknown fields stay in the imported state but never participate in generation.
 const known=new Set(Object.keys(out));const unknown=Object.entries(extra).filter(([k])=>!known.has(k));if(unknown.length)Object.assign(out,Object.fromEntries(unknown.filter(([k])=>!['__proto__','constructor','prototype'].includes(k))));
 return out;
}
export const sentence=value=>{const s=value.trim();return s&&!/[.!?…]$/u.test(s)?s+'.':s;};
export function describeAnswers(answers,n){
 const seen=new Set(),parts=[];
 for(const k of Object.keys(builderQuestions)){
  const value=answers[k]?.[n]?.trim().replace(/\s+/gu,' ').replace(/^[,;]+|[,;]+$/gu,'')??'';
  const key=value.toLocaleLowerCase(n?'en':'ru').replace(/[.!?…]+$/u,'');
  if(key&&!seen.has(key)){seen.add(key);parts.push(sentence(value));}
 }
 return parts.join(' ');
}
export const cueLabel=id=>cues[id]?.slice(0,2)??[];
export function sceneGraph(s,d,resolved){
 const extra=s.director??blankScene(),types={human:'person',group:'group',object:'object',vehicle:'vehicle',animal:'animal',architecture:'architecture'};
 const entities=[{id:'scene',type:'environment'},{id:'camera',type:'camera'}];
 for(const type of s.subjects)if(types[type])entities.push({id:'subject-'+type,type:types[type]});
 const subject=entities.find(e=>e.id.startsWith('subject-'));
 const person=entities.find(e=>['person','group'].includes(e.type));
 const media={water:resolved.values.waterSource==='waterSource-water-is-present'||resolved.values.ground==='ground-water-covered-ground'||extra.confirmed.includes('water'),fog:resolved.values.weather==='weather-dense-fog'||extra.confirmed.includes('fog')};
 if(media.water)entities.push({id:'water',type:'surface'});
 if(media.fog)entities.push({id:'fog',type:'atmosphere'});
 const facts=[];
 for(const f of d.fields){
  const o=f.options.find(o=>o.id===resolved.values[f.id]);
  const owner=['vehicle','wheels'].includes(f.id)?entities.find(e=>e.type==='vehicle'):f.id==='animalPose'?entities.find(e=>e.type==='animal'):['material','surface'].includes(f.id)?entities.find(e=>['object','vehicle','animal','architecture'].includes(e.type)):person??subject;
  if(o)facts.push({id:o.id,field:f.id,group:f.group,entityId:f.group==='camera'?'camera':f.group==='body'?(owner?.id??'scene'):'scene',source:resolved.reasons[f.id]?'inferred':s.values[f.id]?.source??'user',option:o,level:f.level});
 }
 const relations=[];
 const graph={entities,relations,facts,subject,media,extra,values:resolved.values};
 graph.physics=physicsGraph(graph);
 relations.push(...graph.physics.contact);
 graph.look=mapLook(graph);
 graph.frame=composeFrame({...s,director:extra});
 for(const p of graph.frame.objects){
  if(p.unnamed||!(p.placement||p.depth||p.scale||p.relative))continue;
  if(!entities.some(x=>x.id===p.id))entities.push({id:p.id,type:'frame-object',name:p.name});
  relations.push({from:'camera',to:p.id,type:'frames',placement:p.placement,depth:p.depth,scale:p.scale});
 }
 graph.suggestions=sceneSuggestions(s,graph);
 graph.enriched=graph.suggestions.filter(x=>x.status!=='suggested'||extra.automatic)
  .map(x=>({...x,source:x.status==='suggested'?'recommendation':'user'}));
 return graph;
}
