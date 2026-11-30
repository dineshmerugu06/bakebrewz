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
    var onLight=false;
    creamSections.forEach(function(s){ var r=s.getBoundingClientRect(); if(r.top<=70 && r.bottom>70) onLight=true; });
    header.classList.toggle('on-light', onLight);
  }
  window.addEventListener('scroll', function(){ onScrollHeader(); header.classList.toggle('scrolled', window.scrollY>40); }, {passive:true}); onScrollHeader(); header.classList.toggle('scrolled', window.scrollY>40);

  // Reveal on scroll (works without GSAP)
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  // Newsletter (sample form — sends nothing)
  var newsForm=document.getElementById('newsForm');
  if(newsForm){ newsForm.addEventListener('submit',function(e){ e.preventDefault(); document.getElementById('newsDone').hidden=false; }); }
  var backTop=document.getElementById('backTop');
  if(backTop){ backTop.addEventListener('click',function(){ window.scrollTo({top:0,behavior:'smooth'}); }); }

  if(!window.gsap){ return; } // graceful: page still works, no pin/horizontal
  gsap.registerPlugin(ScrollTrigger);
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){ return; }

  // ---------- HERO: clock 11:00 -> 22:00, day -> evening, 3 stages, exploded view ----------
  var heroPin=document.getElementById('heroPin');
  if(heroPin){
    var digital=document.getElementById('heroDigital');
    var handHour=document.getElementById('handHour');
    var handMin=document.getElementById('handMin');
    var smDay=document.getElementById('smDay'), smEvening=document.getElementById('smEvening');
    function setClock(hours){
      var h=Math.floor(hours), m=Math.round((hours-h)*60);
      if(m===60){ h+=1; m=0; }
      digital.textContent=(h<10?'0':'')+h+':'+(m<10?'0':'')+m;
      var hourDeg=((h%12)+m/60)/12*360, minDeg=m/60*360;
      handHour.setAttribute('transform','rotate('+hourDeg+' 30 30)');
      handMin.setAttribute('transform','rotate('+minDeg+' 30 30)');
    }
    setClock(11);
    function onHeroUpdate(self){
      var p=self.progress, t=11+11*Math.min(p/0.25,1);
      setClock(t);
      smDay.classList.toggle('on', p<0.13);
      smEvening.classList.toggle('on', p>=0.13);
    }
    var tl=gsap.timeline({scrollTrigger:{trigger:'#heroPin',start:'top top',end:'+=420%',scrub:1,pin:true,anticipatePin:1,onUpdate:onHeroUpdate}});
    // 0–1: day to evening
    tl.to('#heroImg',{scale:1.12,filter:'brightness(.55) saturate(1.15)',duration:1,ease:'power2.inOut'},0)
      .to('#heroGlow',{opacity:1,duration:1,ease:'power2.inOut'},0)
      .to('#smFill',{height:'100%',duration:1,ease:'none'},0)
      .to('#heroBase .hero-head',{y:-30,opacity:.25,duration:1,ease:'power2.inOut'},0)
      // 1–1.15: stage 01 in
      .to('#heroBase',{autoAlpha:0,duration:.15,ease:'power2.inOut'},1)
      .to('#heroStep1',{autoAlpha:1,duration:.15,ease:'power2.inOut'},1)
      .fromTo('#heroStep1 .hero-img-wrap img',{scale:1},{scale:1.08,duration:.85,ease:'none'},1.15)
      .fromTo('#heroStep1 .step-copy',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:'power2.out'},1.05)
      // 2–2.15: stage 02 in
      .to('#heroStep1',{autoAlpha:0,duration:.15,ease:'power2.inOut'},2)
      .to('#heroStep2',{autoAlpha:1,duration:.15,ease:'power2.inOut'},2)
      .fromTo('#heroStep2 .hero-img-wrap img',{scale:1},{scale:1.08,duration:.85,ease:'none'},2.15)
      .fromTo('#heroStep2 .step-copy',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:'power2.out'},2.05)
      // 3–3.15: stage 03 in
      .to('#heroStep2',{autoAlpha:0,duration:.15,ease:'power2.inOut'},3)
      .to('#heroStep3',{autoAlpha:1,duration:.15,ease:'power2.inOut'},3)
      .fromTo('#heroStep3 .hero-img-wrap img',{scale:1},{scale:1.08,duration:.6,ease:'none'},3.15)
      .fromTo('#heroStep3 .step-copy',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:'power2.out'},3.05)
      // 3.6–3.75: exploded view in
      .to('#heroStep3',{autoAlpha:0,duration:.15,ease:'power2.inOut'},3.6)
      .to('#heroExploded',{autoAlpha:1,duration:.15,ease:'power2.inOut'},3.6)
      .fromTo('#heroExploded .exploded-copy',{opacity:0,y:30},{opacity:1,y:0,duration:.4,ease:'power2.out'},3.65)
      .fromTo('#heroExploded .hero-hotspots',{opacity:0,x:-30},{opacity:1,x:0,duration:.4,ease:'power2.out'},3.65);
  }

  // ---------- COLLECTION: vertical scroll -> horizontal, desktop only ----------
  var track=document.getElementById('collectionTrack');
  var collectionPin=document.getElementById('collectionPin');
  function setupHorizontal(){
    if(!track||!collectionPin) return;
    ScrollTrigger.getAll().forEach(function(st){ if(st.trigger && st.trigger.id==='collectionPin') st.kill(); });
    if(window.innerWidth>900){
      var dist=function(){ return Math.max(0, collectionPin.scrollWidth - window.innerWidth + 84); };
      gsap.to(track,{x:function(){ return -dist(); },ease:'none',
        scrollTrigger:{trigger:'#collectionPin',start:'top top',end:function(){ return '+='+(dist()+400); },scrub:1,pin:true,anticipatePin:1,invalidateOnRefresh:true}});
    } else { gsap.set(track,{x:0,clearProps:'transform'}); }
  }
  setupHorizontal();
  var rz; window.addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ setupHorizontal(); ScrollTrigger.refresh(); },250); });

  // ---------- STORIES switcher ----------
  var stories=[
    {tab:'Morning',head:['A sandwich','at eleven','in KPHB'],body:'The cafe opens at 11:00 and the first order is almost always the same: the Signature Sandwich — Caprese in focaccia, artisanal bread, fresh tomatoes, mozzarella and basil.',quote:'“Five stars on Google.”',cite:'Sampath K. — Google review',img:'assets/hero-sandwich.webp',alt:'Signature Bakebrewz Sandwich at Bakebrewz',order:'https://wa.me/919163532292?text=Hi%20Bakebrewz%2C%20I%20want%20the%20Signature%20Sandwich.'},
    {tab:'Evening',head:['A brownie','on a hot plate,','after dark'],body:'Sizzling Brownie on a hot plate, vanilla ice cream, chocolate sauce poured over. The evening order, every evening.',quote:'“Five stars on Google.”',cite:'Ajay S. — Google review',img:'assets/sizzling-brownie.webp',alt:'Sizzling Brownie at Bakebrewz in the evening',order:'https://wa.me/919163532292?text=Hi%20Bakebrewz%2C%20I%20want%20the%20Sizzling%20Brownie.'},
    {tab:'Celebration',head:['A cake','for the day','they remember'],body:'Designer celebration cakes — themed, kids, baby shower, wedding and engagement. Made to order, designed for the day.',quote:'“Five stars on Google.”',cite:'Manas D. — Google review',img:'assets/designer-cake.webp',alt:'Designer celebration cake at Bakebrewz',order:'https://wa.me/919163532292?text=Hi%20Bakebrewz%2C%20I%20want%20a%20designer%20celebration%20cake.'}
  ];
  var viewer=document.getElementById('storyViewer');
  if(viewer){
    var cur=0;
    var photo=document.getElementById('storyPhoto'), tab=document.getElementById('storyTab'),
        head=document.getElementById('storyHead'), bodyEl=document.getElementById('storyBody'),
        quote=document.getElementById('storyQuote'), cite=document.getElementById('storyCite'),
        pager=document.getElementById('storyPager'), orderLink=document.getElementById('storyOrder'),
        thumbs=document.querySelectorAll('#storyThumbs button'),
        prevBtn=document.getElementById('storyPrev'), nextBtn=document.getElementById('storyNext');
    function show(i){
      cur=(i+stories.length)%stories.length;
      var s=stories[cur];
      photo.classList.add('fading');
      setTimeout(function(){ photo.src=s.img; photo.alt=s.alt; photo.classList.remove('fading'); },250);
      tab.textContent=s.tab;
      head.innerHTML='<span>'+s.head[0]+'</span><span>'+s.head[1]+'</span><span>'+s.head[2]+'</span>';
      bodyEl.textContent=s.body; quote.textContent=s.quote; cite.textContent=s.cite;
      pager.textContent='0'+(cur+1)+' ——— 03';
      orderLink.href=s.order;
      thumbs.forEach(function(b,j){ b.classList.toggle('active', j===cur); });
      prevBtn.classList.toggle('on', cur>0);
      nextBtn.classList.toggle('on', cur<stories.length-1);
    }
    thumbs.forEach(function(b){ b.addEventListener('click',function(){ show(+b.dataset.i); }); });
    prevBtn.addEventListener('click',function(){ show(cur-1); });
    nextBtn.addEventListener('click',function(){ show(cur+1); });
    show(0);
  }

  // ---------- MATERIA: 7 chapters, horizontal, progress bar ----------
  var mTrack=document.getElementById('materiaTrack');
  if(mTrack){
    var mPin=document.getElementById('materiaPin');
    var barFill=document.getElementById('materiaFill');
    var labels=document.querySelectorAll('#materiaLabels span');
    function setProgress(p){
      barFill.style.width=(p*100)+'%';
      var idx=Math.min(6, Math.floor(p*7));
      labels.forEach(function(l,j){ l.classList.toggle('on', j<=idx); });
    }
    if(window.innerWidth>900){
      var mDist=function(){ return Math.max(0, mPin.scrollWidth - window.innerWidth + 84); };
      gsap.to(mTrack,{x:function(){ return -mDist(); },ease:'none',
        scrollTrigger:{trigger:'#materiaPin',start:'top top',end:function(){ return '+='+(mDist()+400); },scrub:1,pin:true,anticipatePin:1,invalidateOnRefresh:true,onUpdate:function(self){ setProgress(self.progress); }}});
    } else {
      var mScroll=document.getElementById('materiaScroll');
      mScroll.addEventListener('scroll',function(){
        var max=mScroll.scrollWidth-mScroll.clientWidth;
        setProgress(max>0 ? mScroll.scrollLeft/max : 0);
      },{passive:true});
    }
  }
})();
