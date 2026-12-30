// Deploy this source to a dedicated Cloudflare Worker with secret bindings.
// No Telegram credentials or submitted records are stored in this repository.
const PATH='/api/course-registration';
const ORIGIN='https://qumix.ir';
const API_ORIGINS=new Set([ORIGIN,'https://register-api.qumix.ir','https://qumix-course-registration.mehdisaeidiyar.workers.dev']);
const COURSE={
 prompt:'پرامپت‌نویسی',vibe:'وایب‌کدینگ',android:'ساخت اپلیکیشن اندروید',ios:'ساخت اپلیکیشن iOS',web:'طراحی و توسعه وب‌سایت',automation:'راه‌اندازی اتوماسیون',excel:'کار با هوش مصنوعی در اکسل',sheets:'گوگل شیت و هوش مصنوعی',apps_script:'برنامه‌نویسی Google Apps Script',forms:'ساخت فرم‌ها و وب‌اپ‌های هوشمند',dashboard:'ساخت داشبورد و گزارش‌های هوشمند',analysis:'تحلیل داده و گزارش‌گیری با هوش مصنوعی',productivity:'کاربرد هوش مصنوعی در کسب‌وکار',integration:'اتصال ابزارها، API و پیام‌رسان‌ها',other:'سایر'
};
const EXPERIENCE={none:'ندارد',beginner:'مبتدی',intermediate:'متوسط',advanced:'پیشرفته'};
const ACCOUNT={none:'خیر',free:'بله، رایگان',paid:'بله، اشتراکی',both:'هر دو',unsure:'مطمئن نیست'};
const DEVICE={phone:'فقط موبایل',desktop:'کامپیوتر یا لپ‌تاپ',both:'هر دو'};
const FORMAT={online:'غیرحضوری (آنلاین)',academy:'حضوری در آموزشگاه',home:'حضوری در منزل',flexible:'توافقی'};
const validKey=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':ORIGIN,'Vary':'Origin'};
const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
const failure=(code,status)=>reply({ok:false,code},status);
const configured=env=>Boolean(env.TELEGRAM_BOT_TOKEN&&env.TELEGRAM_CHAT_ID&&env.TURNSTILE_SECRET_KEY&&env.TURNSTILE_SITE_KEY);
// Log only fixed diagnostic categories and HTTP status, never the bot token, chat ID, message, response text or error object.
function telegramFailure(status,sent){
 const code=Number(sent?.error_code)||status;
 const description=typeof sent?.description==='string'?sent.description.toLowerCase():'';
 let category='rejected';
 if(code===401||code===404)category='invalid_bot_token';
 else if(code===403)category='bot_forbidden_or_blocked';
 else if(code===429)category='rate_limited';
 else if(code===400&&description.includes('chat not found'))category='chat_not_found';
 else if(code===400&&description.includes('chat_id'))category='invalid_chat_id';
 else if(code===400&&description.includes('message'))category='message_rejected';
 console.warn('course_registration_delivery_failed',{category,http_status:status});
}
const clean=(value,max,required=false)=>{
 if(typeof value!=='string'){if(required)throw Error('invalid');return ''}
 const s=value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim();
 if(s.length>max||(required&&!s))throw Error('invalid');
 return s;
};
function validate(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||d.consent!==true)throw Error('invalid');
 const full_name=clean(d.full_name,100,true),phone=clean(d.phone,22,true);
 if(full_name.length<2||!/^\+?[0-9]{7,15}$/.test(phone))throw Error('invalid');
 if(!Array.isArray(d.courses)||!d.courses.length||d.courses.length>Object.keys(COURSE).length||!d.courses.every(k=>validKey(COURSE,k)))throw Error('invalid');
 const selected=[...new Set(d.courses)];
 if(selected.length!==d.courses.length||!validKey(EXPERIENCE,d.experience)||!validKey(ACCOUNT,d.ai_account)||!validKey(EXPERIENCE,d.coding))throw Error('invalid');
 const other_course=selected.includes('other')?clean(d.other_course,300,true):'';
 const email=clean(d.email,120),telegram=clean(d.telegram,35);
 const age=clean(d.age,3);
 if(age&&(!/^\d{2,3}$/.test(age)||Number(age)<18||Number(age)>120))throw Error('invalid');
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('invalid');
 if(telegram&&!/^@?[A-Za-z0-9_]{5,32}$/.test(telegram))throw Error('invalid');
 if(d.device&&!validKey(DEVICE,d.device)||!validKey(FORMAT,d.format))throw Error('invalid');
 return {full_name,phone,city:clean(d.city,80),age,occupation:clean(d.occupation,100),email,telegram,courses:selected,other_course,experience:EXPERIENCE[d.experience],ai_account:ACCOUNT[d.ai_account],ai_tools:clean(d.ai_tools,180),coding:EXPERIENCE[d.coding],device:DEVICE[d.device]||'',goal:clean(d.goal,650,true),expectations:clean(d.expectations,650),format:FORMAT[d.format]||'',schedule:clean(d.schedule,120),turnstile:clean(d.turnstile,2048,true)};
}
async function readLimited(request){
 const limit=16384;
 if(Number(request.headers.get('Content-Length')||0)>limit||!request.body)throw Error('invalid');
 const reader=request.body.getReader();let length=0;const parts=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;if(length>limit){await reader.cancel();throw Error('invalid')}parts.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(length);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
const show=v=>v||'—';
function message(d,ref){
 const stamp=new Intl.DateTimeFormat('fa-IR',{timeZone:'Asia/Tehran',dateStyle:'long',timeStyle:'short'}).format(new Date());
 return ['📝 درخواست ثبت‌نام دوره | QUMIX',`کد پیگیری: ${ref}`,`تاریخ ثبت: ${stamp}`,'','👤 مشخصات',`نام: ${d.full_name}`,`موبایل: ${d.phone}`,`شهر: ${show(d.city)}`,`سن: ${show(d.age)}`,`شغل: ${show(d.occupation)}`,`ایمیل: ${show(d.email)}`,`تلگرام: ${show(d.telegram)}`,'','📚 دوره‌های درخواستی',...d.courses.map(k=>'• '+COURSE[k]),...(d.other_course?[`سایر: ${d.other_course}`]:[]),'','🤖 سطح و امکانات',`آشنایی با هوش مصنوعی: ${d.experience}`,`اکانت AI: ${d.ai_account}`,`ابزارها: ${show(d.ai_tools)}`,`سابقه برنامه‌نویسی: ${d.coding}`,`دستگاه: ${show(d.device)}`,'','🎯 هدف و انتظارات',`هدف: ${d.goal}`,`انتظارات: ${show(d.expectations)}`,`شیوه آموزش: ${show(d.format)}`,`زمان مناسب: ${show(d.schedule)}`,'','✅ رضایت ارسال به مدیریت کیومیکس ثبت شد.'].join('\n');
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!API_ORIGINS.has(url.origin)||url.pathname!==PATH)return failure('not_found',404);
  if(request.method==='OPTIONS'){
   if(request.headers.get('Origin')!==ORIGIN||!['POST','GET'].includes(request.headers.get('Access-Control-Request-Method')))return failure('origin',403);
   return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Accept','Access-Control-Max-Age':'600'}});
  }
  if(request.method==='GET')return configured(env)?reply({ready:true,siteKey:env.TURNSTILE_SITE_KEY}):reply({ready:false},503);
  if(request.method!=='POST')return failure('method',405);
  if(request.headers.get('Origin')!==ORIGIN)return failure('origin',403);
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')||''))return failure('content_type',415);
  if(!configured(env))return failure('unavailable',503);
  let data;try{data=validate(await readLimited(request))}catch{return failure('invalid',400)}
  try{
   const verify=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:data.turnstile}),signal:AbortSignal.timeout(8000)});
   const verdict=await verify.json();
   if(!verify.ok||!verdict.success||verdict.hostname!=='qumix.ir'||verdict.action!=='course_registration')return failure('verification',403);
  }catch{return failure('verification_unavailable',503)}
  const reference='QX-'+crypto.randomUUID().slice(0,8).toUpperCase();
  try{
   const msg=message(data,reference);
   if(msg.length>4096)return failure('invalid',400);
   const result=await fetch('https://api.telegram.org/bot'+String(env.TELEGRAM_BOT_TOKEN).trim()+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:String(env.TELEGRAM_CHAT_ID).trim(),text:msg,link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(12000)});
   const sent=await result.json();
   if(!result.ok||sent.ok!==true){telegramFailure(result.status,sent);return failure('delivery',502);}
   return reply({ok:true,reference});
  }catch{console.warn('course_registration_delivery_failed',{category:'delivery_exception'});return failure('delivery',502)}
 }
};
