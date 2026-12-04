// Structured settings and bilingual forms for light and colour.
export const lightTypes={
 screen:['Экран','Screen','Экран','The screen'],
 laptop:['Экран ноутбука','Laptop screen','Экран ноутбука','The laptop screen'],
 phone:['Экран телефона','Phone screen','Экран телефона','The phone screen'],
 tv:['Телевизор','TV screen','Экран телевизора','The TV screen'],
 lamp:['Лампа','Lamp','Лампа','The lamp'],
 window:['Окно','Window','Свет из окна','Window light'],
 street:['Фонарь','Street light','Уличный фонарь','The street light'],
 sparkler:['Бенгальский огонь','Sparkler','Бенгальский огонь','The sparkler'],
 flashlight:['Фонарик','Flashlight','Фонарик','The flashlight'],
 indicator:['Индикатор','Indicator','Индикатор','The indicator'],
 doorway:['Дверной проём','Doorway','Свет из дверного проёма','Light through the doorway'],
 adjacent:['Соседняя комната','Adjacent room','Свет из соседней комнаты','Light from the adjacent room'],
 bounce:['Отражённый свет','Bounced light','Отражённый свет','Bounced light'],
 waterBounce:['Отражение от воды','Water bounce','Свет, отражённый от воды,','Light reflected off the water'],
 snowBounce:['Отражение от снега','Snow bounce','Свет, отражённый от снега,','Light reflected off the snow'],
 glassBounce:['Отражение от стекла','Glass bounce','Свет, отражённый от стекла,','Light reflected off the glass'],
 custom:['Свой источник','Custom source','Отдельный источник','A separate source']
};
export const lightRoles={key:['Основной','Key'],fill:['Заполняющий','Fill'],rim:['Контровой','Rim'],background:['Для фона','Background'],ambient:['Общий','Ambient'],practical:['Предметный источник','Practical'],bounce:['Отражённый','Bounce'],accent:['Локальный акцент','Accent']};
export const areas={face:['Лицо','Face','лицо','the face'],facePart:['Часть лица','Part of the face','часть лица','part of the face'],hands:['Руки','Hands','руки','the hands'],subject:['Главный объект','Main subject','главный объект','the main subject'],background:['Задний план','Background','задний план','the background'],foreground:['Передний план','Foreground','передний план','the foreground'],rim:['Контур','Outline','контур объекта','the outline'],frame:['Весь кадр','Whole frame','весь кадр','the whole frame'],custom:['Своя зона','Custom area','','']};
export const lightDirection={left:['Слева','Left','слева','from the left'],right:['Справа','Right','справа','from the right'],above:['Сверху','Above','сверху','from above'],below:['Снизу','Below','снизу','from below'],behind:['Сзади','Behind','сзади','from behind'],front:['Спереди','Front','спереди','from the front']};
export const lightPower={faint:['Едва заметно','Faint','едва','faintly'],soft:['Слегка','Soft','слегка','gently'],moderate:['Умеренно','Moderate','',''],strong:['Ярко','Strong','ярко','strongly'],dominant:['Доминирует','Dominant','сильнее других источников','more strongly than the other lights']};
export const lightTint={warm:['Тёплый','Warm','тёплым','warm'],neutral:['Нейтральный','Neutral','нейтральным','neutral'],cool:['Холодный','Cool','холодным','cool']};
export const lightQuality={soft:['Мягкий','Soft','мягкие границы теней','soft shadow edges'],hard:['Жёсткий','Hard','чёткие границы теней','crisp shadow edges'],diffuse:['Рассеянный','Diffuse','рассеянное освещение','diffuse illumination']};
export const lightSize={point:['Точечный','Point source'],small:['Небольшой','Small'],large:['Большой','Large']};
export const lightFalloff={fast:['Быстро затухает','Fast falloff','Свет быстро слабеет за пределами освещённой зоны.','The light falls off quickly beyond the lit area.'],gradual:['Затухает плавно','Gradual falloff','Свет слабеет постепенно.','The light falls off gradually.']};
export const lightDistance={near:['Близко','Near','рядом с объектом','close to the subject'],far:['Далеко','Far','вдали от объекта','far from the subject']};
export const lightVisibility={shown:['Виден в кадре','Visible'],hidden:['За кадром','Off camera']};
export const paletteRoles={
 dominant:['Преобладающий','Dominant','преобладающий тон','the dominant tone'],
 environment:['Окружение','Environment','цвет окружения','the surroundings'],
 shadows:['Тени','Shadows','оттенок теней','the shadows'],
 highlights:['Светлые участки','Highlights','оттенок светлых участков','the highlights']
};
export const accentStrength={subtle:['Едва заметный','Subtle','сдержанный акцент','a subtle accent'],clear:['Заметный','Distinct','заметный акцент','a distinct accent'],strong:['Выразительный','Strong','выразительный акцент','a strong accent']};
export const saturation={muted:['Приглушённая','Muted','с приглушённой насыщенностью','with low saturation'],natural:['Естественная','Natural','с естественной насыщенностью','with natural saturation'],vivid:['Насыщенная','Vivid','с высокой насыщенностью','with high saturation']};
export const tonalities={darkForeground:['Светлая среда, тёмный передний план','Light setting, dark foreground','Передний план остаётся темнее светлого окружения.','Keep the foreground darker than the bright surroundings.'],litSubject:['Тёмная среда, светлый объект','Dark setting, lit subject','Освещённый объект выделяется на тёмном фоне.','The lit subject stands out against dark surroundings.'],deepForeground:['Глубокий передний план','Deep foreground','Дальний фон теряет контраст, передний план остаётся выразительным.','The background loses contrast while the foreground stays defined.'],even:['Равномерная тональность','Even values','Яркость распределена равномерно, без резких скачков.','Keep brightness even without abrupt shifts.'],localAccent:['Локальный цветовой акцент','Localized accent','Цветовой акцент остаётся локальным.','Keep the colour accent localized.'],separation:['Контраст объекта и среды','Subject separation','Объект отделён от окружения по яркости.','Separate the subject from its surroundings by brightness.']};
export const chooseOption=(value,map)=>typeof value==='string'&&Object.hasOwn(map,value)?value:'';
const validSubject=id=>typeof id==='string'&&/^subject-(?:human|group|object|vehicle|animal|architecture)$/.test(id);
export const validLight=id=>typeof id==='string'&&/^light-[a-z0-9-]{1,40}$/.test(id);
export const validAccent=id=>typeof id==='string'&&/^accent-[a-z0-9-]{1,40}$/.test(id);
const pair=value=>Array.isArray(value)&&value.length===2&&value.every(v=>typeof v==='string'&&v.length<=400)?[...value]:['',''];
export const newLight=id=>({id,role:'practical',type:'custom',area:'subject',direction:'',power:'soft',color:'',description:['',''],zone:['',''],target:'',temperature:'',quality:'',size:'',falloff:'',distance:'',visibility:'',sourceId:''});
export const lightFields={type:lightTypes,role:lightRoles,area:areas,direction:lightDirection,power:lightPower,color:lightTint,quality:lightQuality,size:lightSize,falloff:lightFalloff,distance:lightDistance,visibility:lightVisibility};
export function normalizeLight(l){
 const result=newLight(l.id);
 for(const [key,allowed] of Object.entries(lightFields))if(l[key]!==undefined){
  result[key]=chooseOption(l[key],allowed)||(['type','role','area'].includes(key)?result[key]:'');
 }
 result.description=pair(l.description);result.zone=pair(l.zone);
 result.target=validSubject(l.target)?l.target:'';
 result.temperature=normalizeTemperature(l.temperature);
 result.sourceId=validLight(l.sourceId)&&l.sourceId!==l.id?l.sourceId:'';
 return result;
}
export const normalizeTemperature=v=>typeof v==='string'&&/^\d{4,5}$/.test(v)&&+v>=1000&&+v<=20000?String(+v):'';
export function normalizeHex(hex){
 const v=typeof hex==='string'?hex.trim().toUpperCase().replace(/^#/,''):'';
 if(/^[\dA-F]{3}$/.test(v))return '#'+[...v].map(c=>c+c).join('');
 return /^[\dA-F]{6}$/.test(v)?'#'+v:'';
}
export const newTone=()=>({hex:'',description:['','']});
export const newAccent=id=>({id,...newTone(),target:'',part:['',''],strength:'',saturation:''});
export const blankColor=()=>({version:1,tones:{},accents:[],tonality:''});
export function normalizeColor(value){
 const out=blankColor();if(value===undefined)return out;
 if(!value||typeof value!=='object'||Array.isArray(value)||value.version!==undefined&&value.version!==1)throw Error('Invalid color settings');
 const tone=x=>({hex:normalizeHex(x?.hex),description:pair(x?.description)});
 for(const key of Object.keys(paletteRoles))if(value.tones?.[key])out.tones[key]=tone(value.tones[key]);
 const ids=new Set();
 for(const a of (Array.isArray(value.accents)?value.accents:[]).slice(0,8)){
  if(!a||!validAccent(a.id)||ids.has(a.id))throw Error('Invalid accent');
  ids.add(a.id);out.accents.push({...tone(a),id:a.id,target:validSubject(a.target)?a.target:'',part:pair(a.part),strength:chooseOption(a.strength,accentStrength),saturation:chooseOption(a.saturation,saturation)});
 }
 out.tonality=chooseOption(value.tonality,tonalities);
 return out;
}
export const localLight=l=>['screen','laptop','phone','tv','indicator','sparkler'].includes(l.type)&&['faint','soft'].includes(l.power);
export const reflected=l=>['bounce','waterBounce','snowBounce','glassBounce'].includes(l.type)||l.role==='bounce';
export const hasColor=x=>Boolean(x?.hex||x?.description?.some(v=>v.trim()));
const hasWords=x=>x?.some(v=>v.trim());
const personAreas=['face','facePart','hands'];
export const sceneTargets={person:['Человек','Person','человека','the person'],group:['Группа людей','Group','группы людей','the group'],object:['Предмет','Object','предмета','the object'],animal:['Животное','Animal','животного','the animal'],vehicle:['Транспорт','Vehicle','транспорта','the vehicle'],architecture:['Здание','Building','здания','the building']};
const directTarget={person:'человека',group:'группу людей',object:'предмет',animal:'животное',vehicle:'транспорт',architecture:'здание'};
export function mapLook(g){
 const byId=new Map(g.entities.map(e=>[e.id,e]));
 const issues=[];
 const warn=(id,ru,en)=>issues.push({id,message:[ru,en]});
 const lights=g.extra.lights??[];
 const eligible=[];
 for(const l of lights){
  if(l.type==='custom'&&!hasWords(l.description))continue;
  const person=personAreas.includes(l.area);
  const explicit=l.target?byId.get(l.target):null;
  const target=l.target?explicit:person?g.entities.find(x=>['person','group'].includes(x.type)):['subject','rim'].includes(l.area)?g.subject:byId.get('scene');
  if(!target||person&&!['person','group'].includes(target.type)){
   warn('look-light-target-'+l.id,'Свет не добавлен: выбранный объект или подходящая зона отсутствуют в сцене.','The light is omitted because its target or a compatible area is missing.');
   continue;
  }
  if(localLight(l)&&l.area==='frame'){
   warn('look-local-light-'+l.id,'Слабый локальный источник не описан как свет на весь кадр. Выберите более узкую зону.','A weak local source is not described as lighting the whole frame. Choose a smaller area.');
   continue;
  }
  if(l.area==='custom'&&!hasWords(l.zone)){
   warn('look-light-zone-'+l.id,'Для своей зоны укажите, куда падает свет.','Name the area that this light should reach.');
   continue;
  }
  if(l.type==='waterBounce'&&!g.media.water){
   warn('look-bounce-water-'+l.id,'Отражение от воды не добавлено: в сцене не подтверждена вода.','Water bounce is omitted until water is confirmed.');
   continue;
  }
  eligible.push({l,target});
  g.entities.push({id:l.id,type:'light',properties:l});
  g.relations.push({from:target.id,to:l.id,type:'illuminated_by',area:l.area,...(l.target&&sceneTargets[target.type]?{targetType:target.type}:{})});
 }
 const active=new Map(eligible.map(({l})=>[l.id,l]));
 const primary=g.facts.find(f=>f.field==='source');
 if(primary){
  const lamp={id:'light-primary',names:primary.option.label};
  active.set(lamp.id,lamp);
  g.entities.push({id:lamp.id,type:'light',properties:lamp});
 }
 for(const {l} of eligible)if(reflected(l)&&l.sourceId){
  const original=active.get(l.sourceId),seen=new Set([l.id]);let current=original,cycle=false;
  while(current&&reflected(current)&&current.sourceId){
   if(seen.has(current.id)){cycle=true;break;}
   seen.add(current.id);current=active.get(current.sourceId);
  }
  if(!original||cycle||current&&seen.has(current.id))warn('look-bounce-source-'+l.id,'Связь отражения пропущена: источник недоступен или источники ссылаются друг на друга.','The bounce link is omitted because its source is missing or cyclic.');
  else g.relations.push({from:l.id,to:original.id,type:'reflects_light_from'});
 }
 const color=g.extra.color??blankColor();
 const accents=[];
 for(const a of color.accents)if(hasColor(a)){
  const target=byId.get(a.target);
  if(!target||!sceneTargets[target.type]){
   warn('look-accent-target-'+a.id,'Цветовой акцент сохранён, но не попадёт в промпт без выбранного объекта.','The saved accent is omitted until its target is in the scene.');
   continue;
  }
  accents.push({...a,entityId:target.id,targetType:target.type});
  const id='color-'+a.id;
  g.entities.push({id,type:'color',properties:a});
  g.relations.push({from:target.id,to:id,type:'has_color_accent'});
 }
 if(accents.length&&g.values.palette==='palette-black-and-white-tonal-rendering')warn('look-accent-monochrome','В чёрно-белом кадре цвет оставлен только на выбранных акцентах.','In the monochrome frame, colour is kept only on the selected accents.');
 return {issues,tones:color.tones,accents,tonality:color.tonality};
}

const words=(value,n)=>value?.[n]?.trim()||value?.[1-n]?.trim()||'';
const cap=x=>x?x[0].toUpperCase()+x.slice(1):'';
const lower=x=>x?x[0].toLowerCase()+x.slice(1):'';
const sentence=x=>/[.!?…]$/u.test(x)?x:x+'.';
const or=(map,key,n,i=0)=>map[key]?.[n+i]??'';
export function lightProse(g,n){
 const out=[],byId=new Map(g.entities.map(e=>[e.id,e]));
 for(const r of g.relations)if(r.type==='illuminated_by'){
  const l=byId.get(r.to).properties;
  const name=or(lightTypes,l.type,n,2);
  const target=sceneTargets[r.targetType]?.[2+n];
  const main={subject:n?target??'the main subject':directTarget[r.targetType]??'главный объект',rim:n?'the outline of '+(target??'the subject'):'контур '+(target??'объекта')};
  const baseArea=or(areas,l.area,n,2);
  const area=l.area==='custom'?words(l.zone,n):main[l.area]??(target&&personAreas.includes(l.area)?baseArea+(n?' of ':' ')+target:baseArea);
  const dir=or(lightDirection,l.direction,n,2),power=or(lightPower,l.power,n,2),tint=or(lightTint,l.color,n,2);
  const whole=(n?`${name} ${l.power==='dominant'?'lights':power?power+' lights':'lights'} ${area}`:`${name} ${l.power==='dominant'?'освещает':power?power+' подсвечивает':'подсвечивает'} ${area}`);
  out.push(sentence([whole,dir,n&&tint?'with '+tint+' light':tint?tint+' светом':'',l.power==='dominant'?power:''].filter(Boolean).join(' ')));
  if(l.temperature)out.push(n?`Its colour temperature is ${l.temperature} K.`:`Цветовая температура источника — ${l.temperature} K.`);
  if(l.quality)out.push(n?`It gives ${or(lightQuality,l.quality,n,2)}.`:`От этого источника — ${or(lightQuality,l.quality,n,2)}.`);
  if(l.role==='key')out.push(n?'It is the key light.':'Это основной источник света.');
  if(l.role==='fill')out.push(n?'It lifts the shadows without replacing the key light.':'Он подсвечивает тени, не заменяя основной свет.');
  if(l.role==='rim')out.push(n?'Keep the rim light along the edge rather than over the whole scene.':'Контровой свет отделяет край объекта от фона.');
  if(l.role==='ambient')out.push(n?'Use it as ambient light within that area.':'Это общий свет в указанной зоне.');
  if(l.role==='background')out.push(n?'Keep this source separate from the key light.':'Этот источник отделён от основного света.');
  if(l.role==='bounce'&&!l.type.endsWith('Bounce')&&l.type!=='bounce')out.push(n?'Use the reflected light rather than a direct beam.':'В зоне виден отражённый свет, а не прямой луч.');
  if(l.role==='accent')out.push(n?'Keep the highlight localized to that area.':'Акцент остаётся внутри выбранной зоны.');
  if(l.size)out.push(n?`The source is ${l.size==='point'?'point-like':l.size}.`:`Размер источника: ${lower(or(lightSize,l.size,0))}.`);
  if(l.distance)out.push(n?`The source is ${or(lightDistance,l.distance,n,2)}.`:`Источник ${or(lightDistance,l.distance,n,2)}.`);
  if(l.falloff)out.push(or(lightFalloff,l.falloff,n,2));
  if(l.visibility)out.push(l.visibility==='shown'?(n?'The source is visible in the frame.':'Источник виден в кадре.'):(n?'The source stays outside the frame.':'Источник остаётся за кадром.'));
  const bounce=g.relations.find(q=>q.type==='reflects_light_from'&&q.from===l.id);
  if(bounce){
   const base=byId.get(bounce.to).properties;
   const label=lower(base.names?.[n]??or(lightTypes,base.type,n));
   out.push(n?sentence(`Source of the reflected light: ${label}`):sentence(`Источник отражённого света: ${label}`));
  }
  const detail=words(l.description,n);if(detail)out.push(sentence(detail));
 }
 return out;
}
function swatch(x,n){const description=words(x.description,n);return [description,x.hex].filter(Boolean).join(' ');}
export function colorProse(g,n){
 const {tones,accents,tonality}=g.look,out=[];
 if(tonality)out.push(or(tonalities,tonality,n,2));
 for(const key of Object.keys(paletteRoles))if(hasColor(tones[key])){
  const role=paletteRoles[key][n+2],colour=swatch(tones[key],n);
  out.push(n?sentence(`Use ${colour} for ${role}`):sentence(`В палитре ${role} — ${colour}`));
 }
 if(g.values.palette==='palette-black-and-white-tonal-rendering'&&accents.length)out.push(n?'Keep the rest of the frame monochrome.':'Остальной кадр оставить чёрно-белым.');
 for(const a of accents){
  const part=words(a.part,n),colour=swatch(a,n),strength=or(accentStrength,a.strength,n,2),sat=or(saturation,a.saturation,n,2);
  const target=sceneTargets[a.targetType][n+2];
  out.push(n?sentence(`Confine ${strength||'the colour accent'} (${colour}) to ${part?part+' on ':''}${target}${sat?' '+sat:''}`):
   sentence(`Цвет ${colour} — ${strength||'локальный акцент'} только в пределах ${target}${part?' (зона: '+part+')':''}${sat?', '+sat:''}`));
 }
 return out;
}
