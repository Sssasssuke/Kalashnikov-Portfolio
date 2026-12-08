import {config,groups,subjects,models} from './config.js';
import {animateSpring,animateToggle,between,reduced,spring} from './studio-motion.js';
import {catalog,validateCatalog} from './catalog.js';
import * as E from './engine.js';
import * as Storage from './storage.js';
import {diagram,examples} from './visuals.js';
import {fieldLabel,fieldHelp,optionHelp,fieldSections} from './field-copy.js';
import {builderQuestions,describeAnswers,detectCues,newLight,sceneGraph} from './scene.js';
import {directorUI} from './director-ui.js';
import {actorPhysics,materialPhysics,waterContact} from './physics.js';
import {hasColor,newAccent,newTone,normalizeHex,normalizeTemperature,paletteRoles} from './look.js';
import {references,referenceState} from './references.js';
import {composeFrame,coordinates,frameActive,setFrameTarget} from './framing.js';
import {comparisonUI} from './comparison.js';
import {compileMtsPreset,defaultMts,mtsChoices,mtsPresets,normalizeMts} from './mts.js';
const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D,s,previous=null,entries=[],page='scene',expanded={},scope='keep',query='',category='',noticeTimer,mobileView='editor',outputPinned=false,studioScroll=0,studioFocus='',textLang=0;
const viewScroll={editor:0,prompt:0};
let builderStep=0;
let libraryTab='scenes',lastFix=null;
let frameTarget='',frameDrag=null,skipFrameClick=false;
let comparison={A:null,B:null},compareLang=0,compareView='B';
const presetCategories={Surreal:'Сюрреализм',Experimental:'Эксперимент',Fashion:'Редакционная съёмка',Product:'Предметная съёмка',Narrative:'Киноязык',Atmospheric:'Атмосфера',Documentary:'Документальное кино',Film:'Плёнка',Commercial:'Реклама',Environment:'Пространство'};
const language=n=>n?'EN':'RU';
const essentials={art:['mood','genre','capture'],camera:['shot','angle','comp'],light:['source','quality','direction'],body:['action','pose','acting'],env:['space','time','weather'],color:['palette','exposure','processing'],video:['movement']};
const stepTitle={scene:['Что снимаем?','What are we shooting?'],art:['Художественное направление','Art direction'],camera:['Камера и композиция','Camera and composition'],result:['Готовый промпт','Your prompt']};
const stepIcons={scene:'clapperboard',art:'palette',camera:'camera',light:'sun',body:'person-standing',env:'map-pin',color:'sliders-horizontal',video:'film',result:'file-text'};
const utilityPages=['presets','mts','library','compare','history','favorites','customPresets','guide'];
const title=k=>k==='scene'?'Сцена':k==='compare'?'Сравнение кадров':k==='mts'?'Полезно МТС':(stepTitle[k]||groups[k])[0];
const t=ru=>ru;
const ico=name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
const tileArt={
 scene:['#57c6ff','#2568e9','<path fill="currentColor" d="M3 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path fill="#2476ef" d="m4 14 4-5 3 3 2-2 3 4z"/><circle fill="#2476ef" cx="12.8" cy="7" r="1.5"/>'],
 presets:['#bd9cff','#7143d4','<path fill="currentColor" d="m10 2 8 4-8 4-8-4zm-8 7 8 4 8-4v2l-8 4-8-4zm0 4 8 4 8-4v2l-8 4-8-4z"/>'],
 library:['#54dddc','#11818c','<path fill="currentColor" d="M2 5h4v11H2zm5-2h5v13H7zm6 2 4-1 3 11-4 1z"/>'],
 compare:['#a9b5ff','#5059a8','<path fill="currentColor" d="M2 4h7v12H2zm9 0h7v12h-7z"/>'],
 history:['#c0c5d3','#606777','<circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M10 5v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
 favorites:['#ffce74','#c67b11','<path fill="currentColor" d="m10 2 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z"/>'],
 customPresets:['#f0a3ce','#9f4679','<path fill="currentColor" d="M5 3h10v15l-5-3.7L5 18z"/>'],
 guide:['#a4b8ff','#485eac','<path fill="currentColor" d="M3 4h5l2 2 2-2h5v12h-5l-2 2-2-2H3zm6 3H5v7h4zm6 0h-4v7h4z"/>'],
 art:['#e69bff','#8d47d7','<path fill="currentColor" d="M10 2 12 8l6 2-6 2-2 6-2-6-6-2 6-2zm5 0 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'],
 camera:['#6ed3ff','#1d60c5','<path fill="currentColor" d="M2 6h4l2-2h5l2 2h3v10H2z"/><circle fill="#216bc9" cx="10" cy="11" r="3"/>'],
 light:['#ffd873','#d68b14','<circle fill="currentColor" cx="10" cy="10" r="4"/><path d="M10 1v3m0 12v3M1 10h3m12 0h3M3.5 3.5l2 2m9 9 2 2m0-13-2 2m-9 9-2 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'],
 body:['#ffaba2','#ba5454','<circle fill="currentColor" cx="10" cy="4" r="2"/><path d="m4 8 6 1 6-1m-6 1v4m0 0-3 5m3-5 3 5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'],
 env:['#a5e79c','#38775d','<path fill="currentColor" d="m1 16 6-10 3 5 3-7 6 12z"/><circle fill="currentColor" cx="5" cy="4" r="1.4"/>'],
 color:['#fdabcb','#764ac8','<circle fill="#ffd7a1" cx="7" cy="8" r="4"/><circle fill="#fff" fill-opacity=".85" cx="13" cy="8" r="4"/><circle fill="#91d8ff" fill-opacity=".9" cx="10" cy="13" r="4"/>'],
 video:['#ffbe68','#db6817','<path fill="currentColor" d="M3 5h10v10H3zm11 3 4-2v8l-4-2z"/>']
};
const outlineTiles={scene:'scan',mts:'smartphone',art:'sparkles',camera:'camera',light:'sun',body:'person-standing',env:'mountain',color:'palette',video:'video'};
function tile(key){
 const icon=outlineTiles[key];
 if(icon)return `<span class="tool-tile">${ico(icon)}</span>`;
 const [top,bottom,shape]=tileArt[key];
 return `<span class="tool-tile" style="--tile-top:${top};--tile-bottom:${bottom}"><svg viewBox="0 0 20 20" aria-hidden="true">${shape}</svg></span>`;
}
const dockLabels={scene:'Сцена',presets:'Пресеты',mts:'МТС',library:'Библиотека',compare:'Сравнить',history:'История',favorites:'Избранное',customPresets:'Мои',guide:'Гайд'};
function railItems(labels={}){
 return ['scene',...utilityPages].map(k=>`<button type="button" class="rail-item" data-action="page:${k}" aria-label="${esc(title(k))}" title="${esc(title(k))}" ${k===page?'aria-current="page"':''}>${tile(k)}<span class="rail-label">${esc(labels[k]??title(k))}</span></button>`).join('');
}
const button=(text,action,icon='',cls='')=>{
 const content=icon==='copy'&&action.startsWith('copy:')
  ?`<span class="copy-glyph" aria-hidden="true">${ico(icon)}${ico('check')}</span><span class="copy-label">${esc(text)}</span><span class="copy-done" aria-hidden="true">Скопировано</span>`
  :(icon?ico(icon):'')+esc(text);
 return `<button type="button" class="${cls}" data-action="${esc(action)}" ${icon&&!text?`aria-label="${esc(action)}" title="${esc(action)}"`:''}>${content}</button>`;
};
const iconButton=(label,action,icon)=>`<button type="button" class="icon-button" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}">${ico(icon)}</button>`;
const segmented=(prefix,options,current)=>`<div class="segmented">${options.map(([v,label])=>`<button type="button" data-action="${prefix}:${v}" aria-pressed="${String(v)===String(current)}" class="${String(v)===String(current)?'selected':''}">${esc(label)}</button>`).join('')}</div>`;
function help(id,label,copy){
 return `<span class="hint"><button type="button" class="hint-button" aria-label="Подсказка: ${esc(label)}" aria-describedby="hint-${id}" aria-expanded="false">${ico('circle-help')}</button><span class="hint-text" id="hint-${id}" role="tooltip">${esc(copy)}</span></span>`;
}
function select(id,label,opts,value,hint=''){
 const chosen=opts.find(([v])=>String(v)===String(value))??opts[0];
 return `<div class="select-caption"><span id="label-${id}">${esc(label)}</span>${hint?help(id,label,hint):''}</div><select hidden id="${id}" data-field="${id}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(v)===String(chosen[0])?'selected':''}>${esc(l)}</option>`).join('')}</select><button type="button" class="select-trigger" id="trigger-${id}" popovertarget="menu-${id}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="label-${id} value-${id}"><span id="value-${id}">${esc(chosen[1])}</span>${ico('chevron-down')}</button><div class="select-menu" id="menu-${id}" popover="auto" role="listbox" aria-labelledby="label-${id}" data-select="${id}">${opts.map(([v,l,detail])=>`<button type="button" role="option" aria-selected="${String(v)===String(chosen[0])}" aria-label="${esc(l)}" data-option="${esc(v)}" tabindex="-1"><span>${esc(l)}${detail?`<small>${esc(detail)}</small>`:''}</span>${String(v)===String(chosen[0])?ico('check'):''}</button>`).join('')}</div>`;
}
function modelSelect(id){return select(id,'Модель',models.filter(m=>E.supportsMode(m,s.mode)).map(m=>[m,m==='Universal'?'Универсальная':m]),E.supportsMode(s.model,s.mode)?s.model:'Universal','Модель меняет подачу промпта. FRAME не отправляет ей текст.');}
function text(id,label,value,cls=''){return `<div class="field"><label for="${id}">${esc(label)}</label><textarea class="${cls}" id="${id}" data-text="${id}" maxlength="20000">${esc(value)}</textarea></div>`;}
function icons(){window.lucide?.createIcons();}
function notify(message){$('notice').textContent=message;$('notice').classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),3500);}
function save(){
 if(Storage.persist(s,entries,previous))return true;
 notify('Не удалось сохранить: хранилище недоступно или заполнено. Экспортируйте JSON.');
 return false;
}
function field(f,resolved,prefix=''){
 const a=s.values[f.id]||{mode:'off',value:null},v=resolved.values[f.id],selected=f.options.find(o=>o.id===v);
 const hint=[fieldHelp(f),selected&&optionHelp(f,selected)].filter(Boolean).join(' ');
 const auto=a.mode==='auto'&&a.source!=='preset';
 const canAuto=auto||resolved.available.has(f.id);
 const explanation=resolved.reasons[f.id]?.[0]??(auto?'Для текущих настроек нет подходящего значения. Параметр не добавлен.':a.mode==='auto'&&v?'Значение из пресета.':'');
 return `<div class="field shot-field">${select(prefix+'v-'+f.id,fieldLabel(f),[['','Не указывать'],...f.options.map(o=>[o.id,o.label[0],optionHelp(f,o)])],v??'',hint)}
 <div class="mode-row"><div class="mode-label"><span id="label-mode-${f.id}">В промпте</span> ${help('mode-'+f.id,'В промпте',canAuto?'Переключатель включает или убирает параметр. Auto подбирает значение по другим настройкам кадра.':'Переключатель включает или убирает выбранное значение.')}</div><div class="field-modes" role="group" aria-labelledby="label-mode-${f.id}"><button type="button" class="mode-switch" role="switch" aria-label="Включить параметр: ${esc(fieldLabel(f))}" aria-checked="${Boolean(v)}" data-action="fieldSwitch:${f.id}" data-control="${prefix}v-${f.id}"><i aria-hidden="true"></i></button>${canAuto?`<button type="button" class="mode-auto" data-action="fieldMode:${f.id}:auto" aria-pressed="${auto}">Auto</button>`:''}</div></div>
 ${explanation?`<p class="help field-reason">${esc(explanation)}</p>`:''}</div>`;
}
const measure=el=>el?.getBoundingClientRect();
const dockCurrent=()=>document.querySelector('.rail-nav [aria-current=page]');
const chipKey=el=>el.querySelector('button').dataset.action;
function motionSnapshot(active){
 if(reduced())return null;
 const chips=new Map([...document.querySelectorAll('.selection-chip')].filter(el=>el.offsetWidth).map(el=>[chipKey(el),measure(el)]));
 const field=active?.closest('.field-modes');
 const toggle=field?.querySelector('.mode-switch');
 return {chips,dock:measure(dockCurrent()),route:dockCurrent()?.dataset.action,step:document.querySelector('.builder-progress')?.dataset.step,toggle:toggle?.dataset.action,checked:toggle?.getAttribute('aria-checked')==='true'};
}
function restoreMotion(previous){
 if(!previous)return;
 const current=dockCurrent(),dock=current?.closest('.rail-nav');
 if(dock){
  const highlight=document.createElement('span');
  highlight.className='dock-highlight';highlight.setAttribute('aria-hidden','true');
  const dest=measure(current),origin=measure(dock);
  highlight.style.left=dest.left-origin.left+'px';highlight.style.width=dest.width+'px';
  dock.prepend(highlight);
  if(previous.dock?.width&&previous.route!==current.dataset.action){
   animateSpring(highlight,spring.dock,t=>({transform:`translateX(${(previous.dock.left-dest.left)*(1-t)}px) scaleX(${between(previous.dock.width/dest.width,1,t)})`}));
   animateSpring(current.querySelector('.tool-tile'),spring.icon,t=>({scale:Math.max(.7,between(.78,1,t))}));
   animateSpring(current.lastElementChild,spring.label,t=>({clipPath:`inset(0 ${Math.max(0,100*(1-t))}% 0 0)`,opacity:t}));
  }
 }
 for(const el of document.querySelectorAll('.selection-chip')){
  if(!el.offsetWidth)continue;
  const old=previous.chips.get(chipKey(el)),next=measure(el);
  if(old&&(old.x!==next.x||old.y!==next.y))animateSpring(el,spring.tagWidth,t=>({transform:`translate(${(old.x-next.x)*(1-t)}px,${(old.y-next.y)*(1-t)}px)`}));
  else if(!old&&previous.route==='page:scene')animateSpring(el,spring.tagPop,t=>({scale:between(.5,1,t),opacity:t}));
 }
 const progress=document.querySelector('.builder-progress');
 if(progress&&previous.step!==undefined&&progress.dataset.step!==previous.step){
  const delta=(+progress.dataset.step-Number(previous.step))/(progress.children.length-2)*100;
  animateSpring(progress.firstElementChild,spring.step,t=>({width:`${+progress.dataset.fill-delta*(1-t)}%`}),660);
  animateSpring(progress.querySelector('[aria-current=step]'),spring.stepPop,t=>({scale:between(.78,1,t)}));
 }
 if(previous.toggle){
  const toggle=document.querySelector(`[data-action="${CSS.escape(previous.toggle)}"]`);
  if(toggle)animateToggle(toggle,+previous.checked,+(toggle.getAttribute('aria-checked')==='true'));
 }
}
function sizeStory(field,move=false){
 if(!field)return;
 const from=measure(field).height;
 field._resize?.cancel();
 field.style.height='auto';
 const to=Math.max(22,Math.min(280,field.scrollHeight));
 field.style.height=to+'px';
 if(move&&from&&Math.abs(from-to)>1){
  field._resize=animateSpring(field,spring.prompt,t=>({height:between(from,to,t)+'px'}));
 }
}
function render(active=document.activeElement){
 const motion=motionSnapshot(active);
 const focused=active?.id,action=active?.dataset.action;
 for(const el of $('editor').querySelectorAll('details[data-section]'))expanded[el.dataset.section]=el.open;
 const isStudio=page==='scene';
 document.documentElement.lang='ru';
 document.documentElement.dataset.theme='dark';
 document.documentElement.dataset.view=mobileView;
 document.documentElement.dataset.page=isStudio?'studio':'utility';
 const menuOpen=$('header').querySelector('details')?.open;
 $('header').innerHTML=`<div class="toolbar"><button class="brand" type="button" data-action="page:scene"><span>${esc(config.name)}<small>${esc(config.subtitle)}</small></span></button><div class="tools"><details class="utility-menu" ${menuOpen?'open':''}><summary title="Инструменты" aria-label="Инструменты">${ico('ellipsis')}</summary><div>${railItems()}<hr>${button('Импорт JSON','import','upload')}${button('Новая сцена','new','plus')}</div></details></div></div><div class="bottom-dock"><div class="rail-nav" aria-label="Разделы">${railItems(dockLabels)}</div><div class="rail-bottom">${button('Импорт JSON','import','upload','quiet')}${button('Новая сцена','new','plus','primary')}</div></div>`;
 $('nav').innerHTML=isStudio?`<div class="mobile-tabs">${segmented('view',[['editor',t('Сцена','Scene')],['prompt',t('Промпт','Prompt')]],mobileView)}</div>`:'';
 if(isStudio){
  const resolved=E.resolve(s,D);
  const director=directorUI({s,d:D,resolved,lang:textLang,step:builderStep,open:expanded,select,esc,button,ico,frameTarget});
  $('editor').innerHTML=`<div class="surface-heading"><h1 tabindex="-1">${t('Сцена','Scene')}</h1></div>`+(previous?`<div class="draft-recovery">${button('Вернуть предыдущий черновик','recover','rotate-ccw','quiet')}</div>`:'')+sceneStep(director.builder)+director.ideas+(s.mts?`<details class="director-panel" data-section="mts-controls" ${expanded['mts-controls']?'open':''}><summary>Настройки МТС${ico('chevron-down')}</summary><div class="director-body">${mtsControls()}</div></details>`:'')+`<section class="adjustments"><h2>${t('Настройки кадра','Shot settings')}</h2><div class="group-list">${Object.keys(essentials).filter(k=>D.fields.some(f=>f.group===k&&E.active(f,s))).map(k=>parameterStep(k,resolved,director)).join('')}</div></section>`;
 }else{
  $('editor').innerHTML=`<div class="utility-heading">${button(t('К сцене','Back to scene'),'page:scene','chevron-left','quiet')}<h1 tabindex="-1">${esc(title(page))}</h1></div>`+editor();
 }
 $('output').hidden=!isStudio;
 if(isStudio)output();
 icons();
 sizeStory($('scene'));
 restoreMotion(motion);
 const target=focused?$(focused):action?[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===action&&el.getClientRects().length):null;
 target?.focus({preventScroll:true});
}
function sceneStep(builder){
 const ratios=['16:9','2.39:1','4:3','9:16','3:4','1:1','3:2','4:5','1.85:1'];
 return `<div class="composer"><div class="composer-controls">${segmented('mode',[['image',t('Изображение','Image')],['video',t('Видео','Video')]],s.mode)}<div class="model-picker">${modelSelect('model')}</div></div><div class="composer-head"><label for="scene">Что снимаем?</label><details class="translation"><summary aria-label="Язык описания" title="Язык описания">${ico('languages')} <span>${textLang?'EN':'RU'}</span></summary><div>${segmented('textLang',[[0,'Описание RU'],[1,'Описание EN']],textLang)}</div></details></div><div class="prompt-entry"><textarea class="story" id="scene" data-text="scene" dir="auto" maxlength="20000" placeholder="${t('Например: ночной трамвай едет по мокрым рельсам','For example: a night tram runs along wet tracks')}">${esc(s.scene[textLang])}</textarea></div><div class="composer-tools"><div class="format-picker">${select('ratio',t('Формат кадра','Aspect ratio'),[...new Set([...ratios,s.ratio])].map(r=>[r,r]),s.ratio)}</div>${button(t('Пресеты','Presets'),'page:presets','layers','quiet')}<button type="button" class="scene-help" data-action="builderToggle" aria-controls="scene-assistant" aria-expanded="${Boolean(expanded.builder)}">${ico('list-plus')}Помочь описать сцену</button></div></div>${builder}
 <details class="scene-extra" data-section="scene" ${expanded.scene?'open':''}><summary>${t('Объекты и дополнительные указания','Subjects and instructions')}${ico('chevron-down')}</summary><div class="detail-body"><div class="label">${t('Главные объекты','Subjects')}</div><div class="choice-list">${subjects.map(([id,ru,en])=>`<label><input type="checkbox" data-subject="${id}" ${s.subjects.includes(id)?'checked':''}>${esc(t(ru,en))}</label>`).join('')}</div><div class="field"><label for="custom-ratio">${t('Свой формат','Custom ratio')}</label><input id="custom-ratio" data-field="ratio" value="${esc(s.ratio)}"></div>${text('custom',t('Дополнительные указания','Custom instructions'),s.custom[textLang])}</div></details>`;
}
function parameterStep(k,resolved,director){
 const fields=D.fields.filter(f=>f.group===k&&E.active(f,s));
 const primary=essentials[k].map(id=>fields.find(f=>f.id===id)).filter(Boolean);
 const top=primary.length?primary:fields.slice(0,2);
 const remaining=fields.filter(f=>!top.includes(f));
 const sections=fieldSections[k].flatMap(([heading,ids])=>{
  const items=ids.split(' ').map(id=>remaining.find(f=>f.id===id)).filter(Boolean);
  return items.length?[[heading,items]]:[];
 });
 const other=remaining.filter(f=>!sections.some(([,items])=>items.includes(f)));
 if(other.length)sections.push(['Другие настройки',other]);
 const chip=(label,action,description)=>`<li class="selection-chip"><button type="button" class="chip-remove" data-action="${esc(action)}" aria-label="${esc('Убрать: '+description)}" title="${esc('Убрать: '+description)}"><span>${esc(label)}</span>${ico('x')}</button></li>`;
 const chips=fields.flatMap(f=>{
  const o=f.options.find(o=>o.id===resolved.values[f.id]);
  return o?[chip(o.label[0],'removeField:'+f.id,fieldLabel(f)+' — '+o.label[0])]:[];
 });
 if(k==='color')for(const id of E.effects(s,D)){
  const o=D.effects.find(x=>x.id===id);chips.push(chip(o.label[0],'removeEffect:'+id,o.label[0]));
 }
 const key=k+'-advanced',open=Boolean(expanded[k]);
 const extra=k==='camera'?director.layout:k==='light'?director.lights:k==='env'?director.water:k==='body'?director.physical:k==='color'?director.colors:'';
 const activeCount=remaining.filter(f=>resolved.values[f.id]).length+(k==='color'?E.effects(s,D).length:0);
 const advanced=sections.map(([heading,items])=>`<section class="setting-section"><h3>${heading}</h3><div class="grid">${items.map(f=>field(f,resolved,'advanced-')).join('')}</div></section>`).join('');
 const effects=k==='color'?`<section class="setting-section"><div class="select-caption"><h3>Эффекты объектива и плёнки</h3>${help('effects','Эффекты','Например, зерно плёнки, блики от света или мягкие края кадра.')}</div><div class="choice-list">${D.effects.map(o=>`<label><input type="checkbox" data-effect="${o.id}" ${[...s.effects,...s.presetEffects].includes(o.id)?'checked':''}>${esc(o.label[0])}</label>`).join('')}</div></section>`:'';
 return `<section class="shot-group" data-section="${k}"><button type="button" class="shot-toggle" id="toggle-${k}" data-action="toggleGroup:${k}" aria-controls="group-${k}" aria-expanded="${open}">${tile(k)}<span class="group-name">${esc(title(k))}</span>${ico('chevron-down')}</button>
 ${chips.length?`<ul class="selection-chips" aria-label="Выбрано: ${esc(title(k))}">${chips.join('')}</ul>`:''}
 <div class="detail-body" id="group-${k}" ${open?'':'hidden'}><div class="grid">${top.map(f=>field(f,resolved)).join('')}${k==='video'?`<div class="field"><div class="select-caption"><label for="duration">Длительность, сек.</label>${help('duration','Длительность','Сколько секунд описывает промпт. Проверьте, поддерживает ли модель такую длину.')}</div><input id="duration" data-field="duration" type="number" min="1" max="120" value="${s.duration}"></div>`:''}</div>
 ${k==='video'?text('motion','Что меняется в кадре?',s.motion[textLang]):''}
 ${extra}${advanced||effects?`<details class="advanced" data-section="${key}" ${expanded[key]?'open':''}><summary>Ещё настройки${activeCount?' · '+activeCount:''} ${ico('chevron-down')}</summary>${advanced}${effects}</details>`:''}</div></section>`;
}
function mtsControls(){
 const m=s.mts??defaultMts(),labels={output:'Что генерируем',space:'Место под текст',angle:'Ракурс товара'};
 const fields=Object.entries(mtsChoices).filter(([k])=>k!=='angle'||m.output!=='backdrop')
  .map(([k,options])=>`<div class="field">${select('mts-'+k,labels[k],options,m[k])}</div>`).join('');
 return `<div class="grid mts-options">${fields}</div>${m.output==='backdrop'? `<div class="field"><label for="mts-background">Описание окружения</label><textarea id="mts-background" data-mts-background maxlength="2000" placeholder="Например: серый стол и матовое голубое стекло">${esc(m.background)}</textarea></div>`:''}${s.mts?button('Снять настройки МТС','mtsClear','rotate-ccw','quiet'):''}`;
}
function mtsGuide(){
 return `<details class="mts-guide">
 <summary><span><strong>Визуальный гайд МТС</strong><small>Как подобрать цвет, свет и композицию перед генерацией</small></span>${ico('chevron-down')}</summary>
 <div class="mts-guide-body">
 <dl class="mts-guide-rules">
 <div><dt>Цвет</dt><dd>Начните с белого, светло-серого или графитового. Синий и голубой добавляют глубину, красный выделяет главное. Жёлтый оставьте для небольших акцентов, если он предусмотрен макетом.</dd></div>
 <div><dt>Материалы и свет</dt><dd>Стекло, металл и матовые поверхности хорошо работают вместе. Покажите фактуру боковым светом и следите, чтобы блики не скрывали контур товара.</dd></div>
 <div><dt>Люди в кадре</dt><dd>Покажите узнаваемый момент: человек смотрит фото, слушает музыку или отвечает на звонок. Живой жест, тёплый свет и несколько планов добавят кадру глубины.</dd></div>
 <div><dt>Композиция</dt><dd>У кадра должен быть один главный объект. Если нужен заголовок, заранее выберите «Место под текст» и оставьте там спокойный участок без бликов и деталей.</dd></div>
 </dl>
 <section class="mts-guide-checks" aria-labelledby="mts-guide-checks-title">
 <h2 id="mts-guide-checks-title">Обязательно перед сдачей</h2>
 <ul>
 <li>Сверьте товар с референсом: цвет, пропорции, камеры, кнопки и разъёмы. Если модель меняет детали, выберите «Только окружение» и вставьте официальный пакшот.</li>
 <li>Не генерируйте логотип, цену, текст или интерфейс. Добавляйте их в макете из утверждённых исходников.</li>
 <li>Проверьте итоговый кроп и читаемость заголовка в нужном формате. Цвета, шрифт и логотип сверяйте с гайдлайном конкретной кампании.</li>
 </ul>
 </section>
 <p class="mts-guide-source">По материалам «МТС. Новый визуальный стиль», концепт №1. Для кампании действуют её утверждённые гайдлайны.</p>
 </div></details>`;
}
function mtsPage(){
 return `${mtsGuide()}<section class="mts-tools" aria-label="Настройки для МТС">${mtsControls()}</section>
 <div class="preset-grid mts-presets">${mtsPresets.map(p=>`<article class="preset mts-preset${s.mts?.preset===p.id?' active':''}"><img class="mts-preview" src="./mts-images/${p.id}.webp" width="640" height="360" alt="" loading="lazy" decoding="async"><div class="mts-card-copy"><h2><button type="button" class="mts-card-toggle" data-action="mtsPreview:${p.id}" aria-expanded="false" aria-controls="mts-detail-${p.id}">${esc(p.title)}</button></h2><div class="mts-card-reveal" id="mts-detail-${p.id}"><div><p>${esc(p.note)}</p><div class="row"><button type="button" class="primary" data-action="mtsPreset:${p.id}" aria-label="Применить пресет: ${esc(p.title)}">${ico('sliders-horizontal')}Применить</button><button type="button" class="quiet" data-action="mtsExample:${p.id}" aria-label="Открыть пример: ${esc(p.title)}">${ico('arrow-up-right')}Пример</button></div></div></div></div></article>`).join('')}</div>`;
}
function editor(){
 if(page==='mts')return mtsPage();
 if(page==='presets')return `<p class="muted intro-copy">Пресет меняет настройки кадра, а не сюжет.</p><div class="mts-shortcut">${button('Полезно МТС','page:mts','smartphone','quiet')}</div><div class="grid preset-filters"><div class="field">${select('scope','Как применить',[['keep','Сохранить ручные настройки'],['replace','Заменить параметры'],['art','Только замысел'],['lightColor','Только свет и цвет']],scope,'Выберите, какие настройки может поменять пресет.')}</div><div class="field">${select('category','Категория',[['','Все категории'],...Object.entries(presetCategories)],category,'Показывает пресеты только из выбранной группы.')}</div></div><input class="filter" id="preset-search" type="search" placeholder="Найти пресет" aria-label="Поиск пресетов" value="${esc(query)}"><div class="preset-grid" id="preset-list">${presetList()}</div>`;
 if(['history','favorites','customPresets'].includes(page))return entryList();
 if(page==='compare')return comparisonUI([comparison.A,comparison.B??s],{esc,segmented,button,build:(state,n)=>E.build(state,D,n),lang:compareLang,screen:compareView,savedB:Boolean(comparison.B)});
 if(page==='library')return `<div class="library-tabs">${segmented('libraryTab',[['scenes','Готовые сцены'],['diagrams','Схемы кадра']],libraryTab)}</div>${libraryTab==='scenes'?
  `<div class="library-grid">${references.map(r=>previewCard({id:r.id,folder:'library-images',tag:r.tag,title:r.title,description:r.note,action:'reference:'+r.id})).join('')}</div>`:
  `<div class="library-grid">${examples.map(([k,i,ru,en,dr])=>`<article class="library-example">${previewCard({id:`${k}-${i}`,folder:'library-images',tag:({shot:'Крупность',comp:'Композиция',direction:'Свет',palette:'Цвет'})[k],title:ru,description:dr,action:`visual:${k}:${i}`})}<details class="library-diagram"><summary>Показать схему ${ico('chevron-down')}</summary>${diagram(k,i)}</details></article>`).join('')}</div>`}`;
 if(page==='guide')return `<div class="glossary">${[
 ['С чего начать','Where to start','Введите описание сцены: промпт появится сразу. Откройте нужную группу, если хотите уточнить кадр.','Enter a scene description to get a prompt immediately. Open any group to refine the shot.'],
 ['Что попадёт в промпт','Auto, Manual, Off','On добавляет выбранное значение. Off убирает его из промпта. Auto ищет подходящий вариант по сцене и может оставить поле пустым.','Auto uses explainable recommendations only with enough context. Manual choices survive presets in keep-manual mode. Off parameters are omitted.'],
 ['Фокусное расстояние и перспектива','Focal length and perspective','Перспектива зависит от позиции камеры. При одинаковом кадрировании длиннофокусный объектив предполагает большую дистанцию. Здесь нет симулятора реальной оптики.','Perspective depends on camera position. For matching framing, a longer lens implies greater distance. This is not a physical lens simulator.'],
 ['Свет и баланс белого','Lighting and white balance','Температура источника и баланс белого — разные параметры. Несколько источников разного цвета могут быть намеренным решением.','Source temperature and white balance are separate parameters. Mixed source colors can be intentional.'],
 ['Модель и результат','Model and output','Выбор модели меняет структуру промпта. Midjourney получает параметры кадра, видео-профили по-разному расставляют акценты на движении и постановке. В Runway и FLUX ограничения можно скопировать отдельно.','Profiles identify the target model. All export natural language without unverified special commands. Restrictions are included and can also be copied separately.'],
 ['Что проверяет система','What the rules check','Проверки работают с выбранными параметрами, а не со смыслом свободного текста. Предупреждение можно исправить или оставить как художественный выбор. Это не оценка качества.','Rules check selected parameters, not the meaning of free text. Fix a warning or keep it as an artistic choice. This is not a quality score.'],
 ['Хранение','Storage','Сцены остаются в этом браузере. История сохраняется только по кнопке. Экспортируйте JSON, чтобы перенести сцену или сохранить резервную копию.','Scenes stay in this browser. History is saved explicitly. Export JSON to move a scene or make a backup.']].map(([r,e,dr,de])=>`<h2>${t(r,e)}</h2><p>${t(dr,de)}</p>`).join('')}</div>`;
 return '';
}
function previewCard({id,folder,tag,title,description,action,active}){
 const key=esc(id);
 return `<div class="preset preset-preview ${active?'active':''}"><button type="button" data-action="${esc(action)}" ${active===undefined?'':`aria-pressed="${active}"`} aria-labelledby="preview-title-${key}" aria-describedby="preview-desc-${key}"><img src="./${folder}/${key}.webp" alt="" width="640" height="360" loading="lazy" decoding="async"><div class="copy"><span class="eyebrow">${esc(tag)}</span><b id="preview-title-${key}">${esc(title)}</b><div class="preset-detail"><p id="preview-desc-${key}">${esc(description)}</p></div></div></button></div>`;
}
function presetList(){
 const needle=query.trim().toLocaleLowerCase('ru');
 return D.presets.filter(p=>(!category||p.category===category)&&[...p.label,...(p.tags??[]),presetCategories[p.category]].join(' ').toLocaleLowerCase('ru').includes(needle)).map(p=>{
  const priority=['mood','genre','shot','quality','palette','comp','source','lens'];
  const fields=Object.entries(p.values).sort(([a],[b])=>(priority.indexOf(a)+1||99)-(priority.indexOf(b)+1||99));
  const desc=fields.slice(0,4).map(([k,v])=>D.fields.find(f=>f.id===k).options.find(o=>o.id===v).label[0]).join(' · ');
  return previewCard({id:p.id,folder:'preset-images',tag:presetCategories[p.category],title:p.label[0],description:desc,action:'preset:'+p.id,active:s.preset===p.id});
 }).join('')||'<p class="empty">Ничего не найдено. Измените запрос или выберите другую категорию.</p>';
}
function entryList(){const list=entries.filter(e=>page==='favorites'?e.favorite:page==='customPresets'?e.kind==='preset':e.kind==='history');return list.map(e=>`<div class="entry"><span class="eyebrow">${new Date(e.date).toLocaleDateString('ru-RU')}</span><h2>${esc(e.name||e.state.scene[0]||e.state.scene[1]||t('Без названия','Untitled'))}</h2><div class="row">${button(t('Открыть','Open'),'restore:'+e.id,'folder-open')}${button(t(e.favorite?'Убрать из избранного':'В избранное',e.favorite?'Unfavorite':'Favorite'),'favorite:'+e.id,'star')}${iconButton(t('Удалить','Delete'),'delete:'+e.id,'trash-2')}</div></div>`).join('')||`<p class="empty">${t('Пока пусто. Сохраните сцену в панели промпта.','Nothing here yet. Save a scene from the prompt panel.')}</p>`;}
const result=n=>E.build(s,D,n);
const displayedPrompt=n=>s.manualOutput[n]??result(n);
function hasPrompt(){
 const resolved=E.resolve(s,D),g=sceneGraph(s,D,resolved),p=g.physics;
 const activePhysics=p.nodes.some(x=>[p.actors[x.id],p.materials[x.id]].some(y=>y&&Object.values(y).some(v=>Array.isArray(v)?v.length:Boolean(v))));
 const hasLook=g.look.accents.length>0||g.look.tonality||Object.values(g.look.tones).some(hasColor)||g.relations.some(r=>r.type==='illuminated_by');
 return Boolean(s.mts)||[...s.scene,...s.custom,...(s.mode==='video'?s.motion:[])].some(x=>x.trim())||Object.keys(resolved.values).length>0||frameActive(g.frame)||hasLook||s.director.confirmed.length>0||activePhysics||E.effects(s,D).length>0||s.manualOutput.some(x=>x?.trim());
}
function output(){
 const panel=$('output'), open=new Set([...panel.querySelectorAll('details[open]')].map(el=>el.dataset.section));
 const active=document.activeElement, focused=panel.contains(active)?{id:active.id,action:active.dataset.action}:null;
 const warnings=E.warnings(s,D).filter(w=>!s.ignored.includes(w.id)),ready=hasPrompt();
 const undo=lastFix&&JSON.stringify(s[lastFix.bucket][lastFix.key])===JSON.stringify(lastFix.after);
 const severity={conflict:'Конфликт',recommendation:'Совет',context:'Контекст'};
 panel.innerHTML=`<div class="surface-heading"><h2 tabindex="-1">${t('Промпт','Prompt')}</h2>${segmented('out',[[0,'RU'],[1,'EN'],[2,t('Оба','Both')]],s.out)}</div>
 <div class="model-picker mobile-model">${modelSelect('output-model')}</div>
 ${ready?(s.out===2?[0,1]:[s.out]).map(n=>{
  const value=displayedPrompt(n),manual=s.manualOutput[n]!==null;
  const missing=['scene','custom',...(s.mode==='video'?['motion']:[])].filter(k=>!s[k][n].trim()&&s[k][1-n].trim());
  return `<section class="prompt-version"><div class="prompt-version-head"><div class="prompt-meta"><span>${language(n)}</span><span id="count-${n}">${value.length.toLocaleString('ru-RU')} симв.</span></div><div class="prompt-actions">${button('Скопировать','copy:'+n,'copy','primary')}</div></div>
  ${missing.length?`<div class="translation-note"><span>${missing.includes('scene')?'Описание':'Часть текста'} на ${language(1-n)}.</span>${button('Добавить версию '+language(n),'editLanguage:'+n+':'+missing[0],'','quiet')}</div>`:''}
  <textarea class="prompt-text prompt-editor" id="manual-${n}" data-manual="${n}" aria-label="Промпт · ${language(n)}" dir="auto" maxlength="50000">\n${esc(value)}</textarea>
  <div class="row manual-actions" id="manual-actions-${n}" ${manual?'':'hidden'}>${button('Вернуть автоматический текст','generated:'+n,'rotate-ccw','quiet')}${button('Ручной TXT','txtManual:'+n,'download','quiet')}</div></section>`;
 }).join(''):`<div class="prompt-empty"><span class="empty-mark">${ico('text-align-start')}</span><p>${t('Добавь описание сцены','Add a scene description')}</p></div>`}
 ${warnings.length||s.ignored.length||undo?`<details class="prompt-option warning-group" data-section="warnings"><summary>Проверка параметров <span>${warnings.length}</span>${ico('chevron-down')}</summary><div class="detail-body">${undo?button('Отменить правку','undoFix','undo-2','quiet'):''}${warnings.map(w=>`<div class="warning" data-severity="${w.severity??'warning'}">${severity[w.severity]?`<span class="warning-kind">${severity[w.severity]}</span>`:''}<p>${esc(w.message[0])}</p><div class="row">${w.fix?button(w.severity==='recommendation'?'Применить':'Исправить','fix:'+w.id):''}${button('Оставить как есть','ignore:'+w.id)}</div></div>`).join('')}${s.ignored.length?button('Показать скрытые','unignore'):''}</div></details>`:''}
 <details class="prompt-option" data-section="output-options"><summary>${t('Настройки промпта','Prompt settings')}${ico('chevron-down')}</summary><div class="detail-body"><div class="grid"><div class="field">${select('detail',t('Детализация','Detail'),[['concise',t('Кратко','Concise')],['balanced',t('Основное','Balanced')],['detailed',t('Подробно','Detailed')]],s.detail)}</div><div class="field">${select('promptStyle','Форма текста',[['narrative','Связный'],['structured','По разделам'],['compact','Компактный']],s.promptStyle,'Связный — абзацы. По разделам — техническая разбивка. Компактный — текст без разрывов между абзацами.')}</div></div><p class="help">${t('Синтаксис зависит от модели. Формат и длительность могут настраиваться отдельно на стороне генератора.','Model profiles use the same natural-language syntax.')}</p>
 <label class="check switch-row"><span>${t('Исключать типичные артефакты','Avoid common artifacts')}</span><input type="checkbox" role="switch" data-field="anti" ${s.anti?'checked':''}></label>
 <details data-section="restrictions"><summary>${t('Ограничения','Restrictions')}${ico('chevron-down')}</summary>${Object.entries(E.restrictionLabels).map(([k,l])=>`<label class="check"><input type="checkbox" data-restriction="${k}" ${s.restrictions[k]?'checked':''}>${esc(l[0])}</label>`).join('')}${button(t('Копировать ограничения','Copy restrictions'),'negative','copy')}</details></div></details>
 ${ready?`<div class="output-actions">${button('В историю','save','clock','quiet')}${button('Мой пресет','savePreset','bookmark','quiet')}${button('Авто TXT · '+(s.out===2?'RU+EN':language(s.out)),'txt','download','quiet')}${button('Сцена JSON','json','download','quiet')}</div>`:''}`;
 for(const el of panel.querySelectorAll('details'))el.open=open.has(el.dataset.section);
 if(focused){const next=focused.id?$(focused.id):[...panel.querySelectorAll('[data-action]')].find(el=>el.dataset.action===focused.action);next?.focus({preventScroll:true});}
 icons();
}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const copyTimers=new WeakMap();
async function copy(value,control){
 if(control?.dataset.copyPending)return;
 if(control){
  control.dataset.copyPending='true';
  const inset=(control.offsetWidth-control.offsetHeight)/2;
  animateSpring(control,spring.submit,t=>({clipPath:`inset(0 ${Math.max(0,inset*t)}px round var(--radius-pill))`}));
 }
 try{
  await navigator.clipboard.writeText(value);
  if(control?.isConnected){
   clearTimeout(copyTimers.get(control));
   control.dataset.copied='true';
   control.getAnimations().forEach(animation=>animation.cancel());
   const inset=(control.offsetWidth-control.offsetHeight)/2;
   animateSpring(control,spring.success,t=>({clipPath:`inset(0 ${Math.max(0,inset*(1-t))}px round var(--radius-pill))`}));
   animateSpring(control.querySelector('.copy-glyph svg:last-child'),spring.check,t=>({clipPath:`inset(0 ${Math.max(0,100*(1-t))}% 0 0)`}));
   copyTimers.set(control,setTimeout(()=>delete control.dataset.copied,1600));
  }
  notify(t('Скопировано','Copied'));
 }catch{notify(t('Буфер обмена недоступен. Выделите текст или скачайте TXT.','Clipboard unavailable. Select the text or download TXT.'));}
 finally{if(control)delete control.dataset.copyPending;}
}
function newEntry(kind){const name=kind==='preset'?prompt(t('Название пресета','Preset name'),s.scene[0].slice(0,50)):'';if(kind==='preset'&&!name?.trim())return;entries.unshift({id:crypto.randomUUID(),date:new Date().toISOString(),kind,name:name||'',favorite:false,state:structuredClone(s),prompts:[result(0),result(1)]});entries=entries.slice(0,100);notify(t('Сохранено в этом браузере','Saved in this browser'));}
function showPage(next){
 const changed=page!==next;
 page=next;query='';category='';
 const menu=$('header').querySelector('details');if(menu)menu.open=false;
 render();
 if(!changed)return;
 if(page==='scene'){window.scrollTo(0,studioScroll);($(studioFocus)||$('editor').querySelector('h1'))?.focus({preventScroll:true});}
 else{window.scrollTo(0,0);$('editor').querySelector('h1').focus({preventScroll:true});}
}
function navigate(next){
 if(next===page)return;
 if(page==='scene'){
  studioScroll=window.scrollY;studioFocus=document.activeElement?.id||'';
  history.pushState({frameUtility:next},'', '#'+next);
 }else if(next==='scene'&&history.state?.frameUtility){history.back();return;}
 else history.replaceState(null,'',location.pathname+location.search+(next==='scene'?'':'#'+next));
 showPage(next);
}
window.addEventListener('popstate',()=>{if(s){const route=location.hash.slice(1);showPage(utilityPages.includes(route)?route:'scene');}});
function reopenStudio(){
 mobileView='editor';studioScroll=0;studioFocus='scene';viewScroll.editor=0;viewScroll.prompt=0;
 const saved=save();
 if(page!=='scene'){navigate('scene');return saved;}
 const menu=$('header').querySelector('details');if(menu)menu.open=false;
 render();window.scrollTo(0,0);
 return saved;
}
function replaceDraft(next){
 const current=s;
 if(JSON.stringify(current)!==JSON.stringify(next))previous=current;
 s=next;lastFix=null;frameTarget='';outputPinned=false;textLang=!s.scene[0].trim()&&s.scene[1].trim()?1:0;
 return reopenStudio();
}
function showView(view){
 if(view===mobileView)return;
 viewScroll[mobileView]=window.scrollY;
 mobileView=view;document.documentElement.dataset.view=view;
 $('nav').querySelectorAll('[data-action^="view:"]').forEach(el=>{
  const current=el.dataset.action==='view:'+view;
  el.setAttribute('aria-pressed',String(current));el.classList.toggle('selected',current);
 });
 window.scrollTo(0,viewScroll[view]);
}
function positionList(list){
 const anchor=$('trigger-'+list.dataset.select);
 if(!anchor||!anchor.getClientRects().length){list.hidePopover();return;}
 const rect=anchor.getBoundingClientRect();
 const viewport=window.visualViewport;
 const width=viewport?.width??innerWidth,height=viewport?.height??innerHeight;
 const left=viewport?.offsetLeft??0,top=viewport?.offsetTop??0,gap=6,edge=10;
 if(rect.bottom<top||rect.top>top+height){list.hidePopover();return;}
 const menuWidth=Math.min(Math.max(rect.width,220),width-2*edge);
 list.style.width=menuWidth+'px';
 list.style.left=Math.max(left+edge,Math.min(rect.left,left+width-menuWidth-edge))+'px';
 const below=top+height-rect.bottom-gap-edge,above=rect.top-top-gap-edge;
 const up=below<190&&above>below;
 list.dataset.side=up?'above':'below';
 list.style.maxHeight=Math.max(40,Math.min(320,up?above:below))+'px';
 list.style.top=(up?rect.top-gap-list.offsetHeight:rect.bottom+gap)+'px';
}
document.addEventListener('toggle',e=>{
 if(e.target.id==='scene-assistant')document.querySelector('[data-action="builderToggle"]')?.setAttribute('aria-expanded',String(e.target.open));
 const list=e.target;if(!list.matches?.('.select-menu'))return;
 const trigger=$('trigger-'+list.dataset.select);if(!trigger)return;
 trigger.setAttribute('aria-expanded',String(e.newState==='open'));
 if(e.newState!=='open')return;
 positionList(list);
 const selected=list.querySelector('[aria-selected="true"]')??list.querySelector('[role="option"]');
 if(selected&&list.matches(':popover-open')){selected.focus({preventScroll:true});selected.scrollIntoView({block:'nearest'});}
},true);
function repositionList(){const list=document.querySelector('.select-menu:popover-open');if(list)positionList(list);}
window.addEventListener('scroll',e=>{if(!e.target.closest?.('.select-menu'))repositionList();},true);
window.addEventListener('resize',repositionList);
window.visualViewport?.addEventListener('resize',repositionList);
let typeahead='',lastKey=0;
document.addEventListener('keydown',e=>{
 const trigger=e.target.closest('.select-trigger');
 if(trigger&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();$(trigger.getAttribute('popovertarget')).showPopover();return;}
 const list=e.target.closest('.select-menu');
 if(!list)return;
 const options=[...list.querySelectorAll('[role="option"]')],i=options.indexOf(e.target);
 const step={ArrowDown:(i+1)%options.length,ArrowUp:(i+options.length-1)%options.length,Home:0,End:options.length-1}[e.key];
 if(step!==undefined){e.preventDefault();options[step]?.focus();return;}
 if(e.key==='Escape'||e.key==='Tab'){
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();}
  list.hidePopover();$('trigger-'+list.dataset.select)?.focus({preventScroll:true});return;
 }
 if(e.key.length===1&&e.key.trim()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  const now=performance.now();typeahead=(now-lastKey<600?typeahead:'')+e.key.toLocaleLowerCase('ru');lastKey=now;
  const match=options.find(el=>el.getAttribute('aria-label').toLocaleLowerCase('ru').startsWith(typeahead));
  if(match){e.preventDefault();match.focus();}
 }
});
document.addEventListener('pointerdown',e=>{
 const menu=$('header').querySelector('details[open]');
 if(menu&&!menu.contains(e.target))menu.open=false;
 for(const hint of document.querySelectorAll('.hint-button[aria-expanded="true"]'))if(!hint.parentElement.contains(e.target))hint.setAttribute('aria-expanded','false');
});
document.addEventListener('focusout',e=>e.target.closest('.hint')?.classList.remove('hint-dismissed'));
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(e.target.closest('.hint')){
  e.target.setAttribute('aria-expanded','false');e.target.closest('.hint').classList.add('hint-dismissed');return;
 }
 const menu=$('header').querySelector('details[open]');
 if(menu){menu.open=false;menu.querySelector('summary').focus();return;}
 if(page!=='scene')navigate('scene');
});
function followDescriptionLanguage(){
 if(!outputPinned&&s.out!==2&&!s.scene[s.out].trim()&&s.scene[1-s.out].trim())s.out=1-s.out;
}
function currentFrameTarget(){
 const {objects}=composeFrame(s);
 return objects.find(p=>p.id===frameTarget)??objects[0];
}
function moveFrameTarget(id,x,y){
 setFrameTarget(s,id,'x',x);
 setFrameTarget(s,id,'y',y);
 setFrameTarget(s,id,'placement','free');
}
function saveCompared(){
 if(!Storage.persistComparison(comparison))notify('Сравнение не сохранилось в браузере.');
}
document.addEventListener('pointerdown',e=>{
 const marker=e.target.closest('[data-frame-drag]');
 if(!marker||!e.isPrimary||e.button!==0)return;
 skipFrameClick=false;
 frameDrag={marker,map:marker.closest('[data-frame-editable]'),pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 marker.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 const d=frameDrag;
 if(!d||d.pointer!==e.pointerId||!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
 const r=d.map.getBoundingClientRect(),fit=x=>Math.round(Math.min(95,Math.max(5,x)));
 d.moved=true;d.to=[fit((e.clientX-r.left)*100/r.width),fit((e.clientY-r.top)*100/r.height)];
 d.marker.style.setProperty('--x',d.to[0]+'%');d.marker.style.setProperty('--y',d.to[1]+'%');
});
document.addEventListener('pointerup',e=>{
 const d=frameDrag;if(!d||d.pointer!==e.pointerId)return;frameDrag=null;
 if(!d.moved)return;
 frameTarget=d.marker.dataset.frameDrag;moveFrameTarget(frameTarget,...d.to);
 s.ignored=[];save();
 skipFrameClick=true;
 setTimeout(()=>{skipFrameClick=false;if(page==='scene')render();},0);
});
document.addEventListener('pointercancel',e=>{
 if(frameDrag?.pointer!==e.pointerId)return;
 const moved=frameDrag.moved;frameDrag=null;if(moved)render();
});
document.addEventListener('click',async e=>{
 if(skipFrameClick&&e.target.closest('[data-frame-editable]'))return;
 const option=e.target.closest('[data-option]');
 if(option){
  const list=option.closest('.select-menu'),id=list.dataset.select,control=$(id);
  list.hidePopover();$('trigger-'+id)?.focus({preventScroll:true});
  control.value=option.dataset.option;control.dispatchEvent(new Event('change',{bubbles:true}));return;
 }
 const hint=e.target.closest('.hint-button');
 if(hint){
  const open=hint.getAttribute('aria-expanded')!=='true';
  hint.parentElement.classList.toggle('hint-dismissed',!open);
  hint.setAttribute('aria-expanded',String(open));return;
 }
 const b=e.target.closest('[data-action]');if(!b||!s)return;const [k,v,extra]=b.dataset.action.split(':');
 const director=s.director;
 if(k==='builderToggle'){
  const panel=$('scene-assistant');panel.open=!panel.open;
  b.setAttribute('aria-expanded',String(panel.open));
  if(panel.open){
   if(matchMedia('(pointer:coarse)').matches)panel.querySelector('summary').focus({preventScroll:true});
   else $('builder-answer').focus({preventScroll:true});
   panel.querySelector('summary').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  return;
 }
 if(k==='builderNext'||k==='builderPrev'){
  builderStep=Math.max(0,Math.min(Object.keys(builderQuestions).length-1,builderStep+(k==='builderNext'?1:-1)));
  render();$('builder-answer')?.focus();return;
 }
 if(k==='builderLang'){textLang=+v;render(b);return;}
 if(k==='builderClose'){b.closest('details').open=false;$('scene').focus();return;}
 if(k==='builderCopy'||k==='builderApply'){
  const assembled=describeAnswers(director.answers,textLang);
  if(!assembled){notify('Заполните хотя бы один ответ.');return;}
  if(k==='builderCopy')return copy(assembled);
  director.priorText[textLang]??=s.scene[textLang];
  s.scene[textLang]=assembled;followDescriptionLanguage();b.closest('details').open=false;save();render();$('scene').focus();return;
 }
 if(k==='builderUndo'&&director.priorText[textLang]!==null){
  s.scene[textLang]=director.priorText[textLang];director.priorText[textLang]=null;followDescriptionLanguage();save();render();$('scene').focus();return;
 }
 if(k==='builderClear'){
  if(confirm('Очистить ответы помощника? Текст сцены останется.')){director.answers={};builderStep=0;save();render();}
  return;
 }
 if(k==='directorVariant'){director.variant=(director.variant+1)%1000000;save();render(b);return;}
 if(k==='directorReset'){director.decisions={};director.variant=0;save();render();return;}
 if(k==='idea'){
  const idea=sceneGraph(s,D,E.resolve(s,D)).suggestions.find(x=>x.id===extra);
  if(!idea)return;
  director.decisions[extra]={...director.decisions[extra],status:v};save();render(b);return;
 }
 if(k==='cue'){
  director.confirmed=director.confirmed.includes(v)?director.confirmed.filter(x=>x!==v):[...director.confirmed,v];
  s.ignored=[];save();render(b);return;
 }
 if(k==='placement'){
  const p=currentFrameTarget();
  setFrameTarget(s,p.id,'placement',p.placement===v?'':v);
  setFrameTarget(s,p.id,'x',null);setFrameTarget(s,p.id,'y',null);
  s.ignored=[];save();render(b);return;
 }
 if(k==='frameTarget'){frameTarget=v;render(b);return;}
 if(k==='frameAdd'){
  if(director.layout.extras.length>=8)return;
  frameTarget='frame-'+crypto.randomUUID();
  director.layout.extras.push({id:frameTarget,name:['','']});
  save();render();$('frame-name-ru')?.focus();return;
 }
 if(k==='frameRemove'){
  director.layout.extras=director.layout.extras.filter(p=>p.id!==v);delete director.layout.targets[v];frameTarget='';
  save();render();document.querySelector('[data-action="frameAdd"]')?.focus();return;
 }
 if(k==='frameResetWidth'){setFrameTarget(s,currentFrameTarget().id,'relative',null);s.ignored=[];save();render($('dir-frame-relative'));return;}
 if(k==='frameCompare'){
  if(!comparison.A&&hasPrompt()){comparison.A=structuredClone(s);saveCompared();}
  return navigate('compare');
 }
 if(k==='lightAdd'){
  if(director.lights.length<8){const id='light-'+crypto.randomUUID();director.lights.push(newLight(id));expanded[id]=true;save();render(b);}
  return;
 }
 if(k==='lightRemove'){
  director.lights=director.lights.filter(l=>l.id!==v);delete expanded[v];s.ignored=[];save();render();return;
 }
 if(k==='lookLang'){textLang=+v;render(b);return;}
 if(k==='accentAdd'){
  if(director.color.accents.length<8){const id='accent-'+crypto.randomUUID();director.color.accents.push(newAccent(id));expanded[id]=true;save();render(b);}
  return;
 }
 if(k==='accentRemove'){
  director.color.accents=director.color.accents.filter(a=>a.id!==v);delete expanded[v];s.ignored=[];save();render();$('editor').querySelector('[data-action="accentAdd"]')?.focus();return;
 }
 if(k==='toggleGroup'){
  const top=b.getBoundingClientRect().top;
  expanded[v]=!expanded[v];b.setAttribute('aria-expanded',String(expanded[v]));$('group-'+v).hidden=!expanded[v];
  const drift=b.getBoundingClientRect().top-top;
  if(Math.abs(drift)>1)window.scrollBy({top:drift,behavior:'instant'});
  return;
 }
 if(k==='fieldMode'||k==='fieldSwitch'){
  const a=s.values[v]??{mode:'off',value:null,source:'user'};
  const resolved=E.resolve(s,D),current=resolved.values[v];
  const mode=k==='fieldSwitch'?(current?'off':'manual'):a.mode==='auto'&&a.source!=='preset'?'off':extra;
  if(a.mode===mode)return;
  if(mode==='manual'){
   const value=a.lastValue??a.value??current;
   if(!value){$('menu-'+b.dataset.control).showPopover();return;}
   s.values[v]={mode:'manual',value,source:'user'};
  }else if(mode==='off')s.values[v]={...a,mode:'off',source:'user',lastValue:current??a.lastValue??a.value??null};
  else s.values[v]={mode:'auto',value:null,source:'user',...(a.lastValue||a.value?{lastValue:a.lastValue??a.value}:{})};
  s.ignored=[];save();render(b);return;
 }
 if(k==='removeField'||k==='removeEffect'){
  const chip=b.closest('li'),rect=measure(chip);
  if(rect?.width&&!reduced()){
   const ghost=chip.cloneNode(true);
   ghost.inert=true;ghost.setAttribute('aria-hidden','true');ghost.classList.add('chip-exit');
   Object.assign(ghost.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px'});
   document.body.append(ghost);
   animateSpring(ghost,spring.tagWidth,t=>({clipPath:`inset(0 ${Math.min(100,Math.max(0,t*100))}% 0 0)`}));
   animateSpring(ghost,spring.tagFade,t=>({opacity:1-t})).finished.then(()=>ghost.remove(),()=>ghost.remove());
  }
  const next=b.closest('li')?.nextElementSibling?.querySelector('button')??b.closest('li')?.previousElementSibling?.querySelector('button')??b.closest('.shot-group')?.querySelector('.shot-toggle');
  if(k==='removeField')s.values[v]={mode:'off',value:null,source:'user'};
  else{s.effects=s.effects.filter(id=>id!==v);s.presetEffects=s.presetEffects.filter(id=>id!==v);}
  s.ignored=[];save();render(next);return;
 }
 if(k==='copy')return copy(displayedPrompt(+v),b);if(k==='negative')return copy(E.negative(s,s.out===2?0:s.out));
 if(k==='txt'){
  const outputs=s.out===2?[0,1]:[s.out],tag=outputs.map(language).join('-').toLowerCase();
  return download('frame-auto-'+tag+'.txt',outputs.map(result).join('\n\n---\n\n'),'text/plain;charset=utf-8');
 }
 if(k==='txtManual')return download('frame-manual-'+language(+v).toLowerCase()+'.txt',s.manualOutput[+v]??'','text/plain;charset=utf-8');
 if(k==='json')return download('frame-scene.json',JSON.stringify(s,null,2),'application/json');
 if(k==='import')return $('import').click();
 if(k==='page')return navigate(v);
 if(k==='compareLang'){compareLang=+v;render(b);return;}
 if(k==='compareView'){compareView=v;render(b);return;}
 if(k.startsWith('compare')&&['A','B'].includes(v)){
  if(k==='compareCopy'){const state=comparison[v]??(v==='B'?s:null);if(state)return copy(E.build(state,D,compareLang));}
  if(k==='compareRestore'&&comparison[v])return replaceDraft(structuredClone(comparison[v]));
  if(k==='compareCapture'||k==='compareClear'){
   comparison[v]=k==='compareCapture'?structuredClone(s):null;
   saveCompared();render(b);return;
  }
 }
 if(k==='libraryTab'){libraryTab=v;render(b);return;}
 if(k==='reference'){
  const next=referenceState(v,D);if(!next)return;
  next.out=s.out;
  if(replaceDraft(next))notify('Пример открыт. Предыдущий черновик можно вернуть.');
  return;
 }
 if(k==='view')return showView(v);
 if(k==='editLanguage'){
  showView('editor');textLang=+v;render();
  const field=$(extra);if(field){for(let el=field.parentElement;el;el=el.parentElement)if(el.matches('details'))el.open=true;field.focus();}
  return;
 }
 
 if(k==='textLang'){textLang=+v;render();$('scene').focus();return;}
 if(k==='out'){s.out=+v;outputPinned=true;save();output();return;}if(k==='mode')s=E.switchMode(s,v);
 if(k==='recover'&&previous){if(replaceDraft(previous))notify('Предыдущий черновик восстановлен');return;}
 if(k==='new'){if(!confirm('Начать новую сцену? Текущую можно будет вернуть.'))return;return replaceDraft(E.initial());}
 if(k==='mtsPreview'){
  b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));
  return;
 }
 if(k==='mtsPreset'||k==='mtsExample'){
  const preset=mtsPresets.find(p=>p.id===v);if(!preset)return;
  const base=k==='mtsExample'?{...E.initial(),model:s.modeModels.image,modeModels:s.modeModels,out:s.out}:s;
  const next=E.applyPreset(base,compileMtsPreset(preset,D),D);
  next.mts=defaultMts(preset);next.detail='detailed';
  if(k==='mtsExample'){next.scene=[...preset.scene];next.subjects=[...preset.subjects];}
  expanded['mts-controls']=true;replaceDraft(next);
  notify(k==='mtsExample'?'Пример открыт':'Пресет МТС применён');
  return;
 }
 if(k==='mtsClear'){
  delete s.mts;save();render();return;
 }
 if(k==='preset'){s=E.applyPreset(s,D.presets.find(p=>p.id===v),D,scope);mobileView='editor';save();navigate('scene');notify(t('Пресет применён','Preset applied'));return;}
 if(k==='visual'){const f=D.fields.find(f=>f.id===v);s.values[v]={mode:'manual',value:f.options[+extra].id,source:'user'};notify(t('Параметр применён','Parameter applied'));}
 if(k==='fix'){
  const fix=E.warnings(s,D).find(w=>w.id===v)?.fix;
  if(fix){
   const bucket=fix.field?'values':'restrictions',key=fix.field??fix.restriction;
   const after=fix.field?{mode:'manual',value:fix.value,source:'user'}:false;
   lastFix={bucket,key,before:s[bucket][key],after};
   s[bucket][key]=after;
  }
 }
 if(k==='undoFix'&&lastFix){
  const {bucket,key,before,after}=lastFix;lastFix=null;
  if(JSON.stringify(s[bucket][key])===JSON.stringify(after)){
   if(before===undefined)delete s[bucket][key];else s[bucket][key]=before;
  }
 }
 if(k==='ignore')s.ignored.push(v);if(k==='unignore')s.ignored=[];
 if(k==='generated'){
  s.manualOutput[+v]=null;save();output();
  ($('output').querySelector(`[data-action="copy:${v}"]`)??$('output').querySelector('h2'))?.focus({preventScroll:true});return;
 }
 if(k==='save')newEntry('history');if(k==='savePreset')newEntry('preset');
 if(k==='favorite'){const entry=entries.find(x=>x.id===v);entry.favorite=!entry.favorite;}
 if(k==='delete'&&confirm(t('Удалить сохранённую сцену?','Delete saved scene?')))entries=entries.filter(x=>x.id!==v);
 if(k==='restore'){
  const entry=entries.find(x=>x.id===v);
  if(entry.kind==='preset'){
   s=E.applyPreset(s,{id:entry.id,values:Object.fromEntries(Object.entries(entry.state.values).filter(([,a])=>a.mode!=='off'&&a.value).map(([k,a])=>[k,a.value])),effects:E.effects(entry.state,D)},D,scope);
   return reopenStudio();
  }
  if(replaceDraft(structuredClone(entry.state)))notify('Сцена открыта. Предыдущий черновик можно вернуть.');
  return;
 }
 save();render(b);
});
document.addEventListener('input',e=>{
 if(s&&e.target.hasAttribute('data-mts-background')){
  s.mts={...(s.mts??defaultMts()),background:e.target.value};save();
  if(page==='scene')output();
  return;
 }
 if(!s)return;
 if(e.target.dataset.frameName!==undefined){
  const p=currentFrameTarget(),item=s.director.layout.extras.find(x=>x.id===p.id);
  if(!item)return;
  item.name[+e.target.dataset.frameName]=e.target.value.replace(/\s+/gu,' ').trim();
  const named=()=>p.index+'. '+(item.name[0]||item.name[1]||'Объект');
  $('value-dir-frame-target').textContent=named();
  const option=$('menu-dir-frame-target').querySelector('[aria-selected="true"]');
  const marker=document.querySelector('[data-frame-drag="'+p.id+'"]');
  if(option){option.querySelector('span').textContent=named();option.setAttribute('aria-label',named());}
  if(marker){marker.setAttribute('aria-label',named());marker.title=named();}
  save();if(!e.isComposing)output();return;
 }
 if(e.target.type==='range'&&/^dir-frame-(x|y|relative)$/.test(e.target.id)){
  const key=e.target.id.slice(10),value=+e.target.value;
  $('frame-value-'+key).textContent=value+'%';
  const p=currentFrameTarget(),marker=document.querySelector('[data-frame-drag="'+p.id+'"]');
  marker?.style.setProperty(key==='relative'?'--dot':'--'+key,value+'%');
 }
 if(e.target.id==='preset-search'){query=e.target.value;$('preset-list').innerHTML=presetList();return;}
 if(e.target.dataset.text){
  const k=e.target.dataset.text;
  if(k==='scene')sizeStory(e.target,true);
  const signature=()=>s.scene.some(x=>x.trim())+':'+detectCues(s.scene.filter(Boolean).join('. ')).join(',');
  const before=k==='scene'?signature():'';
  s[k][textLang]=e.target.value;followDescriptionLanguage();save();
  if(!e.isComposing){
   output();
   const ideas=$('editor').querySelector('[data-section="ideas"]');
   if(k==='scene'&&ideas&&before!==signature()){
    const resolved=E.resolve(s,D);
    ideas.outerHTML=directorUI({s,d:D,resolved,lang:textLang,step:builderStep,open:{...expanded,ideas:ideas.open},select,esc,button,ico,frameTarget}).ideas;
    icons();
   }
  }
 }
 if(e.target.dataset.field==='ratio'||e.target.dataset.field==='duration')e.target.setCustomValidity('');
 if(e.target.dataset.manual!==undefined){
  const n=+e.target.dataset.manual,value=e.target.value;
  s.manualOutput[n]=value===result(n)?null:value;
  $('manual-actions-'+n).hidden=s.manualOutput[n]===null;
  $('count-'+n).textContent=value.length.toLocaleString('ru-RU')+' симв.';
  save();
 }
 if(e.target.dataset.answer){
  const key=e.target.dataset.answer,answers=s.director.answers;
  (answers[key]??=['',''])[textLang]=e.target.value;
  $('builder-preview').textContent=describeAnswers(answers,textLang)||'Заполните хотя бы один ответ.';
  save();
 }
 if(e.target.dataset.idea){
  const id=e.target.dataset.idea,decisions=s.director.decisions;
  const item=sceneGraph(s,D,E.resolve(s,D)).suggestions.find(x=>x.id===id);if(!item)return;
  const text=[...item.text];text[textLang]=e.target.value;
  decisions[id]={status:decisions[id]?.status??'accepted',text};save();if(!e.isComposing)output();
 }
 if(e.target.dataset.lookText){
  const [kind,id,field]=e.target.dataset.lookText.split(':');
  const item=kind==='light'?s.director.lights.find(l=>l.id===id):lookEntry(kind,id);
  if(item&&Array.isArray(item[field])){item[field][textLang]=e.target.value;save();if(!e.isComposing)output();}
 }
 if(e.target.dataset.colorPicker){
  const [kind,id]=e.target.dataset.colorPicker.split(':'),item=lookEntry(kind,id);
  if(item){item.hex=normalizeHex(e.target.value);const field=$(`dir-look-${kind}-${id}-hex`);field.value=item.hex;field.setCustomValidity('');save();output();}
 }
 const hex=e.target.dataset.field?.match(/^dir-look-(tone|accent)-([a-z0-9-]+)-hex$/);
 const kelvin=e.target.dataset.field?.match(/^dir-(light-[a-z0-9-]+)-temperature$/);
 if(hex||kelvin){
  const raw=e.target.value;
  const value=hex?normalizeHex(raw):normalizeTemperature(raw);
  e.target.setCustomValidity('');
  if((value||!raw.trim())&&!e.isComposing&&!e.target.validity.badInput){
   const item=hex?lookEntry(hex[1],hex[2]):s.director.lights.find(l=>l.id===kelvin[1]);
   if(item){
    item[hex?'hex':'temperature']=value;
    if(hex)$('dir-look-'+hex[1]+'-'+hex[2]+'-picker').value=value||'#808080';
    save();output();
   }
  }
 }
});
document.addEventListener('change',e=>{
 const el=e.target,k=el.dataset.field==='output-model'?'model':el.dataset.field;if(!s)return;
 const trigger=$('trigger-'+el.id);
 if(k?.startsWith('mts-')){
  const key=k.slice(4);
  if(!Object.hasOwn(mtsChoices,key))return;
  s.mts=normalizeMts({...s.mts,[key]:el.value});save();render(trigger);return;
 }
 if(k?.startsWith('dir-')){
  const director=s.director;
  const light=k.match(/^dir-(light-[a-z0-9-]+)-(type|role|area|direction|power|color|target|temperature|quality|size|falloff|distance|visibility|sourceId)$/);
  if(k.startsWith('dir-frame-')||k==='dir-layout-scale'){
   const p=currentFrameTarget(),[x,y]=coordinates(p);
   if(k==='dir-frame-target'){frameTarget=el.value;render(trigger);return;}
   if(k==='dir-frame-grid')director.layout.grid=el.checked;
   else if(k==='dir-frame-position'){
    if(el.value==='free')moveFrameTarget(p.id,x,y);
    else {setFrameTarget(s,p.id,'placement',el.value);setFrameTarget(s,p.id,'x',null);setFrameTarget(s,p.id,'y',null);}
   }else if(k==='dir-frame-x'||k==='dir-frame-y')moveFrameTarget(p.id,k.endsWith('x')?+el.value:x,k.endsWith('y')?+el.value:y);
   else if(k==='dir-frame-depth')setFrameTarget(s,p.id,'depth',el.value);
   else if(k==='dir-frame-relative')setFrameTarget(s,p.id,'relative',+el.value);
   else if(k==='dir-layout-scale'){setFrameTarget(s,p.id,'scale',el.value);setFrameTarget(s,p.id,'relative',null);}
  }
  else if(k.startsWith('dir-phys-'))changePhysical(k,el);
  else if(k.startsWith('dir-look-')){if(!changeLook(k,el))return;}
  else if(light){
   const item=director.lights.find(l=>l.id===light[1]),field=light[2];if(!item)return;
   const value=field==='temperature'?normalizeTemperature(el.value):el.value;
   if(field==='temperature'&&el.value&&!value){el.setCustomValidity('Введите целое число от 1000 до 20000 K.');el.reportValidity();return;}
   item[field]=value||(['type','area','role'].includes(field)?newLight(item.id)[field]:'');
  }
  else if(k.startsWith('dir-layout-'))director.layout[k.slice(11)]=el.value;
  else if(k==='dir-freedom')director.freedom=+el.value;
  else if(k==='dir-auto')director.automatic=el.checked;
  else if(k==='dir-opaque')director.opaqueWater=el.checked;
  else if(k==='dir-submersion')director.submersion=el.value;
  s.ignored=[];save();render(trigger??el);return;
 }
 if(k==='category'){category=el.value;render(trigger);return;}
 if(el.dataset.subject){const id=el.dataset.subject;s.subjects=el.checked?[...s.subjects,id]:s.subjects.filter(x=>x!==id);}
 else if(el.dataset.effect){const id=el.dataset.effect;if(el.checked)s.effects.push(id);else{s.effects=s.effects.filter(x=>x!==id);s.presetEffects=s.presetEffects.filter(x=>x!==id);}}
 else if(el.dataset.restriction)s.restrictions[el.dataset.restriction]=el.checked;
 else if(k){if(/^(advanced-)?v-/.test(k))s.values[k.replace(/^(advanced-)?v-/,'')]={mode:el.value?'manual':'off',value:el.value||null,source:'user'};else if(k==='scope')scope=el.value;else if(k==='anti')s.anti=el.checked;else {const next={...s,[k]:el.value};try{E.migrate(next,D);s=next;}catch{el.setCustomValidity(t('Проверьте значение. Формат: 16:9; длительность: 1–120.','Check value. Ratio: 16:9; duration: 1–120.'));el.reportValidity();return;}el.setCustomValidity('');}}else return;
 s.ignored=[];save();render(trigger??el);
});
function lookEntry(kind,id){
 const color=s.director.color;
 if(kind==='tone'&&Object.hasOwn(paletteRoles,id))return color.tones[id]??=newTone();
 if(kind==='accent')return color.accents.find(a=>a.id===id);
}
function changeLook(k,el){
 if(k==='dir-look-tonality'){s.director.color.tonality=el.value;return true;}
 const field=k.match(/^dir-look-(tone|accent)-([a-z0-9-]+)-(hex|target|strength|saturation)$/);
 if(!field)return false;
 const item=lookEntry(field[1],field[2]);if(!item)return false;
 const value=field[3]==='hex'?normalizeHex(el.value):el.value;
 if(field[3]==='hex'&&el.value.trim()&&!value){el.setCustomValidity('Введите HEX, например #647B69 или #ABC.');el.reportValidity();return false;}
 item[field[3]]=value;return true;
}
function changePhysical(k,el){
 const director=s.director,p=director.physics;
 const medium=k.match(/^dir-phys-water-(surface|current|clarity)$/);
 if(medium){
  p.water[medium[1]]=el.value;
  if(medium[1]==='clarity')director.opaqueWater=false;
  return;
 }
 const t=k.match(/^dir-phys-(contact|actor|material)-(subject-[a-z]+)-([a-zA-Z]+)(?:-([a-z]+))?$/);
 if(!t)return;
 const [,group,id,key,item]=t;
 if(group==='contact'){
  const main=sceneGraph(s,D,E.resolve(s,D)).subject;
  const c=p.water.targets[id]??={...waterContact(),depth:main?.id===id?director.submersion:''};
  if(key==='effect')c.effects=el.checked?[...new Set([...c.effects,item])]:c.effects.filter(x=>x!==item);
  else if(key==='floating')c.floating=el.checked;
  else if(key==='depth'||key==='part')c[key]=el.value||(key==='part'?'whole':'');
 }
 if(group==='actor'){
  const a=p.actors[id]??=actorPhysics();
  if(key==='support'){
   if(!el.checked)a.supports=a.supports.filter(x=>x!==item);
   else if(item==='none')a.supports=['none'];
   else a.supports=[...new Set([...a.supports.filter(x=>x!=='none'&&(item!=='foot'||x!=='feet')&&(item!=='feet'||x!=='foot')),item])];
  }else if(Object.hasOwn(a,key))a[key]=el.value;
 }
 if(group==='material'){
  const m=p.materials[id]??=materialPhysics();if(Object.hasOwn(m,key))m[key]=el.value;
 }
}
$('import').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 let contents;
 try{if(file.size>1000000)throw new RangeError();contents=await file.text();}
 catch(error){notify(error instanceof RangeError?'Файл больше 1 МБ. Выберите меньший JSON.':'Не удалось прочитать файл. Выберите его снова.');e.target.value='';return;}
 try{
  const next=Storage.importScene(contents,D);
  if(confirm('Открыть импортированную сцену? Текущий черновик можно будет вернуть.')&&replaceDraft(next))notify('Сцена импортирована');
 }catch(error){
  notify(error instanceof SyntaxError?'В файле ошибка JSON. Проверьте формат или экспортируйте сцену заново.':'JSON прочитан, но параметры сцены не подходят. Выберите JSON, экспортированный из FRAME.');
 }finally{e.target.value='';}
});
try{const response=await fetch(new URL('./data.json',import.meta.url));if(!response.ok)throw Error('Missing catalog');D=catalog(await response.json());validateCatalog(D);const loaded=Storage.load(D);s=loaded.state;entries=loaded.entries;previous=loaded.previous??null;comparison=Storage.loadComparison(D);textLang=!s.scene[0].trim()&&s.scene[1].trim()?1:0;const route=location.hash.slice(1);if(utilityPages.includes(route))page=route;render();if(loaded.error)notify(t('Сохранение не удалось прочитать. Открыта новая сцена.','Saved data could not be read. A new scene was opened.'));}catch(error){$('editor').textContent='Не удалось загрузить FRAME. Обновите страницу. / Unable to load FRAME. Reload the page.';console.error(error);}
