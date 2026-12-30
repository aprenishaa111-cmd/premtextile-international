import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ButtonLabel } from './ActionButton.jsx';
import './home-product-showcase.css';

gsap.registerPlugin(ScrollTrigger);
const label = item => item.id === 'kids-pets' ? 'Pets' : item.name;
const distance = (i, active, count) => ((i - active + count * 1.5) % count) - count / 2;

export default function HomeProductShowcase({ items, showIntro = true }) {
  const stage = useRef(null);
  const pin = useRef(null);
  const api = useRef(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(()=>window.innerWidth);
  const gesture = useRef(null);
  const dragged = useRef(false);

  useLayoutEffect(()=>{
    const resize=()=>setViewportWidth(window.innerWidth);
    window.addEventListener('resize',resize);
    return ()=>window.removeEventListener('resize',resize);
  },[]);

  useLayoutEffect(() => {
    const el=stage.current, wrapper=pin.current;
    const cards=[...el.querySelectorAll('.gallery__item')];
    const images=cards.map(card=>card.querySelector('.gallery__image'));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let base=0,side=0,step=0,spread=0,gap=0,lastWidth=0;
    let intro, browse, trigger, scrollTween, requestedOpen=-1;
    const panels=cards.map(card=>{
      const panel=card.querySelector('.gallery__panel');
      const tl=gsap.timeline({paused:true});
      gsap.set(panel,{yPercent:-100,opacity:0});
      tl.to(panel,{yPercent:0,opacity:1,duration:.55,ease:'power3.out'},0)
        .fromTo(card.querySelector('.gallery__panel-title'),{yPercent:-100},
          {yPercent:0,duration:.4,ease:'power3.out'},.08)
        .fromTo(card.querySelectorAll('.gallery__panel-copy, .gallery__view'),{y:-8,opacity:0},
          {y:0,opacity:1,duration:.4,stagger:.08,ease:'power2.out'},.12);
      return tl;
    });
    const show=(i,open)=>{
      if(i<0||i>=cards.length)return;
      cards[i].dataset.open=String(open);
      cards[i].querySelector('.gallery__panel-clip').inert=!open;
      if(reduced)panels[i].progress(open?1:0).pause();
      else open?panels[i].play():panels[i].reverse();
    };
    const measure=()=>{
      const width=el.clientWidth;
      if(!width)return;
      lastWidth=width;
      base=Math.min(width*(width<600?.64:.44),550);
      side=base*.6;
      step=(base+side)/2+Math.min(24,width*.018);
      gap=Math.min(12,width*.012);
      spread=(width-gap*(cards.length-1))/cards.length;
      let maxPanel=0;
      cards.forEach(card=>{
        const panel=card.querySelector('.gallery__panel');
        panel.style.width=base+'px';
        maxPanel=Math.max(maxPanel,panel.offsetHeight);
        panel.style.width='';
      });
      wrapper.style.setProperty('--image-height',base*8/11+'px');
      wrapper.style.setProperty('--panel-space',maxPanel+'px');
    };
    const position=(i,index)=>{
      const d=distance(i,index,cards.length);
      return {xPercent:-50,x:d*step,y:d===0?0:(base-side)*4/11,
        width:d===0?base:side,rotation:0,opacity:Math.abs(d)<=1?1:0,zIndex:d===0?4:2};
    };
    const apply=index=>cards.forEach((card,i)=>{
      gsap.set(card,position(i,index));
      gsap.set(images[i],{opacity:i===index?1:.45});
    });
    const setSelected=index=>{
      if(activeRef.current===index)return;
      cards.forEach((_,i)=>show(i,false));
      activeRef.current=index;
      setActive(index);
      if(requestedOpen===index){show(index,true);requestedOpen=-1}
    };
    const ctx=gsap.context(()=>{
      measure();
      if(reduced){apply(activeRef.current);return}
      const introHeader=wrapper.parentElement.querySelector('.catalogue__intro');
      if(showIntro && introHeader){
        gsap.fromTo(introHeader.querySelectorAll('.catalogue__intro-line > span'),{
          xPercent:-100
        },{
          xPercent:0,duration:1.2,stagger:.15,ease:'power3.out',
          scrollTrigger:{trigger:introHeader,start:'top 90%',once:true,invalidateOnRefresh:true}
        });
      }
      const first=0;
      intro=gsap.timeline({paused:true});
      cards.forEach((card,i)=>{
        const order=i-(cards.length-1)/2;
        const startX=order*12;
        const spreadX=order*(spread+gap);
        const final=position(i,first);
        // Spread in category order before the camera moves into the focused view.
        const linearX=i*step;
        intro.fromTo(card,{xPercent:-50,x:startX,y:order*5+32,width:base,rotation:0,opacity:1,zIndex:i+1},
          {x:order*5,y:order*2+12,width:base,duration:1.3,ease:'power2.inOut'},i*.1)
          .to(card,{x:spreadX,y:(base-spread)*4/11,width:spread,rotation:0,
            duration:2.1,ease:'power2.inOut'},2.7+i*.1)
          .to(card,{x:linearX,y:i===0?0:(base-side)*4/11,width:i===0?base:side,
            duration:1.15,ease:'power2.inOut'},6.1);
        intro.fromTo(images[i],{opacity:1},{opacity:1,duration:.01,immediateRender:true},0);
        if(i>0)intro.to(images[i],{opacity:.45,duration:1.15,ease:'power2.inOut'},6.1);
        if(i>1){
          intro.to(card,{opacity:0,duration:.25,ease:'power1.inOut'},7);
          intro.set(card,{...final,opacity:0},7.27);
        }
        // The previous collection enters from the left after wrapping outside the viewport.
        if(i===cards.length-1){
          intro.set(card,{...final,x:-step*2,opacity:0},7.27)
            .to(card,{...final,duration:.55,ease:'power2.inOut'},7.27);
        }
        intro.set(card,{zIndex:i===0?4:2},7.83);
      });
      browse=gsap.timeline({paused:true});
      for(let index=0;index<cards.length-1;index++){
        cards.forEach((card,i)=>{
          const from=position(i,index),to=position(i,index+1);
          // Hidden cards can wrap outside the viewport without crossing the focal card.
          if(Math.abs(from.x-to.x)>step*3 && Math.abs(distance(i,index,cards.length))>1 &&
            Math.abs(distance(i,index+1,cards.length))>1) {
            browse.set(card,to,index);
          } else {
            browse.fromTo(card,from,{...to,duration:1,ease:'power2.inOut',immediateRender:false},index);
          }
          browse.fromTo(images[i],{opacity:i===index?1:.45},
            {opacity:i===index+1?1:.45,duration:1,ease:'power2.inOut',immediateRender:false},index);
        });
      }
      const entranceDistance=innerWidth<760?Math.max(480,innerHeight*.75):Math.max(1600,innerHeight*1.7);
      const categoryDistance=innerWidth<760?Math.max(160,innerHeight*.27):500;
      const render=pixels=>{
        const entranceProgress=Math.min(1,pixels/entranceDistance);
        const categoryProgress=Math.max(0,Math.min(cards.length-1,(pixels-entranceDistance)/categoryDistance));
        if(entranceProgress<1)intro.progress(entranceProgress);
        else {
          intro.progress(1);
          browse.progress(categoryProgress/(cards.length-1));
        }
        setSelected(Math.round(categoryProgress));
      };
      const motion={pixels:0};
      const total=entranceDistance+categoryDistance*(cards.length-1);
      const driver=gsap.to(motion,{pixels:total,ease:'none',onUpdate:()=>render(motion.pixels),scrollTrigger:{
        trigger:wrapper,pin:wrapper,pinSpacing:true,scrub:1.2,
        start:()=> 'top top+=' + Math.round(Math.min(96,innerHeight*.11)),
        end:()=> '+='+total,invalidateOnRefresh:true
      }});
      trigger=driver.scrollTrigger;
      trigger.galleryEntrance=entranceDistance;
      trigger.galleryStep=categoryDistance;
      render(motion.pixels);
    },el);
    const cancelScroll=()=>{scrollTween?.kill();scrollTween=null;requestedOpen=-1};
    window.addEventListener('wheel',cancelScroll,{passive:true});
    window.addEventListener('touchstart',cancelScroll,{passive:true});
    const observer=new ResizeObserver(()=>{
      if(Math.abs(el.clientWidth-lastWidth)<1)return;
      // Rebuild measured timelines on a width change.
      measure();
      if(reduced)apply(activeRef.current);
      else {intro?.invalidate();browse?.invalidate();ScrollTrigger.refresh()}
    });
    observer.observe(el);
    const outside=e=>{if(!el.contains(e.target))cards.forEach((_,i)=>show(i,false))};
    document.addEventListener('pointerdown',outside);
    api.current={
      select(index,open=false){
        const next=Math.max(0,Math.min(cards.length-1,index));
        cards.forEach((_,i)=>show(i,false));
        if(reduced||!trigger){
          setSelected(next);
          if(reduced)apply(next);
          if(open)show(next,true);
          return;
        }
        cancelScroll();
        requestedOpen=open?next:-1;
        if(next===activeRef.current&&open){show(next,true);requestedOpen=-1}
        const destination=trigger.start+trigger.galleryEntrance+next*trigger.galleryStep;
        const proxy={value:trigger.scroll()};
        scrollTween=gsap.to(proxy,{value:destination,duration:Math.min(1.1,.45+Math.abs(next-activeRef.current)*.12),
          ease:'power2.inOut',onUpdate:()=>{trigger.scroll(proxy.value);ScrollTrigger.update()},
          onComplete:()=>{scrollTween=null;if(open&&activeRef.current===next){show(next,true);requestedOpen=-1}}});
      },
      show(i,open){show(i,open)}
    };
    // Handle only horizontal intent inside the gallery. Vertical wheel input
    // remains native and drives the existing ScrollTrigger pin.
    let wheelSum=0, wheelLast=0, wheelLock=0;
    const horizontalWheel=e=>{
      if(e.ctrlKey || Math.abs(e.deltaX)<=Math.abs(e.deltaY) || Math.abs(e.deltaX)<1)return;
      const direction=Math.sign(e.deltaX);
      const next=activeRef.current+direction;
      if(next<0 || next>=cards.length)return;
      e.preventDefault();
      e.stopPropagation();
      const now=performance.now();
      if(now-wheelLast>180)wheelSum=0;
      wheelLast=now;
      if(now<wheelLock)return;
      const unit=e.deltaMode===1?16:e.deltaMode===2?el.clientWidth:1;
      wheelSum+=e.deltaX*unit;
      if(Math.abs(wheelSum)>=45){
        api.current?.select(activeRef.current+Math.sign(wheelSum));
        wheelSum=0;
        wheelLock=now+450;
      }
    };
    el.addEventListener('wheel',horizontalWheel,{passive:false});
    document.fonts?.ready.then(()=>{if(el.isConnected)ScrollTrigger.refresh()});
    return ()=>{
      api.current=null;observer.disconnect();cancelScroll();
      el.removeEventListener('wheel',horizontalWheel);
      window.removeEventListener('wheel',cancelScroll);window.removeEventListener('touchstart',cancelScroll);
      document.removeEventListener('pointerdown',outside);
      panels.forEach(t=>t.kill());ctx.revert();
    };
  }, [items,viewportWidth]);
  function select(i, open=false) {
    api.current?.select(i,open);
    setActive(activeRef.current);
  }
  function down(e) {
    if(e.button!==0)return;
    gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId,time:performance.now()};
    dragged.current=false;
  }
  function move(e) {
    const g=gesture.current;
    if(!g||g.id!==e.pointerId)return;
    if(Math.abs(e.clientX-g.x)>15 && Math.abs(e.clientX-g.x)>Math.abs(e.clientY-g.y)) {
      dragged.current=true;
      if(!e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.setPointerCapture(e.pointerId);
    }
  }
  function up(e) {
    const g=gesture.current;
    if(!g)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)) {
      const velocity=Math.abs(dx)/Math.max(1,performance.now()-g.time);
      const steps=Math.min(3,Math.max(1,Math.round(Math.abs(dx)/Math.max(160,stage.current.clientWidth*.4)*(1+velocity))));
      select(activeRef.current+(dx<0?steps:-steps),e.pointerType==='touch');
    }
    gesture.current=null;
  }

  return <section className="catalogue" aria-labelledby="products-title">
    <div className="catalogue__inner">
      {showIntro && <header className="catalogue__intro">
        <h2 id="products-title" className="catalogue__intro-line"><span>Products</span></h2>
        <h3 className="catalogue__intro-subtitle catalogue__intro-line"><span>Explore Our Exquisite Collection of Home Textiles</span></h3>
        <p className="catalogue__intro-copy catalogue__intro-line"><span>Prem Textiles International specializes in various fabric blends to meet diverse customer preferences and needs.</span></p>
      </header>}
      <div ref={pin} className="gallery__browse">
      <div ref={stage} className="gallery" role="region" aria-label="Product collections carousel"
        onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={()=>{gesture.current=null;dragged.current=false}}
        onKeyDown={e=>{if(e.key==='Escape'){items.forEach((_,i)=>api.current?.show(i,false));return}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();select(activeRef.current+(e.key==='ArrowRight'?1:-1));
        }}}>
        {items.map((item,i)=>{
          const visible=Math.abs(distance(i,active,items.length))<=1;
          return <article key={item.id} className={'gallery__item'+(i===active?' is-active':'')+(visible?' is-visible':'')}
            onPointerEnter={e=>{if(e.pointerType==='mouse'&&i===active)api.current?.show(i,true)}}
            onPointerLeave={e=>{if(e.pointerType==='mouse'&&!document.activeElement?.matches(':focus-visible'))api.current?.show(i,false)}}
            onFocus={e=>{if(e.target.matches(':focus-visible'))api.current?.show(i,true)}}
            onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))api.current?.show(i,false)}}>
            <button className="gallery__image" type="button" aria-label={'Select '+label(item)}
              aria-pressed={i===active} tabIndex={visible?0:-1}
              onClick={e=>{if(dragged.current){dragged.current=false;return}
                select(i,true);}}>
              <img src={'/'+item.src.replace(/^\//,'')} alt={item.alt} draggable="false" loading="lazy" />
            </button>
            <div className="gallery__panel-clip" inert>
              <div className="gallery__panel">
                <span className="gallery__label">Products</span>
                <h3><span className="gallery__title-mask"><span className="gallery__panel-title">{label(item)}</span></span></h3>
                <p className="gallery__panel-copy">{item.description.split('. ').at(0)}.</p>
                <a className="gallery__view btn" href={'/products/'+item.id} tabIndex={visible?0:-1}><ButtonLabel>Explore Collection</ButtonLabel></a>
              </div>
            </div>
          </article>;
        })}
      </div>
      <div className="gallery__controls" aria-label="Collection navigation">
        <button type="button" onClick={()=>select(active-1)} aria-label="Previous collection">‹</button>
        <div className="gallery__dots">{items.map((item,i)=><button key={item.id} type="button"
          aria-label={label(item)} aria-current={i===active?'true':undefined} onClick={()=>select(i)} />)}</div>
        <button type="button" onClick={()=>select(active+1)} aria-label="Next collection">›</button>
      </div>
      </div>
    </div>
  </section>;
}


