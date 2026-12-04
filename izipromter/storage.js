import {config} from './config.js';
import {migrate,initial} from './engine.js';
export function load(d){
 try{const raw=localStorage.getItem(config.storageKey)||localStorage.getItem('frame-studio-v1');if(!raw)return {state:initial(),entries:[]};const x=JSON.parse(raw);let previous=null;try{if(x.previous)previous=migrate(x.previous,d);}catch{}return {state:migrate(x.state,d),previous,entries:(x.entries||x.history||[]).slice(0,100).map(e=>({...e,id:e.id||crypto.randomUUID(),kind:e.kind||'history',state:migrate(e.state,d)}))};}
 catch{return {state:initial(),entries:[],error:true};}
}
export function persist(state,entries,previous=null){try{localStorage.setItem(config.storageKey,JSON.stringify({version:config.version,state,entries,previous}));return true;}catch{return false;}}
export function importScene(text,d){if(text.length>1000000)throw new RangeError('File too large');return migrate(JSON.parse(text),d);}
const comparisonKey=config.storageKey+'-comparison-v1';
export function loadComparison(d){
 const out={A:null,B:null};
 try{
  const data=JSON.parse(localStorage.getItem(comparisonKey)||'{}');
  for(const key of ['A','B'])if(data?.[key]){
   try{out[key]=migrate(data[key],d);}catch{}
  }
 }catch{}
 return out;
}
export function persistComparison(states){
 try{localStorage.setItem(comparisonKey,JSON.stringify(states));return true;}catch{return false;}
}
