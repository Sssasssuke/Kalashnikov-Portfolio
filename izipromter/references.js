import {initial,migrate} from './engine.js';
import {newAccent,newLight} from './look.js';
import {waterContact,actorPhysics,materialPhysics} from './physics.js';
import {newFrameTarget} from './framing.js';

export const references=[
 {id:'flooded',title:'Затопленная улица',note:'Туман, мутная вода и свет ноутбука на лице.',tag:'Свет и среда',ratio:'3:4',subjects:['human','object'],cues:['water','fog','city','observe','lie'],
  scene:['Девушка с длинными тёмными волосами полулежит посреди затопленной улицы. На ней чёрная футболка и чёрно-белые полосатые шорты. Открытый ноутбук стоит на небольшой розово-бежевой надувной подушке. Девушка смотрит на экран, не замечая камеру. Вдалеке видны силуэты зданий и фонарей.','A young woman with long dark hair reclines on a flooded city street. She wears a black T-shirt and black-and-white striped shorts. An open laptop rests on a small pink-and-beige inflatable cushion. She looks at the screen, unaware of the camera. Buildings and streetlights appear as distant silhouettes.'],
  fields:{genre:'surrealism',mood:'melancholy',era:'present-day',stylization:'photorealism',capture:'quiet-documentary-observation',acting:'subject-unaware-of-the-camera',shot:'wide-shot',angle:'high-angle-perspective',lens:'35mm-lens',optics:'spherical-optics',aperture:'f-4',dof:'moderate-depth-of-field',pose:'reclining',gaze:'gaze-focused-on-an-object',weather:'dense-fog',fogDensity:'thick-fog',visibility:'only-silhouettes-in-the-distance',source:'overcast-skylight',quality:'soft-diffused-light',palette:'muted-color-palette',exposure:'slightly-underexposed-frame',processing:'minimal-processing'},
  layout:{placement:'bc',scale:'medium',space:'above',amount:'dominant',flow:'downleft'},effects:['subtle-optical-softness','natural-skin-texture','physically-plausible-reflections'],
  setup(e){
   e.physics.water={...e.physics.water,surface:'ripple',clarity:'murky',targets:{
    'subject-human':{...waterContact(),depth:'partial',part:'legs',effects:['ripple','reflect']},
    'subject-object':{...waterContact(),depth:'surface',floating:true}
   }};
   e.physics.actors['subject-human']={...actorPhysics(),hairCover:'partial'};
   e.layout.targets['subject-object']={...newFrameTarget(),placement:'br',scale:'small',depth:'foreground'};
   e.lights.push({...newLight('light-reference-laptop'),type:'laptop',area:'facePart',direction:'below',power:'faint',target:'subject-human'});
   e.color.tones.dominant={hex:'',description:['грязно-серо-зелёный','muted grey-green']};
   e.color.tonality='darkForeground';
   e.color.accents.push({...newAccent('accent-reference-cushion'),target:'subject-object',part:['надувная подушка, не ноутбук','the inflatable cushion, not the laptop'],description:['выцветший розовый','faded pink'],strength:'subtle'});
  }},
 {id:'entryway',title:'У старого подъезда',note:'Ночной дождь, потёртые ступени и перенос веса.',tag:'Окружение',subjects:['human','object'],cues:['rain','entrance','stand','carry'],
  scene:['Пожилая женщина стоит у старого подъезда ночью. В руках у неё тяжёлые пакеты. Под дождём блестят потёртые бетонные ступени.','An older woman stands at an old entryway at night, holding heavy shopping bags. Worn concrete steps glisten in the rain.'],
  fields:{mood:'melancholy',shot:'medium-shot',time:'late-night',weather:'rainfall',source:'streetlamp',gaze:'lowered-gaze'}},
 {id:'snow',title:'Поймать снежинку',note:'Нижний ракурс, взгляд вверх и снег в глубине.',tag:'Ракурс',subjects:['human'],cues:['snow','joy'],
  scene:['Ребёнок запрокидывает голову и тянет руку к падающей снежинке.','A child tips their head back and reaches for a falling snowflake.'],
  fields:{mood:'spontaneous-joy',shot:'medium-close-up',angle:'low-angle-perspective',gaze:'upward-gaze',weather:'heavy-snowfall'}},
 {id:'runner',title:'На середине шага',note:'Бег по сухому асфальту и одна фаза движения.',tag:'Движение',subjects:['human'],cues:['run','road'],
  scene:['Бегун пересекает пустую дорогу по сухому асфальту.','A runner crosses an empty road on dry asphalt.'],
  fields:{action:'running',phase:'active-phase',body:'body-captured-mid-stride-with-natural-weight-transfer',shot:'full-body-shot',shutter:'short-exposure-freezes-motion',ground:'dry-ground'}},
 {id:'macro',title:'Фактура мандарина',note:'Макрооптика и боковой свет на кожуре.',tag:'Оптика',subjects:['macro'],ratio:'1:1',
  scene:['Крупный фрагмент мандариновой кожуры: мелкие углубления и неровный край.','An isolated section of tangerine peel with tiny dimples and an uneven edge.'],
  fields:{shot:'macro-detail-shot',optics:'macro-optics',lens:'100mm-lens',aperture:'f-8',focus:'focus-on-the-main-subject',source:'window-light',direction:'camera-left',processing:'minimal-processing'}},
 {id:'road',title:'Машина на мокрой дороге',note:'Скользящий свет фар и отражения на асфальте.',tag:'Материалы',subjects:['vehicle'],cues:['rain','road'],
  scene:['Машина движется по мокрой дороге в сумерках. На асфальте тянутся отражения фар.','A car travels along a wet road at twilight. Reflections from the headlights stretch across the asphalt.'],
  fields:{vehicle:'rotating-wheels-and-suspension-reacting-to-the-road',wheels:'rotating-wheels',shot:'wide-shot',angle:'ground-level-perspective',time:'twilight',weather:'rainfall',source:'headlights',details:'wet-surfaces'},
  effects:['physically-plausible-reflections'],setup(e){e.physics.materials['subject-vehicle']={...materialPhysics(),response:'wet'};}},
 {id:'minimal',title:'Только настройки',note:'Крупность, объектив и свет без выдуманного героя.',tag:'Минимум',subjects:[],scene:['',''],
  fields:{mood:'spontaneous-joy',shot:'extreme-close-up',angle:'eye-level-perspective',lens:'50mm-lens',quality:'low-key-light-with-deep-natural-shadows',palette:'cool-shadows-and-warm-practical-highlights'},effects:['fine-organic-film-grain']}
];

export function referenceState(id,catalog){
 const example=references.find(x=>x.id===id);
 if(!example)return null;
 const s=initial();
 s.scene=[...example.scene];s.out=0;s.subjects=[...example.subjects];
 s.ratio=example.ratio??s.ratio;
 s.director.freedom=id==='flooded'||id==='minimal'?0:2;
 s.director.confirmed=[...(example.cues??[])];
 Object.assign(s.director.layout,example.layout);
 for(const [field,value] of Object.entries(example.fields)){
  const option=field+'-'+value;
  if(!catalog.fields.find(x=>x.id===field)?.options.some(o=>o.id===option))throw Error('Unknown reference option: '+option);
  s.values[field]={mode:'manual',value:option,source:'user'};
 }
 s.effects=(example.effects??[]).map(x=>'effect-'+x);
 if(id==='flooded')s.custom=['Без глянцевой ретуши и преувеличенного боке.','No glamour retouching or exaggerated bokeh.'];
 example.setup?.(s.director);
 return migrate(s,catalog);
}
