/* Bakebrewz — motion, Latente system. Loader failsafe: hides even if GSAP fails. */
(function(){
  var loader=document.getElementById('loader'), pct=document.getElementById('pct');
  var done=false;
  function hideLoader(){ if(done) return; done=true; loader.classList.add('done'); setTimeout(function(){ loader.style.display='none'; },700); }
  var n=0, t=setInterval(function(){ n+=Math.floor(Math.random()*14)+6; if(n>=100){ n=100; clearInterval(t); setTimeout(hideLoader,250); } pct.textContent=n+'%'; },90);
  setTimeout(hideLoader,2500); // failsafe

  var menu=document.getElementById('menu');
  document.getElementById('menuBtn').addEventListener('click',function(){ menu.classList.add('open'); });
  document.getElementById('menuClose').addEventListener('click',function(){ menu.classList.remove('open'); });
  menu.querySelectorAll('nav a').forEach(function(a){ a.addEventListener('click',function(){ menu.classList.remove('open'); }); });

  // Header colour flip on cream sections
  var header=document.getElementById('siteHeader');
  var creamSections=document.querySelectorAll('.cream');
  function onScrollHeader(){
    var y=window.scrollY+70, onLight=false;
    creamSections.forEach(function(s){ var r=s.getBoundingClientRect(); if(r.top<=70 && r.bottom>70) onLight=true; });
    header.classList.toggle('on-light', onLight);
  }
  window.addEventListener('scroll', onScrollHeader, {passive:true}); onScrollHeader();

  // Reveal on scroll (works without GSAP)
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  if(!window.gsap){ return; } // graceful: page still works, no pin/horizontal
  gsap.registerPlugin(ScrollTrigger);
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){ return; }

  // Pinned hero: stage 1 -> stage 2, image zoom + darken, clock Morning -> Evening
  var heroImg=document.getElementById('heroImg');
  var tl=gsap.timeline({scrollTrigger:{trigger:'#heroPin',start:'top top',end:'+=220%',scrub:1,pin:true,anticipatePin:1}});
  tl.to('#heroStage1 .hero-copy',{opacity:0,y:-40,filter:'blur(6px)',duration:1,ease:'power2.inOut'},0)
    .to('#heroStage1 .hero-meta',{opacity:0,duration:0.6,ease:'power2.inOut'},0)
    .to(heroImg,{scale:1.22,filter:'brightness(.62) saturate(1.15)',duration:2,ease:'power2.inOut'},0)
    .to('#heroStage2',{opacity:1,visibility:'visible',duration:0.7,ease:'power2.inOut'},0.7)
    .fromTo('#heroStage2 .hero-copy',{opacity:0,y:40},{opacity:1,y:0,duration:0.7,ease:'power2.out'},0.7)
    .fromTo('#heroStage2 .hero-hotspots',{opacity:0,x:30},{opacity:1,x:0,duration:0.7,ease:'power2.out'},0.9);

  // NOTE: headlines use the .reveal IntersectionObserver only. A GSAP
  // from() on the same elements left inline opacity:0 when its trigger
  // never fired, so headlines stayed invisible. Do not re-add it.

  // Collection: vertical scroll -> horizontal, desktop only
  var track=document.getElementById('collectionTrack');
  function setupHorizontal(){
    ScrollTrigger.getAll().forEach(function(st){ if(st.trigger && st.trigger.id==='collectionPin') st.kill(); });
    if(window.innerWidth>900){
      var getX=function(){ return -(track.scrollWidth - window.innerWidth + 84); };
      gsap.to(track,{x:getX,ease:'none',scrollTrigger:{trigger:'#collectionPin',start:'top top',end:function(){ return '+='+(track.scrollWidth - window.innerWidth + 400); },scrub:1,pin:true,anticipatePin:1,invalidateOnRefresh:true}});
    } else { gsap.set(track,{x:0,clearProps:'transform'}); }
  }
  setupHorizontal();
  var rz; window.addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ setupHorizontal(); ScrollTrigger.refresh(); },250); });
})();
