import {IonCounterforce,registerCounterforce} from "./counterforce.js";
export const CHARGE_MS=650;
export const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,Number.isFinite(n)?n:min));
export const transferStage=n=>n>=100?4:n>=84?3:n>=56?2:n>=24?1:0;
export function chainAction(first,last,index){
 if(index===first-1)return [index,last];
 if(index===last+1)return [first,index];
 if(first<last&&index===first)return [first+1,last];
 if(first<last&&index===last)return [first,last-1];
 return [first,last];
}
const Base=globalThis.HTMLElement??class {};
const stylesheet=new URL("./instruments.css",import.meta.url).href;
const emit=(el,name,detail)=>el.dispatchEvent(new CustomEvent(name,{detail,bubbles:true,composed:true}));
const scene=(m,cls)=>`<svg aria-hidden="true" class="diagram ${cls}" viewBox="0 0 320 154" xmlns="http://www.w3.org/2000/svg">${m}</svg>`;
const status='<p class="status" role="status"></p>';
class Instrument extends Base {
 connectedCallback(){if(this.life)return;this.life=new AbortController();const root=this.shadowRoot??this.attachShadow({mode:"open"});root.replaceChildren();const link=document.createElement("link");link.rel="stylesheet";link.href=stylesheet;root.append(link);this.root=root;this.mount(this.life.signal)}
 disconnectedCallback(){this.life?.abort();this.life=null}
 find(s){return this.root.querySelector(s)}
 html(s){const fragment=document.createElement("template");fragment.innerHTML=s;this.root.append(fragment.content)}
}
export class IonCharge extends Instrument {
 mount(signal){
  const art=scene('<path class="chassis" d="M66 34h188l27 22v42l-27 22H66L39 98V56Z"/><path class="insulation" d="M80 51h160l20 14v24l-20 14H80L60 89V65Z"/><path class="coil" d="M78 77h25l7-17 9 34 9-34 9 34 9-34 9 34 9-34 9 34 9-34 9 34 9-34 7 17h30"/><path class="jaw jaw-left" d="M63 58h34l12 9v20l-12 9H63Z"/><path class="jaw jaw-right" d="M257 58h-34l-12 9v20l12 9h34Z"/><circle class="load-ring" cx="160" cy="77" r="18"/><circle class="load-core" cx="160" cy="77" r="7"/>',"charge-diagram");
  this.html('<div class="unit charge" data-state="ready">'+art+'<div class="actions"><button class="primary" type="button">Hold to charge</button><button class="equivalent" type="button">Charge without holding</button></div>'+status+'</div>');
  const unit=this.find(".unit"), hold=this.find(".primary"), quick=this.find(".equivalent"), info=this.find(".status");let started=0, timer=0, inputId=null, clearTimer=0;
  const write=(state,copy)=>{unit.dataset.state=state;info.textContent=copy};
  function stopTimer(){clearTimeout(timer);clearTimeout(clearTimer);timer=clearTimer=0}
  const cancel=()=>{if(inputId===null)return;inputId=null;stopTimer();write("cancel","Charge cancelled. No pulse fired.")};
  const begin=id=>{if(inputId!==null)return;stopTimer();inputId=id;started=performance.now();write("holding","Building tension.");timer=setTimeout(()=>{if(inputId!==null)write("armed","Threshold reached. Release to fire.")},CHARGE_MS)};
  const fire=method=>{write("fired","Lattice discharged.");emit(this,"ion-charge",{method});clearTimer=setTimeout(()=>write("ready","Ready to charge."),900)};
  const end=(id,method)=>{if(inputId!==id)return;const elapsed=performance.now()-started;inputId=null;stopTimer();if(elapsed>=CHARGE_MS)fire(method);else write("short","Released before threshold. No pulse fired.")};
  hold.addEventListener("pointerdown",e=>{if(!e.isPrimary||e.button!==0||inputId!==null)return;hold.setPointerCapture?.(e.pointerId);begin(e.pointerId)});
  hold.addEventListener("pointerup",e=>end(e.pointerId,"pointer"));
  for(const name of ["pointercancel","lostpointercapture"])hold.addEventListener(name,e=>{if(e.pointerId===inputId)cancel()});
  hold.addEventListener("keydown",e=>{if(e.key==="Escape"){cancel();return}if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)begin(e.key)}});
  hold.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();end(e.key,"keyboard")}});
  hold.addEventListener("click",e=>{if(e.detail===0&&inputId===null){stopTimer();fire("assistive")}});
  hold.addEventListener("blur",cancel);
  quick.addEventListener("click",()=>{if(inputId!==null)cancel();stopTimer();fire("alternative")});
  signal.addEventListener("abort",()=>{inputId=null;stopTimer()},{once:true});
  write("ready","Ready to charge.");
 }
}
export class IonTransfer extends Instrument {
 mount(signal){
  const gates=[90,176,251,294].map((x,i)=>`<g class="transfer-gate" data-gate="${i+1}" transform="translate(${x} 76)"><path d="M-12 18V-20l7-8h10l7 8v38l-7 7H-5Z"/><circle r="5"/><path d="M-4 0h8"/></g>`).join("");
  const art=scene('<path class="transfer-tray" d="M21 93h278l-13 24H34Z"/><path class="transfer-rail" d="M26 76h268"/><path class="transfer-filled" pathLength="100" d="M26 76h268"/>'+gates+'<g class="transfer-capsule"><path d="M17 65h17l6 11-6 11H17l-6-11Z"/><path d="M21 76h9"/></g>',"transfer-diagram");
  this.html('<div class="unit transfer">'+art+'<label>Transfer position <input type="range" min="0" max="100" value="0"></label><div class="actions"><button class="primary" type="button">Run transfer</button><button class="reset" type="button">Reset</button><output aria-hidden="true">0%</output></div>'+status+'</div>');
  const tray=this.find(".transfer"), range=this.find("input"), output=this.find("output"), run=this.find(".primary"), info=this.find(".status");let value=0, active=false, raf=0, last=0, exact=0, milestone=-1;
  const milestones=["Ready at source.","Seal gate reached.","Refractor synchronized.","Outer coupler reached.","Transfer complete."];
  const update=(raw,notify=false)=>{
   value=clamp(Math.round(raw));range.value=value;output.value=value+"%";range.setAttribute("aria-valuetext",value+" percent, "+milestones[transferStage(value)]);tray.style.setProperty("--pct",value);tray.style.setProperty("--carrier",value*2.68+"px");
   let stage=transferStage(value);tray.dataset.stage=stage;
   for(const gate of this.root.querySelectorAll(".transfer-gate"))gate.classList.toggle("passed",Number(gate.dataset.gate)<=stage);
   if(stage!==milestone){milestone=stage;info.textContent=milestones[stage];if(notify)emit(this,"ion-transfer",{value,stage})}
  };
  const wake=()=>{active=true;run.textContent="Pause transfer";exact=value;last=0;raf=requestAnimationFrame(tick)};
  const sleep=()=>{active=false;cancelAnimationFrame(raf);raf=last=0;run.textContent=value>=100?"Run again":"Run transfer"};
  function tick(time){if(!active)return;if(last)exact+=Math.min(60,time-last)/36;last=time;update(exact,true);if(value>=100){sleep();return}raf=requestAnimationFrame(tick)}
  run.addEventListener("click",()=>{if(active){sleep();return}if(value>=100)update(0);wake()});
  this.find(".reset").addEventListener("click",()=>{sleep();update(0,true);run.textContent="Run transfer"});
  range.addEventListener("input",()=>{sleep();update(range.valueAsNumber,true);run.textContent=value>=100?"Run again":"Run transfer"});
  signal.addEventListener("abort",sleep,{once:true});update(0);
 }
}
export class IonChain extends Instrument {
 mount(){
  const points=[[44,93],[102,67],[160,87],[218,61],[276,86]];
  const rails=points.slice(0,-1).map(([x,y],i)=>`<path class="chain-link" data-edge="${i}" d="M${x} ${y}Q${(x+points[i+1][0])/2} ${Math.max(y,points[i+1][1])+12} ${points[i+1][0]} ${points[i+1][1]}"/>`).join("");
  const nodes=points.map(([x,y],i)=>`<g class="chain-node" data-node="${i}" transform="translate(${x} ${y})"><path d="M-13-9 0-16 13-9v18L0 16l-13-7Z"/><circle r="5"/><circle class="node-glow" r="10"/></g>`).join("");
  this.html('<div class="unit chain">'+scene('<path class="chain-bed" d="M24 104h272l-14 21H38Z"/>'+rails+nodes,"chain-diagram")+'<div class="actions slots" role="group" aria-label="Chain links">'+points.map((_,i)=>'<button type="button" data-index="'+i+'">'+(i+1)+'</button>').join("")+'</div><button type="button" class="reset">Reset chain</button>'+status+'</div>');
  let first=2,last=2;const info=this.find(".status"), buttons=[...this.root.querySelectorAll(".slots button")];
  const render=(notify=false)=>{
   for(const node of this.root.querySelectorAll(".chain-node")){const i=Number(node.dataset.node);node.classList.toggle("live",i>=first&&i<=last);node.classList.toggle("available",i===first-1||i===last+1)}
   for(const edge of this.root.querySelectorAll(".chain-link")){const i=Number(edge.dataset.edge);edge.classList.toggle("live",i>=first&&i<last)}
   buttons.forEach((b,i)=>{const linked=i>=first&&i<=last;b.setAttribute("aria-pressed",String(linked));b.setAttribute("aria-label","Link "+(i+1)+(linked?", connected":""));b.setAttribute("aria-disabled",String(linked ? first===last||i!==first&&i!==last : i!==first-1&&i!==last+1))});
   info.textContent=(last-first+1)+" of 5 connected.";
   if(notify)emit(this,"ion-chain",{first:first+1,last:last+1,count:last-first+1});
  };
  buttons.forEach((b,i)=>b.addEventListener("click",()=>{const old=first+":"+last;[first,last]=chainAction(first,last,i);if(old!==first+":"+last)render(true)}));
  this.find(".reset").addEventListener("click",()=>{first=last=2;render(true)});render();
 }
}
export class IonPolarity extends Instrument {
 mount(){
  const art=scene('<path class="door-pocket" d="M32 44h256v66H32Z"/><path class="door-rail" d="M37 50h246m-246 54h246"/><path class="magnet-field" d="M89 53q71-47 142 0M89 101q71 47 142 0M102 59q57-33 116 0M102 95q57 33 116 0"/><g class="door-leaf leaf-left"><path d="M66 50h86l7 10v34l-7 10H66Z"/><path class="door-stripe" d="M75 58h19v38H75Z"/><path class="pole-symbol" d="M116 77h14m-7-7v14"/></g><g class="door-leaf leaf-right"><path d="M254 50h-86l-7 10v34l7 10h86Z"/><path class="door-stripe" d="M245 58h-19v38h19Z"/><path class="pole-symbol pole-negative" d="M190 77h14"/><path class="pole-symbol pole-positive" d="M197 70v14"/></g><path class="pole-seam" d="M160 55v44"/>',"polarity-diagram");
  this.html('<div class="unit polarity" data-pole="neutral">'+art+'<fieldset><legend>Door polarity</legend><div class="actions">'+["Attract","Neutral","Repel"].map(word=>'<label class="radio"><input type="radio" name="ion-pole" value="'+word.toLowerCase()+'" '+(word==="Neutral"?"checked":"")+'><span>'+word+'</span></label>').join("")+'</div></fieldset>'+status+'</div>');
  const unit=this.find(".unit"), info=this.find(".status");
  const update=(polarity,notify=false)=>{unit.dataset.pole=polarity;info.textContent={attract:"Opposite poles: shutters drawn together.",neutral:"Field neutral: shutters centered.",repel:"Matching poles: shutters driven apart."}[polarity];if(notify)emit(this,"ion-polarity",{polarity})};
  for(const r of this.root.querySelectorAll("input"))r.addEventListener("change",()=>{if(r.checked)update(r.value,true)});update("neutral");
 }
}
export class IonReservoir extends Instrument {
 mount(signal){
  const art=scene('<defs><clipPath id="reservoir-clip"><rect x="82" y="28" width="156" height="96" rx="22"/></clipPath></defs><path class="reservoir-case" d="M99 20h122q25 0 25 25v54q0 33-25 35H99q-25-2-25-35V45q0-25 25-25Z"/><g clip-path="url(#reservoir-clip)"><path class="reservoir-fluid" d="M80 29Q120 22 160 29T240 29V126H80Z"/><path class="reservoir-foam" d="M84 27q38-8 76 0t76 0"/><circle class="bubble bubble-a" cx="114" cy="102" r="5"/><circle class="bubble bubble-b" cx="168" cy="88" r="3"/><circle class="bubble bubble-c" cx="203" cy="108" r="7"/></g><path class="reservoir-ticks" d="M92 53h13m-13 12h8m-8 12h13m-13 12h8m-8 12h13M235 53h-13m13 12h-8m8 12h-13m13 12h-8m8 12h-13"/><path class="drain-valve" d="M143 124h34v15l-7 7h-20l-7-7Z"/>',"reservoir-diagram");
  this.html('<div class="unit reservoir" data-flow="closed">'+art+'<label>Charge reserve <input type="range" min="0" max="100" value="76"></label><div class="actions"><button class="primary" type="button">Open drain</button><button class="reset" type="button">Refill</button><output aria-hidden="true">76%</output></div>'+status+'</div>');
  const unit=this.find(".unit"), range=this.find("input"), gate=this.find(".primary"), output=this.find("output"), info=this.find(".status");let value=76, initial=76, started=0, raf=0, moving=false, previous;
  const update=(raw,notify=false)=>{value=clamp(Math.round(raw));range.value=value;output.value=value+"%";unit.style.setProperty("--fluid",Math.round((1-value/100)*97)+"px");const l=value===0?"empty":value<31?"low":value<71?"reserve":"full";unit.dataset.level=l;range.setAttribute("aria-valuetext",value+" percent charge: "+l);if(l!==previous){info.textContent={empty:"Reservoir empty.",low:"Reserve is low.",reserve:"Usable reserve.",full:"Reservoir charged."}[l];previous=l;if(notify)emit(this,"ion-reservoir",{value,level:l})}};
  const close=()=>{moving=false;cancelAnimationFrame(raf);raf=0;gate.textContent="Open drain";unit.dataset.flow="closed"};
  const tick=t=>{if(!moving)return;const elapsed=t-started;update(initial*Math.exp(-elapsed/930)-(elapsed/320),true);if(!value){close();return}raf=requestAnimationFrame(tick)};
  gate.addEventListener("click",()=>{if(moving){close();return}if(!value)return;moving=true;started=performance.now();initial=value;unit.dataset.flow="open";gate.textContent="Close drain";raf=requestAnimationFrame(tick)});
  this.find(".reset").addEventListener("click",()=>{close();update(100,true)});
  range.addEventListener("input",()=>{close();update(range.valueAsNumber,true)});
  signal.addEventListener("abort",close,{once:true});update(76);
 }
}
export const ionComponents=Object.freeze({"ion-counterforce":IonCounterforce,"ion-charge":IonCharge,"ion-transfer":IonTransfer,"ion-chain":IonChain,"ion-polarity":IonPolarity,"ion-reservoir":IonReservoir});
export function registerIonCanticle(registry=globalThis.customElements){if(!registry)return false;registerCounterforce(registry);for(const [name,cls] of Object.entries(ionComponents))if(!registry.get(name))registry.define(name,cls);return true}
registerIonCanticle();
