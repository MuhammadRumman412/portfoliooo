// Shutters (styles and markup contract: css/shutter.css)
(function(){
  const motion=document.documentElement.classList.contains('motion');
  // doors that open once they are on screen
  if(motion){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add('is-open')}}),{threshold:.35});
    document.querySelectorAll('.shutter[data-shutter=enter]').forEach(el=>io.observe(el));
  }

  // opening scene, driven by scroll: door down over the hero, a moment to read it, door up on daylight
  const scene=document.getElementById('scene');
  if(!scene||!scene.classList.contains('pinned'))return;
  const pin=scene.querySelector('.scene__pin'),door=scene.querySelector('.scene__door');
  const DOWN=.3,HOLD=.5,UP=.94; // parts of the scene's scroll distance
  let queued=false;
  const arrived=()=>scene.classList.remove('arriving');
  const draw=()=>{
    queued=false;
    const p=Math.min(1,Math.max(0,(scrollY-scene.offsetTop)/(scene.offsetHeight-pin.offsetHeight)));
    if(p>0)arrived();
    const down=p<DOWN?p/DOWN:p<HOLD?1:Math.max(0,1-(p-HOLD)/(UP-HOLD));
    door.style.transform=`translate3d(0,${(down*102-102).toFixed(3)}%,0)`;
    scene.classList.toggle('covered',p>=DOWN);
    scene.classList.toggle('opening',p>=HOLD);
  };
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(draw)}};
  door.addEventListener('animationend',arrived);
  // keyboard focus landing on the hero while the door is down: go back up to where it can be seen
  scene.querySelector('.hero').addEventListener('focusin',()=>{if(scene.classList.contains('covered')){if(typeof lenis!=='undefined'&&lenis)lenis.scrollTo(scene.offsetTop,{immediate:true});else scrollTo(0,scene.offsetTop)}});
  addEventListener('scroll',ask,{passive:true});
  addEventListener('resize',ask);
  draw();
})();
