'use strict';
document.addEventListener('DOMContentLoaded',()=>{
  const root=document.documentElement;
  const themeButton=document.querySelector('.theme-btn');
  const preference=window.matchMedia('(prefers-color-scheme: dark)');
  const readTheme=()=>{try{return localStorage.getItem('quantix-theme');}catch{return null;}};
  const setTheme=(value,save=false)=>{
    root.dataset.theme=value;
    if(save){try{localStorage.setItem('quantix-theme',value);}catch{}}
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',value==='dark'?'#090f1e':'#f6f8fc');
    if(themeButton){
      const fa=root.lang!=='en';
      themeButton.textContent=value==='dark'?'☼':'☾';
      const label=value==='dark'?(fa?'فعال کردن تم روشن':'Switch to light theme'):(fa?'فعال کردن تم تیره':'Switch to dark theme');
      themeButton.setAttribute('aria-label',label);themeButton.title=label;
    }
  };
  setTheme(root.dataset.theme==='light'?'light':'dark');
  themeButton?.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark',true));
  preference.addEventListener?.('change',event=>{if(!readTheme())setTheme(event.matches?'dark':'light');});
  document.addEventListener('quantix-language-change',()=>setTheme(root.dataset.theme));
  const menuButton=document.querySelector('.nav-toggle'),nav=document.querySelector('.nav');
  const closeMenu=()=>{nav?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');};
  menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('click',event=>{if(nav?.classList.contains('open')&&!nav.contains(event.target)&&!menuButton?.contains(event.target))closeMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
  const back=document.querySelector('.back-top'),progress=document.querySelector('.scroll-progress');
  const updateScroll=()=>{const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(progress)progress.style.setProperty('--progress',String(Math.min(1,scrollY/max)*100)+'%');back?.classList.toggle('visible',scrollY>450);};
  updateScroll();window.addEventListener('scroll',updateScroll,{passive:true});window.addEventListener('resize',updateScroll);
  back?.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  const dialog=document.querySelector('.search-dialog'),searchBtn=document.querySelector('.search-btn'),input=document.getElementById('site-search'),result=document.querySelector('.search-results');
  const items=[
    ['خانه','index.html','کوانتیکس Quantix معرفی سایت'],
    ['درباره من','about.html','رزومه بیوگرافی معرفی'],
    ['حوزه‌های فعالیت','services.html','برنامه نویسی طراحی وب اندروید توسعه'],
    ['پروژه‌ها','projects.html','نمونه کار برنامه بازی'],
    ['درباره بازی‌ها','games/about.html','اندروید بازی سازی درباره ما استودیو'],
    ['تماس','contact.html','ایمیل تلگرام لینکدین اینستاگرام شماره تماس همکاری'],
    ['حریم خصوصی','privacy.html','امنیت حریم خصوصی اطلاعات']
  ];
  const normalize=s=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim();
  const render=()=>{if(!result||!input)return;result.replaceChildren();const query=normalize(input.value);let count=0;
    for(const [title,url,keywords] of items){if(query&&!normalize(title+' '+keywords).includes(query))continue;count++;const a=document.createElement('a');a.href=url;a.className='search-result';a.setAttribute('role','listitem');a.textContent=title+'  ←';result.append(a);}
    if(count===0){const p=document.createElement('p');p.className='hint';p.textContent='نتیجه‌ای پیدا نشد.';result.append(p);}
  };
  const openSearch=()=>{if(!dialog||dialog.open)return;dialog.showModal();input.value='';render();input.focus();};
  searchBtn?.addEventListener('click',openSearch);document.querySelector('.search-close')?.addEventListener('click',()=>dialog.close());
  input?.addEventListener('input',render);dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  document.addEventListener('keydown',e=>{if(dialog&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}});
});
