import { useLayoutEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MARKETS } from '../data/site.js';

gsap.registerPlugin(ScrollTrigger);

const coordinates = {
  US: [38,-98], FR: [46,2], ES: [40,-4], RO: [46,25], PL: [52,19],
  PT: [39,-8], IT: [42,12], BE: [50.5,4.5], AU: [-25,134], NZ: [-41,174],
  NL: [52,5], DE: [51,10], UK: [55,-3], JP: [36,138], SE: [62,15]
};
// Simplified continental coastlines for a restrained, untextured globe.
const land = [
  [[-168,70],[-130,72],[-110,78],[-60,60],[-53,48],[-82,25],[-98,17],[-88,15],[-107,24],[-125,48],[-145,58]],
  [[-81,12],[-65,10],[-48,-2],[-35,-8],[-48,-28],[-68,-55],[-76,-38],[-80,-5]],
  [[-52,60],[-20,68],[-25,82],[-58,83]],
  [[-17,36],[10,37],[34,31],[43,12],[51,10],[40,-15],[19,-35],[10,-30],[-1,5],[-17,15]],
  [[-10,36],[-10,58],[10,71],[33,70],[47,57],[68,69],[105,76],[148,66],[178,63],[160,48],[142,42],[130,33],[121,23],[108,7],[100,1],[92,21],[80,8],[69,24],[54,26],[43,12],[35,30],[22,40],[13,45],[4,43]],
  [[112,-11],[135,-12],[153,-27],[146,-39],[115,-34]],
  [[130,31],[141,45],[145,43],[137,33]], [[166,-34],[178,-38],[173,-47],[166,-44]],
  [[-8,50],[-5,59],[1,57],[2,51]], [[95,5],[106,-6],[118,-8],[125,-4],[116,2]],
];
function inside(lon, lat, poly) {
  let yes = false;
  for (let i=0,j=poly.length-1;i<poly.length;j=i++) {
    const [a,b]=poly[i], [c,d]=poly[j];
    if ((b>lat)!==(d>lat) && lon < (c-a)*(lat-b)/(d-b)+a) yes=!yes;
  }
  return yes;
}
function point(lat, lon, radius=1) {
  const a=lat*Math.PI/180, b=lon*Math.PI/180;
  return new THREE.Vector3(radius*Math.cos(a)*Math.sin(b), radius*Math.sin(a), radius*Math.cos(a)*Math.cos(b));
}

