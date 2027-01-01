// Measure text on the actual page. Only the local text fragments are typeset
// a second time, so links, image galleries and forms never get duplicated.
const copy = "h1,h2,h3,h4,h5,h6,p,dt,dd,label,summary,small,a,button,figcaption,[data-reveal],.ac-meta,.aeq-info,.ac-cue";
const omit = "dialog,input,select,textarea,[contenteditable],[disabled],[aria-disabled=true],nextjs-portal";
type Line = { x:number; y:number; right:number; height:number; size:number; element:HTMLSpanElement };

function typeset(block: Element) {
  const box = block.getBoundingClientRect();
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const lines: Line[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    const text = node.nodeValue ?? "";
    if (!parent || !text.trim() || parent.closest("svg,script,style,select,textarea,[hidden],.sr-only")) continue;
    const style = getComputedStyle(parent);
    if (style.visibility === "hidden" || +style.opacity < .1) continue;
    range.selectNodeContents(node);
    const rects = Array.from(range.getClientRects()).filter(r=>r.width > 0);
    let start = 0;
    for (let j=0; j<rects.length; j++) {
      const rect = rects[j];
      // Locate a soft line break without measuring each character.
      let end = text.length;
      if (j < rects.length-1) {
        let left = start, right = end;
        while (right-left > 1) {
          const mid = (left+right) >>> 1;
          range.setEnd(node, mid);
          if (range.getBoundingClientRect().bottom > rect.bottom + .5) right=mid;
          else left=mid;
        }
        end = left;
      }
      const value = text.slice(start, end).replace(/\s+/g," ");
      start = end;
      if (!value.trim()) continue;
      const span = document.createElement("span");
      span.textContent = value;
      const x = rect.left-box.left, y = rect.top-box.top;
      Object.assign(span.style, {
        left:x+"px", top:y+"px", lineHeight:rect.height+"px",
        fontFamily:style.fontFamily, fontWeight:style.fontWeight, fontSize:style.fontSize,
        letterSpacing:style.letterSpacing, wordSpacing:style.wordSpacing,
        fontStyle:style.fontStyle, fontStretch:style.fontStretch, fontKerning:style.fontKerning,
        fontVariationSettings:style.fontVariationSettings, fontFeatureSettings:style.fontFeatureSettings,
        textTransform:style.textTransform, direction:style.direction
      });
      if (parent.closest("em")) span.className="au-emphasis";
      lines.push({x,y,right:x+rect.width,height:rect.height,size:parseFloat(style.fontSize),element:span});
    }
  }
  return lines;
}

export function mountLens(cursor: HTMLElement, initial?: PointerEvent) {
  const type = cursor.querySelector<HTMLElement>(".au-type")!;
  const root = document.documentElement;
  const forced = matchMedia("(forced-colors: active)");
  const listeners = new AbortController();
  const opts = {passive:true, signal:listeners.signal};
  let frame=0, x=initial?.clientX ?? 0, y=initial?.clientY ?? 0, visible=!!initial;
  let current: Element | null = null;
  let lines: Line[] = [];
  const schedule = () => {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  };
  const invalidate = () => {
    current = null;
    lines = [];
    schedule();
  };
  const observer = new MutationObserver(invalidate);
  function hide() {
    visible = false;
    cancelAnimationFrame(frame);
    frame=0;
    observer.disconnect();
    current=null;
    lines=[];
    root.removeAttribute("data-au-pointer");
  }
  function draw() {
    frame=0;
    const el = document.elementFromPoint(x,y);
    if (!el || forced.matches || el.closest(omit) || document.querySelector("dialog[open]")) {
      hide();
      return;
    }
    const block = el.closest(copy) ?? el.closest("span,strong,em,b");
    if (block !== current) {
      observer.disconnect();
      lines = block ? typeset(block) : [];
      current = block;
      if (block) observer.observe(block,{subtree:true,childList:true,characterData:true});
      type.replaceChildren(...lines.map(line=>line.element));
    }
    const box=block?.getBoundingClientRect();
    const localX=x-(box?.left ?? 0), localY=y-(box?.top ?? 0);
    const hit = lines.find(l=>localX >= l.x-4 && localX <= l.right+4 &&
      localY >= l.y-3 && localY <= l.y+l.height+3);
    const mode = el.closest("a[href],button,summary") ? "link" : el.closest("[data-orbit] canvas") ?
      "turn" : el.closest("#projects [data-held]") ? "drag" : "plain";
    if (hit) {
      const zoom = hit.size >= 90 ? 1.45 : hit.size >= 42 ? 1.65 : 2;
      type.style.transform = "scale("+zoom+") translate("+(-localX)+"px,"+(-localY)+"px)";
    }
    cursor.toggleAttribute("data-magnify", Boolean(hit));
    if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
    cursor.style.transform = "translate3d("+x+"px,"+y+"px,0)";
    if (!root.hasAttribute("data-au-pointer")) root.setAttribute("data-au-pointer","");
  }
  function follow(e:PointerEvent) {
    if (e.pointerType!=="mouse" || e.buttons) {
      if (visible) hide();
      return;
    }
    visible=true;
    x=e.clientX;
    y=e.clientY;
    schedule();
  }
  document.addEventListener("pointermove",follow,opts);
  document.addEventListener("pointerup",follow,opts);
  document.addEventListener("pointerdown",hide,opts);
  document.addEventListener("pointercancel",hide,opts);
  document.addEventListener("pointerleave",hide,opts);
  document.addEventListener("keydown",hide,opts);
  document.addEventListener("scroll",schedule,opts);
  document.addEventListener("transitionend",schedule,opts);
  document.addEventListener("animationend",schedule,opts);
  document.fonts.addEventListener("loadingdone",invalidate,opts);
  window.addEventListener("resize",invalidate,opts);
  window.addEventListener("blur",hide,opts);
  window.addEventListener("pagehide",hide,opts);
  forced.addEventListener("change",hide,opts);
  schedule();
  return () => { listeners.abort(); hide(); };
}
