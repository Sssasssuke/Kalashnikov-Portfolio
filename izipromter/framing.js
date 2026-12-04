import {sceneTargets} from './look.js';

export const placements={tl:['Верхний левый угол','Top left'],tc:['Верх кадра','Top center'],tr:['Верхний правый угол','Top right'],ml:['Слева','Left'],mc:['Центр','Center'],mr:['Справа','Right'],bl:['Нижний левый угол','Bottom left'],bc:['Низ кадра','Bottom center'],br:['Нижний правый угол','Bottom right']};
export const scales={tiny:['Крошечный','Tiny'],small:['Небольшой','Small'],medium:['Средний','Medium'],large:['Крупный','Large'],dominant:['Доминирует','Dominant'],fills:['Заполняет кадр','Fills the frame']};
export const depths={foreground:['Передний план','Foreground'],middle:['Средний план','Middle ground'],background:['Задний план','Background']};
export const spaces={above:['Сверху','Above'],below:['Снизу','Below'],left:['Слева','Left'],right:['Справа','Right'],around:['Вокруг','Around']};
export const amounts={slight:['Немного','A little'],moderate:['Умеренно','Moderate'],strong:['Много','Generous'],dominant:['Большая часть кадра','Most of the frame']};
export const flows={horizontal:['Горизонталь','Horizontal'],vertical:['Вертикаль','Vertical'],downleft:['Диагональ к нижнему левому углу','Diagonal toward the lower left'],downright:['Диагональ к нижнему правому углу','Diagonal toward the lower right'],radial:['Лучами из центра','Radial'],triangle:['Треугольник','Triangle'],curve:['S-образная','S-curve'],vanishing:['К точке схода','Vanishing point']};
export const flowSources={body:['Линия тела','the line of the body'],architecture:['Линии здания','architectural lines'],road:['Линия дороги','the line of the road'],shadows:['Тени','shadows'],light:['Свет','light'],objects:['Расположение предметов','the arrangement of objects']};
export const horizons={high:['Высокий, по верхней трети','High, along the upper third'],middle:['Посередине','Centered'],low:['Низкий, по нижней трети','Low, along the lower third']};
const types={human:'person',group:'group',object:'object',vehicle:'vehicle',animal:'animal',architecture:'architecture'};
const rows=['t','m','b'],cols=['l','c','r'],grid=Object.keys(placements);
const coord=[17,50,83];
const validId=id=>typeof id==='string'&&/^frame-[a-z0-9-]{1,36}$/.test(id);
const own=(o,k)=>Object.hasOwn(o,k);
const choose=(v,o)=>own(o,v)?v:'';
const pct=(v,min=5,max=95)=>Number.isInteger(v)?Math.max(min,Math.min(max,v)):null;
const clean=v=>typeof v==='string'?v.replace(/\s+/gu,' ').trim().slice(0,100):'';
const generic=['Главный объект','Main subject'];
export const newFrameTarget=()=>({placement:'',x:null,y:null,scale:'',relative:null,depth:''});
export const blankLayout=()=>({placement:'',scale:'',space:'',amount:'',flow:'',flowSource:'',horizon:'',grid:true,targets:{},extras:[]});
export function normalizeLayout(value){
 const o=blankLayout();
 if(!value||typeof value!=='object'||Array.isArray(value))return o;
 for(const [k,map] of Object.entries({placement:placements,scale:scales,space:spaces,amount:amounts,flow:flows,flowSource:flowSources,horizon:horizons}))o[k]=choose(value[k],map);
 o.grid=value.grid!==false;
 const ids=new Set();
 for(const x of (Array.isArray(value.extras)?value.extras:[]).slice(0,8)){
  if(!x||!validId(x.id)||ids.has(x.id))continue;
  ids.add(x.id);o.extras.push({id:x.id,name:[clean(x.name?.[0]),clean(x.name?.[1])]});
 }
 const isTarget=id=>id==='main'||id.startsWith('subject-')&&own(types,id.slice(8))||ids.has(id);
 for(const [id,p] of Object.entries(value.targets??{}).slice(0,16)){
  if(!isTarget(id)||!p||typeof p!=='object'||Array.isArray(p))continue;
  const placement=choose(p.placement,{...placements,free:true});
  const x=placement==='free'?pct(p.x):null,y=placement==='free'?pct(p.y):null;
  o.targets[id]={placement:placement==='free'&&(x===null||y===null)?'':placement,x,y,scale:choose(p.scale,scales),relative:pct(p.relative,15,100),depth:choose(p.depth,depths)};
 }
 return o;
}
export function frameTargets(s){
 const items=[...new Set(s.subjects)].filter(x=>own(types,x)).map(x=>({id:'subject-'+x,name:sceneTargets[types[x]].slice(0,2)}));
 if(!items.length)items.push({id:'main',name:generic});
 return [...items,...(s.director.layout.extras??[]).map(({id,name},i)=>({id,name:name.some(Boolean)?name:[`Объект ${i+1}`,`Object ${i+1}`],unnamed:!name.some(Boolean)}))];
}
export function composeFrame(s){
 const layout=s.director.layout;
 const objects=frameTargets(s).map((obj,index)=>{
  const p=layout.targets?.[obj.id]??(index===0?{...newFrameTarget(),placement:layout.placement,scale:layout.scale}:newFrameTarget());
  const legacy=index===0&&!layout.targets?.[obj.id];
  return {...obj,...p,index:index+1,legacy};
 });
 return {...layout,ratio:s.ratio,objects};
}
export function setFrameTarget(s,id,key,value){
 const items=frameTargets(s),i=items.findIndex(x=>x.id===id);
 if(i===-1||!Object.hasOwn(newFrameTarget(),key))return;
 const l=s.director.layout;
 const entry=l.targets[id]??={...newFrameTarget(),...(i===0?{placement:l.placement,scale:l.scale}:{})};
 if(i===0){l.placement='';l.scale='';}
 entry[key]=value;
}
export function coordinates(p){
 if(p.placement==='free')return [p.x??50,p.y??50];
 const index=grid.indexOf(p.placement);
 return index<0?[50,50]:[coord[index%3],coord[Math.floor(index/3)]];
}
export const positionKey=p=>{
 if(p.placement!=='free')return p.placement;
 const [x,y]=coordinates(p);
 return rows[y<34?0:y>66?2:1]+cols[x<34?0:x>66?2:1];
};
export const frameActive=f=>Boolean(f.space||f.flow||f.horizon||f.objects.some(p=>!p.unnamed&&(p.placement||p.scale||p.relative||p.depth)));
const where={tl:['в верхнем левом углу','in the upper-left corner'],tc:['вверху кадра','near the top'],tr:['в верхнем правом углу','in the upper-right corner'],ml:['слева','on the left'],mc:['по центру','at the center'],mr:['справа','on the right'],bl:['в нижнем левом углу','in the lower-left corner'],bc:['в нижней части кадра','near the bottom'],br:['в нижнем правом углу','in the lower-right corner']};
const plane={foreground:['на переднем плане','in the foreground'],middle:['на среднем плане','in the middle ground'],background:['на заднем плане','in the background']};
const size={tiny:['едва заметный по масштабу','very small in the frame'],small:['небольшой в кадре','small in the frame'],medium:['средний по масштабу','medium in scale'],large:['занимает заметную часть кадра','takes up a substantial part of the frame'],dominant:['доминирует в композиции','dominates the composition'],fills:['заполняет кадр','fills the frame']};
const finish=text=>/[.!?…]$/u.test(text)?text:text+'.';
export function frameProse(f,n){
 const out=[];
 for(const p of f.objects){
  if(p.unnamed)continue;
  const place=where[positionKey(p)]?.[n],depth=plane[p.depth]?.[n],scale=p.relative?'':size[p.scale]?.[n];
  const label=p.name[n]||p.name[1-n];
  if((p.legacy||p.id==='main')&&place)out.push(n?`Place the main subject ${place}.`:`Расположить главный объект ${place}.`);
  const terms=[...(!p.legacy&&p.id!=='main'&&place?[place]:[]),depth,scale].filter(Boolean);
  if(p.relative){
   const widths=n?['about a fifth','about a quarter','about a third','about half','about two thirds','most']:['около пятой части','около четверти','около трети','около половины','около двух третей','большая часть'];
   const i=[21,28,40,58,76,100].findIndex(x=>p.relative<=x);
   terms.push(n?widths[i]+' of the frame width':widths[i]+' ширины кадра');
  }
  if(terms.length)out.push(finish((p.legacy?generic[n]:label)+': '+terms.join(', ')));
 }
 if(f.space){
  const side={above:['над объектом','above the subject'],below:['под объектом','below the subject'],left:['слева от объекта','to the left of the subject'],right:['справа от объекта','to the right of the subject'],around:['вокруг объекта','around the subject']}[f.space][n];
  const weight={slight:['немного пустого места','a little negative space'],moderate:['свободное пространство','some negative space'],strong:['заметное пустое пространство','generous negative space'],dominant:['большую часть кадра пустой','most of the frame open']}[f.amount||'moderate'][n];
  out.push(finish(`${n?'Leave':'Оставить'} ${weight} ${side}`));
 }
 if(f.flow){
  const direction=n?{horizontal:'a horizontal line',vertical:'a vertical line',radial:'lines radiating from the center',triangle:'a triangular path',curve:'an S-curve',vanishing:'lines toward a vanishing point',downleft:'a diagonal toward the lower left',downright:'a diagonal toward the lower right'}[f.flow]:flows[f.flow][0].toLowerCase();
  const source=flowSources[f.flowSource]?.[n];
  out.push(finish(n?`Guide the eye along ${direction}${source?', using '+source:''}`:`Направление взгляда: ${direction}${source?'. Направляющая: '+source.toLowerCase():''}`));
 }
 if(f.horizon)out.push(finish(n?`Position the horizon ${{high:'along the upper third',middle:'at mid-frame',low:'along the lower third'}[f.horizon]}`:`Провести горизонт ${{high:'по верхней трети',middle:'посередине',low:'по нижней трети'}[f.horizon]}`));
 return out;
}
