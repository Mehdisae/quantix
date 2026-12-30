const form=document.querySelector('#course-form');
const submit=document.querySelector('#registration-submit');
const status=document.querySelector('#registration-status');
const other=document.querySelector('#course-other');
const otherText=document.querySelector('#other_course');
const courseError=document.querySelector('#course-error');
const courses=[...form.querySelectorAll('[name="courses"]')];
const lang=()=>document.documentElement.lang==='en'?'en':'fa';
const endpoint='https://qumix-course-registration.mehdisaeidiyar.workers.dev/api/course-registration';
const messages={
 checking:['در حال بررسی امکان ارسال…','Checking registration availability…'],
 offline:['ثبت‌نام آنلاین هنوز فعال نشده یا موقتاً در دسترس نیست. لطفاً بعداً مراجعه کنید.','Online registration is not available yet or is temporarily offline. Please try again later.'],
 challenge:['لطفاً بررسی امنیتی را تکمیل کنید.','Please complete the security check.'],
 ready:['فرم آماده ارسال است.','Ready to submit.'],
 sending:['در حال ارسال درخواست…','Sending your request…'],
 success:['درخواست شما با موفقیت ارسال شد. کد پیگیری: ','Your request was sent successfully. Reference: '],
 error:['ارسال انجام نشد. اطلاعات شما در فرم باقی مانده است؛ لطفاً دوباره تلاش کنید.','Submission failed. Your form data is still here; please try again.'],
 uncertain:['پاسخ سرور دریافت نشد. پیش از ارسال دوباره با کیومیکس بررسی کنید.','No server response was received. Please check with QUMIX before submitting again.'],
 invalid:['لطفاً اطلاعات واردشده را بررسی کنید.','Please check the information you entered.'],
 course:['حداقل یک دوره انتخاب کنید.','Select at least one course.'],
 phone:['شماره موبایل معتبر وارد کنید.','Enter a valid mobile number.'],
 verify:['اعتبار بررسی امنیتی منقضی شده است. دوباره آن را انجام دهید.','Security verification expired. Please complete it again.']
};
const text=k=>messages[k][lang()==='en'?1:0];
let state='checking',reference='',widgetId=null,token='',ready=false,busy=false,done=false;
function render(){
 status.textContent=text(state)+(state==='success'?reference:'');
 status.dataset.state=state==='success'?'success':['offline','error','uncertain','invalid','verify'].includes(state)?'error':'info';
 submit.disabled=!ready||!token||busy||done;
 if(!courseError.hidden)courseError.textContent=text('course');
 if(busy)form.setAttribute('aria-busy','true');else form.removeAttribute('aria-busy');
}
function show(next){state=next;render();}
function syncCourses(){
 const selected=courses.some(x=>x.value==='other'&&x.checked);
 other.hidden=!selected;otherText.required=selected;if(!selected)otherText.value='';
 if(courses.some(x=>x.checked))courseError.hidden=true;
}
for(const check of courses)check.addEventListener('change',syncCourses);
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const normalizePhone=value=>value.replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[\s()-]/g,'');
const phone=form.elements.phone;
phone.addEventListener('input',()=>phone.setCustomValidity(''));
const fetchTimed=(url,opts={},ms=15000)=>fetch(url,{...opts,signal:AbortSignal.timeout(ms)});
function loadTurnstile(siteKey){
 const script=document.createElement('script');
 script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
 script.async=true;
 script.onerror=()=>{ready=false;show('offline')};
 script.onload=()=>{
  try{
   widgetId=window.turnstile.render('#registration-guard',{
    sitekey:siteKey,action:'course_registration',theme:'auto',size:'flexible',language:lang()==='fa'?'fa':'en',
    callback:value=>{token=value;show('ready')},
    'expired-callback':()=>{token='';if(!busy&&!done)show('verify')},
    'error-callback':()=>{token='';if(!done)show('verify')}
   });
   ready=true;show('challenge');
  }catch{show('offline')}
 };
 document.head.append(script);
}
async function initialize(){
 try{
  const response=await fetchTimed(endpoint,{cache:'no-store',headers:{Accept:'application/json'}},10000);
  if(!response.ok)throw Error();
  const config=await response.json();
  if(config.ready!==true||typeof config.siteKey!=='string'||config.siteKey.length<10)throw Error();
  loadTurnstile(config.siteKey);
 }catch{show('offline')}
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(!ready||!token||busy||done){render();return}
 if(!courses.some(x=>x.checked)){
  courseError.hidden=false;courseError.textContent=text('course');courses[0].focus();return
 }
 const normalized=normalizePhone(phone.value);
 if(!/^\+?[0-9]{7,15}$/.test(normalized)){
  phone.setCustomValidity(text('phone'));phone.reportValidity();return
 }
 const fields=Object.fromEntries(new FormData(form));
 const payload={...fields,phone:normalized,courses:courses.filter(x=>x.checked).map(x=>x.value),consent:form.elements.consent.checked,turnstile:token};
 delete payload['cf-turnstile-response'];
 busy=true;show('sending');
 const fieldsToDisable=[...form.querySelectorAll('input,select,textarea')].filter(x=>x.type!=='hidden');
 fieldsToDisable.forEach(x=>x.disabled=true);
 try{
  const response=await fetchTimed(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)},25000);
  const result=await response.json();
  if(response.ok&&result.ok===true&&typeof result.reference==='string'){
   done=true;reference=result.reference;form.reset();syncCourses();show('success');
   document.querySelector('#registration-guard').hidden=true;
  }else if(result.code==='verification'){show('verify')}
  else if(response.status===400){show('invalid')}
  else{show('error')}
 }catch{show('uncertain')}
 finally{
  busy=false;token='';
  fieldsToDisable.forEach(x=>x.disabled=done);
  if(!done&&widgetId!==null){try{window.turnstile.reset(widgetId)}catch{}}
  render();
 }
});
syncCourses();initialize();
