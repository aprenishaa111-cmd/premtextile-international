import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import content from '../data/editorial-content.json';
import ClienteleGlobe from './ClienteleGlobe.jsx';
import './clientele-story.css';

gsap.registerPlugin(ScrollTrigger, SplitText);
const blocks = content.clientele.sections[1].blocks;
const first = blocks.findIndex(b => b.tag === 'h3');
const partnership = [];
blocks.slice(first).forEach(b => {
  if (b.tag === 'h3') partnership.push([b]);
  else partnership[partnership.length - 1].push(b);
});
const statement = partnership[0];
const panels = partnership.slice(1);
const logos = [
  ['Walmart',130,24,180,61],['Dunelm',320,24,169,61],['Auchan',493,24,188,61],['TK Maxx',690,24,189,61],
  ['HomeGoods',125,106,180,59],['Dollar General',320,106,185,59],['Penneys',510,106,150,59],['Mud Pie',670,106,130,59],
  ['Sheridan',125,175,160,72],['Tesco Home Studio',315,175,120,72],['Carrefour',445,175,120,72],['Sierra',575,175,160,72],
  ['HomeSense',120,255,175,97],['Aldi',320,255,100,97],['Nitori',435,255,115,97],['Marshalls',565,255,170,97]
];

function BrandMark({ item: [name,x,y,w,h] }) {
  return <svg viewBox={x+' '+y+' '+w+' '+h} role="img" aria-label={name} className="client-story__brand-art">
    <svg x={x} y={y} width={w} height={h} viewBox={x+' '+y+' '+w+' '+h} overflow="hidden">
      <image href="/prem-editorial/clientele-brands.png" width="1036" height="374" />
    </svg>
  </svg>;
}

function SplitHeading({ as: Tag='h2', children, lines }) {
  const rows=lines || [children];
  return <Tag className="client-story__heading" aria-label={rows.join(' ')}>
    <span aria-hidden="true">{rows.map((row,r)=><span className="client-story__heading-line" key={r}>
      {row.split(' ').map((word,i)=><span key={i}>
        {i>0&&' '}<span className="client-story__word">{Array.from(word).map((letter,j)=>
          <span className="client-story__letter" key={j}><span>{letter}</span></span>)}</span>
      </span>)}
    </span>)}</span>
  </Tag>;
}

function Statistic({ value, label }) {
  return <div className="client-story__stat">
    <strong aria-label={value} data-stat={value}>
      {Array.from(value,(digit,i)=> /\d/.test(digit) ? <span className="client-story__digit" aria-hidden="true" key={i}>
        {value==='1977' ? <span className="client-story__year-digit">{digit}</span> :
          <span className="client-story__digit-track" data-target={digit} style={{'--target':digit}}>
            {Array.from({length:10},(_,n)=><span key={n}>{n}</span>)}
          </span>}
      </span> : <span aria-hidden="true" key={i}>{digit}</span>)}
    </strong>
    <span>{label}</span>
  </div>;
}

