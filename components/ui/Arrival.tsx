import { siteConfig } from "@/config/site";

// Decide before first paint. If storage or inline scripts are blocked, the site opens normally.
const start = `(function(){
  try {
    if (location.pathname !== '/' || location.hash || window.scrollY ||
        !matchMedia('(prefers-reduced-motion: no-preference)').matches ||
        sessionStorage.getItem('aurelle:arrival')) return;
    sessionStorage.setItem('aurelle:arrival','1');
    var root=document.documentElement;
    root.setAttribute('data-arrival','');
    var events=['pointerdown','wheel','keydown','touchstart','pagehide','hashchange'];
    function finish(){
      root.removeAttribute('data-arrival');
      events.forEach(function(event){window.removeEventListener(event,finish)});
    }
    events.forEach(function(event){window.addEventListener(event,finish,{passive:true})});
    setTimeout(finish,1600);
  } catch {}
})();`;

export default function Arrival() {
  return <>
    <script dangerouslySetInnerHTML={{ __html: start }} />
    <div className="au-arrival" aria-hidden="true">
      <div className="au-mark">
        <svg viewBox="0 0 344 196" fill="none" stroke="currentColor" strokeWidth="1" focusable="false">
          <g strokeWidth=".6" opacity=".45">
            <path d="M172 1v36m0 114v44M23 166h298M0 178h344M81 84h35m112 0h35M96 40h152M64 195l85-54m131 54-85-54M123 195l30-48m68 48-30-48"/>
            <circle cx="172" cy="94" r="82" strokeDasharray="2 5" />
          </g>
          {[0,1,2].map(i=><path key={i} className="au-vault" pathLength="1"
            d={`M${110+i*9} ${178-i*6} V84 a${62-i*9} ${62-i*9} 0 0 1 ${124-i*18} 0 V${178-i*6}`}/>
          )}
          <path d="M134 154h76m-94 18h112" strokeWidth=".7"/>
          <text x="172" y="132" textAnchor="middle" stroke="none" fill="currentColor"
            fontSize="82" fontFamily="var(--font-cormorant),serif">{siteConfig.name.slice(0,1).toUpperCase()}</text>
        </svg>
        <span>{siteConfig.name}</span>
      </div>
    </div>
  </>;
}
