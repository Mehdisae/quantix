type Lang = 'fa' | 'en';
type Theme = 'light' | 'dark' | 'system';
type SearchItem = {url:string;fa:string;en:string;type:'page'|'game'};
const root = document.documentElement;
const storage = {get:(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},set:(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{}}};
const q = <T extends Element>(s:string)=>document.querySelector<T>(s);
const qa = <T extends Element>(s:string)=>Array.from(document.querySelectorAll<T>(s));
const langButton=q<HTMLButtonElement>('#lang-button')!;
const themeButton=q<HTMLButtonElement>('#theme-button')!;
const navButton=q<HTMLButtonElement>('#nav-toggle')!;
const nav=q<HTMLElement>('#site-nav')!;
const preferred=matchMedia('(prefers-color-scheme:dark)');
const url=new URL(location.href);
let lang:Lang = (url.searchParams.get('lang')||storage.get('quantix-language')||root.lang)==='en'?'en':'fa';
let mode:Theme = root.dataset.themeMode==='light'||root.dataset.themeMode==='dark'?root.dataset.themeMode:'system';
const t=(fa:string,en:string)=>lang==='en'?en:fa;
const icons:Record<Theme,string>={light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',dark:'<path d="M20.4 15.3A9 9 0 1 1 8.7 3.6a7 7 0 0 0 11.7 11.7Z"/>',system:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8m-4-4v4"/>'};
function themeApply(){const actual=mode==='system'?(preferred.matches?'dark':'light'):mode;root.dataset.theme=actual;root.dataset.themeMode=mode;const svg=themeButton.querySelector('svg');if(svg)svg.innerHTML=icons[mode];const label=mode==='system'?t('تم سیستم','System theme'):mode==='dark'?t('تم تیره','Dark theme'):t('تم روشن','Light theme');themeButton.title=label;themeButton.setAttribute('aria-label',`${label} · ${t('تغییر تم','Change theme')}`);const meta=q<HTMLMetaElement>('meta[name="theme-color"]');if(meta)meta.content=actual==='dark'?'#080d1c':'#f4f6fc';}
const dialog=q<HTMLDialogElement>('#search-dialog')!,input=q<HTMLInputElement>('#search-input')!,results=q<HTMLElement>('#search-results')!;
let items:SearchItem[]=[];try{items=JSON.parse(q('#search-data')!.textContent||'[]')}catch{}
const norm=(v:string)=>v.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim();
function searchRender(){const query=norm(input.value);let filtered=items.filter(x=>!query||norm(x.fa+' '+x.en).includes(query));results.replaceChildren();if(!filtered.length){const empty=document.createElement('p');empty.className='empty-message';empty.textContent=t('نتیجه‌ای پیدا نشد.','No matches found.');results.append(empty);return;}for(const x of filtered){const a=document.createElement('a');a.href=x.url;a.className='search-result';const name=document.createElement('strong');name.textContent=x[lang];const tag=document.createElement('span');tag.className='tiny';tag.textContent=x.type==='page'?t('صفحه','Page'):t('بازی','Game');a.append(name,tag);results.append(a);}}
function applyLang(){root.lang=lang;root.dir=lang==='en'?'ltr':'rtl';for(const el of qa<HTMLElement>('[data-fa][data-en]')){el.textContent=el.dataset[lang]||el.dataset.fa||'';}document.title=`${lang==='en'?document.body.dataset.titleEn:document.body.dataset.titleFa} | Quantix`;langButton.textContent=lang==='en'?'FA':'EN';langButton.title=t('English','فارسی');langButton.setAttribute('aria-label',t('نمایش انگلیسی','Show Persian'));navButton.setAttribute('aria-label',t('منو','Menu'));nav.setAttribute('aria-label',t('منوی اصلی','Main navigation'));q('.search-open')?.setAttribute('aria-label',t('جست‌وجو','Search'));q('#search-close')?.setAttribute('aria-label',t('بستن','Close'));q('#back-top')?.setAttribute('aria-label',t('بازگشت به بالا','Back to top'));input.placeholder=t('جست‌وجوی صفحات و بازی‌ها','Search pages and games');input.setAttribute('aria-label',input.placeholder);const project=q<HTMLInputElement>('#project-search');if(project){project.placeholder=t('جست‌وجوی بازی‌ها','Search games');project.setAttribute('aria-label',project.placeholder);}themeApply();searchRender();}
function navClose(){nav.classList.remove('open');navButton.setAttribute('aria-expanded','false');}
navButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');navButton.setAttribute('aria-expanded',String(open));});
nav.addEventListener('click',e=>{if((e.target as Element).closest('a'))navClose()});
document.addEventListener('click',e=>{const target=e.target as Element;if(!nav.contains(target)&&!navButton.contains(target))navClose();});
langButton.addEventListener('click',()=>{lang=lang==='fa'?'en':'fa';storage.set('quantix-language',lang);storage.set('quantix-about-lang',lang);const current=new URL(location.href);current.searchParams.set('lang',lang);history.replaceState(null,'',current);applyLang();projectRender();});
themeButton.addEventListener('click',()=>{mode=mode==='system'?'dark':mode==='dark'?'light':'system';storage.set('quantix-theme-mode',mode);if(mode!=='system')storage.set('quantix-theme',mode);else storage.set('quantix-theme','system');themeApply();});preferred.addEventListener('change',themeApply);
const openSearch=()=>{navClose();if(!dialog.open){dialog.showModal();input.value='';searchRender();input.focus();}};
q('.search-open')?.addEventListener('click',openSearch);q('#search-close')?.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});input.addEventListener('input',searchRender);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}if(e.key==='Escape')navClose();if(!dialog.open)return;const anchors=[...results.querySelectorAll<HTMLAnchorElement>('a')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const current=anchors.indexOf(document.activeElement as HTMLAnchorElement);const next=e.key==='ArrowDown'?Math.min(anchors.length-1,current+1):Math.max(0,current-1);anchors[next]?.focus();}if(e.key==='Enter'&&document.activeElement===input&&anchors[0]){e.preventDefault();anchors[0].click();}});
const progress=q<HTMLElement>('.progress')!,back=q<HTMLButtonElement>('#back-top')!;
function scrollRender(){const height=document.documentElement.scrollHeight-innerHeight;progress.style.width=(height>0?scrollY/height*100:0)+'%';back.hidden=scrollY<400;}
window.addEventListener('scroll',scrollRender,{passive:true});back.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
const projectInput=q<HTMLInputElement>('#project-search');
function projectRender(){if(!projectInput)return;let count=0;const query=norm(projectInput.value);qa<HTMLElement>('#project-grid .game-card').forEach(card=>{const content=qa<HTMLElement>('[data-fa],[data-en]').filter(x=>card.contains(x)).map(x=>`${x.dataset.fa} ${x.dataset.en}`).join(' ');const visible=!query||norm(content+' '+card.dataset.game).includes(query);card.hidden=!visible;if(visible)count++;});const empty=q<HTMLElement>('#project-empty');if(empty)empty.hidden=count!==0;}
projectInput?.addEventListener('input',projectRender);qa<HTMLButtonElement>('[data-filter]').forEach(b=>b.addEventListener('click',()=>{qa<HTMLButtonElement>('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});projectRender();}));
qa<HTMLImageElement>('.game-icon img').forEach(img=>{const fail=()=>img.hidden=true;img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();});
storage.set("quantix-language",lang);storage.set("quantix-about-lang",lang);applyLang();scrollRender();projectRender();
export {};
