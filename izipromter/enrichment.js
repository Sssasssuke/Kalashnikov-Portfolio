import {actions,cues,emotionNames,emotions,locations,moodCues} from './enrichment-data.js';
import {frameActive} from './framing.js';

export {cues};
const patterns=Object.fromEntries(Object.entries(cues).map(([id,[,,pattern]])=>[id,new RegExp('(^|[^\\p{L}])(?:'+pattern+')(?=$|[^\\p{L}])','gu')]));
const negated=/(?:^|[^\p{L}])(?:не|нет|без|no|not|never|without|doesn['’]t|isn['’]t)(?=$|[^\p{L}])/u;
export function detectCues(text){
 const clauses=text.toLowerCase().split(/[.?!;,\n]|\s+(?:но|зато|but|however)\s+/u);
 return Object.keys(cues).filter(id=>clauses.some(clause=>[...clause.matchAll(patterns[id])].some(m=>!negated.test(clause.slice(0,m.index+m[1].length)))));
}
const weatherCues={
 'clear-weather':'clear','overcast-weather':'overcast','heavy-snowfall':'snow',rainfall:'rain','dense-fog':'fog','strong-wind':'wind','calm-air':'calm-air',blizzard:'blizzard','cloudy-weather':'cloudy','heavy-rain':'downpour'
};
const legacyEmotionIds={joy:['joy-cheeks','joy-smile'],melancholy:['melancholy-gaze','melancholy-pause'],tension:['tension-hands'],laugh:['laugh-shoulders']};
const legacyActions={walk:'walk-weight',run:'run-phase'};
const phases={
 'start-of-the-movement':[['Толчок начинается с опорной ноги','The push begins at the supporting foot'],['Корпус только начинает наклоняться по ходу движения','The body just starts to tip in the direction of travel']],
 'active-phase':[['Это один момент движения, без следующей фазы в том же кадре','Show a single moment of the movement, not the next phase in the same frame'],['Вес и инерция читаются в положении корпуса','Weight and momentum read in the posture']],
 deceleration:[['Корпус компенсирует инерцию при замедлении','The torso counterbalances momentum while slowing down']],
 'end-of-the-action':[['Вес стабилизируется после движения','Weight settles at the end of the movement']]
};
const checks=[
 ['fog-distance','fog','details',2,'environment','space','Дальний план теряет контраст и постепенно исчезает в тумане','The background loses contrast and gradually disappears into the fog',g=>!g.values.visibility||g.values.visibility==='visibility-background-gradually-disappears'],
 ['fog-practical','fog','details',2,'light','atmosphere','У видимых источников в тумане мягкие края света, без обязательных лучей','Visible lights in the fog have soft edges, with no beam required',g=>g.extra.lights.some(l=>l.visibility==='shown'&&['lamp','street'].includes(l.type))||g.values.source==='source-streetlamp'],
 ['water-ripple','submerged','reaction',1,'physics','contact','На границе контакта с водой видна лёгкая рябь','A gentle ripple marks the point of contact with the water',g=>!g.physics.contact.some(r=>r.effects.includes('ripple'))&&!['ripple','rough'].includes(g.physics.water.surface)],
 ['rain-surfaces','rain','details',2,'weather','weather','Открытые поверхности темнеют там, где их намочил дождь','Exposed surfaces darken where rain has reached them',g=>!g.values.details],
 ['downpour-depth','downpour','details',2,'weather','weather','Различимые полосы дождя частично скрывают дальний план','Visible bands of heavy rain partly obscure the distance'],
 ['snow-layers','snow','details',2,'weather','weather','Снежинки на ближнем и дальнем планах различаются по размеру','Near and distant snowflakes read at different apparent sizes',g=>!g.extra.confirmed.includes('winterStreet')],
 ['blizzard-depth','blizzard','details',2,'weather','weather','Ближний план виден лучше дальнего из-за снега в воздухе','Airborne snow leaves the foreground clearer than the distance'],
 ['dust-light','dust','details',2,'weather','weather','Воздушная пыль заметнее в освещённых участках','Airborne dust is easiest to see in the lit areas',g=>Boolean(g.values.source)],
 ['smoke-depth','smoke','details',2,'weather','weather','Полупрозрачные слои дыма меняют видимость местами, а не равномерно','Translucent layers of smoke interrupt visibility unevenly'],
 ['haze-depth','haze','details',2,'weather','weather','Лёгкая дымка снижает контраст только в глубине сцены','Light haze lowers contrast mainly in the distance',g=>!g.media.fog],
 ['wind-loose-hair','wind','reaction',1,'weather','motion','Ветер смещает только свободные пряди','Only loose strands respond to the wind',g=>g.physics.nodes.some(n=>{const x=g.physics.actors[n.id];return x?.hairCover==='free'&&x.hairState!=='wet'&&!x.hairMotion;})],
 ['overcast-light','overcast','quality',2,'light','quality','Под открытым небом тени мягкие, без резкой границы','Under the open sky, shadows have no sharp edge',g=>outdoor(g)],
 ['clear-light','clear','quality',2,'light','quality','Прямой солнечный свет отделяет освещённые участки от тени','Direct sunlight separates lit surfaces clearly from shade',g=>g.values.source==='source-direct-sunlight'],
 ['cloudy-light','cloudy','quality',2,'light','quality','Облачность смягчает переход от света к тени','Cloud cover softens the transition from light to shade',g=>outdoor(g)],
 ['still-water','calm-air','reaction',2,'weather','motion','Ветер не нарушает спокойную поверхность воды','There is no wind disturbance on the calm water',g=>g.media.water&&g.physics.water.surface==='calm'&&!g.physics.water.current],
 ['street-practical','entrance','source',3,'light','source','Небольшой фонарь у входа даёт отдельное пятно света','A small lamp at the entrance creates its own pool of light',g=>!g.values.source&&g.extra.lights.length===0&&g.values.time==='time-late-night'],
 ['screen-falloff','face-screen','quality',2,'light','quality','Свет экрана слабеет за пределами лица','Screen light falls off beyond the face'],
 ['watchful-frame','isolated-fog','comp',2,'camera','composition','Окружение занимает большую часть кадра, фигура остаётся небольшой','Let the surroundings dominate the frame, leaving the figure small',g=>!frameActive(g.frame)&&g.shot==='wide'],
 ['run-track','run','movement',2,'camera','movement','Камера держится сбоку и движется вместе с бегущим','Track beside the runner, keeping pace from the side',g=>g.mode==='video'&&g.shot!=='tight'],
 ['run-blur','run','details',2,'camera','motion','Смазывание следует направлению бега','Motion blur follows the direction of the run',g=>g.mode==='image'&&g.values.shutter==='shutter-long-exposure-records-motion-trails']
];
const outside=['courtyard','winterStreet','city','forest','road','coast','mountain','desert','park'];
const outdoor=g=>outside.some(id=>g.extra.confirmed.includes(id));
const categories={
 emotion:['Мимика и поза','Expression and posture'],action:['Движение','Movement'],environment:['Окружение','Environment'],weather:['Погода','Weather'],light:['Свет','Light'],physics:['Физика','Physics'],camera:['Камера','Camera']
};
const reasons={
 emotion:['Подходит к выбранному настроению.','Fits the selected mood.'],
 action:['Подходит к указанному действию.','Fits the specified action.'],
 environment:['Уточняет уже выбранное место.','Adds detail to the selected location.'],
 weather:['Следует из выбранной погоды.','Follows from the selected weather.'],
 light:['Подходит к выбранному источнику или условиям света.','Fits the selected light source or conditions.'],
 physics:['Есть контакт с водой.','The subject is in contact with water.'],
 camera:['Подходит к действию и крупности кадра.','Fits the action and framing.']
};
const exactFields={body:['body','pose','support'],acting:['acting'],gaze:['gaze'],reaction:['reaction'],details:['details'],quality:['quality'],source:['source'],comp:['comp'],movement:['movement','secondaryMovement','stabilization']};
const sentence=x=>/[.!?…]$/u.test(x)?x:x+'.';
export function sceneSuggestions(s,g){
 const e=g.extra;
 if(!e.freedom)return [];
 const set=new Set(e.confirmed);
 const mood=moodCues[g.values.mood?.slice(5)];
 if(mood)set.add(mood);
 const weather=weatherCues[g.values.weather?.slice(8)];
 if(weather)set.add(weather);
 if(weather==='blizzard')set.add('wind');
 const explicitAction={standing:'stand',walking:'walk',running:'run',sitting:'sit'}[g.values.action?.split('-')[1]];
 if(explicitAction)set.add(explicitAction);
 if(g.media.fog)set.add('fog');
 if(g.relations.some(r=>r.type==='submerged_in'))set.add('submerged');
 const person=g.entities.find(x=>['person','group'].includes(x.type));
 const hasPerson=Boolean(person&&(s.scene.some(x=>x.trim())||e.answers.subject?.some(x=>x.trim())));
 const shotId=g.values.shot??'';
 const shot=/macro|extreme-close-up/.test(shotId)?'tight':/wide|full-body/.test(shotId)?'wide':/shot-close-up$/.test(shotId)?'close':'medium';
 const phase=g.values.phase?.slice(6);
 const still=phase==='stillness'||explicitAction==='stand';
 if(hasPerson&&g.relations.some(r=>r.type==='illuminated_by'&&['face','facePart'].includes(r.area)&&['screen','phone','laptop','tv'].includes(g.extra.lights.find(l=>l.id===r.to)?.type)))set.add('face-screen');
 if(hasPerson&&set.has('fog')&&set.has('solitude'))set.add('isolated-fog');
 const ctx={...g,shot,mode:s.mode},items=[];
 const add=(id,signal,target,min,category,zone,text,when=true,score=0)=>{
  if(!when||e.freedom<min||!set.has(signal)||e.decisions[id]?.status==='rejected')return;
  if((exactFields[target]??[target]).some(k=>['manual','off'].includes(s.values[k]?.mode)||g.values[k]))return;
  const d=e.decisions[id];
  items.push({id,target,zone,category,cue:signal,group:categories[category],text:d?.text??text.map(sentence),
   status:d?.status??'suggested',entityId:['emotion','action'].includes(category)?person?.id:category==='camera'?'camera':'scene',reason:reasons[category],score:score+(mood===signal?10:0)});
 };
 for(const [cue,signs] of Object.entries(emotions)){
  if(!hasPerson||!set.has(cue))continue;
  for(const [i,[target,ru,en]] of signs.entries()){
   add(legacyEmotionIds[cue]?.[i]??'emotion-'+cue+'-'+i,cue,target,1,'emotion',target,[ru,en],
    target==='body'?shot!=='tight'&&shot!=='close':shot!=='wide',
    30+(target==='body'?(shot==='wide'?12:4):(shot==='close'||shot==='tight'?12:4)));
  }
 }
 for(const [cue,text] of Object.entries(actions)){
  const aligned=!explicitAction||cue===explicitAction;
  const compatible=hasPerson&&aligned&&(shot!=='tight'||cue==='observe')&&(!(shot==='close')||['observe','work'].includes(cue))&&(!still||['stand','sit','lie','observe'].includes(cue));
  add(legacyActions[cue]??'action-'+cue,cue,cue==='observe'?'gaze':'body',1,'action','motion',text,compatible,50);
  if(['run','walk','dance','jump'].includes(cue))for(const [i,line] of (phases[phase]??[]).entries())
   add('phase-'+cue+'-'+phase+'-'+i,cue,'reaction',2,'action','phase',line,compatible,40);
 }
 for(const [cue,text] of Object.entries(locations))add('place-'+cue,cue,'details',2,'environment','space',text,shot!=='close'&&shot!=='tight',30);
 for(const [id,signal,target,min,category,zone,ru,en,when] of checks){
  const suitable=(!['run-track','run-blur'].includes(id)||hasPerson&&!still&&(!explicitAction||explicitAction==='run'))
   &&(!['environment','weather'].includes(category)||shot!=='tight'||id==='wind-loose-hair');
  add(id,signal,target,min,category,zone,[ru,en],suitable&&(!when||when(ctx)),id==='fog-distance'?65:36);
 }
 const priority={locked:3,accepted:2,suggested:1};
 const ranked=items.sort((a,b)=>priority[b.status]-priority[a.status]||b.score-a.score);
 const seed=e.variant%Math.max(1,ranked.length),stable=ranked.filter(x=>x.status!=='suggested');
 const alternatives=ranked.filter(x=>x.status==='suggested');
 // Rotate alternatives inside each semantic slot, not across unrelated settings.
 const occupied=new Set(),choice=[];
 const budget=({1:[3,4,5],2:[4,7,10],3:[6,10,14]})[e.freedom][s.detail==='concise'?0:s.detail==='detailed'?2:1];
 const take=x=>{
  const key=x.entityId+':'+x.zone;
  if(occupied.has(key))return;
  occupied.add(key);choice.push(x);
 };
 stable.forEach(take);
 const slotCandidates=new Map();
 for(const x of alternatives){
  if(mood&&x.category==='emotion'&&x.cue!==mood)continue;
  const key=x.entityId+':'+x.zone,bucket=slotCandidates.get(key)??[];
  bucket.push(x);slotCandidates.set(key,bucket);
 }
 for(const bucket of slotCandidates.values()){
  if(choice.length>=budget)break;
  const x=bucket[seed%bucket.length];
  if(x.category==='emotion'&&choice.some(y=>y.category==='emotion'&&y.cue!==x.cue))continue;
  take(x);
 }
 return choice;
}

export function validateEnrichment(){
 for(const emotion of Object.keys(emotionNames)){
  if(emotions[emotion]?.length<5||!emotions[emotion])throw Error('Missing emotion signs: '+emotion);
 }
 const ids=new Set();
 for(const [id,signal,,min,category,,,en] of checks){
  if(ids.has(id)||(!Object.hasOwn(cues,signal)&&!['submerged','face-screen','isolated-fog',...Object.values(weatherCues)].includes(signal))||!categories[category]||min<1||min>3||!en)throw Error('Invalid enrichment rule: '+id);
  ids.add(id);
 }
 return {emotions:Object.keys(emotions).length,manifestations:Object.values(emotions).flat().length,actions:Object.keys(actions).length,locations:Object.keys(locations).length,interactions:checks.length};
}
