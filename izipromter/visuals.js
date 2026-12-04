export const examples=[
 ['shot',1,'Крупный план','Close-up','Лицо занимает большую часть кадра.','The face occupies most of the frame.'],
 ['shot',4,'Общий план героя','Full body','В кадре видны поза и пространство вокруг.','The frame includes posture and surroundings.'],
 ['comp',1,'Симметрия','Symmetry','Объект расположен на центральной оси.','The subject sits on the central axis.'],
 ['comp',5,'Правило третей','Rule of thirds','Главный объект смещён к линии трети.','The subject moves toward a third line.'],
 ['direction',0,'Свет слева','Camera-left light','Освещена левая сторона объекта относительно камеры.','The left side of the subject is lit relative to camera.'],
 ['direction',1,'Свет справа','Camera-right light','Освещена правая сторона объекта относительно камеры.','The right side of the subject is lit relative to camera.'],
 ['palette',5,'Монохром','Monochrome','Планы разделяются по яркости, а не по цвету.','Planes separate by luminance rather than hue.'],
 ['palette',3,'Тёплый цвет','Warm palette','Те же формы с тёплым цветовым решением.','The same shapes with warm color treatment.']
];
export function diagram(field='comp',index=1){
 const close=field==='shot'&&index===1,third=field==='comp'&&index===5,left=field==='direction'&&index===0,right=field==='direction'&&index===1,warm=field==='palette'&&index===3;
 const x=third?108:160,bg=warm?'#ded2ba':'#d5d9e0',body=warm?'#907859':'#77838d';
 return `<svg class="diagram" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${field} ${index}"><rect width="320" height="200" fill="${bg}"/><path d="M0 148H320" stroke="#a4abb4"/><rect x="22" y="26" width="276" height="148" fill="none" stroke="#8c96a3" stroke-width="1"/>${third?'<path d="M107 26V174M213 26V174M22 75H298M22 125H298" stroke="#647cff" opacity=".6"/>':''}<g transform="translate(${x} ${close?125:102}) scale(${close?2.3:1})"><path d="M-34 74V28Q-34 8-12 8H12Q34 8 34 28V74" fill="${body}"/><ellipse cy="-15" rx="20" ry="26" fill="#b2a28f"/>${left||right?`<path d="M0-41A20 26 0 0 ${left?0:1} 0 11Z" fill="#f2eadc"/>`:''}<path d="M-7-17H-3M4-17H8M-5-3H5" stroke="#484d54" stroke-width="2"/></g>${left||right?`<path d="M${left?'35 40L120 80L75 130Z':'285 40L200 80L245 130Z'}" fill="#fff" opacity=".5"/><circle cx="${left?36:284}" cy="40" r="9" fill="#fff"/>`:''}<path d="M22 38V26H34M286 26H298V38M298 162V174H286M34 174H22V162" fill="none" stroke="#464e59" stroke-width="2"/></svg>`;
}
