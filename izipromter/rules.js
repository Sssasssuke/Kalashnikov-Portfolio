export function matches(c,values){
 if(c.all)return c.all.every(x=>matches(x,values));if(c.any)return c.any.some(x=>matches(x,values));if(c.not)return !matches(c.not,values);
 const v=values[c.field];switch(c.op){case 'equals':return v===c.value;case 'notEquals':return v!==undefined&&v!==c.value;case 'exists':return v!==undefined;case 'includes':return Array.isArray(v)&&v.includes(c.value);case 'greaterThan':return Number(v)>c.value;case 'lessThan':return Number(v)<c.value;case 'inRange':return Number(v)>=c.value[0]&&Number(v)<=c.value[1];default:return false;}
}
export function createRules(d){
 const eq=(field,index)=>({field,op:'equals',value:d.fields.find(f=>f.id===field).options[index].id});
 const exists=field=>({field,op:'exists'}),not=c=>({not:c}),all=(...v)=>({all:v}),any=(...v)=>({any:v});
 const raw=(field,value)=>({field,op:'equals',value});const fx=i=>({field:'effects',op:'includes',value:d.effects[i].id});
 const human=raw('human',true),wet=any(eq('weather',3),eq('weather',9));
 const rows=[
 [all(any(eq('aperture',0),eq('aperture',1),eq('aperture',7)),eq('dof',3)), 'Открытая диафрагма и глубокий фокус: проверьте дистанцию и сенсор.','Wide aperture and deep focus: check subject distance and sensor size.',['aperture',5]],
 [all(eq('shot',7),exists('optics'),not(eq('optics',3))),'Для макро нужна подходящая минимальная дистанция фокусировки.','Macro requires a suitable minimum focusing distance.',['optics',3]],
 [all(eq('comp',2),any(eq('dof',0),eq('dof',1))),'Малая ГРИП не сохранит все разнесённые планы резкими.','Shallow depth of field will not keep separated planes sharp.',['dof',3]],
 [all(human,eq('lens',0),eq('distance',0)),'Сверхширокий портрет вблизи заметно меняет пропорции лица.','A close ultra-wide portrait exaggerates facial perspective.',null],
 [all(eq('time',5),eq('source',3)),'Ночь и прямое солнце: уточните, откуда идёт свет.','Night and direct sunlight: clarify the light source.',['source',1]],
 [all(eq('exposure',4),eq('background',1)),'Для силуэта фон обычно должен быть ярче объекта.','A silhouette usually needs a brighter background.',['background',0]],
 [all(eq('fill',5),eq('fillPower',1)),'Негативное заполнение и сильный fill могут нейтрализовать друг друга.','Negative fill and strong fill may cancel each other out.',null],
 [all(exists('direction'),not(exists('source'))),'Задайте источник, чтобы направление света имело контекст.','Choose a source to give light direction context.',null],
 [all(eq('source',4),any(eq('temp',2),eq('temp',3))),'Холодная температура нехарактерна для свечи без цветовой стилизации.','A cool candle source requires intentional color styling.',['temp',0]],
 [all(eq('source',3),eq('temp',0),eq('time',1)),'Тёплый полуденный солнечный свет требует объяснения фильтром или средой.','Warm midday sunlight needs a filter or environmental motivation.',null],
 [all(eq('weather',5),eq('reaction',8)),'Ветер и неподвижные волосы: уточните, защищены ли волосы.','Wind and still hair: consider shelter.',['reaction',0]],
 [all(eq('weather',5),eq('cloth',0)),'На открытом ветру свободная ткань не останется неподвижной.','Exposed loose fabric will respond to wind.',['cloth',1]],
 [all(wet,eq('details',5)),'Дождь и сухие открытые поверхности противоречат друг другу.','Rain and dry exposed surfaces conflict.',['details',4]],
 [all(eq('vehicle',0),eq('wheels',1)),'Неподвижный автомобиль с вращающимися колёсами требует отдельного объяснения.','Stationary vehicle with rotating wheels needs an explanation.',['wheels',0]],
 [all(eq('load',0),eq('body',6)),'Для тяжёлого предмета уточните положение рук и реакцию тела на вес.','For a heavy object, specify grip and load response.',['body',4]],
 [all(eq('stylization',0),eq('support',1)),'Парение без опоры не соответствует выбранному реализму.','Unsupported floating conflicts with realism.',['support',0]],
 [all(eq('reaction',2),eq('ground',0)),'Следы в снегу требуют снега на поверхности.','Snow displacement requires snow on the ground.',['ground',1]],
 [all(eq('reaction',3),eq('waterSource',1)),'Для брызг нужен источник воды.','Splashes need a water source.',['waterSource',0]],
 [all(eq('surface',3),any(eq('material',0),eq('material',3),eq('material',4)),not(exists('load'))),'Деформация жёсткого материала требует нагрузки или намеренной стилизации.','Deforming a rigid material needs load or intentional styling.',null],
 [all(eq('body',5),eq('support',1)),'Сидячая поза с опорой и парение описывают разные состояния.','Supported sitting and floating describe different states.',['support',2]],
 [all(eq('action',0),eq('body',2)),'Неподвижность и середина шага описывают разные фазы.','Standing still and mid-stride are different phases.',['action',1]],
 [all(eq('palette',5),any(eq('accent',0),eq('accent',1))),'Для цвета в чёрно-белом кадре выберите приём selective color.','Use selective color for an accent in monochrome.',['accent',2]],
 [all(eq('genre',2),{field:'effectCount',op:'greaterThan',value:4}),'Много эффектов может отвлечь от документального характера сцены.','Many effects may distract from documentary intent.',null],
 [all(eq('palette',0),eq('stylization',1)),'Нейтральный цвет допустим в CGI: уточните степень стилизации.','Neutral color is valid in CGI: clarify the intended styling.',null],
 [all(raw('antiCgi',true),eq('stylization',1)),'Ограничение CGI противоречит выбранной CGI-стилизации.','The CGI restriction conflicts with intentional CGI.',{restriction:'cgi'}],
 [all(raw('antiGlow',true),eq('lightObject',0)),'Не запрещайте свечение, если светящийся объект — часть сцены.','Do not ban glow when an emissive object is intentional.',{restriction:'glow'}],
 [all(eq('movement',0),exists('secondaryMovement')),'Статичная камера и дополнительное движение требуют разных фаз.','Locked camera and secondary motion require separate phases.',null],
 [all(eq('movement',5),eq('secondaryMovement',1)),'Наезд и отъезд одновременно: разделите движение по времени.','Dolly-in and dolly-out at once need separate phases.',null],
 [all(raw('mode','video'),{field:'duration',op:'lessThan',value:5},eq('actionCount',1)),'Четыре события трудно уместить в короткий клип.','Four events may not fit a short clip.',['actionCount',0]],
 [all(eq('continuity',0),eq('wardrobeChange',1)),'Смена одежды конфликтует с сохранением костюма в одном кадре.','Wardrobe change conflicts with wardrobe continuity.',['wardrobeChange',0]],
 [all(eq('acting',0),eq('gaze',4)),'Прямой взгляд в камеру может противоречить незаметной съёмке.','Direct camera gaze may conflict with an unnoticed camera.',null],
 [all(eq('exposure',4),eq('direction',5)),'Фронтальный свет может ослабить силуэт.','Front light may weaken a silhouette.',['direction',2]],
 [all(eq('body',6),eq('reaction',1)),'Инерция ткани требует предшествующего движения или ветра.','Fabric inertia needs preceding motion or wind.',null],
 [all(eq('surface',1),any(eq('material',1),eq('material',2),eq('material',3))),'Преломление сквозь непрозрачный материал неуместно без стилизации.','Transmission refraction is unsuitable for opaque material.',null],
 [all(fx(0),fx(10)),'Выбраны два уровня зерна. В промпте останется первый.','Two grain strengths selected; only the first will render.',null],
 [all(eq('shutter',0),fx(3)),'Короткая выдержка замораживает движение, а не создаёт длинный шлейф.','A short exposure freezes motion rather than producing long trails.',null],
 [all(eq('quality',5),eq('exposure',2)),'High-key и глубокие тени: уточните, что относится к объекту, а что к фону.','High-key and deep shadows need subject/background clarification.',null],
 [all(eq('quality',2),eq('exposure',3)),'Low-key свет и высокая экспозиция требуют раздельного описания.','Low-key light and high-key exposure need separate motivation.',null],
 [all(eq('shot',7),eq('distance',2)),'Для макро с большой дистанции проверьте увеличение и рабочую дистанцию объектива.','Distant macro needs a suitable magnification and working distance.',null],
 [all(eq('weather',6),eq('reaction',0)),'Штиль и реакция на ветер: нужен другой источник воздушного потока.','Calm weather with wind effects needs another airflow source.',null],
 [all(eq('vehicle',2),eq('ground',0)),'Выброс снега колёсами требует снега под автомобилем.','Wheels displacing snow need snow under the vehicle.',['ground',1]],
 [all(eq('time',1),eq('source',11)),'Лунный свет обычно не служит основным источником в полдень.','Moonlight is not normally a midday key light.',null],
 [all(eq('scheme',6),eq('direction',5)),'Силуэтная схема и фронтальный источник требуют уточнения мощности.','Silhouette lighting with a front source needs a power balance.',null],
 [all(eq('action',3),eq('body',2)),'Сидящий герой и шаг требуют разных фаз движения.','Sitting and mid-stride require separate action phases.',null]
 ];
 return rows.map(([condition,ru,en,fix],i)=>({id:`rule-${String(i+1).padStart(2,'0')}`,condition,message:[ru,en],severity:'warning',fix:Array.isArray(fix)?{field:fix[0],value:d.fields.find(f=>f.id===fix[0]).options[fix[1]].id}:fix}));
}
