// DesignBookmark motion parameters; sampled locally for Web Animations.
export const spring={
 dock:[340,28], label:[300,26], icon:[520,14],
 toggle:[320,18], stretch:[300,20],
 tagWidth:[340,26], tagPop:[420,16], tagFade:[300,26],
 prompt:[420,34], submit:[300,22], success:[220,20], check:[120,20],
 step:[160,22], stepPop:[500,14]
};
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function animateSpring(el,[stiffness,damping],frame,duration=540){
 if(!el||reduced())return;
 let x=0,v=0;
 const frames=[frame(0)];
 const count=Math.ceil(duration/16);
 for(let i=1;i<=count;i++){
  for(let j=0;j<4;j++){
   v+=(stiffness*(1-x)-damping*v)*duration/(count*4000);
   x+=v*duration/(count*4000);
  }
  frames.push(frame(i===count?1:x));
 }
 return el.animate(frames,{duration,easing:'linear'});
}
export const between=(a,b,t)=>a+(b-a)*t;
export function animateToggle(el,from,to){
 if(!el||from===to||reduced())return;
 let p=from,v=0,w=0,kick=60;
 const thumb=[],track=[];
 for(let i=0;i<=36;i++){
  const progress=Math.max(0,Math.min(1,p)),grow=Math.max(0,Math.min(1,w))*10;
  thumb.push({width:`${26+grow}px`,transform:`translateX(${p*20-(to?grow*progress:0)}px)`});
  track.push({backgroundColor:`color-mix(in srgb,#34d17a ${progress*100}%,#444646)`});
  for(let j=0;j<4;j++){
   v+=(320*(to-p)-18*v)/240;p+=v/240;
   kick+=(-300*w-20*kick)/240;w+=kick/240;
  }
 }
 thumb[36]={width:'26px',transform:`translateX(${to*20}px)`};
 track[36]={backgroundColor:to?'#34d17a':'#444646'};
 el.firstElementChild.animate(thumb,600);
 el.animate(track,600);
}
