import {positionKey} from './framing.js';

// These advisories never rewrite a scene. A fix is applied only on request.
export function contextChecks(s,g){
 const v=g.values,e=g.extra,signals=new Set(e.confirmed),layout=g.frame;
 const is=(field,...options)=>options.some(option=>v[field]===field+'-'+option);
 const phase=(...values)=>is('phase',...values);
 const moving=signals.has('run')||signals.has('walk')||signals.has('swim')||signals.has('jump')||is('action','running','walking');
 const airborne=is('pose','suspended-in-the-air')||signals.has('fall')||signals.has('jump')&&phase('peak-of-the-action');
 const contact=g.physics.contact.filter(c=>['partial','half','deep','full'].includes(c.degree));
 const person=g.entities.some(x=>x.type==='person'||x.type==='group');
 const practical=g.entities.filter(x=>x.type==='light'&&x.properties.role==='key'&&x.properties.area==='frame');
 const rows=[
  ['overlapping-space','warning',layout.space==='above'&&layout.amount==='dominant'&&layout.objects.some(p=>!p.unnamed&&positionKey(p).startsWith('t')),'И объект, и пустое место заданы вверху. Проверьте, помещаются ли они вместе.','A subject and most of the negative space are both at the top. Check that they fit.'],
  ['held-posture','conflict',moving&&phase('stillness')&&!is('shutter','short-exposure-freezes-motion'),'Выбраны движение и фаза покоя. Для фотографии можно выбрать короткую выдержку, если нужен застывший момент.','Movement and a still phase are both selected. For a photo, choose a fast shutter if you want to freeze the action.'],
  ['grounded-airborne','conflict',airborne&&is('support','feet-supported-by-the-ground'),'Для этой фазы тело уже в воздухе. Уберите опору на землю или выберите отталкивание либо приземление.','The subject is airborne in this phase. Remove ground support or choose a takeoff or landing phase.'],
  ['sitting-standing','conflict',is('action','standing-still')&&is('pose','seated-posture'),'Выбраны стойка и сидячая поза. Оставьте одну позу для этого момента.','Standing and sitting are both selected. Use one posture for this moment.'],
  ['water-footing','warning',signals.has('swim')&&is('support','feet-supported-by-the-ground'),'Опора ногами при плавании возможна у дна или в момент отталкивания. Уточните, что происходит в кадре.','Grounded feet while swimming imply a shallow bottom or a push-off. Specify the moment.'],
  ['water-direct-dry','conflict',g.media.water&&is('waterSource','no-water-is-present'),'Отмечена вода в сцене, но в настройках источника воды сказано, что её нет.','Water is present in the scene but the water source setting explicitly says there is none.'],
  ['submerged-ground','warning',contact.some(c=>c.degree==='full'&&c.from.startsWith('subject-human'))&&is('support','feet-supported-by-the-ground'),'При полном погружении уточните, стоит ли герой на дне.','With full submersion, clarify whether the person stands on the bottom.'],
  ['snowmelt-no-snow','warning',is('reaction','snow-melting-on-warm-skin')&&!signals.has('snow')&&!is('weather','heavy-snowfall','blizzard')&&!is('ground','snow-covered-ground'),'Для таяния снежинок на коже укажите, откуда взялся снег.','Specify where the snow comes from before describing it melting on skin.'],
  ['covered-hair','conflict',is('reaction','hair-and-fabric-reacting-consistently-to-wind')&&person&&g.physics.nodes.filter(x=>['person','group'].includes(x.type)).every(x=>g.physics.actors[x.id]?.hairCover==='covered'),'Волосы закрыты. Если ветер нужен, опишите, как он действует на ткань.','The hair is covered. Describe how wind affects fabric instead.'],
  ['rain-dry','conflict',signals.has('rain')&&!is('weather','rainfall','heavy-rain')&&is('details','completely-dry-exposed-surfaces'),'В сцене подтверждён дождь, но открытые поверхности заданы сухими. Уточните, что защищено от дождя.','Rain is confirmed but exposed surfaces are set to dry. Specify what is sheltered.'],
  ['overcast-key','warning',is('weather','overcast-weather')&&is('source','direct-sunlight'),'Прямое солнце и сплошная облачность могут сочетаться при просвете в облаках. Уточните, есть ли он.','Direct sun under an overcast sky needs a break in the clouds. Specify it if intentional.'],
  ['interior-sky','warning',signals.has('subway')&&is('source','overcast-skylight','direct-sunlight'),'Уточните, как дневной свет попадает в метро: через вход, окно или открытый участок.','Explain how daylight reaches the subway: an entrance, a window, or an exposed section.'],
  ['fog-bokeh','warning',g.media.fog&&is('dof','extremely-shallow-depth-of-field')&&is('visibility','background-fully-visible'),'Туман снижает контраст, а малая глубина резкости размывает фон. Если фон важен, проверьте обе настройки.','Fog lowers contrast, while shallow focus blurs the background. Adjust both if the background must be readable.'],
  ['macro-wideshot','recommendation',s.subjects.includes('macro')&&is('shot','wide-shot','extreme-wide-shot'),'Для мелкой фактуры попробуйте макроплан. Общий план оставьте, если важнее окружение.','Try a macro shot for fine texture. Keep the wide shot if the setting matters more.',{field:'shot',value:'shot-macro-detail-shot'}],
  ['near-eye-at-distance','recommendation',person&&is('focus','focus-on-the-nearest-eye')&&is('shot','extreme-wide-shot'),'На дальнем плане глаза могут быть неразличимы. Можно перенести фокус на фигуру целиком.','Eyes may not read in an extreme wide shot. Consider focusing on the whole figure.',{field:'focus',value:'focus-focus-on-the-main-subject'}],
  ['screen-global-key','conflict',is('source','screen-light')&&is('shot','wide-shot','extreme-wide-shot')&&is('quality','high-key-lighting'),'На общем плане экран обычно не обеспечивает яркий свет на весь кадр. Добавьте отдельный источник для окружения.','A screen is unlikely to light a whole high-key wide shot. Add a separate source for the space.'],
  ['competing-keys','warning',practical.length>1,'Два источника заданы основными на весь кадр. Уточните, какой сильнее, или разделите их по зонам.','Two whole-frame lights are marked as key. Set their relative strength or split their coverage.'],
  ['frame-only-props','context',e.freedom===3&&s.scene.every(x=>!x.trim()),'Опишите, что снимаете. Без этого случайные предметы и детали не будут добавляться.','Describe what you are shooting. Random props and details will not be added without scene context.'],
  ['flooded-dry','warning',g.media.water&&is('ground','dry-ground')&&signals.has('road'),'В сцене есть вода и сухая дорога. Уточните, где проходит граница воды.','The scene includes water and a dry road. Specify where the waterline falls.'],
  ['minimal-effects','recommendation',is('processing','almost-untouched-color-and-texture','minimal-processing')&&s.effects.length+s.presetEffects.filter(x=>!s.effects.includes(x)).length>3,'Несколько эффектов могут перебить естественную фактуру. Оставьте те, которые заметно меняют кадр.','Several effects may hide the natural texture. Keep the ones that visibly improve the shot.']
 ];
 return rows.flatMap(([id,severity,applies,ru,en,fix])=>applies?[{id:'context-'+id,severity,message:[ru,en],fix}]:[]);
}
