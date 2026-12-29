'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const root = document.documentElement, page = q('#qx'), params = new URLSearchParams(location.search);
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k,v) => { try { localStorage.setItem(k,v); } catch {} };
  let lang = (params.get('lang') || read('quantix-language') || read('quantix-about-lang')) === 'en' ? 'en' : 'fa';
  let theme = read('quantix-theme-mode') || read('quantix-theme');
  if(theme !== 'light' && theme !== 'dark') theme = 'system';
  const preferred=matchMedia('(prefers-color-scheme: dark)');
  let data = null;
  try { data = JSON.parse(q('#qx-fallback').textContent); } catch {}
  const t = (fa,en) => lang === 'en' ? en : fa;
  const loc = v => typeof v === 'string' ? v : v?.[lang] || v?.fa || v?.en || '';
  const set = (s,v) => { const e=q(s); if(e) e.textContent = v || ''; };
  const https = v => { try { const u=new URL(v); return u.protocol==='https:' ? u.href : null; } catch { return null; } };
  const link = (selector,url) => { const a=q(selector); if(a) { if(url) {a.href=url;a.hidden=false;} else {a.removeAttribute('href');a.hidden=true;} } };
  const contactText = (selector,label,value) => { const a=q(selector); if(!a) return; const svg=a.querySelector('svg'); const span=document.createElement('span'); span.textContent=label; if(value){const b=document.createElement('bdi');b.textContent=value;span.append(b);} a.replaceChildren(...(svg?[svg]:[]),span); };
  function paintTheme(){root.dataset.theme=theme==='system'?(preferred.matches?'dark':'light'):theme;q('#qx-theme').textContent=theme==='system'?'◉':theme==='dark'?'☀':'☾';q('#qx-theme').setAttribute('aria-label',t('تغییر تم','Change theme'));}
  function render(){
    root.lang=page.lang=lang;root.dir=lang==='en'?'ltr':'rtl';q('#qx-language').textContent=lang==='en'?'FA':'EN';
    q('#qx-language').setAttribute('aria-label',t('نمایش انگلیسی','Show Persian'));
    paintTheme();
    set('#qx-about-heading',t('دربارهٔ ما','About us'));
    set('#qx-games-heading',t('برنامه‌های ما','Our apps'));
    set('#qx-contact-heading',t('با ما در تماس باشید','Get in touch'));
    set('#qx-contact-desc',t('برای سفارش پروژه یا هر سؤالی پیام بدهید.','Message us for custom projects or any questions.'));
    if(!data?.studio) return;
    set('#qx-tagline',loc(data.studio.tagline));set('#qx-description',loc(data.studio.about));
    q('.give').hidden=!https(data.support?.url);
    set('.give h3',loc(data.support?.title));set('.give p',loc(data.support?.description));
    set('.give a',t('حمایت می‌کنم','Support us'));link('.give a',https(data.support?.url));
    qa('.sv > div').forEach((e,i)=>{const s=data.services?.[i];if(s){e.querySelector('h3').textContent=loc(s.title);e.querySelector('p').textContent=loc(s.description);}});
    const list=q('.apps'), selected=params.get('game');
    if(Array.isArray(data.games)){
      const fragment=document.createDocumentFragment();
      const games=[...data.games].sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
      for(const game of games){
        const a=document.createElement('a');a.className='app';const url=https(game.download_url);
        if(url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';}
        if(game.id===selected)a.setAttribute('aria-current','true');
        const icon=https(game.icon_url);
        if(icon){const img=document.createElement('img');img.src=icon;img.width=img.height=64;img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';a.append(img);}
        const div=document.createElement('div'),b=document.createElement('b'),span=document.createElement('span'),em=document.createElement('em');
        b.textContent=lang==='en'?(game.name_en||loc(game.name)):loc(game.name);span.textContent=loc(game.about);em.textContent=url?t('دریافت از بازار','Get it on Bazaar'):'';div.append(b,span,em);a.append(div);fragment.append(a);
      }
      list.replaceChildren(fragment);
    }
    const phone=data.contacts?.phone, phoneURL=typeof phone==='string'&&/^\+?[0-9]{6,18}$/.test(phone)?'tel:'+phone:null;
    link('.ways .btn:not(.tg):not(.li)',phoneURL);contactText('.ways .btn:not(.tg):not(.li)',t('تماس: ','Call: '),phone==='+989364922309'?'0936 492 2309':phone);
    link('.ways .tg',https(data.contacts?.telegram));contactText('.ways .tg',t('انتقاد، راهنمایی، پیشنهاد و شکایات','Feedback, suggestions and support'));
    link('.ways .li',https(data.contacts?.linkedin));contactText('.ways .li',t('لینکدین: ','LinkedIn: '),data.contacts?.linkedin?.split('/').filter(Boolean).pop());
  }
  q('#qx-language').addEventListener('click',()=>{lang=lang==='en'?'fa':'en';write('quantix-about-lang',lang);write('quantix-language',lang);render();});
  q('#qx-theme').addEventListener('click',()=>{theme=theme==='system'?'dark':theme==='dark'?'light':'system';write('quantix-theme-mode',theme);write('quantix-theme',theme);paintTheme();});
  try{const cached=JSON.parse(read('quantix-about-cache-v1'));if(cached?.schema_version===1&&cached.content_version>=(data?.content_version||0))data=cached;}catch{}
  preferred.addEventListener('change',paintTheme);
  render();
  (async()=>{const url=new URL('about.json',location.href);url.searchParams.set('_',Date.now());const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const fresh=await r.json();if(fresh.schema_version!==1||!fresh.studio||!Array.isArray(fresh.games))throw Error('Invalid data');data=fresh;write('quantix-about-cache-v1',JSON.stringify(fresh));render();})().catch(()=>{});
});
