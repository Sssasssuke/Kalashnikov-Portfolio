// Only bounded, positive mentions can drive contextual rules. Raw text stays
// in the prompt; these signals are not a parse of the user's scene.
const lexicon={
 snow:['snow|snowfall|snowing','снег[ауе]?|снегопад[ауе]?|снежинки'],
 rain:['rain|rainfall|raining','дождь|дождя|дождём|ливень'],
 fog:['fog|mist','туман[аеу]?|дымка'],
 night:['at night|nighttime','ночью|ночное время'],
 urban:['city street|urban street','городская улица|городской улице'],
 motion:['runs|running|walks|walking','бежит|бегут|идёт|идут'],
 spatial:['face to face|behind|in front of','лицом к лицу|позади|перед'],
 surreal:['surreal|surrealist','сюрреализм|сюрреалистич[а-яё]*']
};
const boundary='[\\p{L}\\p{N}_]';
const patterns=Object.entries(lexicon).map(([id,terms])=>[id,new RegExp(`(?<!${boundary})(?:${terms.join('|')})(?!${boundary})`,'giu')]);
const quoted=/“[^”]*”|«[^»]*»|"[^"]*"|<[^>]*>/gu;
const negated=/(?<![\p{L}])(?:no|not|without|нет|без|не)(?![\p{L}])/iu;

export function interpretScene(text){
 const cues=new Set();
 for(const part of text.replace(quoted,' ').split(/[.!?;\n]+/u)){
  if(negated.test(part))continue;
  for(const [id,re] of patterns){re.lastIndex=0;if(re.test(part))cues.add(id);}
 }
 return cues;
}

const hash=text=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;};
export const variation=(seed,id,forms)=>forms[((hash(id)+(seed??0))>>>0)%forms.length];

export function contextualEffects(g,selected,cues){
 const v=g.values;
 const has=(field,...ids)=>selected.has(field)&&ids.some(id=>v[field]===field+'-'+id);
 const effects=[];
 const add=(id,fields,text)=>effects.push({id,fields,text});
 if(cues.has('surreal')||has('stylization','surreal-physical-behavior'))return effects;
 if(has('focus','focus-on-the-nearest-eye')&&has('dof','shallow-depth-of-field','extremely-shallow-depth-of-field')){
  const narrow=has('dof','extremely-shallow-depth-of-field');
  add('eye-focus',['focus','dof'],[
   narrow?'Удержать ближний глаз в фокусе, оставив резкость в очень узкой зоне.':'Сфокусироваться на ближнем глазе и оставить небольшую глубину резкости.',
   narrow?'Keep the nearer eye sharp within a very narrow plane of focus.':'Hold focus on the nearer eye with shallow depth of field.'
  ]);
 }
 if(has('comp','layered-foreground-midground-and-background')&&has('weather','dense-fog')&&!selected.has('fogDensity')&&!selected.has('visibility')){
  add('fog-layers',['comp','weather'],[
   'Разделить кадр на передний, средний и задний планы: в густом тумане дальние формы теряют контраст.',
   'Separate foreground, middle ground and background, letting dense fog reduce the contrast of distant forms.'
  ]);
 }
 const mm=selected.has('lens')?Number(v.lens?.match(/\d+/)?.[0]):0;
 if(mm>=135&&has('distance','observational-camera-from-a-distance')&&has('comp','layered-foreground-midground-and-background')&&!effects.some(x=>x.id==='fog-layers')){
  add('far-layered-perspective',['distance','comp'],[
   'Снять издалека, чтобы передний, средний и задний планы казались ближе друг к другу, но оставались различимыми.',
   'Shoot from farther back so the foreground, middle ground and background feel closer together while remaining distinct.'
  ]);
 }else if(mm>0&&mm<=35&&has('distance','camera-very-close-to-the-subject')&&!has('optics','shift-optics')){
  add('near-wide-perspective',['distance'],[
   'Поднести камеру близко: ближние формы станут крупнее по отношению к дальним.',
   'Move the camera close, making near forms larger relative to those farther away.'
  ]);
 }
 if(has('shutter','long-exposure-records-motion-trails')&&cues.has('motion')&&has('movement','locked-off-camera')){
  add('stationary-exposure',['shutter'],[
   'На длинной выдержке движение оставляет следы, а неподвижные детали не смазываются от движения камеры.',
   'Use a long exposure to record motion trails while the locked camera keeps static details from smearing.'
  ]);
 }
 return effects;
}

export function textIssues(s,g){
 const cues=interpretScene([...s.scene,...s.custom].join('\n'));
 if(cues.has('surreal')||g.values.stylization==='stylization-surreal-physical-behavior')return [];
 if(cues.has('snow')&&g.values.weather==='weather-clear-weather')
  return [{id:'context-text-snow-clear',severity:'warning',message:[
   'В описании упомянут снег, а в настройках выбрана ясная погода. Уточните, лежит ли снег на земле или идёт в кадре.',
   'The description mentions snow but clear weather is selected. Clarify whether the snow is on the ground or falling.'
  ]}];
 return [];
}
