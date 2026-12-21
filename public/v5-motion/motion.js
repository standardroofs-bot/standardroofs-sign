/* Pointer-driven 3D/parallax and staged transitions, with motion preferences respected. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(reduce.matches)return;
const controller=new AbortController(),observers=[];
window.addEventListener('v5dispose',()=>{controller.abort();observers.forEach(observer=>observer.disconnect())},{once:true});
const desktop=matchMedia('(hover: hover) and (pointer: fine)');
const root=document.documentElement;
root.classList.add('motion-ready');
/* Sleek top scroll progress hairline */
const progressBar=document.createElement('div');
progressBar.className='v5-scroll-progress';
progressBar.setAttribute('aria-hidden','true');
document.body.appendChild(progressBar);
window.addEventListener('v5dispose',()=>progressBar.remove(),{once:true});
const hero=$('.hero-showcase');
let scrollFrame=0;
const scroll=()=>{
  scrollFrame=0;
  const maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const progress=Math.max(0,Math.min(1,scrollY/maxScroll));
  progressBar.style.transform=`scaleX(${progress.toFixed(4)})`;
  if(!hero)return;
  const rect=hero.getBoundingClientRect();
  if(rect.bottom<0||rect.top>innerHeight)return;
  const shift=Math.max(-15,Math.min(32,(innerHeight*.65-rect.top)*.045));
  hero.style.setProperty('--hero-scroll',shift.toFixed(2)+'px');
};
function requestScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(scroll)}
window.addEventListener('scroll',requestScroll,{passive:true,signal:controller.signal});requestScroll();
if(hero){if(desktop.matches){hero.addEventListener('pointermove',e=>{const rect=hero.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;hero.style.setProperty('--hero-x',((x-.5)*30).toFixed(2)+'px');hero.style.setProperty('--hero-y',((y-.5)*24).toFixed(2)+'px');hero.style.setProperty('--hero-rx',((.5-y)*12).toFixed(2)+'deg');hero.style.setProperty('--hero-ry',((x-.5)*16).toFixed(2)+'deg');hero.style.setProperty('--glow-x',(x*100).toFixed(1)+'%');hero.style.setProperty('--glow-y',(y*100).toFixed(1)+'%')},{passive:true});hero.addEventListener('pointerleave',()=>{['--hero-x','--hero-y','--hero-rx','--hero-ry','--glow-x','--glow-y'].forEach(v=>hero.style.removeProperty(v))})}}
const surfaces=new WeakSet();
function addSurface(el,max=5){if(surfaces.has(el))return;surfaces.add(el);el.classList.add('motion-surface');if(!desktop.matches)return;el.addEventListener('pointerenter',()=>el.classList.add('is-hovered'));el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const nx=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),ny=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));el.style.setProperty('--tilt-x',((.5-ny)*max*2).toFixed(2)+'deg');el.style.setProperty('--tilt-y',((nx-.5)*max*2).toFixed(2)+'deg');el.style.setProperty('--mx',(nx*100).toFixed(1)+'%');el.style.setProperty('--my',(ny*100).toFixed(1)+'%')},{passive:true});el.addEventListener('pointerleave',()=>{el.classList.remove('is-hovered');el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg')})}
function addSurfaces(){
  $$('.plan').forEach(el=>addSurface(el,3.5));
  $$('.feature-visual').forEach(el=>addSurface(el,6));
  $$('.integrations-list button').forEach(el=>addSurface(el,3.5));
  $$('.wa-step').forEach(el=>addSurface(el,5));
  $$('.code-card').forEach(el=>addSurface(el,4.5));
  $$('.faq-cta-card').forEach(el=>addSurface(el,3));
  $$('.faq-list details').forEach(el=>addSurface(el,1.6));
}
addSurfaces();
/* Interactive 3D mouse-tracking on the Trust Seal and Industry Doc */
const trustArt=$('.trust-art');
if(trustArt&&desktop.matches){
  trustArt.addEventListener('pointermove',e=>{
    const r=trustArt.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    trustArt.style.setProperty('--trust-rx',(-y*18).toFixed(2)+'deg');
    trustArt.style.setProperty('--trust-ry',(x*24).toFixed(2)+'deg');
    trustArt.style.setProperty('--trust-tx',(x*18).toFixed(2)+'px');
    trustArt.style.setProperty('--trust-ty',(y*14).toFixed(2)+'px');
  },{passive:true});
  trustArt.addEventListener('pointerleave',()=>{
    ['--trust-rx','--trust-ry','--trust-tx','--trust-ty'].forEach(v=>trustArt.style.removeProperty(v));
  });
}
const product=$('.product-device');if(product&&desktop.matches){product.addEventListener('pointermove',e=>{const r=product.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;product.style.setProperty('--product-rx',(3-y*10).toFixed(2)+'deg');product.style.setProperty('--product-ry',(x*12).toFixed(2)+'deg');product.style.setProperty('--product-y','-7px')},{passive:true});product.addEventListener('pointerleave',()=>{product.style.removeProperty('--product-rx');product.style.removeProperty('--product-ry');product.style.removeProperty('--product-y')})}
if(desktop.matches)document.addEventListener('pointermove',e=>{const b=e.target.closest?.('.btn');if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty('--btn-x',(e.clientX-r.left)/r.width*100+'%');b.style.setProperty('--btn-y',(e.clientY-r.top)/r.height*100+'%')},{passive:true,signal:controller.signal});
function animateChange(el){if(!el)return;el.classList.remove('is-changing');void el.offsetWidth;el.classList.add('is-changing');clearTimeout(el._motionTimeout);el._motionTimeout=setTimeout(()=>el.classList.remove('is-changing'),700)}
const mutations=[['#tour-screen','#tour-screen'],['#phone-screen','#phone-screen'],['#demo-status','#demo-status'],['#industry-panel','#industry-panel']];
mutations.forEach(([sel,animated])=>{const el=$(sel);if(el){const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))animateChange($(animated))});observer.observe(el,{childList:true});observers.push(observer)}});
const grid=$('#pricing-grid');if(grid){const pricingObserver=new MutationObserver(()=>addSurfaces());pricingObserver.observe(grid,{childList:true});observers.push(pricingObserver)}
const faqList=$('#faq-list');if(faqList){const faqObserver=new MutationObserver(()=>addSurfaces());faqObserver.observe(faqList,{childList:true});observers.push(faqObserver)}
if('IntersectionObserver' in window){
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motion-in');observer.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -4% 0px'});
observers.push(observer);
const groups=['.feature-list article','.industry-tabs button','.integrations-list button','.pricing-grid .plan','.wa-step','.faq-list details','.footer-main>div'];
groups.forEach(selector=>{$$(selector).forEach((el,i)=>{el.classList.add('motion-reveal');el.style.setProperty('--motion-delay',Math.min(i,5)*70+'ms');observer.observe(el)})});
}
})();
