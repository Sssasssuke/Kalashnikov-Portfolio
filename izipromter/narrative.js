import {sentence} from './scene.js';
import {frameProse} from './framing.js';
import {physicsProse} from './physics.js';
import {lightProse,colorProse} from './look.js';
import {contextualEffects,interpretScene,variation} from './semantics.js';

const join=(xs,n)=>xs.length<2?(xs[0]??''):xs.slice(0,-1).join(', ')+(n?' and ':' и ')+xs.at(-1);
const lower=x=>x?x[0].toLowerCase()+x.slice(1):'';
const aspect=(ratio,n)=>{const [w,h]=ratio.split(':').map(Number);return n?`${w===h?'Square':w>h?'Horizontal':'Vertical'} ${ratio} composition`:`${w===h?'Квадратная':w>h?'Горизонтальная':'Вертикальная'} композиция ${ratio}`;};
const shots=[['экстремально крупным планом','an extreme close-up'],['крупным планом','a close-up'],['средне-крупным планом','a medium close-up'],['средним планом','a medium shot'],['в полный рост','a full-body shot'],['общим планом','a wide shot'],['дальним планом','an extreme wide shot'],['в режиме макро','a macro detail shot'],['ковбойским планом','a cowboy shot']];
const angles=[['на уровне глаз','at eye level'],['с нижнего ракурса','from a low angle'],['с уровня земли','from ground level'],['с высокого ракурса','from a high angle'],['строго сверху','from directly overhead'],['через плечо','over the shoulder'],['от первого лица','from a first-person viewpoint'],['с наклонённым горизонтом','at a Dutch angle'],['с предельно низкого ракурса','from an extreme low angle']];
const sourceForms=[['из окна','from a window'],['от уличного фонаря','from a streetlight'],['от пасмурного неба','from an overcast sky'],['от прямого солнца','from direct sunlight'],['от свечи или огня','from a candle or fire'],['от экрана','from a screen'],['от лампы','from a lamp'],['от студийного источника','from a studio fixture'],['от автомобильных фар','from headlights'],['от неоновой вывески','from a neon sign'],['после отражения','after bouncing off a surface'],['от луны','from the moon']];
const compositions=[
 ['Распределить объекты в кадре асимметрично.','Arrange the elements asymmetrically.'],
 ['Выстроить кадр симметрично.','Build a symmetrical composition.'],
 ['Разделить сцену на отчётливый передний, средний и задний план.','Separate the scene into a clear foreground, middle ground and background.'],
 ['Оставить в композиции пустое пространство.','Leave negative space in the composition.'],
 ['Частично перекрыть сцену объектом на переднем плане.','Let the foreground partially obscure the scene.'],
 ['Разместить главное на одной из линий третей.','Place the main point of interest on a third.'],
 ['Использовать линии в кадре, чтобы вести взгляд.','Use leading lines to guide the eye.'],
 ['Обрамить сцену внутри самого кадра.','Frame the scene within the shot.'],
 ['Осознанно оставить часть объекта за границей кадра.','Intentionally crop part of the subject.']
];
const checkedSource=(o,i)=>o&&i>=0?sourceForms[i]:undefined;

