(() => {
  const $ = q=>document.querySelector(q);
  const article=$('#article'), toc=$('#chapters'), toggle=$('#open'), close=$('#close'), shade=$('#shade');
  const small=matchMedia('(max-width:850px)');
  const sections=[...article.querySelectorAll('section')];
  const links=[...toc.querySelectorAll('nav a')];
  const storage = {
    get(k){try{return localStorage.getItem('xuanlai01:'+k)}catch{return null}},
    set(k,v){try{localStorage.setItem('xuanlai01:'+k,v)}catch{}}
  };
  let font=Number(storage.get('font'))||(small.matches?19:21);
  function setFont(value){
    font=Math.min(29,Math.max(16,value));
    document.documentElement.style.setProperty('--size',font+'px');
    $('#minus').disabled=font===16;
    $('#plus').disabled=font===29;
    storage.set('font',String(font));
  }
  setFont(font);
  const blocks=[...article.querySelectorAll('.chapter > *')];
  function getPlace(){
    let i=blocks.findIndex(el=>el.getBoundingClientRect().bottom>95);
    if (i===-1)i=blocks.length-1;
    const rect=blocks[i].getBoundingClientRect();
    return {i,offset:Math.min(1,Math.max(0,(95-rect.top)/Math.max(rect.height,1)))};
  }
  function goToPlace(place){
    if(!place || !blocks[place.i]) return;
    const rect=blocks[place.i].getBoundingClientRect();
    window.scrollTo({top:scrollY+rect.top+rect.height*place.offset-95,behavior:'instant'});
  }
  function holdPlace(change){
    const current=article.getBoundingClientRect().top<=95?getPlace():null;
    change();
    if(current)goToPlace(current);
  }
  $('#minus').onclick=()=>holdPlace(()=>setFont(font-1));
  $('#plus').onclick=()=>holdPlace(()=>setFont(font+1));
  let saved;
  try{saved=JSON.parse(storage.get('place'))}catch{}
  const resume=$('#resume');
  if(saved && blocks[saved.i] && saved.i>0){
    resume.hidden=false;
    resume.textContent='Đọc tiếp · Chương '+(sections.indexOf(blocks[saved.i].parentElement)+1);
    resume.onclick=()=>goToPlace(saved);
  }
  function menu(show){
    toc.classList.toggle('active',small.matches&&show);
    $('.layout').classList.toggle('alone',!small.matches&&!show);
    toggle.setAttribute('aria-expanded',String(show));
    shade.hidden=!(small.matches&&show);
    if(small.matches&&show){close.focus();toc.setAttribute('role','dialog');toc.setAttribute('aria-label','Mục lục');}
    else{toc.removeAttribute('role');toc.removeAttribute('aria-label');}
  }
  menu(!small.matches);
  small.addEventListener('change',()=>menu(!small.matches));
  toggle.onclick=()=>holdPlace(()=>menu(toggle.getAttribute('aria-expanded')!=='true'));
  shade.onclick=close.onclick=()=>{menu(false);toggle.focus()};
  toc.addEventListener('click',e=>{if(small.matches&&e.target.closest('a'))menu(false)});
  document.addEventListener('keydown',e=>{
    if(!toc.classList.contains('active'))return;
    if(e.key==='Escape')close.click();
    if(e.key==='Tab' && e.shiftKey && document.activeElement===close){e.preventDefault();$('#print').focus()}
    else if(e.key==='Tab'&&!e.shiftKey&&document.activeElement===$('#print')){e.preventDefault();close.focus()}
  });
  $('#print').onclick=()=>{if(small.matches)menu(false);window.print()};
  let last=-1,pending=false,saveTimer;
  function save(){
    if(article.getBoundingClientRect().top<=98)storage.set('place',JSON.stringify(getPlace()));
  }
  function progress(){
    pending=false;
    const bounds=article.getBoundingClientRect();
    const fraction=Math.max(0,Math.min(1,(89-bounds.top)/Math.max(1,bounds.height-innerHeight+89)));
    $('#progress').style.transform='scaleX('+fraction+')';
    $('#percent').textContent=Math.round(fraction*100)+'%';
    let active=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=140)active=i});
    if(active!==last){
      links.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
      const link=links[active];
      if(!small.matches && (link.offsetTop<toc.scrollTop||link.offsetTop+link.offsetHeight>toc.scrollTop+toc.clientHeight))toc.scrollTop=link.offsetTop-55;
      last=active;
    }
  }
  function queue(){
    if(!pending){pending=true;requestAnimationFrame(progress)}
    clearTimeout(saveTimer);saveTimer=setTimeout(save,400);
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
  progress();
  const options={
    paid:['Minh đã có vé','0 vé đang bán','Minh nhận vé điện tử. An cần chọn suất khác vì chiếc vé cuối đã bán.'],
    expired:['Vé đã được trả lại','1 vé đang bán','Đơn của Minh hết hạn. An có thể thử giữ chiếc vé vừa được mở bán lại.'],
    hold:[$('#s-title').textContent,$('#s-qty').textContent,$('#s-copy').textContent]
  };
  const selectMode=mode=>{
    const [title,count,detail]=options[mode];
    $('#s-title').textContent=title;$('#s-qty').textContent=count;$('#s-copy').textContent=detail;
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode&&mode!=='hold')));
  };
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode));
  const mix=$('#mix');
  function rank(){
    const weight=Number(mix.value);
    $('#mix-label').textContent=weight+'% nội dung · '+(100-weight)+'% cộng tác';
    mix.setAttribute('aria-valuetext',$('#mix-label').textContent);
    const items=[['Đêm nhạc mộc',95,40],['Hội chợ đĩa nhạc',50,96],['Phim ngoài trời',44,55]]
      .map(([title,a,b])=>({title,score:(weight*a+(100-weight)*b)/100})).sort((a,b)=>b.score-a.score);
    $('#ranks').replaceChildren(...items.map(({title,score})=>{
      const li=document.createElement('li'),value=document.createElement('b');
      li.style.setProperty('--score',score+'%');value.textContent=score.toLocaleString('vi-VN',{maximumFractionDigits:2});
      li.append(title,value);return li;
    }));
  }
  mix.oninput=rank;rank();
})();