export default function ClienteleGlobe() {
  const host=useRef(null), labels=useRef([]), selectedRef=useRef(null);
  const [selected,setSelected]=useState(''), [ready,setReady]=useState(false);
  useLayoutEffect(()=>{
    const el=host.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let renderer;
    try { renderer=new THREE.WebGLRenderer({alpha:true,antialias:true}); } catch { return; }
    const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(34,1,.1,30);
    camera.position.set(0,.15,4.1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.setClearColor(0,0);
    el.prepend(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden','true');
    const group=new THREE.Group(); scene.add(group);
    const resources=[];
    const own=x=>{resources.push(x);return x};
    const sphere=new THREE.Mesh(own(new THREE.SphereGeometry(1,64,48)),own(new THREE.MeshStandardMaterial({color:0xe5d8c4,roughness:.95})));
    group.add(sphere);
    const dots=[];
    for(let lat=-58;lat<80;lat+=1.6) for(let lon=-178;lon<180;lon+=1.6) {
      if(land.some(p=>inside(lon,lat,p))) dots.push(...point(lat,lon,1.002).toArray());
    }
    const dotGeo=own(new THREE.BufferGeometry());
    dotGeo.setAttribute('position',new THREE.Float32BufferAttribute(dots,3));
    group.add(new THREE.Points(dotGeo,own(new THREE.PointsMaterial({color:0x655c50,size:.012,sizeAttenuation:true}))));
    const india=point(10.95,78.08,1.013);
    const routes=[], markers=[];
    const markerGeo=own(new THREE.SphereGeometry(.022,12,8));
    const markerMat=own(new THREE.MeshBasicMaterial({color:0xa85434}));
    group.add(new THREE.Mesh(own(new THREE.SphereGeometry(.035,12,8)),markerMat));
    group.children.at(-1).position.copy(india);
    MARKETS.forEach(([code])=>{
      const [lat,lon]=coordinates[code], end=point(lat,lon,1.015);
      const marker=new THREE.Mesh(markerGeo,markerMat); marker.position.copy(end); group.add(marker); markers.push(marker);
      const pts=[];
      for(let i=0;i<=64;i++){
        const t=i/64;
        pts.push(india.clone().lerp(end,t).normalize().multiplyScalar(1.014+Math.sin(t*Math.PI)*.19));
      }
      const geometry=own(new THREE.BufferGeometry().setFromPoints(pts));
      const line=new THREE.Line(geometry,own(new THREE.LineBasicMaterial({color:0xa85434,transparent:true,opacity:.58})));
      group.add(line); routes.push(geometry);
    });
    scene.add(new THREE.AmbientLight(0xfff5e5,2.1));
    const light=new THREE.DirectionalLight(0xffffff,2.2); light.position.set(-3,4,5);scene.add(light);
    group.rotation.y=-1.3;
    let width=1,height=1,frame=0,visible=false,drag=null,hover=-1,tx=0,ty=0,angle=-1.3,tilt=0,dead=false;
    let lastInteraction=performance.now();
    const progress={value:0}, projected=new THREE.Vector3(), world=new THREE.Vector3();
    const resize=()=>{width=el.clientWidth;height=el.clientHeight;if(!width||!height)return;
      renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();};
    const draw=()=>{
      frame=0;if(dead||!visible||document.hidden)return;
      if(!drag&&hover<0&&performance.now()-lastInteraction>2000) angle+=.001;
      group.rotation.y+=(angle+tx*.09-group.rotation.y)*.09;
      group.rotation.x+=(tilt+ty*.07-group.rotation.x)*.09;
      camera.position.z=4.5-progress.value*.4;
      group.updateMatrixWorld();camera.updateMatrixWorld();
      const occupied=[];
      markers.forEach((marker,i)=>{
        const highlighted=hover===i || selectedRef.current===MARKETS[i][0];
        const size=highlighted?1.8:1;
        marker.scale.lerp(new THREE.Vector3(size,size,size),.12);
        world.copy(marker.position).applyMatrix4(group.matrixWorld);
        projected.copy(world).project(camera);
        const label=labels.current[i];
        if(!label)return;
        const x=(projected.x+1)*width/2,y=(1-projected.y)*height/2;
        const front=world.z>.26 && progress.value>.65;
        const lw=label.offsetWidth||85,lh=label.offsetHeight||22;
        const lx=Math.max(lw/2+3,Math.min(width-lw/2-3,x));
        const ly=Math.max(lh/2+3,Math.min(height-lh/2-3,y-15));
        const collision=occupied.some(r=>Math.abs(r.x-lx)<(r.w+lw)/2+4&&Math.abs(r.y-ly)<(r.h+lh)/2+3);
        const show=front&&(!collision||highlighted);
        label.style.visibility=show?'visible':'hidden';
        label.style.left=lx+'px';label.style.top=ly+'px';
        if(show)occupied.push({x:lx,y:ly,w:lw,h:lh});
        routes[i].setDrawRange(0,Math.max(2,Math.round(65*progress.value)));
      });
      renderer.render(scene,camera);frame=requestAnimationFrame(draw);
    };
    const start=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)};
    const stop=()=>{cancelAnimationFrame(frame);frame=0};
    const ro=new ResizeObserver(resize);ro.observe(el);resize();
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?start():stop()});io.observe(el);
    const down=e=>{lastInteraction=performance.now();if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,start:e.clientX,moved:false};el.setPointerCapture(e.pointerId)};
    const move=e=>{
      lastInteraction=performance.now();
      const r=el.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;
      if(drag){if(Math.abs(e.clientX-drag.start)>5)drag.moved=true;
        if(drag.moved){angle+=(e.clientX-drag.x)*.008;tilt=Math.max(-.7,Math.min(.7,tilt+(e.clientY-drag.y)*.005));}
        drag.x=e.clientX;drag.y=e.clientY;
      } else {
        const button=e.target.closest('[data-market]');
        if(button){hover=Number(button.dataset.market);return;}
        hover=-1;let closest=22;
        markers.forEach((marker,i)=>{
          world.copy(marker.position).applyMatrix4(group.matrixWorld);
          if(world.z<.26)return;
          projected.copy(world).project(camera);
          const distance=Math.hypot((projected.x+1)*width/2-(e.clientX-r.left),
            (1-projected.y)*height/2-(e.clientY-r.top));
          if(distance<closest){closest=distance;hover=i;}
        });
      }
    };
    const end=()=>{
      if(drag&&!drag.moved&&hover>=0){
        const code=MARKETS[hover][0];selectedRef.current=code;setSelected(code);el.focusMarket?.(code);
      }
      drag=null;
    };
    const leave=()=>{tx=ty=0;hover=-1};
    const hoverLabel=e=>{const b=e.target.closest('[data-market]');hover=b?Number(b.dataset.market):-1};
    const visibility=()=>document.hidden?stop():start();
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
    el.addEventListener('pointerleave',leave);el.addEventListener('pointerover',hoverLabel);
    document.addEventListener('visibilitychange',visibility);
    const ctx=gsap.context(()=>{gsap.fromTo(progress,{value:0},{value:1,ease:'none',
      scrollTrigger:{trigger:el,start:'top 96%',end:'top 38%',scrub:1}})},el);
    el.focusMarket=code=>{const i=MARKETS.findIndex(([c])=>c===code);if(i<0)return;
      lastInteraction=performance.now();
      const [,lon]=coordinates[code];angle=-lon*Math.PI/180;tilt=coordinates[code][0]*Math.PI/180*.4;};
    setReady(true);
    return ()=>{
      dead=true;stop();ctx.revert();ro.disconnect();io.disconnect();
      el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);
      el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);
      el.removeEventListener('pointerleave',leave);el.removeEventListener('pointerover',hoverLabel);
      document.removeEventListener('visibilitychange',visibility);delete el.focusMarket;
      resources.forEach(r=>r.dispose());renderer.dispose();renderer.domElement.remove();scene.clear();
    };
  },[]);
  const choose=code=>{setSelected(code);selectedRef.current=code;host.current?.focusMarket?.(code)};
  return <div className="client-globe">
    <div ref={host} className={'client-globe__scene'+(ready?' is-ready':'')}>
      {MARKETS.map(([code,name],i)=><button key={code} ref={el=>{labels.current[i]=el}}
        data-market={i} type="button" tabIndex={-1} onClick={()=>choose(code)}>{name}</button>)}
    </div>
    <label className="client-globe__select">Explore markets
      <select value={selected} onChange={e=>choose(e.target.value)}>
        <option value="">Select a country</option>
        {MARKETS.map(([code,name])=><option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  </div>;
}
