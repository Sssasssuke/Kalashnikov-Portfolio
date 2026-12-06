import {areas,builderQuestions,cueLabel,describeAnswers,detectCues,lightTypes,sceneGraph} from './scene.js';
import {frameEditor} from './frame-ui.js';
import {actorOptions,actorPhysics,materialFinish,materialPhysics,materialResponse,physicsEntityLabel,supports,waterContact,waterClarity,waterCurrent,waterDepth,waterEffects,waterParts,waterSurface} from './physics.js';
import {accentStrength,hasColor,lightDirection,lightDistance,lightFalloff,lightPower,lightQuality,lightRoles,lightSize,lightTint,lightVisibility,newTone,normalizeHex,paletteRoles,reflected,saturation,sceneTargets,tonalities} from './look.js';

export function directorUI({s,d,resolved,lang,step,open,select,esc,button,ico,frameTarget}){
 const e=s.director,g=sceneGraph(s,d,resolved);
 const choice=(id,label,options,value,empty='Не указывать')=>`<div class="field">${select(id,label,[[ '',empty],...Object.entries(options).map(([v,l])=>[v,Array.isArray(l)?l[0]:l])],value)}</div>`;
 const areaOptions={...areas};
 const disclosure=(id,title,body)=>`<details class="director-panel" data-section="${id}" ${open[id]?'open':''}><summary>${title}${ico('chevron-down')}</summary><div class="director-body">${body}</div></details>`;
 const questions=Object.entries(builderQuestions),[k,q]=questions[step];
 const fill=step/(questions.length-1)*100;
 const progress=`<ol class="builder-progress" data-step="${step}" data-fill="${fill}" aria-label="Шаги описания сцены"><li class="progress-fill" aria-hidden="true" style="width:${fill}%"></li>${questions.map(([,question],i)=>`<li aria-label="${esc(question[0])}" ${i===step?'aria-current="step"':''}>${i<step?ico('check'):i+1}</li>`).join('')}</ol>`;
 const builder=disclosure('builder','Помочь описать сцену',`<div class="builder-step"><div class="row spread"><span class="muted">Шаг ${step+1} из ${questions.length} · ${lang?'EN':'RU'}</span><div class="builder-language">${button('RU','builderLang:0','',lang===0?'primary':'quiet')}${button('EN','builderLang:1','',lang===1?'primary':'quiet')}</div></div>${progress}<label for="builder-answer">${esc(q[0])}</label><textarea id="builder-answer" data-answer="${k}" maxlength="1800" placeholder="${esc(q[2+lang])}">${esc(e.answers[k]?.[lang])}</textarea><div class="row spread">${button('Назад','builderPrev','arrow-left','quiet').replace('type="button"',step===0?'type="button" disabled':'type="button"')}${button('Дальше','builderNext','arrow-right','quiet').replace('type="button"',step===questions.length-1?'type="button" disabled':'type="button"')}</div></div>
 <div class="builder-result"><p class="muted">Собранное описание</p><p id="builder-preview">${esc(describeAnswers(e.answers,lang)||'Заполните хотя бы один ответ.')}</p><div class="row">${button('Использовать описание','builderApply','check','primary')}${button('Скопировать','builderCopy','copy','quiet')}${button('Очистить ответы','builderClear','trash-2','quiet')}${e.priorText[lang]!==null?button('Вернуть мой текст','builderUndo','undo-2','quiet'):''}${button('К свободному описанию','builderClose','arrow-up','quiet')}</div></div>`);
 const cues=[...new Set([...e.confirmed,...detectCues(s.scene.filter(Boolean).join('. '))])];
 const suggestions=g.suggestions;
 const ideas=disclosure('ideas','Дополнить сцену',`<div class="grid"><div class="field">${select('dir-freedom','Творческая свобода',[[0,'Точно по описанию'],[1,'Естественные детали'],[2,'Режиссёрские детали'],[3,'Свободные предложения']],e.freedom,'На точном уровне новые детали не добавляются. Остальные уровни дают предусмотренные сценой подсказки.')}</div></div>
 <label class="check"><input type="checkbox" data-field="dir-auto" ${e.automatic?'checked':''}>Добавлять подходящие детали автоматически</label>
 ${cues.length?`<p class="muted">Уточните, что действительно есть в сцене.</p><div class="cue-list">${cues.map(id=>`<button type="button" data-action="cue:${id}" aria-pressed="${e.confirmed.includes(id)}">${esc(cueLabel(id)[0])}${e.confirmed.includes(id)?ico('check'):''}</button>`).join('')}</div>`:''}
 <div class="row">${suggestions.some(x=>x.status==='suggested')?button('Другой вариант','directorVariant','shuffle','quiet'):''}${Object.keys(e.decisions).length?button('Сбросить решения','directorReset','rotate-ccw','quiet'):''}</div>
 ${suggestions.length?`<p class="help">В промпте: ${g.enriched.length} из ${suggestions.length} предложенных деталей</p>`:`<p class="help">${e.freedom?'Пока нет подходящих деталей. Уточните действие, место или настроение.':'Точный режим: новые детали не добавляются.'}</p>`}
 ${suggestions.map(x=>`<div class="suggestion"><label for="idea-${x.id}">${esc(x.group[0])} · ${x.status==='locked'?'Закреплено':x.status==='accepted'?'Добавлено':e.automatic?'Добавлено автоматически':'Предложение'} · ${lang?'EN':'RU'}</label><textarea id="idea-${x.id}" data-idea="${x.id}" maxlength="400">${esc(x.text[lang])}</textarea><p class="help">${esc(x.reason[0])}</p><div class="row">${x.status==='suggested'?button('Добавить','idea:accepted:'+x.id,'check','quiet'):''}${button(x.status==='locked'?'Снять закрепление':'Закрепить','idea:'+(x.status==='locked'?'accepted':'locked')+':'+x.id,'lock','quiet')}${button('Убрать','idea:rejected:'+x.id,'x','quiet')}</div></div>`).join('')}`);
 const layout=frameEditor(g.frame,frameTarget,{esc,select,button,ico,open});
 const targets=Object.fromEntries(g.entities.filter(x=>sceneTargets[x.type]).map(x=>[x.id,sceneTargets[x.type][0]]));
 const targetOptions=id=>id&&!Object.hasOwn(targets,id)?{...targets,[id]:'Объект вне текущей сцены'}:targets;
 const languages=`<div class="row spread look-language"><span class="muted">Язык описаний</span><div class="builder-language">${button('RU','lookLang:0','',lang===0?'primary':'quiet')}${button('EN','lookLang:1','',lang===1?'primary':'quiet')}</div></div>`;
 const lights=disclosure('lights','Другие источники света',`<p class="help">У каждого источника своя зона. Например, экран подсвечивает лицо, не освещая улицу.</p>${e.lights.length?languages:''}${e.lights.map((l,i)=>{
  const sourceOptions=Object.fromEntries(e.lights.filter(x=>x.id!==l.id).map(x=>[x.id,`${e.lights.indexOf(x)+1}. ${lightTypes[x.type]?.[0]}`]));
  const primary=g.entities.find(x=>x.id==='light-primary');
  if(primary)sourceOptions[primary.id]='Основной: '+primary.properties.names?.[0];
  if(l.sourceId&&!Object.hasOwn(sourceOptions,l.sourceId))sourceOptions[l.sourceId]='Источник удалён';
  return `<details class="director-light" data-section="${l.id}" ${open[l.id]?'open':''}><summary>${i+1}. ${esc(lightTypes[l.type]?.[0])} · ${esc(areaOptions[l.area]?.[0])}${ico('chevron-down')}</summary><div class="grid">
  ${choice('dir-'+l.id+'-type','Источник',lightTypes,l.type)}
  ${choice('dir-'+l.id+'-area','Что освещает',areaOptions,l.area)}
  ${choice('dir-'+l.id+'-direction','Откуда светит',lightDirection,l.direction)}
  ${choice('dir-'+l.id+'-power','Насколько ярко',lightPower,l.power)}
  </div>${l.area==='custom'?`<div class="field"><label for="zone-${l.id}">Своя зона · ${lang?'EN':'RU'}</label><input id="zone-${l.id}" data-look-text="light:${l.id}:zone" maxlength="400" value="${esc(l.zone[lang])}"></div>`:''}
  <details class="director-light" data-section="setup-${l.id}" ${open['setup-'+l.id]?'open':''}><summary>Уточнить свет${ico('chevron-down')}</summary><div class="grid">
  ${choice('dir-'+l.id+'-role','Роль света',lightRoles,l.role)}
  ${choice('dir-'+l.id+'-target','К какому объекту',targetOptions(l.target),l.target,'По зоне света')}
  ${choice('dir-'+l.id+'-color','Оттенок',lightTint,l.color)}
  <div class="field"><label for="dir-${l.id}-temperature">Температура источника, K</label><input id="dir-${l.id}-temperature" data-field="dir-${l.id}-temperature" type="number" min="1000" max="20000" step="1" placeholder="Например, 3200" value="${esc(l.temperature)}"><p class="help">Не меняет баланс белого сцены.</p></div>
  ${choice('dir-'+l.id+'-quality','Мягкость',lightQuality,l.quality)}
  ${choice('dir-'+l.id+'-size','Размер источника',lightSize,l.size)}
  ${choice('dir-'+l.id+'-distance','Расстояние',lightDistance,l.distance)}
  ${choice('dir-'+l.id+'-falloff','Как затухает',lightFalloff,l.falloff)}
  ${choice('dir-'+l.id+'-visibility','Видимость источника',lightVisibility,l.visibility)}
  ${reflected(l)?choice('dir-'+l.id+'-sourceId','От какого света отражение',sourceOptions,l.sourceId,'Неизвестно'):''}
  </div></details><div class="field"><label for="description-${l.id}">Описание источника · ${lang?'EN':'RU'}</label><textarea id="description-${l.id}" data-look-text="light:${l.id}:description" maxlength="400">${esc(l.description[lang])}</textarea></div>${button('Убрать источник','lightRemove:'+l.id,'x','quiet')}</details>`;
 }).join('')}${e.lights.length<8?button('Добавить источник','lightAdd','plus','quiet'):''}`);
 const colorInputs=(type,id,x)=>{
  const key=`dir-look-${type}-${id}`,hex=normalizeHex(x.hex);
  return `<div class="tone-inputs"><label class="color-preview" for="${key}-picker"><span class="sr-only">Выбрать цвет</span><input id="${key}-picker" type="color" data-color-picker="${type}:${id}" value="${hex||'#808080'}"></label><div class="field"><label for="${key}-hex">HEX</label><input id="${key}-hex" data-field="${key}-hex" placeholder="#647B69" maxlength="7" value="${esc(hex)}"></div><div class="field color-description"><label for="${key}-label">Оттенок словами · ${lang?'EN':'RU'}</label><input id="${key}-label" data-look-text="${type}:${id}:description" maxlength="400" value="${esc(x.description[lang])}" placeholder="${lang?'Faded olive green':'Выцветший оливковый'}"></div></div>`;
 };
 const colors=disclosure('custom-color','Свои цвета и акценты',`${languages}<p class="help">Цвет можно описать словами, выбрать в палитре или задать HEX. Для акцента укажите объект.</p>
 ${choice('dir-look-tonality','Тональность кадра',tonalities,e.color.tonality)}
 ${Object.entries(paletteRoles).map(([id,[label]])=>{const x=e.color.tones[id]??newTone();return `<details class="director-light" data-section="tone-${id}" ${open['tone-'+id]?'open':''}><summary>${esc(label)}${hasColor(x)?' · задан':''}${ico('chevron-down')}</summary>${colorInputs('tone',id,x)}</details>`;}).join('')}
 ${e.color.accents.map((a,i)=>`<details class="director-light" data-section="${a.id}" ${open[a.id]?'open':''}><summary>Акцент ${i+1}${a.target?' · '+esc(targetOptions(a.target)[a.target]):''}${ico('chevron-down')}</summary>
 ${colorInputs('accent',a.id,a)}<div class="grid">
 ${choice('dir-look-accent-'+a.id+'-target','Какой объект',targetOptions(a.target),a.target,'Выбрать объект')}
 ${choice('dir-look-accent-'+a.id+'-strength','Насколько выделять',accentStrength,a.strength)}
 ${choice('dir-look-accent-'+a.id+'-saturation','Насыщенность',saturation,a.saturation)}
 <div class="field"><label for="part-${a.id}">Только часть объекта · ${lang?'EN':'RU'}</label><input id="part-${a.id}" data-look-text="accent:${a.id}:part" maxlength="400" value="${esc(a.part[lang])}" placeholder="${lang?'For example, the handle':'Например, ручка'}"></div>
 </div>${button('Убрать акцент','accentRemove:'+a.id,'x','quiet')}</details>`).join('')}
 ${e.color.accents.length<8?button('Добавить акцент','accentAdd','plus','quiet'):''}`);
 const p=g.physics;
 const isPerson=node=>['person','group'].includes(node.type);
 const entityName=node=>{const name=physicsEntityLabel(node)[0];return name.charAt(0).toUpperCase()+name.slice(1);};
 const physicsSection=(id,label,body)=>`<details class="director-light" data-section="${id}" ${open[id]?'open':''}><summary>${esc(label)}${ico('chevron-down')}</summary><div class="physics-fields">${body}</div></details>`;
 const checks=(options,selected,prefix)=>`<div class="choice-list">${Object.entries(options).map(([v,[label]])=>`<label><input type="checkbox" id="${prefix}-${v}" data-field="${prefix}-${v}" ${selected.includes(v)?'checked':''}>${esc(label)}</label>`).join('')}</div>`;
 const water=g.media.water?disclosure('water','Вода и контакт с ней',`<div class="grid">
 ${choice('dir-phys-water-surface','Поверхность',waterSurface,p.water.surface)}
 ${choice('dir-phys-water-current','Течение',waterCurrent,p.water.current)}
 ${choice('dir-phys-water-clarity','Прозрачность',waterClarity,p.water.clarity)}
 </div><p class="help">У каждого объекта своя глубина. Дождь сам по себе не означает погружение.</p>
 ${p.nodes.map(node=>{
  const c=p.water.targets[node.id]??{...waterContact(),depth:node===g.subject?e.submersion:''},prefix='dir-phys-contact-'+node.id;
  return physicsSection('contact-'+node.id,entityName(node),`<div class="grid">${choice(prefix+'-depth','Погружение',waterDepth,c.depth)}${isPerson(node)?choice(prefix+'-part','Какая часть тела',waterParts,c.part,'Весь объект'):''}</div>
  <label class="check"><input type="checkbox" data-field="${prefix}-floating" id="${prefix}-floating" ${c.floating?'checked':''}>Держится на воде</label><p class="label">Что видно у поверхности</p>
  ${checks(waterEffects,c.effects,prefix+'-effect')}`);
 }).join('')}`):'';
 const people=p.nodes.filter(isPerson),objects=p.nodes.filter(node=>!isPerson(node));
 const physical=people.length||objects.length?disclosure('physical','Опора, ткань, волосы и поверхности',`<p class="help">Состояние и движение можно указать отдельно. Например, волосы могут быть мокрыми, но неподвижными.</p>
 ${people.map(node=>{
  const a=p.actors[node.id]??actorPhysics(),prefix='dir-phys-actor-'+node.id;
  return physicsSection('physical-'+node.id,entityName(node),`<p class="label">На что опирается</p>${checks(supports,a.supports,prefix+'-support')}
  <div class="grid">${choice(prefix+'-weights','Куда перенесён вес',actorOptions.weights,a.weights)}</div>
  <h3>Волосы</h3><div class="grid">${choice(prefix+'-hairCover','Видимость',actorOptions.hairCover,a.hairCover)}${choice(prefix+'-hairState','Состояние волос',actorOptions.hairState,a.hairState)}${choice(prefix+'-hairMotion','Движение волос',actorOptions.hairMotion,a.hairMotion)}</div>
  <h3>Ткань</h3><div class="grid">${choice(prefix+'-clothState','Состояние ткани',actorOptions.clothState,a.clothState)}${choice(prefix+'-clothMotion','Поведение ткани',actorOptions.clothMotion,a.clothMotion)}</div>`);
 }).join('')}
 ${objects.map(node=>{
  const m=p.materials[node.id]??materialPhysics(),prefix='dir-phys-material-'+node.id;
  return physicsSection('material-'+node.id,entityName(node),`<div class="grid">${choice(prefix+'-finish','Как выглядит поверхность',materialFinish,m.finish)}${choice(prefix+'-response','Как материал реагирует',materialResponse,m.response)}</div>`);
 }).join('')}`):'';
 return {builder:builder.replace('<details ','<details id="scene-assistant" ').replace('Помочь описать сцену','Описание по шагам'),ideas,layout,lights,colors,water,physical};
}
