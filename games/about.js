'use strict';
(() => {
  const q = s => document.querySelector(s);
  const qa = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const page = q('#qx');
  if (!page) return;
  const params = new URLSearchParams(location.search);
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const validLang = v => v === 'fa' || v === 'en';
  let lang = [params.get('lang'), read('quantix-language'), read('quantix-about-lang')].find(validLang) || 'fa';
  const validTheme = v => ['light', 'dark', 'system'].includes(v);
  let theme = [read('quantix-theme-mode'), read('quantix-theme')].find(validTheme) || 'system';
  // Playback starts on every visit. Pausing applies only to the current page.
  let motion = 'on';
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mediaListen = (m, f) => m.addEventListener ? m.addEventListener('change', f) : m.addListener(f);
  const t = (fa, en) => lang === 'en' ? en : fa;
  const loc = value => typeof value === 'string' ? value : value?.[lang] || value?.fa || value?.en || '';
  const set = (selector, value) => { const el = q(selector); if (el) el.textContent = value || ''; };
  const https = value => { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; } };
  const validData = d => d?.schema_version === 1 && d.studio && Array.isArray(d.games) && Number.isFinite(d.content_version);
  const parse = text => { try { const d = JSON.parse(text); return validData(d) ? d : null; } catch { return null; } };
  let data = parse(q('#qx-fallback')?.textContent);
  const cached = parse(read('quantix-about-cache-v1'));
  if (cached && cached.content_version >= (data?.content_version || 0)) data = cached;
  const NS = 'http://www.w3.org/2000/svg';
  const shapes = {
    sun: [['circle',{cx:'12',cy:'12',r:'4'}],['path',{d:'M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5'}]],
    moon: [['path',{d:'M20.9 13.3A9 9 0 1 1 10.7 3.1a7 7 0 0 0 10.2 10.2Z'}]],
    system: [['rect',{x:'3',y:'4',width:'18',height:'13',rx:'3'}],['path',{d:'M12 17v4m-5 0h10'}]],
    pause: [['path',{d:'M9 5v14M15 5v14'}]],
    play: [['path',{d:'M8 5.5a1 1 0 0 1 1.5-.85l10 6.5a1 1 0 0 1 0 1.7l-10 6.5A1 1 0 0 1 8 18.5Z'}]],
    download: [['path',{d:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4'}]]
  };
  function icon(name, cls = '') {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
    if (cls) svg.setAttribute('class',cls);
    for (const [type, props] of shapes[name]) {
      const item = document.createElementNS(NS, type);
      Object.entries(props).forEach(([key,value])=>item.setAttribute(key,value)); svg.append(item);
    }
    return svg;
  }
  function link(selector, url) {
    const anchor = q(selector); if (!anchor) return;
    anchor.hidden = !url;
    if (url) anchor.href = url; else anchor.removeAttribute('href');
  }
  function contactText(selector, label, value) {
    const anchor = q(selector); if (!anchor) return;
    const svg = anchor.querySelector('svg'), span = document.createElement('span');
    span.textContent = label;
    if (value) { const bdi = document.createElement('bdi'); bdi.textContent = value; span.append(bdi); }
    anchor.replaceChildren(...(svg ? [svg] : []), span);
  }
  function paintTheme() {
    root.dataset.theme = theme === 'system' ? (scheme.matches ? 'dark' : 'light') : theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'dark' ? '#090c1d' : '#f2f5fc');
    const button = q('#qx-theme');
    const labels = {system:t('تم سیستم','System theme'),dark:t('تم تیره','Dark theme'),light:t('تم روشن','Light theme')};
    const name = labels[theme] + ' · ' + t('تغییر تم','Change theme');
    button.replaceChildren(icon(theme==='dark'?'moon':theme==='light'?'sun':'system'));
    button.setAttribute('aria-label',name); button.title = name;
  }
  function paintMotion() {
    const off = motion === 'off' || reduced.matches;
    root.dataset.motion = off ? 'off' : 'on';
    const button = q('#qx-motion');
    const name = reduced.matches ? t('کاهش حرکت در تنظیمات سیستم فعال است','Reduced motion is enabled in system settings') : off ? t('پخش پویانمایی','Play animation') : t('توقف پویانمایی','Pause animation');
    button.replaceChildren(icon(off?'play':'pause')); button.title=name;
    button.setAttribute('aria-label',name); button.setAttribute('aria-pressed',String(off));
    button.disabled = reduced.matches;
    document.dispatchEvent(new Event('qx-motion'));
  }
  function renderGames() {
    const list = q('.apps'); const selected = params.get('game');
    const fragment = document.createDocumentFragment();
    const games = data.games.filter(g=>g && typeof g.id==='string' && (g.name||g.name_en)).slice().sort((a,b)=>Number(b.id===selected)-Number(a.id===selected));
    for (const game of games) {
      const url = https(game.download_url), card = document.createElement(url ? 'a' : 'article');
      card.className = 'app';
      if (url) { card.href=url;card.target='_blank';card.rel='noopener noreferrer'; }
      if (game.id===selected) card.setAttribute('aria-current','true');
      const imageFrame = document.createElement('div');imageFrame.className='qx-app-icon';
      const image = https(game.icon_url);
      if (image) {
        const img = document.createElement('img');img.src=image;img.width=img.height=60;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
        img.addEventListener('error',()=>img.remove(),{once:true});imageFrame.append(img);
      }
      const content=document.createElement('div'),title=document.createElement('b'),desc=document.createElement('span');
      title.textContent=lang==='en'?(game.name_en||loc(game.name)):loc(game.name);desc.textContent=loc(game.about);content.append(title,desc);
      if (url) { const cta=document.createElement('em');cta.append(document.createTextNode(t('دریافت از بازار','Get it on Bazaar')),icon('download','qx-arrow'));content.append(cta); }
      card.append(imageFrame,content);fragment.append(card);
    }
    if (games.length) list.replaceChildren(fragment);
  }
  function render() {
    root.lang = page.lang = lang;root.dir=lang==='en'?'ltr':'rtl';page.dir=root.dir;
    document.title=t('درباره ما | Quantix','About us | Quantix');
    qa('[data-fa][data-en]').forEach(el => {el.textContent=el.dataset[lang];});
    q('.qx-nav').setAttribute('aria-label',t('منوی سایت','Site navigation'));
    q('.qx-settings').setAttribute('aria-label',t('تنظیمات نمایش','Display settings'));
    q('#qx-language span').textContent=lang==='en'?'FA':'EN';
    const languageLabel=t('نمایش انگلیسی','Show Persian');q('#qx-language').setAttribute('aria-label',languageLabel);q('#qx-language').title=languageLabel;
    q('.logo').setAttribute('aria-label',t('کوانتیکس، تیم هوش مصنوعی','Quantix AI Team'));
    paintTheme();paintMotion();
    set('#qx-about-heading',t('دربارهٔ ما','About us'));
    set('#qx-games-heading',t('برنامه‌های ما','Our apps'));
    set('#qx-contact-heading',t('با ما در تماس باشید','Get in touch'));
    set('#qx-contact-desc',t('برای سفارش پروژه یا هر سؤالی پیام بدهید.','Message us for custom projects or any questions.'));
    if (!data?.studio) return;
    set('#qx-tagline',loc(data.studio.tagline));set('#qx-description',loc(data.studio.about));
    const supportURL=https(data.support?.url);q('.top').hidden=!supportURL;
    set('#qx-support-title',loc(data.support?.title));set('.give p',loc(data.support?.description));
    set('.give a span',t('حمایت می‌کنم','Support us'));link('.give a',supportURL);
    qa('.sv > div').forEach((el,i)=>{const s=data.services?.[i];if(s){el.querySelector('h3').textContent=loc(s.title);el.querySelector('p').textContent=loc(s.description)}});
    renderGames();
    const phone=data.contacts?.phone,phoneURL=typeof phone==='string'&&/^\+?[0-9]{6,18}$/.test(phone)?'tel:'+phone:null;
    link('.ways .btn:not(.tg):not(.li)',phoneURL);contactText('.ways .btn:not(.tg):not(.li)',t('تماس: ','Call: '),phone==='+989364922309'?'0936 492 2309':phone);
    link('.ways .tg',https(data.contacts?.telegram));contactText('.ways .tg',t('انتقاد، راهنمایی، پیشنهاد و شکایات','Feedback, suggestions and support'));
    link('.ways .li',https(data.contacts?.linkedin));contactText('.ways .li',t('لینکدین: ','LinkedIn: '),data.contacts?.linkedin?.split('/').filter(Boolean).pop());
  }
  q('#qx-language').addEventListener('click',()=>{lang=lang==='en'?'fa':'en';write('quantix-about-lang',lang);write('quantix-language',lang);render()});
  q('#qx-theme').addEventListener('click',()=>{theme=theme==='system'?'dark':theme==='dark'?'light':'system';write('quantix-theme-mode',theme);write('quantix-theme',theme);paintTheme()});
  q('#qx-motion').addEventListener('click',()=>{motion=motion==='off'?'on':'off';paintMotion()});
  mediaListen(scheme,paintTheme);mediaListen(reduced,paintMotion);
  render();
  (async()=>{
    const url=new URL('about.json',location.href);url.searchParams.set('_',Date.now());
    const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);
    const fresh=await response.json();if(!validData(fresh))throw Error('Invalid data');
    write('quantix-about-cache-v1',JSON.stringify(fresh));
    if(JSON.stringify(data)!==JSON.stringify(fresh)){data=fresh;render()}
  })().catch(()=>{});
})();
