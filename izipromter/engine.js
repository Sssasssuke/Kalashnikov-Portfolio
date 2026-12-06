import {groups,subjects,models} from './config.js';
import {createRules,matches} from './rules.js';
import {blankScene,normalizeScene,sceneGraph} from './scene.js';
import {narrative} from './narrative.js';
import {physicalWarnings} from './physics.js';
import {contextChecks} from './context-checks.js';
import {textIssues} from './semantics.js';
import {mtsBrief,normalizeMts} from './mts.js';
export const initial=()=>({version:3,lang:0,out:0,theme:'light',mode:'image',subjects:['human'],scene:['',''],custom:['',''],motion:['',''],ratio:'16:9',duration:'5',values:{},effects:[],presetEffects:[],anti:true,restrictions:{sharp:true,hdr:true,glow:true,skin:true,anatomy:true,reflection:true,temporal:true,cgi:false},preset:'',detail:'balanced',promptStyle:'narrative',director:blankScene(),legacyValues:{},model:'Universal',modeModels:{image:'Universal',video:'Universal'},ignored:[],manualOutput:[null,null]});
export const isHuman=s=>s.subjects.some(x=>['human','group'].includes(x));
export function active(f,s){
 if(f.group==='video')return s.mode==='video';
 if(['acting','body','gaze','action','support','load','cloth','pose','phase'].includes(f.id))return isHuman(s);
 if(f.id==='fogDensity')return s.director?.confirmed.includes('fog')||(s.values.weather?.mode!=='off'&&s.values.weather?.value==='weather-dense-fog');
 if(f.id==='animalPose')return s.subjects.includes('animal');
 if(['vehicle','wheels'].includes(f.id))return s.subjects.includes('vehicle');
 if(['material','surface'].includes(f.id))return s.subjects.some(x=>['object','vehicle','architecture','interior','macro','animal'].includes(x));
 if(f.id==='contact')return isHuman(s)||s.subjects.includes('object');
 return true;
}
export function migrate(input,d){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid scene');
 if(input.version!==undefined&&![1,2,3].includes(input.version))throw Error('Unsupported version');
 const s={...initial()};
 s.director=normalizeScene(input.director);
 for(const key of ['scene','custom','motion']){if(input[key]!==undefined&&(!Array.isArray(input[key])||input[key].length!==2||input[key].some(x=>typeof x!=='string'||x.length>20000)))throw Error('Invalid text');s[key]=input[key]||s[key];}
 for(const key of ['lang','out']){const allowed=key==='lang'?[0,1]:[0,1,2];if(input[key]!==undefined&&!allowed.includes(input[key]))throw Error('Invalid language');s[key]=input[key]??s[key];}
 for(const [key,allowed] of Object.entries({mode:['image','video'],theme:['light','dark'],detail:['concise','balanced','detailed'],promptStyle:['narrative','structured','compact'],model:models})){if(input[key]!==undefined&&!allowed.includes(input[key]))throw Error('Invalid '+key);s[key]=input[key]??s[key];}
 for(const mode of ['image','video']){
  const model=input.modeModels?.[mode];
  if(supportsMode(model,mode))s.modeModels[mode]=model;
 }
 if(!supportsMode(s.model,s.mode))s.model=s.modeModels[s.mode];
 if(input.subjects!==undefined&&(!Array.isArray(input.subjects)||input.subjects.some(x=>!subjects.some(y=>y[0]===x))))throw Error('Invalid subjects');s.subjects=input.subjects||s.subjects;
 for(const k of ['ratio','duration']){if(input[k]!==undefined&&typeof input[k]!=='string')throw Error('Invalid '+k);s[k]=input[k]??s[k];}
 if(!/^\d+(?:\.\d+)?:\d+(?:\.\d+)?$/.test(s.ratio)||s.ratio.split(':').some(x=>+x<=0||+x>10000))throw Error('Invalid ratio');
 if(!Number.isFinite(+s.duration)||+s.duration<1||+s.duration>120)throw Error('Invalid duration');
 if(input.values&& (typeof input.values!=='object'||Array.isArray(input.values)))throw Error('Invalid parameters');
 const legacy=[];
 const knownKeys=/^[a-z][a-z0-9-]{0,40}$/i;
 if(input.legacyValues&&typeof input.legacyValues==='object'&&!Array.isArray(input.legacyValues))legacy.push(...Object.entries(input.legacyValues).filter(([k])=>knownKeys.test(k)).slice(0,100));
 for(const [k,a] of Object.entries(input.values||{})){
  if(!a||!['auto','manual','off'].includes(a.mode))throw Error('Invalid parameter');
  const f=d.fields.find(f=>f.id===k);if(!f){if(knownKeys.test(k)&&legacy.length<100)legacy.push([k,a]);continue;}
  const v=Number.isInteger(a.value)?f.options[a.value]?.id:a.value;
  if(v!=null&&!f.options.some(o=>o.id===v))throw Error('Invalid option');s.values[k]={mode:a.mode,value:v??null,source:['user','preset','recommendation','default'].includes(a.source)?a.source:'user'};
  if(f.options.some(o=>o.id===a.lastValue))s.values[k].lastValue=a.lastValue;
 }
 s.legacyValues=Object.fromEntries(legacy);
 for(const k of ['effects','presetEffects']){if(input[k]&&!Array.isArray(input[k]))throw Error('Invalid effects');s[k]=(input[k]||[]).map(x=>Number.isInteger(x)?d.effects[x]?.id:x);if(s[k].some(x=>!d.effects.some(o=>o.id===x)))throw Error('Invalid effect');}
 if(input.anti!==undefined&&typeof input.anti!=='boolean')throw Error('Invalid restrictions');s.anti=input.anti??true;
 for(const k of Object.keys(s.restrictions))if(typeof input.restrictions?.[k]==='boolean')s.restrictions[k]=input.restrictions[k];
 s.preset=typeof input.preset==='string'?input.preset:'';
 if(input.mts&&typeof input.mts==='object')s.mts=normalizeMts(input.mts);
 s.ignored=Array.isArray(input.ignored)?input.ignored.filter(x=>typeof x==='string').slice(0,100):[];
 if(input.manualOutput){if(!Array.isArray(input.manualOutput)||input.manualOutput.length!==2||input.manualOutput.some(x=>x!==null&&(typeof x!=='string'||x.length>50000)))throw Error('Invalid manual output');s.manualOutput=input.manualOutput;}
 return s;
}
export function resolve(s,d){
 const values={},reasons={};for(const f of d.fields){const a=s.values[f.id];if(active(f,s)&&a&&a.mode!=='off'&&a.value)values[f.id]=a.value;}
 const is=(k,i)=>values[k]===d.fields.find(f=>f.id===k).options[i].id;
 const candidates=[];const add=(k,i,score,reason)=>candidates.push({field:k,value:d.fields.find(f=>f.id===k).options[i].id,score,reason});
 if(is('shot',7)||s.subjects.includes('macro')){add('optics',3,10,['Макро требует подходящей оптики.','Macro requires suitable optics.']);add('focus',2,8,['Фокус на основном объекте макросцены.','Focus on the main macro subject.']);}
 if(isHuman(s)&&(is('shot',1)||is('shot',2))){add('lens',5,9,['50 мм — отправная точка для крупного портрета, не обязательный выбор.','50mm is a starting point for a close portrait, not a requirement.']);add('lens',7,8,['85 мм — альтернативный портретный ракурс с большей дистанции.','85mm is an alternative portrait framing from farther away.']);add('dof',2,8,['Умеренная ГРИП сохраняет больше деталей лица.','Moderate depth of field retains more facial detail.']);}
 if(is('time',5)){add('source',1,8,['Ночная сцена: мотивированный уличный источник.','Night scene: a motivated street light.']);add('exposure',1,6,['Ночная сцена: слегка пониженная экспозиция.','Night scene: slightly reduced exposure.']);}
 if(is('weather',5)&&isHuman(s))add('reaction',0,10,['Ветер влияет на волосы и свободную ткань.','Wind affects hair and loose fabric.']);
 if(is('weather',3))add('details',4,10,['Дождь увлажняет открытые поверхности.','Rain wets exposed surfaces.']);
 const e=s.director??blankScene();
 const fog=e.confirmed.includes('fog')||is('weather',4);
 if(fog&&!values.visibility&&!values.details){
  add('details',2,9,['Туман помогает разделить планы по контрасту.','Fog naturally separates planes by contrast.']);
 }
 if(is('source',2)&&!values.quality)add('quality',0,8,['Пасмурное небо обычно даёт мягкий свет.','Overcast skylight is usually diffuse.']);
 if(is('genre',8)&&values.stylization==='stylization-photorealism')
  add('processing',1,7,['Небольшая обработка сохраняет ощущение обычной фотографии в необычной сцене.','Minimal processing preserves the photographic feel of an unusual scene.']);
 const rules=createRules(d);
 for(const c of candidates){const test={...values,[c.field]:c.value};c.score-=rules.filter(r=>matches(r.condition,test)).length*3;}
 candidates.sort((a,b)=>b.score-a.score||a.value.localeCompare(b.value));
 const compatible=c=>!rules.some(r=>matches(r.condition,{...values,[c.field]:c.value})&&!matches(r.condition,values));
 const available=new Set(candidates.filter(c=>c.score>0&&active(d.fields.find(f=>f.id===c.field),s)&&compatible(c)).map(c=>c.field));
 for(const c of candidates){
  const f=d.fields.find(f=>f.id===c.field);
  if(s.values[c.field]?.mode!=='auto'||values[c.field]||!active(f,s)||c.score<=0)continue;
  if(!compatible(c))continue;
  values[c.field]=c.value;reasons[c.field]=c.reason;
 }
 return {values,reasons,candidates,available};
}
export function effects(s,d){return [...new Set([...s.effects,...s.presetEffects])].filter(id=>id!==d.effects[7].id||isHuman(s));}
export function warnings(s,d){
 const resolved=resolve(s,d),e=effects(s,d),extra=s.director??blankScene(),g=sceneGraph(s,d,resolved);
 const v={...resolved.values,mode:s.mode,duration:+s.duration,human:isHuman(s),effects:e,effectCount:e.length,antiCgi:s.anti&&s.restrictions.cgi,antiGlow:s.anti&&s.restrictions.glow};
 const found=createRules(d).filter(r=>matches(r.condition,v));
 if(g.frame.objects.some(p=>!p.unnamed&&(p.scale==='fills'||p.relative>=90))&&['strong','dominant'].includes(g.frame.amount)&&g.frame.space)found.push({id:'director-frame-space',message:['Объект заполняет кадр, но вы оставили много пустого места. Уменьшите одно из двух значений.','A frame-filling subject conflicts with extensive negative space. Reduce one of the two.']});
 if(extra.submersion&&!g.media.water)found.push({id:'director-water-context',message:['Погружение не добавлено: сначала укажите воду в сцене.','Submersion is omitted until water is confirmed in the scene.']});
 const activeSuggestions=new Set(g.suggestions.map(x=>x.id));
 if(Object.entries(extra.decisions).some(([id,x])=>x.status==='locked'&&!activeSuggestions.has(id)))found.push({id:'director-locked-hidden',message:['Закреплённая деталь сохранена, но сейчас не подходит к сцене и не попадёт в промпт.','A locked detail is saved but omitted because it does not fit the current scene.']});
 if(g.media.fog&&['fogDensity-thick-fog','fogDensity-nearly-opaque-fog'].includes(v.fogDensity)&&v.visibility==='visibility-background-fully-visible')found.push({id:'director-fog-visibility',message:['Густой туман скроет часть фона. Уменьшите плотность или выберите менее заметный фон.','Thick fog obscures the background. Reduce fog density or lower background visibility.']});
 if(v.capture==='capture-quiet-documentary-observation'&&v.processing==='processing-glossy-commercial-finish')found.push({id:'director-documentary-gloss',message:['Рекламный глянец и документальная съёмка дают разный эффект. Проверьте, нужно ли сочетать их.','Glossy finishing and documentary observation pull in different directions. Check whether the combination is intentional.']});
 const context=contextChecks(s,g);
 return [...context.filter(x=>x.severity==='conflict'),...found,...physicalWarnings(g),...g.look.issues,...textIssues(s,g),...context.filter(x=>x.severity!=='conflict')];
}
export function applyPreset(s,p,d,scope='keep'){
 const next=structuredClone(s),selected=scope==='art'?['art']:scope==='lightColor'?['light','color']:null;
 for(const [k,a] of Object.entries(next.values)){const f=d.fields.find(f=>f.id===k);if(selected&&!selected.includes(f.group))continue;if(scope==='replace'||a.source==='preset')delete next.values[k];}
 for(const [k,value] of Object.entries(p.values)){if(selected&&!selected.includes(d.fields.find(f=>f.id===k).group))continue;if(scope!=='replace'&&['manual','off'].includes(next.values[k]?.mode))continue;next.values[k]={mode:'auto',value,source:'preset'};}
 if(scope!=='art')next.presetEffects=[...(p.effects||[])];next.preset=p.id;next.ignored=[];return next;
}
export const restrictionLabels={sharp:['Suraccentuation numérique','Excessive digital sharpening'],hdr:['Искусственный HDR','Artificial HDR'],glow:['Немотивированное свечение','Unmotivated glow'],skin:['Пластиковая кожа','Plastic skin'],anatomy:['Искажения анатомии','Anatomical distortions'],reflection:['Неправдоподобные отражения','Implausible reflections'],temporal:['Морфинг и мерцание между кадрами','Morphing and frame-to-frame flicker'],cgi:['Намеренный CGI-вид','CGI appearance']};
restrictionLabels.sharp[0]='Чрезмерная цифровая резкость';
export function negative(s,n){if(!s.anti)return '';return Object.entries(s.restrictions).filter(([k,on])=>on&&(!['skin','anatomy'].includes(k)||isHuman(s))&&(k!=='temporal'||s.mode==='video')&&(k!=='reflection'||s.subjects.some(x=>['object','vehicle','macro'].includes(x)))).map(([k])=>restrictionLabels[k][n]).join('; ');}
export const supportsMode=(model,mode)=>model==='Universal'||model==='Runway'||(mode==='image'?['Nano Banana / Pro','Midjourney','FLUX','Seedream'].includes(model):['Kling','Veo','Sora'].includes(model));
export function switchMode(s,mode){
 if(mode===s.mode)return s;
 const modeModels={...s.modeModels,[s.mode]:s.model};
 const preferred=modeModels[mode];
 const model=supportsMode(preferred,mode)?preferred:supportsMode(s.model,mode)?s.model:'Universal';
 return {...s,mode,model,modeModels:{...modeModels,[mode]:model}};
}
function integerRatio(value){
 const terms=value.split(':'),scale=10**Math.max(...terms.map(x=>x.split('.')[1]?.length||0));
 let [a,b]=terms.map(x=>Math.round(Number(x)*scale));
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||!a||!b)return '';
 const x=a,y=b;while(b)[a,b]=[b,a%b];return `${x/a}:${y/a}`;
}
function modelPrompt(s,n,parts){
 const {scene,motion,custom,groups:g,fx,format,ratio,neg}=parts;
 const lines=(...v)=>v.flat().filter(Boolean).join('\n\n');
 const compact=(...v)=>v.flat(Infinity).filter(Boolean).map(x=>x.replace(/[.;]$/,'')).join(', ');
 const sentence=(...v)=>{const a=compact(...v);return a?a+'.':'';};
 const block=(ru,en,v)=>v?.length?`${n?en:ru}: ${v.join('; ')}.`:'';
 const avoid=neg?(n?'Avoid: ':'Исключить: ')+neg+'.':'';
 const style=[g.art,g.color,fx], look=[g.camera,g.light,...style];
 const imageText=[scene,sentence(g.body,g.env),custom];
 const movement=[motion,sentence(g.video),sentence(g.body)];
 switch(s.model){
 case 'Midjourney':{
  const ar=integerRatio(s.ratio);
  return [compact(scene,g.body,g.env,look,custom),ar?'--ar '+ar:ratio,neg?'--no '+neg.replaceAll('; ',', '):''].filter(Boolean).join(' ');
 }
 case 'Nano Banana / Pro':
  return lines(n?'Create a still image.':'Создай статичное изображение.',...imageText,block('Композиция и оптика','Composition and optics',g.camera),block('Свет и цвет','Lighting and color',[...g.light,...g.color]),block('Стиль и фактура','Style and texture',[...g.art,...fx]),ratio,avoid);
 case 'FLUX':
  return lines(scene,sentence(g.body,g.env,g.camera,g.light,style),custom,ratio);
 case 'Seedream':
  return lines(scene,sentence(g.body,g.env),block('Визуальный стиль','Visual style',[...g.art,...g.color,...fx]),block('Композиция и свет','Composition and lighting',[...g.camera,...g.light]),custom,ratio,avoid);
 case 'Runway':
  return s.mode==='video'?lines(...movement,scene,sentence(g.camera,g.env,g.light,style),custom,format,ratio):lines(sentence(scene,g.body,g.env,g.art),sentence(g.camera,g.light,g.color,fx),custom,ratio);
 case 'Kling':
  return lines(scene,...movement,block('Камера','Camera',g.camera),sentence(g.env,g.light,style),custom,format,ratio,avoid);
 case 'Veo':
  return lines(scene,sentence(g.body,g.env),motion,block('Движение камеры и сцены','Camera and scene motion',g.video),block('Кадр, свет и палитра','Framing, light and palette',[...g.camera,...g.light,...style.flat()]),custom,format,ratio,avoid);
 case 'Sora':
  return lines(scene,block('Постановка кадра','Shot setup',[...g.camera,...g.light,...g.color]),block('Действия по ходу кадра','Action beats',[motion,...g.video,...g.body].filter(Boolean)),block('Среда и фактура','Setting and texture',[...g.env,...g.art,...fx]),custom,format,ratio,avoid);
 default:return null;
 }
}
export function build(s,d,n,trace){
 const mts=mtsBrief(s,n);
 if(!mts)return buildCore(s,d,n,trace);
 const values={...s.values};
 if(mts.angle)delete values.angle;
 if(s.mts.space&&values.comp?.value==='comp-symmetrical-composition')delete values.comp;
 const custom=mts.backdrop?'':(s.custom[n].trim()||s.custom[1-n].trim());
 const instructions=[custom,...mts.instructions].filter(Boolean).join('\n');
 if(mts.backdrop){
  const allowed=new Set(d.fields.filter(f=>['env','light','color'].includes(f.group)).map(f=>f.id));
  return buildCore({...s,subjects:[],director:blankScene(),scene:[mts.background,mts.background],motion:['',''],
   values:Object.fromEntries(Object.entries(values).filter(([id])=>allowed.has(id))),custom:[instructions,instructions]},d,n,trace);
 }
 return buildCore({...s,values,custom:[instructions,instructions]},d,n,trace);
}
function buildCore(s,d,n,trace){
 const resolved=resolve(s,d),{values}=resolved;const seen=new Set(),used=new Set();
 const take=k=>{const f=d.fields.find(f=>f.id===k),o=f?.options.find(o=>o.id===values[k]);if(!o||s.values[k]?.mode!=='manual'&&!resolved.reasons[k]&&(s.detail==='concise'&&f.level>0||s.detail==='balanced'&&f.level>1))return '';if(o.semanticTags.some(t=>seen.has(t)))return '';o.semanticTags.forEach(t=>seen.add(t));used.add(k);return o.prompt[n];};
 const result=[s.mode==='video'?(n?`A ${s.duration}-second video shot.`:`Видеокадр длительностью ${s.duration} сек.`):(n?'A still image.':'Статичный кадр.')];
 const original=k=>s[k][n].trim()||s[k][1-n].trim();
 const free=k=>{if(original(k))result.push(original(k));};
 free('scene',n?'Scene':'Сцена');
 const prefixes={art:['Художественное решение','Art direction'],body:['Персонаж и взаимодействия','Subject and interactions'],env:['Пространство кадра','Environment'],camera:['Построение кадра','Framing and optics'],light:['Дополнительные условия света','Additional lighting'],color:['Цветопередача','Color rendering'],video:['Развитие кадра','Shot progression']};
 const structured={};
 for(const g of ['art','body','env','camera','light','color','video']){
  structured[g]=[];
  if(g==='light'){
   const src=take('source'),quality=take('quality'),dir=take('direction');
   structured[g].push(...[src,dir,quality].filter(Boolean));
   if(src)result.push(n?`Light the scene with ${src.toLowerCase()}${dir?`, directed ${dir.toLowerCase()}`:''}${quality?`, producing ${quality.toLowerCase()}`:''}.`:`Основной свет: ${src.toLowerCase()}${dir?`; направление — ${dir.toLowerCase()}`:''}${quality?`; характер — ${quality.toLowerCase()}`:''}.`);
   else if(quality||dir)result.push([quality,dir].filter(Boolean).join('; ')+'.');
  }
  const parts=d.fields.filter(f=>f.group===g&&!used.has(f.id)).map(f=>take(f.id)).filter(Boolean);
  structured[g].push(...parts);
  if(parts.length)result.push(prefixes[g][n]+': '+parts.join('; ')+'.');
 }
 const fx=effects(s,d).map(id=>d.effects.find(e=>e.id===id)).filter(o=>{if(o.semanticTags.some(t=>seen.has(t)))return false;o.semanticTags.forEach(t=>seen.add(t));return true;});
 if(fx.length)result.push((n?'Surface and optical rendering: ':'Фактуры и оптический рисунок: ')+fx.map(o=>o.prompt[n]).join('; ')+'.');
 if(s.mode==='video')free('motion',n?'Motion':'Движение');free('custom',n?'Instructions':'Указания');
 const neg=negative(s,n),ratio=(n?'Aspect ratio: ':'Соотношение сторон: ')+s.ratio+'.';
 const graph=sceneGraph(s,d,resolved);
 if(s.promptStyle!=='structured'){
  const profile=supportsMode(s.model,s.mode)?s.model:'Universal';
  const ar=profile==='Midjourney'?integerRatio(s.ratio):'';
  if(trace)Object.assign(trace,{profile,fields:[...used],inferred:Object.keys(resolved.reasons)});
  const prose=narrative(profile==='FLUX'?{...s,promptStyle:'compact'}:s,d,graph,n,{scene:original('scene'),motion:s.mode==='video'?original('motion'):'',custom:original('custom'),neg:['Midjourney','FLUX','Runway'].includes(profile)?'':neg,fx:fx.map(o=>o.prompt[n]),selected:used,ratioFlag:ar,profile,trace});
  if(profile==='Midjourney')return [prose,ar?'--ar '+ar:'',neg?'--no '+neg.replaceAll('; ',', '):''].filter(Boolean).join(' ');
  if(profile==='Nano Banana / Pro')return (n?'Create an image.':'Создай изображение.')+'\n\n'+prose;
  if(profile==='Seedream')return (n?'Compose the image around this scene.':'Построй изображение вокруг этой сцены.')+'\n\n'+prose;
  if(profile==='Sora'||profile==='Veo'||profile==='Kling'){
   const framing={Sora:['Снять один непрерывный кадр.','Stage a single continuous shot.'],Veo:['Показать действие и реакцию среды.','Show the action and how the environment responds.'],Kling:['Сохранить последовательность движения.','Keep the motion coherent throughout the shot.']};
   return framing[profile][n]+'\n\n'+prose;
  }
  return prose;
 }
 const more=narrative({...s,mode:'image'},d,graph,n,{scene:'',motion:'',custom:'',neg:'',fx:[],selected:new Set(),ratioFlag:true});
 if(s.model!=='Universal'&&supportsMode(s.model,s.mode))return modelPrompt(s,n,{scene:original('scene'),motion:s.mode==='video'?original('motion'):'',custom:[original('custom'),more].filter(Boolean).join('\n\n'),groups:structured,fx:fx.map(o=>o.prompt[n]),format:result[0],ratio,neg})??result.join('\n\n');
 if(more)result.push(more);
 if(neg)result.push((n?'Avoid: ':'Исключить: ')+neg+'.');
 result.push(ratio);
 return result.join('\n\n');
}
