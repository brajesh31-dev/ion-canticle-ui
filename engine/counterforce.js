const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
export const splitToX=value=>136+bound(value,0,100)*3.68;
export const threshold=value=>value>=74?"filament":value<=26?"lattice":"balanced";


function mount(root, signal){
const $=id=>root.getElementById(id);
const stage=$("stage"), slider=$("balance"), region=$("region"), notice=$("announce"), hint=$("prompt");
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const name={balanced:"Counterforces balanced",filament:"Copper lattice breaks",lattice:"Violet filament breaks"};
const fmt=n=>Number(n.toFixed(2));
const stroke=(id,d)=>$(id).setAttribute("d",d);
const a=(a,b,t)=>a+(b-a)*t;
function braid(start,end,dy,amp,offset){
 const pts=[];for(let i=0;i<=22;i++){
 const t=i/22,w=amp*Math.sin(t*Math.PI)*Math.sin(t*12*Math.PI+offset);
 pts.push((i?"L":"M")+fmt(a(start,end,t))+" "+fmt(118+(1-t)*dy+w));
 }return pts.join("");
}
function lattice(near,far,width){
 const links=[];const slots=Math.ceil((far-near)/14);
 for(let i=0;i<slots;i++){
  const t=i/Math.max(1,slots-1), x=a(near+3,far-4,t), y=width*(.42+.58*t);
  const lean=i%2===0?1:-1;
  links.push("M"+fmt(x)+" "+fmt(118-y)+"l"+(lean*5)+" "+fmt(y*2)+"m"+(-lean*2)+" "+fmt(-y*.6)+"h6");
 }return links.join("");
}
let committed=50, live=50, drag=null, rail=null, frame=0, lastPosition=splitToX(50), phase="steady", commitEpoch=0;
function visual(value,x,phase,impulse=0){
 const level=threshold(value), severe=Math.max(0,(Math.abs(value-50)-22)/28);
 const isHeld=phase==="held"||phase==="armed";
 const losingFilament=level==="lattice",losingLattice=level==="filament";
 const gap=(isHeld?4:10)+severe*(isHeld?11:25), whip=(isHeld?3:2)+impulse*10;
 const left=x-(losingFilament?gap:2), right=x+(losingLattice?gap:2);
 const width=8+Math.min(1,(100-value)/65)*11+(isHeld?1:0);
 const d="M58 118Q"+fmt(58+(left-58)*.49)+" "+fmt(114-impulse*4)+" "+fmt(left)+" 118";
 stroke("aura",d);stroke("filament",d);
 stroke("braid1",braid(58,left,-15,7+whip,.2));stroke("braid2",braid(58,left,15,5+whip,2.8));
 stroke("copperUpper",`M${fmt(right)} ${fmt(118-width*.39)}Q${fmt((right+582)/2)} ${fmt(118-width)} 582 ${fmt(118-width)}`);
 stroke("copperLower",`M${fmt(right)} ${fmt(118+width*.39)}Q${fmt((right+582)/2)} ${fmt(118+width)} 582 ${fmt(118+width)}`);
 stroke("segments",lattice(right,582,width));
 const sign=losingLattice?1:-1, sh=x+sign*(gap-1), lift=3+severe*10+impulse*11;
 stroke("shards",`M${fmt(sh)} 112l${sign*13} ${fmt(-lift)}m${sign*3} ${fmt(8+lift)}l${sign*8} -6M${fmt(sh)} 124l${sign*17} ${fmt(lift*.9)}m${sign*6} -7l${sign*5} 3`);
 $("junction").setAttribute("transform","translate("+fmt(x)+" 0)");lastPosition=x;
 stage.dataset.threshold=level;
}
function update(value,next,announce=false){
 live=Math.round(clamp(value,0,100));phase=next;stage.dataset.phase=next;slider.value=String(live);
 $("violet").textContent=live+"%";$("copper").textContent=(100-live)+"%";
 $("motionState").textContent=({steady:"STEADY",held:"HELD",armed:"ARMED",release:"RELEASE",settled:"SETTLED",cancel:"CANCELLED"})[next];
 hint.textContent=({steady:"DRAG THE JUNCTION",held:"COUNTERFORCE HELD",armed:"RELEASE TO FRACTURE",release:"ENERGY DISCHARGING",settled:"DRAG TO RECALIBRATE",cancel:"RETURNED TO LAST SPLIT"})[next];
 const message=(next==="armed"?"Armed: ":"")+name[threshold(live)];
 region.textContent=message;
 slider.setAttribute("aria-valuetext",live+" percent filament, "+(100-live)+" percent lattice; "+name[threshold(live)].toLowerCase());
 if(announce)notice.textContent=next==="cancel"?"Adjustment cancelled. Restored "+live+" percent filament.":message+". Split "+live+" to "+(100-live)+".";
}
function stop(){cancelAnimationFrame(frame);frame=0;commitEpoch+=1;}
function action(value,cancel=false){
 stop();const start=lastPosition,t=performance.now(),epoch=commitEpoch;
 if(!cancel){committed=value;root.host.dispatchEvent(new CustomEvent("ion-counterforce",{detail:{value,threshold:threshold(value)},bubbles:true,composed:true}))}
 update(value,cancel?"cancel":"release",true);
 if(motion.matches){visual(value,splitToX(value),phase);update(value,cancel?"cancel":"settled");return}
 const target=splitToX(value), tier=threshold(value), polarity=tier==="filament"?1:tier==="lattice"?-1:0;
 const tick=time=>{
  if(epoch!==commitEpoch)return;
  const e=clamp((time-t)/(cancel?400:650),0,1);
  const spring=Math.exp(-7*e)*Math.cos(12*e);
  const kick=cancel?0:polarity*(7+12*(Math.abs(value-50)/50))*Math.sin(e*12)*Math.exp(-4.7*e);
  const p=target+(start-target)*spring+kick;
  visual(value,p,phase,cancel?0:Math.sin(e*Math.PI)*Math.exp(-2*e)*2.1);
  if(e<1)frame=requestAnimationFrame(tick);
  else{frame=0;visual(value,target,phase);if(!cancel)update(value,"settled")}
 };
 frame=requestAnimationFrame(tick);
}
function pointerValue(e){const box=stage.getBoundingClientRect();const xx=(e.clientX-box.left)*640/Math.max(1,box.width);return Math.round(clamp((xx-136)/3.68,0,100))}
function direct(value){
 const next=threshold(value)==="balanced"?"held":"armed";
 update(value,next);visual(live,splitToX(live),next);
}
function free(){
 if(!drag)return;
 const id=drag.id;drag=null;
 if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
}
stage.addEventListener("pointerdown",e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 stop();drag={id:e.pointerId};stage.setPointerCapture(e.pointerId);slider.focus({preventScroll:true});direct(pointerValue(e));
});
stage.addEventListener("pointermove",e=>{if(e.pointerId===drag?.id)direct(pointerValue(e))});
stage.addEventListener("pointerup",e=>{if(e.pointerId!==drag?.id)return;const value=pointerValue(e);free();action(value)});
const cancel=e=>{if(e.pointerId!==drag?.id)return;free();action(committed,true)};
stage.addEventListener("pointercancel",cancel);stage.addEventListener("lostpointercapture",cancel);
slider.addEventListener("keydown",e=>{if(e.key==="Escape"&&drag){e.preventDefault();free();action(committed,true)}});
slider.addEventListener("input",()=>{if(drag)free();stop();direct(slider.valueAsNumber)});
slider.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.button===0)rail={id:e.pointerId}});
window.addEventListener("pointerup",e=>{if(rail?.id!==e.pointerId)return;rail=null;if(phase==="held"||phase==="armed")action(slider.valueAsNumber)},{signal});
window.addEventListener("pointercancel",e=>{if(rail?.id!==e.pointerId)return;rail=null;action(committed,true)},{signal});
slider.addEventListener("change",()=>{if(!rail&&!(committed===slider.valueAsNumber&&phase==="release"))action(slider.valueAsNumber)});
window.addEventListener("pagehide",()=>{free();rail=null;stop()},{signal});
motion.addEventListener("change",()=>{if(!motion.matches)return;stop();visual(live,splitToX(live),phase);if(phase==="release")update(live,"settled")},{signal});
update(committed,phase);visual(live,splitToX(live),phase);
signal.addEventListener("abort",()=>{free();stop()},{once:true});
}

