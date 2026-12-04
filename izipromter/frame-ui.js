import {amounts,coordinates,depths,flows,flowSources,horizons,placements,scales,spaces} from './framing.js';

const paths={
 horizontal:'M0 50H100',vertical:'M50 0V100',downleft:'M100 0L0 100',downright:'M0 0L100 100',
 radial:'M50 0V100M0 50H100M10 10L90 90M90 10L10 90',triangle:'M50 12L90 85H10Z',
 curve:'M12 88C12 54 88 64 88 18',vanishing:'M0 100L50 35L100 100M12 78H88'
};
const markerWidths={tiny:5,small:9,medium:14,large:22,dominant:32,fills:48};
const positioned=p=>Boolean(p.placement||p.scale||p.relative||p.depth);
export function frameBoard(frame,{esc,active='',editable=false}){
 const [w,h]=frame.ratio.split(':').map(Number),ratio=Math.max(.4,Math.min(3.2,w/h));
 const horizon=({high:33.33,middle:50,low:66.66})[frame.horizon];
 const shade=({slight:21,moderate:30,strong:42,dominant:54})[frame.amount||'moderate'];
 const grid=frame.grid!==false;
 const bands=frame.space?`<span aria-hidden="true" class="frame-space" data-side="${frame.space}" style="--space:${shade}%"></span>`:'';
 const line=paths[frame.flow];
 const marks=frame.objects.filter(positioned).map(p=>{
  const [x,y]=coordinates(p),cls='frame-marker',label=`${p.index}. ${p.name[0]||p.name[1]}`;
  const style=`--x:${x}%;--y:${y}%;--dot:${p.relative??(markerWidths[p.scale]||12)}%`;
  if(editable)return `<button type="button" class="${cls}" data-frame-drag="${p.id}" data-action="frameTarget:${p.id}" aria-label="${esc(label)}" aria-pressed="${p.id===active}" title="${esc(label)}" style="${style}">${p.index}</button>`;
  return `<span class="${cls}" style="${style}" title="${esc(label)}">${p.index}</span>`;
 }).join('');
 return `<div class="frame-map" data-grid="${grid}" style="--frame-ratio:${ratio};--frame-height-fit:${(ratio*100).toFixed(4)}%;" ${editable?'data-frame-editable role="group" aria-label="Сетка кадра"':'aria-hidden="true"'}>
  ${bands}<svg class="frame-guides" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
   ${grid?'<path class="frame-thirds" d="M33.33 0V100M66.67 0V100M0 33.33H100M0 66.67H100"/>':''}
   ${line?`<path class="frame-flow" d="${line}"/>`:''}
   ${horizon?`<path class="frame-horizon" d="M0 ${horizon}H100"/>`:''}
  </svg>
  ${editable?`<div class="frame-cells">${Object.entries(placements).map(([v,[ru]])=>`<button type="button" data-action="placement:${v}" title="${ru}" aria-label="${ru}" aria-pressed="${frame.objects.find(p=>p.id===active)?.placement===v}"></button>`).join('')}</div>`:''}${marks}</div>`;
}
export function frameEditor(frame,active,{esc,select,button,ico,open}){
 const p=frame.objects.find(x=>x.id===active)??frame.objects[0],listed=frame.objects.length>1;
 const custom=frame.extras.find(x=>x.id===p.id);
 const choice=(id,label,map,value,empty='Не указывать')=>`<div class="field">${select(id,label,[['',empty],...Object.entries(map).map(([v,l])=>[v,l[0]])],value)}</div>`;
 const [x,y]=coordinates(p);
 const slider=(k,label,v,min,max)=>`<div class="field frame-slider"><label for="dir-frame-${k}">${label}</label><span id="frame-value-${k}" aria-hidden="true">${v}%</span><input id="dir-frame-${k}" data-field="dir-frame-${k}" type="range" min="${min}" max="${max}" step="1" value="${v}"></div>`;
 return `<details class="director-panel" data-section="layout" ${open.layout?'open':''}><summary>Схема кадра${ico('chevron-down')}</summary><div class="director-body">
 ${listed?`<div class="field">${select('dir-frame-target','Объект в схеме',frame.objects.map(z=>[z.id,`${z.index}. ${z.name[0]||z.name[1]}`]),p.id)}</div>`:''}
 ${custom?`<div class="frame-names"><div class="field"><label for="frame-name-ru">Название на русском</label><input id="frame-name-ru" data-frame-name="0" placeholder="Например, чашка" maxlength="100" value="${esc(custom.name[0])}"></div><div class="field"><label for="frame-name-en">Название на английском</label><input id="frame-name-en" data-frame-name="1" placeholder="For example, the cup" maxlength="100" value="${esc(custom.name[1])}"></div></div>`:''}
 <div class="frame-editor"><div class="frame-visual">${frameBoard(frame,{esc,active:p.id,editable:true})}<label class="check frame-grid-toggle"><input data-field="dir-frame-grid" type="checkbox" ${frame.grid!==false?'checked':''}>Сетка третей</label></div><div class="frame-settings">
 ${choice('dir-frame-position','Положение',{...placements,free:['Свободное']},p.placement)}
 ${p.placement==='free'?`<div class="frame-names">${slider('x','Слева направо',x,5,95)}${slider('y','Сверху вниз',y,5,95)}</div>`:''}
 ${choice('dir-layout-scale','Размер объекта',scales,p.scale)}
 ${choice('dir-frame-depth','Глубина',depths,p.depth)}
 <details data-section="frame-size" ${open['frame-size']?'open':''}><summary>Ширина объекта${ico('chevron-down')}</summary>${slider('relative','Доля ширины кадра',p.relative??Math.max(15,markerWidths[p.scale]||15),15,100)}
 ${p.relative?button('Сбросить ширину','frameResetWidth','rotate-ccw','quiet'):''}</details>
 </div></div>
 <div class="row frame-actions">${frame.extras.length<8?button('Добавить объект','frameAdd','plus','quiet'):''}${custom?button('Убрать объект','frameRemove:'+p.id,'x','quiet'):''}${button('Сравнить кадры','frameCompare','columns-2','quiet')}</div>
 <details class="director-light" data-section="frame-balance" ${open['frame-balance']?'open':''}><summary>Баланс кадра${ico('chevron-down')}</summary><div class="grid">
 ${choice('dir-layout-space','Свободное место',spaces,frame.space)}
 ${choice('dir-layout-amount','Сколько места',amounts,frame.amount)}
 ${choice('dir-layout-flow','Линия композиции',flows,frame.flow)}
 ${frame.flow?choice('dir-layout-flowSource','Что ведёт взгляд',flowSources,frame.flowSource):''}
 ${choice('dir-layout-horizon','Линия горизонта',horizons,frame.horizon)}
 </div></details>
 </div></details>`;
}
