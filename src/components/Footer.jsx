import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY, PRODUCTS } from '../data/site.js';
import { routePath } from '../data/routes.js';
import { ButtonLabel } from './ActionButton.jsx';

gsap.registerPlugin(ScrollTrigger);

const explore = [['Home','home'],['Products','products'],['Infrastructure','infrastructure']];
const company = [['About','about'],['Clientele','clientele'],['CSR','csr'],['Careers','careers']];
const levels = [75,50,25,0,25,50,75];
const edges = [0,12,24,36,64,76,88,100];

function Roll({text}) {
  return <span className="psf-roll" aria-hidden="true">
    {text.split(' ').map((word,w)=><span className="psf-word" key={w}>
      {w>0 && ' '}{Array.from(word,(letter,i)=><span className="psf-letter" key={i} style={{'--i':i+w*4}}>
        <span className="psf-letter-track"><span>{letter}</span><span>{letter}</span></span>
      </span>)}
    </span>)}
  </span>;
}

function useStairMotion(root, stairs) {
  useLayoutEffect(()=>{
    const media=gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const step=stairs.current;
      const state={progress:0};
      const lifts=levels.map(()=>({value:0}));
      const draw=()=>{
        const h=step.clientHeight||1;
        const pts=[];
        levels.forEach((level,i)=>{
          const p=Math.max(0,Math.min(1,state.progress*1.9-Math.min(i,6-i)*.28));
          const y=100-(100-level)*p-lifts[i].value/h*100*p;
          pts.push(edges[i]+'% '+y+'%',edges[i+1]+'% '+y+'%');
        });
        step.style.clipPath='polygon('+pts.join(',')+',100% 100%,0% 100%)';
      };
      let movers=[];
      const ctx=gsap.context(()=>{
        movers=lifts.map(lift=>gsap.quickTo(lift,'value',{duration:.42,ease:'power2.out',onUpdate:draw}));
        gsap.to(state,{progress:1,ease:'none',onUpdate:draw,scrollTrigger:{
          trigger:step,start:'top 98%',end:'top 67%',scrub:.8
        }});
        gsap.fromTo('.psf-name-line',{yPercent:105},{yPercent:0,stagger:.09,ease:'none',
          scrollTrigger:{trigger:root.current.querySelector('.psf-name'),start:'clamp(top 98%)',end:'clamp(top 70%)',scrub:.8}});
        gsap.fromTo('.psf-location',{y:10,opacity:0},{y:0,opacity:1,ease:'none',
          scrollTrigger:{trigger:root.current.querySelector('.psf-location'),start:'clamp(top 99%)',end:'clamp(top 88%)',scrub:.8}});
        draw();
      },root.current);
      const move=e=>{
        if(e.pointerType!=='mouse')return;
        const r=step.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*100;
        lifts.forEach((_,i)=>{
          const center=(edges[i]+edges[i+1])/2;
          const distance=Math.abs(x-center);
          movers[i](7*Math.max(0,1-distance/24));
        });
      };
      const leave=()=>movers.forEach(fn=>fn(0));
      step.addEventListener('pointermove',move);
      step.addEventListener('pointerleave',leave);
      return ()=>{
        step.removeEventListener('pointermove',move);step.removeEventListener('pointerleave',leave);
        movers.forEach(fn=>fn.tween.kill());ctx.revert();step.style.removeProperty('clip-path');
      };
    });
    return ()=>media.revert();
  },[root,stairs]);
}

export default function Footer({onNavigate,onEnquire}) {
  const root=useRef(null), stairs=useRef(null);
  useStairMotion(root,stairs);
  const navigate=(event,id)=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();onNavigate(id);
  };
  const links=items=>items.map(([label,id])=><li key={id}>
    <a href={routePath(id)} aria-label={label} onClick={e=>navigate(e,id)}><Roll text={label}/></a>
  </li>);
  return <footer ref={root} className="prem-stair-footer">
    <style>{footerStyles}</style>
    <div className="psf-upper" data-header-theme="light">
      <div className="psf-upper-grid">
        <div className="psf-invitation">
          <h2>Let’s create<br/>something together.</h2>
          <a className="psf-contact btn" href="/contact" aria-label="Contact us" onClick={e=>navigate(e,'contact')}>
            <ButtonLabel>Contact Us</ButtonLabel>
          </a>
          <details className="psf-details">
            <summary>Contact details</summary>
            <address>
              <p><strong>Head Office (Unit-1)</strong><br/>#32, Ramakrishnapuram East, Karur – 639 001, India</p>
              <p><strong>Unit-2</strong><br/>B5, C-17 Thalapatty, Manalmedu, Karur (Tk), Karur – 639 003, India</p>
              <p><a href="tel:+914324231986">+91 4324 231986</a> / <a href="tel:+914324232232">+91 4324 232232</a><br/>
                <a href={'mailto:'+COMPANY.email}>{COMPANY.email}</a></p>
            </address>
          </details>
        </div>
        <nav className="psf-nav" aria-label="Explore">
          <h3>Explore</h3><ul>{links(explore)}</ul>
        </nav>
        <nav className="psf-nav" aria-label="Company">
          <h3>Company</h3><ul>{links(company)}</ul>
          <details className="psf-details">
            <summary>More links</summary>
            <ul>{links([['Certifications','certifications'],['Sustainability','sustainability']])}
              {PRODUCTS.map(product=><li key={product.id}><a href="/contact"
                onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();onEnquire(product.name)}}>
                <Roll text={product.name}/><span className="psf-sr">{product.name}</span>
              </a></li>)}
            </ul>
          </details>
        </nav>
      </div>
    </div>
    <div className="psf-dark" data-header-theme="dark">
      <div ref={stairs} className="psf-stairs" aria-hidden="true" />
      <div className="psf-lower">
        <div className="psf-name" aria-label="Prem Textiles International">
          <span className="psf-name-mask"><span className="psf-name-line">PREM TEXTILES</span></span>
          <span className="psf-name-mask"><span className="psf-name-line">INTERNATIONAL</span></span>
        </div>
        <p className="psf-location">Karur, India</p>
        <div className="psf-bottom">
          <p>© Copyright {new Date().getFullYear()} Prem Textiles. All Rights Reserved</p>
          <button type="button" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </div>
  </footer>;
}

