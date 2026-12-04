import {amounts,composeFrame,coordinates,depths,flows,flowSources,horizons,placements,scales,spaces} from './framing.js';
import {frameBoard} from './frame-ui.js';

const label=(map,value)=>map[value]?.[0]??'';
const shown=p=>Boolean(p&&!p.unnamed&&(p.placement||p.depth||p.scale||p.relative));
const targetText=p=>{
 if(!shown(p))return 'Не задано';
 const pos=p.placement==='free'?'X '+coordinates(p)[0]+'%, Y '+coordinates(p)[1]+'%':label(placements,p.placement);
 return [pos,label(depths,p.depth),p.relative?p.relative+'% ширины':label(scales,p.scale)].filter(Boolean).join(' · ');
};
export function frameDifferences(a,b){
 if(!a||!b)return [];
 const fields=[
  ['Формат',a.ratio,b.ratio],['Горизонт',label(horizons,a.horizon),label(horizons,b.horizon)],
  ['Свободное место',[label(spaces,a.space),a.space&&label(amounts,a.amount)].filter(Boolean).join(' · '),[label(spaces,b.space),b.space&&label(amounts,b.amount)].filter(Boolean).join(' · ')],
  ['Направляющая',[label(flows,a.flow),a.flow&&label(flowSources,a.flowSource)].filter(Boolean).join(' · '),[label(flows,b.flow),b.flow&&label(flowSources,b.flowSource)].filter(Boolean).join(' · ')]
 ];
 const byId=new Map(a.objects.map(p=>[p.id,[p,null]]));
 for(const p of b.objects){const pair=byId.get(p.id)??[null,null];pair[1]=p;byId.set(p.id,pair);}
 for(const [x,y] of byId.values()){
  if(!shown(x)&&!shown(y))continue;
  const left=x?.name[0]||x?.name[1],right=y?.name[0]||y?.name[1],renamed=left&&right&&left!==right;
  fields.push([renamed?'Переименованный объект':left||right,renamed?left+': '+targetText(x):targetText(x),renamed?right+': '+targetText(y):targetText(y)]);
 }
 return fields.filter(([,a,b])=>a!==b);
}
export function comparisonUI(states,{esc,segmented,button,build,lang,screen,savedB}){
 const versions=states.map(state=>state?{state,frame:composeFrame(state),text:build(state,lang)}:null);
 const [a,b]=versions.map(v=>v?.frame);
 const changes=frameDifferences(a,b);
 return `<div class="comparison">
 <div class="comparison-frames">${versions.map((v,i)=>{
  const k=i?'B':'A',saved=i?savedB:Boolean(v);
  return `<section class="comparison-version"><h2>Вариант ${k}</h2><p class="comparison-meta">${v?esc(v.frame.ratio+' · '+(saved?'Сохранён':'Черновик')):'Не сохранён'}</p>
   <div class="comparison-stage">${v?frameBoard(v.frame,{esc}):'<span class="muted">Нет кадра</span>'}</div>
   ${v?.frame.objects.some(shown)?`<ul class="frame-legend">${v.frame.objects.filter(shown).map(p=>`<li><b>${p.index}</b><span>${esc(p.name[0]||p.name[1])}</span></li>`).join('')}</ul>`:''}
   <div class="comparison-actions">${button(saved?'Перезаписать '+k:'Сохранить '+k,'compareCapture:'+k,'camera','quiet')}${saved?button(i?'Показать черновик':'Убрать A','compareClear:'+k,i?'undo-2':'trash-2','quiet'):''}</div>
   ${saved?button('Открыть в редакторе','compareRestore:'+k,'arrow-up-right','quiet'):''}
  </section>`;
 }).join('')}</div>
 ${a&&b?`<section class="comparison-difference"><h2>Что изменилось в кадре</h2>${changes.length?`<dl>${changes.map(([key,x,y])=>`<div class="comparison-delta"><dt>${esc(key)}</dt><dd><span aria-label="Вариант A">${esc(x||'Не задано')}</span><span aria-label="Вариант B">${esc(y||'Не задано')}</span></dd></div>`).join('')}</dl>`:'<p class="muted">Настройки композиции совпадают.</p>'}</section>`:''}
 <section class="comparison-results" data-compare-screen="${screen}">
 <div class="surface-heading"><h2>Промпты</h2>${segmented('compareLang',[[0,'RU'],[1,'EN']],lang)}</div>
 <div class="comparison-mobile-tabs">${segmented('compareView',[['A','Вариант A'],['B','Вариант B']],screen)}</div>
 <div class="comparison-prompts">${versions.map((v,i)=>{const k=i?'B':'A';return `<article data-compare-prompt="${k}"><div class="row spread"><h3>Вариант ${k}</h3>${v?button('Скопировать','compareCopy:'+k,'copy','quiet'):''}</div><p class="prompt-text">${v?esc(v.text):'Нет промпта'}</p></article>`;}).join('')}</div></section>
 <section class="comparison-guide" aria-labelledby="comparison-guide-title">
  <div class="comparison-guide-intro">
   <h2 id="comparison-guide-title">Как сравнить версии</h2>
   <p>Здесь сравниваются настройки композиции и тексты промптов, а не сгенерированные изображения.</p>
  </div>
  <ol class="comparison-guide-steps">
   <li><strong>Сохраните исходный кадр</strong><p>Нажмите «Сохранить A», чтобы зафиксировать текущие настройки.</p></li>
   <li><strong>Измените кадр в редакторе</strong><p>Например, передвиньте объект или выберите другой формат. Вариант B покажет текущий черновик. Сохраните B, чтобы зафиксировать и эту версию.</p></li>
   <li><strong>Посмотрите разницу</strong><p>В блоке «Что изменилось в кадре» видны отличия в композиции. В блоке «Промпты» можно прочитать и скопировать текст каждой версии.</p></li>
  </ol>
 </section>
 </div>`;
}
