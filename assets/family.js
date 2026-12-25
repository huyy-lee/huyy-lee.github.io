(() => {
  const $ = query => document.querySelector(query);
  const btn = $('.menu-toggle'), nav = $('#nav');
  function menu(show) {
    nav.classList.toggle('active',show);
    btn.setAttribute('aria-expanded',String(show));
    btn.setAttribute('aria-label',show?'Đóng danh mục':'Mở danh mục');
    btn.textContent = show ? '×' : '☰';
  }
  btn.onclick = () => menu(!nav.classList.contains('active'));
  nav.onclick = e => { if (e.target.closest('a')) menu(false); };
  document.addEventListener('keydown',e => {if(e.key==='Escape') menu(false);});
  document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false);});
  function theme() {
    const modern = document.body.classList.contains('edition');
    $('#classic').textContent = modern ? 'Giao diện gốc' : 'Giao diện mới';
    if (!modern) showHero(0);
    try { localStorage.setItem('xl:classic',modern?'no':'yes'); } catch {}
  }
  const covers = [['anh20','Bốn người trong vườn'],['1','Cả nhà dưới hàng cờ'],['11','Chuyến đi biển'],['10','Trước đài phun nước'],['9','Những chiếc mũ đỏ']];
  let current=0;
  function showHero(i) {
    current=(i+covers.length)%covers.length;
    $('.hero-bg').style.backgroundImage='url("./assets/img/'+covers[current][0]+'.jpg")';
    $('.hero-bg').setAttribute('aria-label',covers[current][1]);
    $('#photo-index').textContent='0'+(current+1)+' / 05';
  }
  $('#classic').onclick = () => { document.body.classList.toggle('edition'); theme(); };
  theme();
  document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>showHero(current+Number(b.dataset.slide)));
  const modal = $('#album');
  const photos = Array.from(document.querySelectorAll('.avatar,.place-img,.map img'));
  let active=0;
  function view(i) {
    active=(i+photos.length)%photos.length;
    const source=photos[active];
    $('#big-photo').src=source.src;
    $('#big-photo').alt=source.alt;
    $('#caption').textContent=source.alt+' · '+(active+1)+'/'+photos.length;
    if(!modal.open) modal.showModal();
  }
  photos.forEach((pic,i)=>{
    let control = pic.parentElement.querySelector('.zoom');
    if(!control) {
      control = document.createElement('button');
      control.className='picture-button';
      control.setAttribute('aria-label','Xem ảnh '+pic.alt);
      pic.before(control);
      control.append(pic);
    }
    control.onclick=()=>view(i);
  });
  $('#close').onclick = ()=>modal.close();
  modal.onclick=e=>{ if(e.target===modal)modal.close(); };
  modal.onkeydown=e=>{
    if(e.key==='ArrowRight')view(active+1);
    if(e.key==='ArrowLeft')view(active-1);
  };
  modal.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>view(active+Number(b.dataset.by)));
  const form=$('#contact-form');
  form.onsubmit=async e=>{
    e.preventDefault();
    const send=form.querySelector('button'), backup=$('#mail-backup'), status=$('#mail-status');
    const fields=new FormData(form);
    send.disabled=true;
    backup.hidden=true;
    status.textContent='Đang gửi lời nhắn…';
    try {
      if (!window.emailjs) throw Error();
      window.emailjs.init({publicKey:'xpsUjL131YTpoZqP4'});
      await window.emailjs.sendForm('service_5uhu28j','template_slrxkxa',form);
      status.textContent='Đã gửi lời nhắn. Bạn hãy chờ Hoa Spa xác nhận lịch.';
      form.reset();
    } catch {
      status.textContent='Chưa gửi được lời nhắn. Bạn có thể gửi bằng email hoặc gọi trực tiếp.';
      backup.href=$('a[href^="mailto:"]').href+'?subject=Hoa%20Spa&body='+encodeURIComponent(['name','email','message'].map(k=>fields.get(k)).join('\n'));
      backup.hidden=false;
    } finally { send.disabled=false; }
  };
})();
