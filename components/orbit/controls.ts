import { createModel } from "./models";
import { renderer } from "./drawModel";

const turn = 2*Math.PI;
const origin = Math.PI/4;
const elevation = .34;
const limit = (v:number) => Math.max(.16,Math.min(.91,v));

export function mountOrbit(host: HTMLElement, drawing: string) {
  const canvas=host.querySelector("canvas");
  const model=createModel(drawing);
  const context=canvas?.getContext("2d");
  if(!canvas || !context || !model) return;
  const draw=renderer(context,model);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const listeners=new AbortController();
  const options={signal:listeners.signal};
  let angle=origin, tilt=elevation, goal=origin, target=elevation;
  let frame=0, last=0, pointer:number|null=null, pos:{x:number;y:number}|null=null;
  let hovering=false;
  function render(now:number){
    frame=0;
    const amount=reduced.matches?1:1-Math.exp(-Math.min(60,now-last||16)/62);
    last=now;
    angle+=(goal-angle)*amount;
    tilt+=(target-tilt)*amount;
    if(Math.abs(goal-angle)+Math.abs(target-tilt)>.0005) requestDraw();
    else {angle=goal; tilt=target;}
    draw(angle,tilt,document.documentElement.dataset.theme==="dark");
    const bearing=(Math.round((angle-origin)/turn*360)%360+360)%360;
    host.dataset.bearing=String(bearing);
  }
  function requestDraw(){
    if(!frame)frame=requestAnimationFrame(render);
  }
  function size(){
    const ratio=Math.min(window.devicePixelRatio||1, matchMedia("(pointer:coarse)").matches ? 1.65 : 2.25);
    const w=Math.round(canvas!.clientWidth*ratio);
    const h=Math.round(canvas!.clientHeight*ratio);
    if(!w||!h)return;
    if(canvas!.width!==w)canvas!.width=w;
    if(canvas!.height!==h)canvas!.height=h;
    requestDraw();
  }
  function reset(){
    goal=origin+turn*Math.round((angle-origin)/turn);
    target=elevation;
    pos=null;
    requestDraw();
  }
  function rotate(step:number){
    goal+=step*Math.PI/6;
    requestDraw();
  }
  canvas.addEventListener("pointerenter",e=>{
    if(pointer!==null)return;
    hovering=e.pointerType==="mouse";
    pos={x:e.clientX,y:e.clientY};
  },options);
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0||pointer!==null)return;
    pointer=e.pointerId;
    canvas.setPointerCapture(pointer);
    pos={x:e.clientX,y:e.clientY};
    host.dataset.dragging="";
  },options);
  canvas.addEventListener("pointermove",e=>{
    if(!e.isPrimary)return;
    const drag=pointer===e.pointerId;
    if(!drag&&(!hovering||pointer!==null||reduced.matches||e.pointerType!=="mouse"))return;
    const prev=pos;
    pos={x:e.clientX,y:e.clientY};
    if(!prev)return;
    // A horizontal pass turns the entire model. Dragging allows finer control.
    const speed=(drag && e.pointerType === "mouse") ? .55 : 1;
    goal+=(e.clientX-prev.x)*turn*speed/Math.max(1,canvas.clientWidth);
    if(e.pointerType!=="touch") target=limit(target+(e.clientY-prev.y)*.64/Math.max(1,canvas.clientHeight));
    requestDraw();
  },options);
  canvas.addEventListener("pointerleave",()=>{
    if(pointer===null){hovering=false;pos=null;}
  },options);
  const end=(e:PointerEvent)=>{
    if(e.pointerId!==pointer)return;
    pointer=null;hovering=false;pos=null;
    delete host.dataset.dragging;
  };
  for (const type of ["pointerup","pointercancel","lostpointercapture"] as const)
    canvas.addEventListener(type,end,options);

  canvas.addEventListener("keydown",e=>{
    switch(e.key){
      case "ArrowLeft": rotate(-1);break;
      case "ArrowRight": rotate(1);break;
      case "ArrowUp":target=limit(target+.12);break;
      case "ArrowDown":target=limit(target-.12);break;
      case "Home":reset();break;
      default:return;
    }
    e.preventDefault();requestDraw();
  },options);
  canvas.addEventListener("dblclick",reset,options);
  host.querySelectorAll<HTMLButtonElement>("[data-spin]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const step=Number(btn.dataset.spin);
      if(step)rotate(step);else reset();
    },options);
  });
  const resize=new ResizeObserver(size);
  const theme=new MutationObserver(requestDraw);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  resize.observe(canvas);
  reduced.addEventListener("change",requestDraw,options);
  host.dataset.ready="";
  size();
  return ()=>{
    cancelAnimationFrame(frame);
    listeners.abort();resize.disconnect();theme.disconnect();
    delete host.dataset.ready;
    delete host.dataset.dragging;
    delete host.dataset.bearing;
  };
}

