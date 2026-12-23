// #contact: paints the visitor's shop name on the board, lifts the door, writes the WhatsApp message (styles: css/sign.css)
(function(){
  const form=document.getElementById('order');if(!form)return;
  const board=document.getElementById('board'),name=board.querySelector('.board__name'),input=document.getElementById('shopName'),
    door=document.getElementById('doorway'),note=document.getElementById('note'),go=document.getElementById('go');
  const blank=name.textContent;

  // largest size at which the name fits the board, on one line or wrapped
  const fit=()=>{
    const css=getComputedStyle(board),H=board.clientHeight-parseFloat(css.paddingTop)*2,W=name.clientWidth;
    let lo=16,hi=H;
    while(hi-lo>1){
      const mid=(lo+hi)/2;
      name.style.fontSize=mid+'px';
      if(name.offsetHeight<=H&&name.scrollWidth<=W)lo=mid;else hi=mid;
    }
    name.style.fontSize=lo+'px';
  };
  const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];

  const update=()=>{
    const shop=input.value.trim().replace(/\s+/g,' '),needs=[...form.querySelectorAll('input:checked')].map(i=>i.value);
    name.textContent=shop||blank;
    name.classList.toggle('ur',/[\u0600-\u06FF]/.test(shop));
    board.classList.toggle('lit',!!shop);
    fit();
    door.dataset.step=(shop?1:0)+(needs.length?1:0);
    const text=!shop&&!needs.length?MESSAGE:
      `Assalam o Alaikum! ${shop?`My shop is called ${shop}.`:'I saw your portfolio.'} ${needs.length?`I need ${list(needs)}.`:'I’d like to get it online.'}`;
    note.textContent=text;
    go.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  };
  form.addEventListener('input',update);
  form.addEventListener('submit',e=>{e.preventDefault();go.focus()}); // Enter goes to the button; nothing opens by itself
  new ResizeObserver(fit).observe(board);
  document.fonts.ready.then(fit);
  update(); // also picks up what the browser restored after a reload
})();
