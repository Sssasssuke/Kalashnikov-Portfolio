export const mtsPresets=[
 {id:'lifestyle',title:'Гаджет в жизни',note:'Живой жест, тёплый боковой свет и прохладная тень.',subjects:['human','object'],space:'left',
  values:{capture:'candid-photography',shot:'medium-shot',angle:'low-angle-perspective',lens:'35mm-lens',source:'direct-sunlight',direction:'camera-left',palette:'cool-shadows-and-warm-practical-highlights'},
  scene:['Двое друзей у светлого фасада смеются над фотографией на смартфоне. Телефон хорошо виден, но его не выставляют напоказ. Одна красная деталь в одежде.','Two friends laugh at a photo on a smartphone by a pale facade. The phone is visible but not presented to camera. One red detail in the clothing.']},
 {id:'packshot',title:'Девайс крупно',note:'Крупный товар, чистый контур, мягкие блики.',subjects:['object'],space:'left',angle:'three-quarter',
  values:{capture:'studio-product-photography',shot:'close-up',lens:'85mm-lens',source:'studio-light',quality:'soft-diffused-light',direction:'camera-left',focus:'focus-on-the-main-subject'},
  scene:['Смартфон на светло-серой матовой поверхности. На ребре корпуса холодный голубой блик, в глубине одна красная форма.','A smartphone on a matte light-gray surface. A cool blue highlight on its edge and one red shape in the background.']},
 {id:'macro',title:'Макро детали',note:'Фокус на одной детали: корпусе, камере или ремешке.',subjects:['macro','object'],
  values:{shot:'macro-detail-shot',lens:'100mm-lens',optics:'macro-optics',focus:'focus-on-the-main-subject',quality:'soft-diffused-light',direction:'camera-left',surface:'natural-surface-roughness'},
  scene:['Крупная деталь корпуса и кольца камеры смартфона. Боковой свет показывает фактуру металла.','A macro view of a smartphone body and camera ring. Side light reveals the metal texture.']},
 {id:'bundle',title:'Комплект',note:'Главный товар на переднем плане, второй остаётся читаемым.',subjects:['object'],space:'left',
  values:{capture:'studio-product-photography',lens:'65mm-lens',dof:'moderate-depth-of-field',comp:'layered-foreground-midground-and-background',quality:'soft-diffused-light'},
  scene:['Смартфон на переднем плане, справа за ним кейс наушников. Товары не перекрывают друг друга.','A smartphone in the foreground with an earbud case behind it to the right. Neither product obscures the other.']},
 {id:'backdrop',title:'Только окружение',note:'Пустая площадка для вставки официального пакшота.',subjects:[],space:'left',output:'backdrop',
  values:{quality:'soft-diffused-light',direction:'from-above',palette:'muted-color-palette',contrast:'soft-tonal-transitions'},
  scene:['Светло-серая матовая плоскость. На заднем плане полупрозрачное холодно-голубое стекло и небольшая красная форма.','A matte light-gray surface. Translucent cool-blue glass and a small red shape in the background.']},
 {id:'service',title:'Сервис без девайса',note:'Звуковая волна, стекло и металл вместо вымышленного экрана.',subjects:['object'],space:'left',
  values:{genre:'premium-brand-film',quality:'soft-diffused-light',processing:'glossy-commercial-finish',surface:'physically-plausible-reflections'},
  scene:['Звуковая волна из полупрозрачного синего стекла над матовым металлом. Один красный акцент. Без смартфонов, текста и интерфейсов.','A sound wave in translucent blue glass above matte metal. One red accent. No phones, text or UI.']}
];

export const mtsChoices={
 output:[['frame','Весь кадр'],['backdrop','Только окружение']],
 space:[['','Не задавать'],['left','Слева'],['right','Справа'],['top','Сверху']],
 angle:[['','Как в настройках кадра'],['three-quarter','Три четверти'],['front','Спереди'],['side','Сбоку'],['top','Сверху']]
};
export const defaultMts=(preset)=>({preset:preset?.id??'',output:preset?.output??'frame',space:preset?.space??'',angle:preset?.angle??'',background:preset?.output==='backdrop'?preset.scene[0]:''});
export function normalizeMts(input){
 const settings=defaultMts(mtsPresets.find(p=>p.id===input?.preset));
 for(const [key,items] of Object.entries(mtsChoices))if(items.some(([value])=>value===input?.[key]))settings[key]=input[key];
 if(typeof input?.background==='string')settings.background=input.background.slice(0,2000);
 return settings;
}
export function compileMtsPreset(preset,d){
 const values=Object.fromEntries(Object.entries(preset.values).map(([field,option])=>{
  const id=field+'-'+option;
  if(!d.fields.find(f=>f.id===field)?.options.some(o=>o.id===id))throw Error('Unknown MTS preset option: '+id);
  return [field,id];
 }));
 return {id:'mts-'+preset.id,values,effects:[]};
}

const spaceCopy={
 left:['Оставить левую треть свободной под заголовок; сместить главное вправо.','Leave the left third clear for copy and place the main point of interest on the right.'],
 right:['Оставить правую треть свободной под заголовок; сместить главное влево.','Leave the right third clear for copy and place the main point of interest on the left.'],
 top:['Оставить верхнюю треть свободной под заголовок; сместить главное ниже.','Leave the upper third clear for copy and place the main point of interest lower in the frame.']
};
const angleCopy={
 'three-quarter':['Показать товар в ракурсе три четверти: видны основная сторона и боковое ребро.','Show the product in a three-quarter view, with the main face and one side visible.'],
 front:['Показать товар прямо спереди.','Show the product straight from the front.'],
 side:['Показать товар строго сбоку.','Show the product from the side.'],
 top:['Показать товар строго сверху.','Show the product directly from above.']
};
export function mtsBrief(s,n){
 const m=s.mts;if(!m)return null;
 const backdrop=m.output==='backdrop';
 const angle=!backdrop&&angleCopy[m.angle]?.[n];
 const instructions=[backdrop?[
  'Сгенерировать только фон и опорную поверхность. Оставить свободное место для последующей вставки официального пакшота. Без товара, человека, подставки под товар и тени от отсутствующего предмета.',
  'Generate only the background and support surface. Leave an empty area for compositing the official packshot later. No product, person, pedestal or shadow from an absent object.'
 ][n]:'',spaceCopy[m.space]?.[n],angle,
  !backdrop&&['packshot','macro','bundle'].includes(m.preset)?[
   'Если приложен референс товара, сохранить пропорции, цвет, блок камер и расположение кнопок. Не дорисовывать детали корпуса.',
   'If a product reference is supplied, preserve its proportions, color, camera array and button placement. Do not invent hardware details.'
  ][n]:'',
  ['Не добавлять текст, цену, логотип или интерфейс.','Do not add text, prices, logos or UI.'][n]
 ].filter(Boolean);
 const sample=mtsPresets.find(p=>p.id==='backdrop').scene;
 const background=m.background.trim()===sample[0]?sample[n]:m.background.trim();
 return {backdrop,angle:Boolean(angle),background,instructions};
}