export function narrative(s,d,g,n,{scene,motion,custom,neg,fx,selected,ratioFlag,profile='Universal',trace}){
 const e=g.extra,used=new Set();
 const cues=interpretScene(scene);
 const effects=contextualEffects(g,selected,cues);
 const effect=(id,fields)=>{const entry=effects.find(x=>x.id===id);if(!entry)return '';fields.forEach(k=>used.add(k));return entry.text[n];};
 if(trace)Object.assign(trace,{cues:[...cues],rules:effects.map(x=>({id:x.id,fields:x.fields})),seed:e.variant});
 const variant=(id,forms)=>e.variant?variation(e.variant,id,forms):forms[0];
 const all=g.facts.filter(f=>selected.has(f.field));
 const take=k=>{const f=all.find(f=>f.field===k);if(f)used.add(k);return f;};
 const indexed=(k,f)=>f?d.fields.find(x=>x.id===k).options.indexOf(f.option):-1;
 const value=f=>f?.option.prompt[n]??'';
 const rest=group=>all.filter(f=>f.group===group&&!used.has(f.field)).map(f=>value(f));
 const topic=(ru,en,v)=>v.length?sentence((n?en:ru)+join(v.map(lower),n)):'';
 const compact=s.promptStyle==='compact';
 const mood=take('mood'),genre=take('genre'),performance=take('acting'),capture=take('capture');
 const intro=[];
 if(scene)intro.push(scene);
 if(mood||genre||capture||performance){
  if(mood?.id==='mood-spontaneous-joy'&&performance?.id==='acting-subject-unaware-of-the-camera')intro.push(n?'An unposed moment of spontaneous joy.':'Непостановочный момент спонтанной радости.');
  else {
   const style=[value(capture),value(genre)].filter(Boolean).map(lower);
   if(style.length&&mood)intro.push(sentence(n?`Use ${join(style,n)} as the visual reference, with a sense of ${lower(value(mood))}`:`Визуальный ориентир: ${join(style,n)}. Настроение — ${lower(value(mood))}`));
   else if(style.length)intro.push(topic('Визуальный ориентир: ','Use as a visual reference: ',style));
   else if(mood)intro.push(topic('Настроение кадра — ','Let the shot convey ',[value(mood)]));
   if(performance)intro.push(sentence(value(performance)));
  }
 }
 intro.push(topic('Сюжет и его подача держатся на таких деталях: ','Ground the visual story in ',rest('art')));
 const suggestions=categories=>g.enriched.filter(x=>categories.includes(x.category)).map(x=>x.text[n]||x.text[1-n]);
 const physical=physicsProse(g,n);
 const subject=[...rest('body').map(sentence),...physical.text,...suggestions(['emotion','action','physics'])];
 const fogLayers=effect('fog-layers',['comp','weather']);
 const perspective=effect('far-layered-perspective',['distance','comp'])||effect('near-wide-perspective',['distance']);
 const framing=[];
 const shot=take('shot'),angle=take('angle'),lens=take('lens'),aperture=take('aperture'),sensor=take('sensor'),focus=take('focus'),dof=take('dof'),comp=take('comp');
 const shotForm=shots[indexed('shot',shot)]?.[n]??lower(value(shot)),angleForm=angles[indexed('angle',angle)]?.[n]??lower(value(angle));
 if(shot||angle||lens||aperture){
  const optical=[];
  if(lens){const mm=lens.option.label[1].match(/\d+/)?.[0];optical.push(mm?(n?`${mm}mm${sensor?'':' equivalent'} lens`:`объектив ${mm} мм${sensor?'':' в эквиваленте полного кадра'}`):value(lens));}
  if(aperture)optical.push(n?`at ${value(aperture)}`:`при диафрагме ${value(aperture)}`);
  const position=[shotForm?(n?'in '+shotForm:shotForm):'',angleForm].filter(Boolean).join(' ');
  const article=/^(?:8\d|11\d)mm\b/.test(optical[0]??'')?'an':'a';
  framing.push(sentence([n?variant('framing',['Frame the scene','Capture the scene']):variant('framing',['Снять сцену','Показать сцену']),position,optical.length?(n?(lens?'using '+article+' ':'')+optical.join(' '):(lens?'через ':'')+optical.join(' ')):''].filter(Boolean).join(' ')));
 }
 if(sensor)framing.push(topic('Использовать формат сенсора: ','Use the following sensor format: ',[value(sensor)]));
 const eyeFocus=effect('eye-focus',['focus','dof']);
 if(eyeFocus)framing.push(eyeFocus);
 else{
  if(focus)framing.push(sentence(value(focus)));
  if(dof)framing.push(sentence(n?'Use '+(/^[aeiou]/i.test(value(dof))?'an ':'a ')+lower(value(dof)):'Глубина резкости — '+lower(value(dof))));
 }
 if(fogLayers)framing.push(fogLayers);
 else if(comp&&!effects.some(x=>x.id==='far-layered-perspective')&&!(indexed('comp',comp)===3&&e.layout.space))framing.push(compositions[indexed('comp',comp)]?.[n]??sentence(value(comp)));
 if(perspective)framing.push(perspective);
 framing.push(effect('stationary-exposure',['shutter']));
 framing.push(topic('Другие особенности кадра: ','Shape the frame with ',rest('camera')));
 framing.push(...frameProse(g.frame,n));
 if(!ratioFlag)framing.push(sentence(aspect(s.ratio,n)));
 if(s.mode==='image')framing.push(...suggestions(['camera']));
 const fog=take('fogDensity'),visibility=take('visibility');
 if(fog&&all.find(f=>f.field==='weather')?.id==='weather-dense-fog')take('weather');
 const env=rest('env');
 if(g.media.fog&&!fog&&e.confirmed.includes('fog')&&!all.some(f=>f.field==='weather'&&f.id==='weather-dense-fog'))env.push(n?'fog in the scene':'туман в кадре');
 if(fog)env.push(value(fog));
 if(visibility)env.push(value(visibility));
 if(e.confirmed.includes('rain')&&!all.some(f=>f.field==='weather'&&f.id==='weather-rainfall'))env.push(n?'visible rain':'видимый дождь');
 if(e.confirmed.includes('water')&&!g.relations.some(r=>r.type==='submerged_in'))env.push(n?'visible water':'воду');
 const light=[];
 const source=take('source'),quality=take('quality'),direction=take('direction');
 const sourceForm=checkedSource(source,indexed('source',source))?.[n],q=value(quality),dir=value(direction);
 if(source?.id==='source-screen-light')light.push(sentence(n?`The screen casts a localized light${dir?' '+lower(dir):''}${q?', with '+lower(q):''}`:`Экран даёт локальный свет${dir?' '+lower(dir):''}${q?'. Характер света — '+lower(q):''}`));
 else if(sourceForm){
  if(q&&indexed('quality',quality)===0)light.push(sentence(n?`Soft, diffuse light comes ${sourceForm}${dir?' '+lower(dir):''}`:`Мягкий рассеянный свет падает ${sourceForm}${dir?' '+lower(dir):''}`));
  else if(indexed('quality',quality)===1)light.push(sentence(n?`Hard, directional light comes ${sourceForm}${dir?' '+lower(dir):''}`:`Жёсткий направленный свет падает ${sourceForm}${dir?' '+lower(dir):''}`));
  else if(indexed('quality',quality)===2)light.push(sentence(n?`Light ${sourceForm}${dir?' '+lower(dir):''} leaves much of the scene in deep shadow`:`Свет ${sourceForm}${dir?' '+lower(dir):''} оставляет большую часть кадра в глубокой тени`));
  else light.push(sentence(n?`Light comes ${sourceForm}${dir?' '+lower(dir):''}`:`Свет падает ${sourceForm}${dir?' '+lower(dir):''}`),q?sentence(q):'');
 }else if(indexed('quality',quality)===2)light.push(sentence(n?`Low-key lighting${dir?' '+lower(dir):''} lets parts of the scene fall into deep natural shadow`:`При сдержанном освещении${dir?' ('+lower(dir)+')':''} часть кадра уходит в глубокую естественную тень`));
 else if(indexed('quality',quality)===0)light.push(sentence(n?`Soft, diffuse light falls across the scene${dir?' '+lower(dir):''}`:`Мягкий рассеянный свет ложится на кадр${dir?' '+lower(dir):''}`));
 else if(indexed('quality',quality)===1)light.push(sentence(n?`Use hard, directional light${dir?' '+lower(dir):''}`:`Дать жёсткий направленный свет${dir?' '+lower(dir):''}`));
 else light.push(q?sentence(n?q:'Характер света — '+lower(q)):'',dir?sentence(n?'Light the scene '+lower(dir):'Направление света — '+lower(dir)):'');
 light.push(...lightProse(g,n));
 light.push(...suggestions(['light']));
 light.push(topic('Для остального света использовать ','Use ',rest('light')));
 const look=[];
 const palette=take('palette');
 if(palette?.id==='palette-cool-shadows-and-warm-practical-highlights')look.push(n?'Cool shadows contrast with warm practical highlights.':'Холодные тени контрастируют с тёплыми бликами от локальных источников.');
 else if(palette?.id==='palette-muted-color-palette')look.push(n?'Keep the colours muted.':'Цвета остаются приглушёнными.');
 else if(palette&&!(palette.id==='palette-black-and-white-tonal-rendering'&&g.look.accents.length))look.push(topic('Цвета кадра — ','Keep ',[value(palette)]));
 const detailedLook=rest('color');if(detailedLook.length)look.push(topic('При обработке сохранить следующие свойства: ','Preserve these finishing choices: ',detailedLook));
 if(fx.length)look.push(topic('Для фактуры: ','Add texture with ',fx));
 look.push(...colorProse(g,n));
 const video=s.mode==='video'?[motion,topic('По ходу кадра использовать ','Over the shot, use ',rest('video')),...suggestions(['camera']),sentence(n?`A ${s.duration}-second video shot`:`Видеокадр длительностью ${s.duration} сек.`)]:[];
 const avoid=neg?sentence((n?'Avoid ':'Избегать: ')+neg.split('; ').map(lower).join(', ')):'';
 const setting=[topic('В окружении видны: ','Show ',env),...physical.medium,...suggestions(['environment','weather'])];
 const product=s.subjects.includes('object')&&!s.subjects.some(x=>x==='human'||x==='group');
 const environment=s.subjects.some(x=>['architecture','landscape'].includes(x))||cues.has('urban');
 const plan=profile==='Runway'&&s.mode==='video'?[video,intro,subject,framing,setting,light,look]:
  profile==='Veo'?[intro,video,setting,framing,light,subject,look]:
  profile==='Kling'?[intro,subject,video,framing,setting,light,look]:
  profile==='Sora'?[intro,setting,framing,video,subject,light,look]:
  profile==='Seedream'||product?[intro,subject,setting,light,framing,look]:
  profile==='Nano Banana / Pro'?[intro,subject,setting,framing,light,look]:
  environment?[intro,setting,framing,subject,light,look,video]:
  [intro,subject,setting,framing,light,look,video];
 const blocks=[...plan,[custom],[avoid]].map(a=>a.filter(Boolean).join(' ')).filter(Boolean);
 return blocks.join(compact?' ':'\n\n');
}