const footerStyles = `
.prem-stair-footer{--psf-ivory:#F5F1E8;--psf-dark:#141414;--psf-clay:#a85434;--psf-serif:var(--font-heading);background:var(--psf-ivory);color:var(--psf-dark);overflow-x:clip}
.prem-stair-footer *{box-sizing:border-box}
.prem-stair-footer a{color:inherit;text-decoration:none}
.prem-stair-footer button,.prem-stair-footer summary{cursor:pointer}
.prem-stair-footer :is(a,button,summary):focus-visible{outline:2px solid var(--psf-clay);outline-offset:4px}
.psf-upper{padding:clamp(48px,6vw,96px) var(--gutter,5vw) clamp(32px,4vw,64px)}
.psf-upper-grid,.psf-lower{max-width:1600px;margin-inline:auto}
.psf-upper-grid{display:grid;grid-template-columns:minmax(0,2.3fr) minmax(0,.8fr) minmax(0,.8fr);gap:clamp(24px,5vw,90px);align-items:start}
.psf-invitation h2{font:400 clamp(2.5rem,5.5vw,5rem)/1.08 var(--psf-serif);letter-spacing:-.04em;margin:0 0 24px;color:inherit}
.psf-nav h3{font:400 clamp(1.375rem,1.8vw,1.625rem)/1.2 var(--psf-serif);margin:0 0 16px;color:inherit}
.psf-nav ul{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.psf-nav a,.psf-details{font:400 clamp(1.0625rem,1.3vw,1.25rem)/1.45 var(--font-sans)}
.psf-nav a{display:inline-block}
.psf-roll{display:inline-block;white-space:pre;vertical-align:bottom}
.psf-word{display:inline-block;white-space:pre}
.psf-letter{display:inline-block;overflow:hidden;vertical-align:bottom;height:1.45em;line-height:1.45}
.psf-letter-track{display:flex;flex-direction:column;transition:transform .38s cubic-bezier(.2,.7,.2,1),color .3s;line-height:1.45}
.psf-letter-track>span{display:block}
.prem-stair-footer :is(a:hover,a:focus-visible) .psf-letter-track{transform:translateY(-50%);color:var(--psf-clay);transition-delay:calc(var(--i)*9ms)}
.prem-stair-footer .psf-contact:hover .psf-letter-track,.prem-stair-footer .psf-contact:focus-visible .psf-letter-track{color:#fff}
.psf-details{margin-top:18px;font-size:.95rem}
.psf-details summary{width:fit-content;color:#51473e}
.psf-details address{font-style:normal;max-width:48ch}
.psf-details p{margin:10px 0;line-height:1.55}
.psf-details address a{color:var(--psf-clay)}
.psf-details ul{margin-top:12px}
.psf-dark{color:var(--psf-ivory)}
.psf-stairs,.psf-lower{background:var(--psf-dark);color:var(--psf-ivory)}
.psf-stairs{height:clamp(56px,8vw,130px);clip-path:polygon(0 75%,12% 75%,12% 50%,24% 50%,24% 25%,36% 25%,36% 0,64% 0,64% 25%,76% 25%,76% 50%,88% 50%,88% 75%,100% 75%,100% 100%,0 100%)}
.psf-lower{padding:clamp(20px,2.5vw,42px) var(--gutter,5vw) 24px;text-align:center}
.psf-name{font:400 clamp(2.7rem,6.5vw,6rem)/1.04 var(--psf-serif);letter-spacing:-.035em}
.psf-name-mask,.psf-name-line{display:block}
.psf-name-mask{overflow:hidden;padding-block:.06em;margin-block:-.06em}
.psf-location{font:italic 400 clamp(1.25rem,2vw,1.8rem)/1.4 var(--psf-serif);margin:14px 0 0}
.psf-bottom{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:clamp(32px,5vw,80px);text-align:left}
.psf-bottom p,.psf-bottom button{font:400 clamp(.8125rem,1vw,.875rem)/1.5 var(--font-sans);margin:0;color:inherit}
.psf-bottom button{background:none;border:0;padding:6px 0;white-space:nowrap}
.psf-bottom button span{display:inline-block;transition:transform .3s}
.psf-bottom button:hover span{transform:translateY(-4px)}
.psf-sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
@media(max-width:760px){
 .psf-upper-grid{grid-template-columns:1fr 1fr;gap:28px 20px}
 .psf-invitation{grid-column:1/-1}
 .psf-upper{padding-inline:clamp(18px,5vw,40px)}
 .psf-lower{padding-inline:clamp(18px,5vw,40px)}
 .psf-name{font-size:clamp(2.25rem,8.7vw,4rem)}
 .psf-bottom{align-items:flex-start}
}
@media(prefers-reduced-motion:reduce){
 .prem-stair-footer *,.prem-stair-footer *::before,.prem-stair-footer *::after{transition:none!important;animation:none!important}
 .psf-letter-track{transform:none!important}
}
`;