const template=`<section class="chamber" aria-label="Counterforce chamber"><div class="stage" id="stage" aria-hidden="true" data-phase="steady" data-threshold="balanced">
<svg viewBox="0 0 640 236" class="field" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
 <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#546081" stroke-width="1" opacity=".31"/></pattern>
 <linearGradient id="filament-gradient"><stop stop-color="#5c479e"/><stop offset=".72" stop-color="#b59aff"/><stop offset="1" stop-color="#f4dbff"/></linearGradient>
 <linearGradient id="copper-gradient"><stop stop-color="#f9c589"/><stop offset=".45" stop-color="#c58961"/><stop offset="1" stop-color="#58372b"/></linearGradient>
 <linearGradient id="gunmetal" x2="0" y2="1"><stop stop-color="#4a4e71"/><stop offset=".38" stop-color="#242b48"/><stop offset="1" stop-color="#151a2e"/></linearGradient>
 <radialGradient id="glare"><stop stop-color="#fff4da" stop-opacity=".85"/><stop offset=".47" stop-color="#d5adff" stop-opacity=".34"/><stop offset="1" stop-color="#9982ff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="640" height="236" fill="url(#grid)"/><path class="track-base" d="M48 118h544M48 178h544"/><path class="scale" d="M66 174v8M117 174v8M168 173v10M219 174v8M270 174v8M320 170v16M370 174v8M421 174v8M472 173v10M523 174v8M574 174v8"/><path class="wing" d="M37 83h25v70H37L26 141V95Zm566 0h-25v70h25l11-12V95Z"/><path class="left-lamp" d="M53 91v54M44 101v34"/><path class="right-lamp" d="M587 91v54m9-44v34"/>
<g class="violet" fill="none"><path id="aura"/><path id="braid1"/><path id="braid2"/><path id="filament"/></g>
<g class="copper" fill="none"><path id="copperUpper"/><path id="copperLower"/><path id="segments"/></g>
<path id="shards" fill="none"/><g id="junction" class="junction">
 <circle class="glare" cx="0" cy="118" r="48"/><path class="plate" d="M-11 91L5 95 15 108 15 130 5 143-11 147-15 137-15 101Z"/><path class="seam" d="M0 98l-4 17 7 11-3 12"/>
 <g class="wave"><ellipse cx="0" cy="118" rx="20" ry="44"/><ellipse cx="0" cy="118" rx="28" ry="53"/></g>
 <path class="lead" d="M0 148v19"/><path class="grip" d="M-13 170H13l7 8-7 8h-26l-7-8Z"/><path class="grip-engraving" d="M-5 175v6m5-6v6m5-6v6"/>
</g></svg>
<div class="prompt" id="prompt">DRAG THE JUNCTION</div>
</div>
<div class="readouts"><div><span>Filament</span><output id="violet" aria-hidden="true">50%</output></div><div class="state"><span id="motionState">STEADY</span><strong id="region">Counterforces balanced</strong></div><div><span>Lattice</span><output id="copper" aria-hidden="true">50%</output></div></div>
</section>
<div class="controls"><label for="balance">Filament share</label><input id="balance" type="range" min="0" max="100" step="1" value="50" aria-describedby="help"><p id="help">Drag in the chamber or use the slider. Arrow keys step the split; Home and End reach either extreme. Release outside the central band to displace the weaker path. Escape cancels a held drag.</p><p class="sr" role="status" id="announce"></p></div>`;
const ElementBase=globalThis.HTMLElement??class {};
export class IonCounterforce extends ElementBase {
 connectedCallback(){
  if(this.lifecycle)return;this.lifecycle=new AbortController();
  const root=this.shadowRoot??this.attachShadow({mode:"open"});
  root.innerHTML='<link rel="stylesheet" href="'+new URL("./counterforce.css",import.meta.url).href+'">'+template;
  mount(root,this.lifecycle.signal);
 }
 disconnectedCallback(){this.lifecycle?.abort();this.lifecycle=null}
}
export function registerCounterforce(registry=globalThis.customElements){if(registry&&!registry.get("ion-counterforce"))registry.define("ion-counterforce",IonCounterforce)}
registerCounterforce();