function BrandExhibition() {
  const grid = useRef(null);
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = grid.current;
    const ctx = gsap.context(() => {
      [...el.children].forEach((item,i)=>{
        const art=item.querySelector('.client-story__brand-art');
        gsap.fromTo(art, { clipPath: i%2 ?
          'polygon(100% 0%, 100% 0%, 100% 100%, 90% 100%)' :
          'polygon(0% 0%, 10% 0%, 0% 100%, 0% 100%)', y:12 }, {
          clipPath:'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',y:0,ease:'none',
          scrollTrigger:{trigger:el,start:'top '+(95-i*.6)+'%',end:'top '+(40-i*.6)+'%',scrub:1}
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);
  return <div ref={grid} className="client-story__brands">
    {logos.map(item => <div key={item[0]} className="client-story__brand">
      <BrandMark item={item} />
    </div>)}
  </div>;
}

function Partnership() {
  const [active,setActive]=useState(0);
  const list=useRef(null), indicator=useRef(null), copy=useRef(null);
  useLayoutEffect(()=>{
    const buttons=[...list.current.querySelectorAll('button')];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const position=()=>{
      const button=buttons[active];
      gsap.to(indicator.current,{y:button.offsetTop,height:button.offsetHeight,duration:reduced?0:.45,ease:'power2.inOut',overwrite:true});
    };
    position();
    const observer=new ResizeObserver(position);
    observer.observe(list.current);
    const entries=[...copy.current.children];
    const tween=gsap.to(entries,{clipPath:i=>i===active?'inset(0% 0 0 0)':'inset(100% 0 0 0)',
      opacity:i=>i===active?1:0,y:i=>i===active?0:8,duration:reduced?0:.45,ease:'power2.out',overwrite:true});
    return ()=>{observer.disconnect();tween.kill();gsap.killTweensOf(indicator.current)};
  },[active]);
  const keyDown=(e,i)=>{
    const next=e.key==='ArrowDown'?(i+1)%panels.length:e.key==='ArrowUp'?(i+panels.length-1)%panels.length:e.key==='Home'?0:e.key==='End'?panels.length-1:null;
    if(next===null)return;
    e.preventDefault();setActive(next);list.current.querySelectorAll('button')[next].focus();
  };
  return <div className="client-story__capabilities">
    <div ref={list} className="client-story__cap-list" role="tablist" aria-label="Capabilities" aria-orientation="vertical">
      <span ref={indicator} className="client-story__cap-indicator" aria-hidden="true" />
      {panels.map((card,i)=><button type="button" role="tab" key={card[0].text} id={'client-tab-'+i}
        aria-label={card[0].text} aria-controls={'client-panel-'+i} aria-selected={active===i} tabIndex={active===i?0:-1}
        onKeyDown={e=>keyDown(e,i)} onClick={()=>setActive(i)}>
        <span className="client-story__cap-title" aria-label={card[0].text}>
          {card[0].text.split(' ').map((word,w)=><span className="client-story__cap-word" aria-hidden="true" key={w}>
            {w>0&&' '}{Array.from(word,(letter,j)=><span className="client-story__cap-letter" style={{'--i':w*6+j}} key={j}><span>{letter}</span></span>)}
          </span>)}
        </span><span className="client-story__cap-arrow" aria-hidden="true">↗</span>
      </button>)}
    </div>
    <div ref={copy} className="client-story__cap-copy">
      {panels.map((card,i)=><div key={i} data-panel={i} id={'client-panel-'+i} role="tabpanel"
        aria-labelledby={'client-tab-'+i} aria-hidden={active!==i} inert={active!==i}>
        {card.slice(1).map((b,j)=><p key={j}>{b.text}</p>)}
      </div>)}
    </div>
  </div>;
}

export default function ClienteleStory() {
  const root=useRef(null), hero=useRef(null);
  useLayoutEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const el=root.current;
    let alive=true;
    const splits=[];
    const ctx=gsap.context(()=>{
      el.classList.add('has-stat-motion');
      const heroText=el.querySelector('.client-story__hero-head');
      gsap.timeline()
        .from(heroText.querySelector('.client-story__hero-label'),{y:8,opacity:0,duration:.4,ease:'power2.out'})
        .from(heroText.querySelectorAll('.client-story__hero-line > span'),
          {yPercent:105,duration:.65,stagger:.1,ease:'power3.out'},.12)
        .from(heroText.querySelector('.client-story__hero-description'),
          {y:12,opacity:0,duration:.55,ease:'power2.out'},.32);
      gsap.to(heroText,{y:-10,ease:'none',scrollTrigger:{
        trigger:el.querySelector('.client-story__hero'),start:'top top',end:'bottom 35%',scrub:.8
      }});
      const frame=el.querySelector('.client-story__photo-mask');
      gsap.fromTo(frame,{width:()=>window.innerWidth<=760?'92%':'72%'},
        {width:'100%',ease:'none',
          scrollTrigger:{trigger:el.querySelector('.client-story__hero'),start:'top top',end:'bottom 35%',scrub:.8,invalidateOnRefresh:true}});
      gsap.fromTo(el.querySelector('.client-story__photo img'),{scale:1,yPercent:0},
        {scale:1.12,yPercent:0,ease:'none',scrollTrigger:{trigger:el.querySelector('.client-story__hero'),start:'top top',end:'bottom 35%',scrub:.8}});
      gsap.utils.toArray('.client-story__heading',el).forEach(heading=>{
        const letters=heading.querySelectorAll('.client-story__letter > span');
        if (heading.getBoundingClientRect().top < window.innerHeight * .72) {
          gsap.from(letters,{yPercent:65,stagger:.012,duration:.7,ease:'power2.out'});
        } else {
          gsap.fromTo(letters,{yPercent:105,filter:'blur(2px)'},
            {yPercent:0,filter:'blur(0px)',stagger:.008,ease:'none',
              scrollTrigger:{trigger:heading,start:'top 98%',end:'top 68%',scrub:1}});
        }
      });
      el.querySelectorAll('.client-story__reveal-copy').forEach(node=>{
        const split=new SplitText(node,{type:'lines',mask:'lines',autoSplit:true,onSplit:self=>
          gsap.from(self.lines,{yPercent:75,opacity:.75,stagger:.04,ease:'none',
            scrollTrigger:{trigger:node,start:'top 98%',end:'bottom 75%',scrub:1}})
        });
        splits.push(split);
      });
      el.querySelectorAll('[data-stat]').forEach(node=>{
        const year=node.dataset.stat==='1977';
        const tracks=node.querySelectorAll(year?'.client-story__year-digit':'.client-story__digit-track');
        gsap.fromTo(tracks, {yPercent:year?100:0}, {
          yPercent:i=>year?0:-Number(tracks[i].dataset.target)*10, stagger:.035,ease:'none',
          scrollTrigger:{trigger:node,start:'top 98%',end:'top 70%',scrub:1}
        });
      });
    },el);
    const refresh=()=>{if(alive)ScrollTrigger.refresh()};
    document.fonts?.ready.then(refresh);
    const img=hero.current.querySelector('img');img.addEventListener('load',refresh);
    return ()=>{alive=false;img.removeEventListener('load',refresh);ctx.revert();splits.forEach(s=>s.revert());el.classList.remove('has-stat-motion')};
  },[]);
  return <div ref={root} className="client-story" data-header-theme="light">
    <section className="client-story__hero">
      <div className="client-story__hero-head">
        <p className="client-story__hero-label">Clientele</p>
        <h1>
          <span className="client-story__hero-line"><span>Building partnerships</span></span>{' '}
          <span className="client-story__hero-line"><span>across the globe.</span></span>
        </h1>
        <p className="client-story__hero-description">Connecting international retailers, importers and home furnishing brands with quality, craftsmanship and reliable textile solutions.</p>
      </div>
      <div className="client-story__photo-mask">
        <div ref={hero} className="client-story__photo">
          <img src="/prem-editorial/clientele-header.jpg" alt="Architectural exterior" fetchPriority="high" />
        </div>
      </div>
    </section>
    <section className="client-story__reach client-story__wrap">
      <div className="client-story__center-head">
        <SplitHeading>Trusted by Clients Across the Globe</SplitHeading>
        <div>{content.clientele.sections[0].blocks.filter(b=>b.tag==='p').map(b=><p className="client-story__reveal-copy" key={b.text}>{b.text}</p>)}</div>
      </div>
      <div className="client-story__stats">
        {[['25+','Export Markets'],['1977','Legacy Since'],['8','Product Categories']].map(([n,label])=>
          <Statistic key={label} value={n} label={label} />)}
      </div>
      <ClienteleGlobe />
    </section>
    <section className="client-story__customers client-story__wrap">
      <div className="client-story__center-head">
        <SplitHeading>{blocks.slice(0,first).find(b=>b.tag==='h2').text}</SplitHeading>
        <p className="client-story__reveal-copy">{blocks.slice(0,first).find(b=>b.tag==='p').text}</p>
      </div>
      <BrandExhibition />
    </section>
    <section className="client-story__partnership">
      <div className="client-story__wrap client-story__partnership-grid">
        <div>
          <SplitHeading lines={['Reliable execution.','Refined product development.','Consistent export delivery.']} />
          <ul>{statement.slice(1).filter(b=>b.tag==='li').map(b=><li key={b.text} className="client-story__reveal-copy">{b.text}</li>)}</ul>
        </div>
        <Partnership />
      </div>
    </section>
  </div>;
}
