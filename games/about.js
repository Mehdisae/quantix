'use strict';
document.addEventListener('DOMContentLoaded',()=>{
  const root=document.documentElement,langButton=document.querySelector('.lang-btn');
  let lang='fa', data=null;
  try{const value=new URLSearchParams(location.search).get('lang')||localStorage.getItem('quantix-about-lang');if(value==='en')lang='en';}catch{}
  const el=id=>document.getElementById(id);
  const text=(id,content)=>{if(el(id))el(id).textContent=content||'';};
  const localized=entry=>entry&&typeof entry==='object'?(entry[lang]||entry.fa||entry.en||''):(typeof entry==='string'?entry:'');
  const labels={telegram:['تلگرام','Telegram'],linkedin:['لینکدین','LinkedIn'],instagram:['اینستاگرام','Instagram'],email:['ایمیل','Email'],phone:['شماره تماس','Phone'],github:['گیت‌هاب','GitHub']};
  const safeDest=(key,value)=>{if(typeof value!=='string'||!value.trim())return null;try{if(key==='email')return /^mailto:/i.test(value)?value:'mailto:'+value;if(key==='phone')return /^tel:/i.test(value)?value:'tel:'+value;const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}};
  const render=()=>{
    root.lang=lang;root.dir=lang==='fa'?'rtl':'ltr';langButton.textContent=lang==='fa'?'EN':'FA';
    langButton.setAttribute('aria-label',lang==='fa'?'نمایش به انگلیسی':'Show in Persian');
    document.querySelectorAll('[data-fa][data-en]').forEach(e=>{e.textContent=e.dataset[lang]});
    document.dispatchEvent(new Event('quantix-language-change'));
    if(!data){text('studio-name',lang==='fa'?'کوانتیکس':'Quantix');text('studio-description',lang==='fa'?'کوانتیکس فضایی برای معرفی فعالیت‌ها در زمینه برنامه‌نویسی، بازی‌سازی اندروید و طراحی وب است.':'Quantix is a space for software development, Android game development and web design.');return;}
    text('studio-name',lang==='fa'?data.studio?.name_fa||data.studio?.name:data.studio?.name);
    text('studio-description',localized(data.studio?.about));
    const site=safeDest('website',data.studio?.website);if(site)el('website-link').href=site;
    const contacts=el('game-contacts');contacts.replaceChildren();let count=0;
    for(const [key,label] of Object.entries(labels)){const href=safeDest(key,data.contacts?.[key]);if(!href)continue;const a=document.createElement('a');a.className='social-item';a.href=href;const strong=document.createElement('strong');strong.textContent=label[lang==='fa'?0:1];const arrow=document.createElement('small');arrow.textContent='↗';a.append(strong,arrow);contacts.append(a);count++;}
    el('no-contacts').hidden=count>0;
    const slug=new URLSearchParams(location.search).get('game'),game=Array.isArray(data.games)?data.games.find(g=>g.id===slug):null;
    el('game-info').hidden=!game;if(game){text('game-name',localized(game.name));text('game-description',localized(game.about));text('game-version',game.version?(lang==='fa'?'نسخه: ':'Version: ')+game.version:'');}
    text('data-status',data.updated_at?(lang==='fa'?'آخرین به‌روزرسانی: ':'Last updated: ')+data.updated_at:'');
  };
  langButton.addEventListener('click',()=>{lang=lang==='fa'?'en':'fa';try{localStorage.setItem('quantix-about-lang',lang)}catch{}render();});
  render();
  (async()=>{
    const url=new URL('about.json',location.href);url.searchParams.set('_',String(Date.now()));
    const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('About information currently unavailable.');
    const value=await response.json();if(value.schema_version!==1||!value.studio)throw Error('Unsupported information format.');
    data=value;try{localStorage.setItem('quantix-about-cache-v1',JSON.stringify(value));}catch{}render();
  })().catch(()=>{try{const previous=JSON.parse(localStorage.getItem('quantix-about-cache-v1')||'null');if(previous?.schema_version===1){data=previous;render();}}catch{}text('data-status',lang==='fa'?'اطلاعات پایه نمایش داده می‌شود.':'Showing available information.');});
});
