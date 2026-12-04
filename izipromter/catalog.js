// Preserve the original ordering solely for importing prototype states.
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const additions=[
 ['staging','art',1,'Постановочность','Staging',[['Наблюдение без постановки','Unstaged observation'],['Точная постановка','Precisely staged scene']]],
 ['stylization','art',1,'Способ изображения','Rendering',[['Фотореализм','Photorealism'],['Намеренная CGI-стилизация','Intentional CGI styling'],['Сюрреалистичная физика','Surreal physical behavior']]],
 ['sensor','camera',2,'Формат сенсора','Sensor format',[['Полный кадр','Full-frame sensor'],['Super 35','Super 35 sensor'],['Средний формат','Medium-format sensor']]],
 ['height','camera',2,'Высота камеры','Camera height',[['На уровне глаз','Camera at eye height'],['На уровне пояса','Camera at waist height'],['У земли','Camera just above ground']]],
 ['shutter','camera',2,'Выдержка','Shutter',[['Короткая выдержка: замороженное движение','Short exposure freezes motion'],['Длинная выдержка: след движения','Long exposure records motion trails']]],
 ['wb','light',2,'Баланс белого','White balance',[['Баланс белого 3200 K','White balance 3200 K'],['Баланс белого 5600 K','White balance 5600 K']]],
 ['rim','light',1,'Контровой свет','Rim light',[['Мягкий свет сзади','Soft rear rim light'],['Жёсткий свет сзади','Hard rear rim light']]],
 ['fillPower','light',2,'Заполнение теней','Fill strength',[['Слабое заполнение','Low-intensity fill'],['Сильное заполнение','High-intensity fill']]],
 ['background','light',1,'Яркость фона','Background luminance',[['Фон ярче объекта','Background brighter than subject'],['Фон темнее объекта','Background darker than subject']]],
 ['support','body',1,'Опора','Support',[['Ноги на земле','Feet supported by the ground'],['Тело в воздухе без опоры','Body floating without support'],['Тело опирается на сиденье','Body supported by a seat']]],
 ['load','body',1,'Нагрузка','Load',[['Тяжёлый предмет в руках','Holding a heavy object'],['Руки расслаблены без нагрузки','Relaxed hands without load']]],
 ['cloth','body',1,'Одежда','Clothing',[['Свободная ткань неподвижна','Loose fabric remains still'],['Ткань следует за движением','Fabric follows the movement']]],
 ['animalPose','body',0,'Поза животного','Animal pose',[['Естественная устойчивая стойка','Natural balanced stance'],['Прыжок с вытянутыми конечностями','Leaping with extended limbs']]],
 ['action','body',0,'Действие','Action',[['Стоит спокойно','Standing still'],['Идёт','Walking'],['Бежит','Running'],['Сидит','Sitting']]],
 ['wheels','body',1,'Колёса','Wheels',[['Неподвижные колёса','Stationary wheels'],['Колёса вращаются','Rotating wheels']]],
 ['ground','env',1,'Поверхность под объектом','Ground',[['Сухая поверхность','Dry ground'],['Снег на земле','Snow-covered ground'],['Вода на поверхности','Water-covered ground']]],
 ['waterSource','env',1,'Вода в сцене','Water source',[['Вода присутствует','Water is present'],['Воды нет','No water is present']]],
 ['lightObject','env',1,'Самосветящийся объект','Emissive object',[['Светящийся объект в кадре','Emissive object in frame'],['Нет светящихся объектов','No emissive objects']]],
 ['accent','color',1,'Цветовой акцент','Color accent',[['Красный','Red color accent'],['Синий','Blue color accent'],['Выборочный цвет в монохроме','Selective color in monochrome']]],
 ['speed','video',1,'Скорость','Speed',[['Равномерное движение','Constant movement speed'],['Плавное ускорение','Gradual acceleration'],['Плавное замедление','Gradual deceleration']]],
 ['secondaryMovement','video',2,'Дополнительное движение камеры','Secondary camera motion',[['Панорамирование','Pan during the same shot'],['Наезд камеры','Dolly-in during the same shot']]],
 ['continuity','video',1,'Непрерывность','Continuity',[['Сохранить одежду и внешность','Keep wardrobe and appearance consistent'],['Одежда меняется в кадре','Wardrobe changes during the shot']]],
 ['wardrobeChange','video',2,'Смена одежды','Wardrobe change',[['Одежда неизменна','Wardrobe remains unchanged'],['Смена одежды','Change wardrobe']]],
 ['actionCount','video',2,'Количество событий','Action count',[['Одно действие','One main action'],['Четыре последовательных действия','Four sequential actions']]],
 ['start','video',1,'Начало кадра','Opening',[['Герой неподвижен','Subject starts still'],['Движение уже началось','Movement is already underway']]],
 ['end','video',1,'Конец кадра','Ending',[['Герой останавливается','Subject comes to a stop'],['Движение продолжается','Movement continues beyond the shot']]],
 ['capture','art',0,'Манера съёмки','Capture aesthetic',[['Случайная фотография','Candid photography'],['Документальное наблюдение','Quiet documentary observation'],['Кадр художественного фильма','A feature-film still'],['Редакционная фотография','Editorial photography'],['Студийная предметная съёмка','Studio product photography'],['Любительский снимок','Amateur snapshot'],['Репортаж','Reportage'],['Уличная фотография','Street photography'],['Смартфон','Smartphone photography'],['Компактная цифровая камера','Compact digital photography']]],
 ['storyReality','art',1,'Правдоподобие сюжета','Narrative reality',[['Повседневность','Ordinary everyday life'],['Необычная, но возможная ситуация','Unusual but possible situation'],['Абсурд','Everyday absurdity'],['Сюрреализм','Surreal narrative'],['Фантастика','Fantastic premise'],['Намеренно невозможная ситуация','Deliberately impossible situation']]],
 ['visualReality','art',1,'Как выглядит кадр','Visual reality',[['Документальная достоверность','Documentary realism'],['Фотореализм','Photographic realism'],['Кинематографический реализм','Cinematic realism'],['Художественная фотография','Fine art photography'],['Стилизованный реализм','Stylized realism'],['CGI','CGI'],['3D-рендер','3D render'],['Иллюстрация','Illustration'],['Абстракция','Abstraction']]],
 ['processing','color',0,'Степень обработки','Processing',[['Почти без обработки','Almost untouched color and texture'],['Минимальная','Minimal processing'],['Естественная','Natural processing'],['Умеренная художественная','Moderate creative grading'],['Выраженная кинообработка','Strong cinematic grading'],['Сильная стилизация','Heavy stylization'],['Рекламный глянец','Glossy commercial finish']]],
 ['pose','body',0,'Поза','Position',[['Стоит','Standing posture'],['Сидит','Seated posture'],['Лежит на спине','Lying on the back'],['Лежит на животе','Lying face down'],['Лежит на боку','Lying on one side'],['Полулежит','Reclining'],['На коленях','Kneeling'],['На корточках','Crouching'],['Наклоняется','Leaning forward'],['Опирается','Leaning against a support'],['В воздухе','Suspended in the air']]],
 ['phase','body',1,'Момент действия','Action phase',[['Подготовка','Preparation before the action'],['Начало движения','Start of the movement'],['Активная фаза','Active phase'],['Пик','Peak of the action'],['Замедление','Deceleration'],['Завершение','End of the action'],['Последствия','Aftermath'],['Неподвижность','Stillness']]],
 ['fogDensity','env',1,'Плотность тумана','Fog density',[['Едва заметная','A trace of fog'],['Лёгкая','Light fog'],['Умеренная','Moderate fog'],['Густая','Thick fog'],['Очень густая','Nearly opaque fog']]],
 ['visibility','env',1,'Видимость фона','Background visibility',[['Фон полностью виден','Background fully visible'],['Фон частично скрыт','Partially obscured background'],['Фон постепенно исчезает','Background gradually disappears'],['Только силуэты','Only silhouettes in the distance'],['Фон почти не виден','Background almost hidden']]]
];
const newPresets=[
 ['Сюрреалистическая документалистика','Surreal Documentary','Surreal',{storyReality:3,visualReality:0,capture:1,processing:1,acting:0,palette:2}],
 ['Абсурдная повседневность','Absurd Everyday','Surreal',{storyReality:2,capture:1,processing:1,acting:3,mood:1}],
 ['Одиночество в тумане','Foggy Isolation','Atmospheric',{mood:9,comp:3,shot:5,quality:0,palette:2,visibility:2}],
 ['Случайная фотография','Accidental Photograph','Film',{capture:0,processing:0,comp:0,acting:0,staging:0}],
 ['Лиминальная реальность','Liminal Reality','Experimental',{mood:3,comp:3,palette:2,visualReality:1}],
 ['Затопленная реальность','Flooded Reality','Surreal',{visualReality:1,palette:2,processing:1,quality:0}],
 ['Портрет в свете экрана','Screen Light Portrait','Atmospheric',{shot:1,exposure:2,quality:2,palette:2,processing:1}],
 ['Приглушённая редакционная фотография','Muted Editorial','Fashion',{capture:3,palette:2,comp:0,processing:1,acting:3}],
 ['Городская меланхолия','Urban Melancholy','Environment',{mood:2,capture:7,palette:2,comp:3}],
 ['Необработанная цифровая фотография','Raw Digital','Film',{capture:9,film:8,processing:0,exposure:0}],
 ['Минимальный цветовой акцент','Minimal Color Accent','Product',{palette:7,processing:2,visualReality:1,comp:3}],
 ['Средовой портрет','Environmental Portrait','Documentary',{shot:5,dof:2,capture:1,comp:2,acting:3}]
];
const extraOptions={genre:[['Комедия','Comedy'],['Хоррор','Horror'],['Фэнтези','Fantasy'],['Приключения','Adventure cinema']],mood:[['Одиночество','Solitude'],['Уют','Cozy intimacy'],['Загадочность','Mystery'],['Эмоциональная отстранённость','Emotional detachment']],shot:[['Ковбойский план','Cowboy shot']],lens:[['18 мм','18mm lens'],['21 мм','21mm lens']],aperture:[['f/1.2','f/1.2'],['f/1.8','f/1.8'],['f/16','f/16']],material:[['Резина','Rubber']],space:[['Офис','Office'],['Подземное пространство','Underground space']],time:[['День','Daytime'],['Сумерки','Twilight']],weather:[['Облачно','Cloudy weather'],['Ливень','Heavy rain']],film:[['Kodak Vision3 50D','Kodak Vision3 50D inspired color response'],['Чёрно-белая плёнка','Black-and-white film rendering'],['Нейтральное цифровое фото','Neutral digital photography']],movement:[['Трак в сторону','Lateral truck'],['Подъём камеры','Crane up'],['Камера от первого лица','First-person camera']],optics:[['Мягкая портретная оптика','Soft portrait optics'],['Телефото','Telephoto optics']]};
const semantic={surface:{0:'reflections'},effects:{0:'grain',10:'grain',7:'skin',8:'reflections'},dof:{0:'shallow-dof',1:'shallow-dof'},exposure:{2:'deep-shadows'},quality:{2:'deep-shadows'}};
export function catalog(raw){
 const data=structuredClone(raw);
 data.presets.push(...newPresets.map(([ru,en,category,values],i)=>({id:'p'+(i+25),label:[ru,en],category,values,effects:[],tags:[category,ru,en]})));
 for(const [id,group,level,ru,en,options] of additions)data.fields.push({id,group,level,label:[ru,en],options});
 for(const f of data.fields){
  if(extraOptions[f.id])f.options.push(...extraOptions[f.id]);
  f.options=f.options.map((label,i)=>({id:`${f.id}-${slug(label[1])}`,label,prompt:[...label],description:[`${f.label[0]}: ${label[0].toLowerCase()}.`,`${f.label[1]}: ${label[1].toLowerCase()}.`],level:f.level,semanticTags:[semantic[f.id]?.[i]||`${f.id}:${i}`],attributes:{},visibility:{field:f.id},preview:f.group,recommendationTags:[]}));
 }
 data.effects=data.effects.map((label,i)=>({id:`effect-${slug(label[1])}`,label,prompt:[...label],semanticTags:[semantic.effects[i]||`effect:${i}`]}));
 data.presets=data.presets.map((p,i)=>({...p,category:p.category??(i<6?'Narrative':i<12?'Atmospheric':i===12?'Documentary':i<16?'Film':i<21?'Commercial':'Environment'),version:i<24?2:3,values:Object.fromEntries(Object.entries(p.values).map(([k,v])=>[k,data.fields.find(f=>f.id===k).options[v].id])),effects:p.effects.map(i=>data.effects[i].id)}));
 return data;
}
export function validateCatalog(d){
 const ids=new Set();for(const f of d.fields){if(ids.has(f.id))throw Error('Duplicate field');ids.add(f.id);const opts=new Set();for(const o of f.options){if(opts.has(o.id)||!o.label[0]||!o.label[1])throw Error('Invalid option');opts.add(o.id);}}
 for(const p of d.presets){for(const [k,v] of Object.entries(p.values))if(!d.fields.find(f=>f.id===k)?.options.some(o=>o.id===v))throw Error('Invalid preset reference');for(const e of p.effects)if(!d.effects.some(o=>o.id===e))throw Error('Invalid effect');}return true;
}
