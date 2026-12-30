const form=document.querySelector('#course-form');
const submit=document.querySelector('#registration-submit');
const status=document.querySelector('#registration-status');
const other=document.querySelector('#course-other');
const otherText=document.querySelector('#other_course');
const courseError=document.querySelector('#course-error');
const courseChoices=document.querySelector('#course-choices');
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
 missing:['لطفاً موارد مشخص‌شده با رنگ قرمز را اصلاح یا تکمیل کنید.','Please complete or correct the fields marked in red.'],
 required:['تکمیل این فیلد الزامی است.','This field is required.'],
 selection:['لطفاً یکی از گزینه‌ها را انتخاب کنید.','Please select an option.'],
 name:['نام و نام خانوادگی را به‌طور کامل وارد کنید.','Please enter your full name.'],
 consent:['برای ارسال فرم، تأیید این مورد الزامی است.','Please confirm your consent to submit the form.'],
 email:['ایمیل معتبر وارد کنید.','Enter a valid email address.'],
 age:['سن را به‌صورت عدد صحیح بین ۱۸ و ۱۲۰ وارد کنید.','Enter a whole-number age between 18 and 120.'],
 telegram:['نام کاربری تلگرام معتبر وارد کنید.','Enter a valid Telegram username.'],
 field:['لطفاً مقدار معتبر وارد کنید.','Enter a valid value.'],
 course:['حداقل یک دوره انتخاب کنید.','Select at least one course.'],
 phone:['شماره موبایل معتبر وارد کنید.','Enter a valid mobile number.'],
 verify:['اعتبار بررسی امنیتی منقضی شده است. دوباره آن را انجام دهید.','Security verification expired. Please complete it again.']
};
const text=k=>messages[k][lang()==='en'?1:0];
let state='checking',reference='',widgetId=null,token='',ready=false,busy=false,done=false,attempted=false;
function render(){
 status.textContent=text(state)+(state==='success'?reference:'');
 courseChoices.setAttribute('aria-label',lang()==='en'?'Course interests — required':'انتخاب دوره — الزامی');
 status.dataset.state=state==='success'?'success':['offline','error','uncertain','invalid','missing','verify'].includes(state)?'error':'info';
 submit.disabled=busy||done||state==='checking';
 if(!courseError.hidden)courseError.textContent=text('course');
 for(const el of form.querySelectorAll('[data-field-error]'))el.textContent=text(el.dataset.fieldError);
 if(busy)form.setAttribute('aria-busy','true');else form.removeAttribute('aria-busy');
}
function show(next){state=next;render();}
function syncCourses(){
 const selected=courses.some(x=>x.value==='other'&&x.checked);
 other.hidden=!selected;otherText.required=selected;if(!selected)otherText.value='';
 if(attempted)refreshValidation();
}
for(const check of courses)check.addEventListener('change',syncCourses);
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
const normalizePhone=value=>value.replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[\s()-]/g,'');
const phone=form.elements.phone;
// Keep validation fully visible, bilingual and screen-reader accessible. The server
// still validates every submitted field and requires a verified Turnstile token.
const controls=[...form.querySelectorAll('.reg-field input,.reg-field select,.reg-field textarea,#consent')];
form.noValidate=true;
courseChoices.setAttribute('role','group');
courseChoices.setAttribute('aria-label','Course interests');
courseChoices.setAttribute('aria-describedby',courseError.id);
const consent=form.elements.consent;
const errorNodes=new Map();
for(const el of controls){
 const wrapper=el.closest('.reg-field,.reg-consent');
 const error=document.createElement('p');
 error.id='reg-error-'+el.id;
 error.className='reg-field-error';
 error.hidden=true;
 wrapper.append(error);
 el.setAttribute('aria-describedby',[el.getAttribute('aria-describedby'),error.id].filter(Boolean).join(' '));
 errorNodes.set(el,error);
}
function fieldIssue(el){
 if(el===otherText&&other.hidden)return '';
 if(el===consent)return el.checked?'':'consent';
 const v=el.value.trim();
 if(el.validity.badInput)return el.id==='age'?'age':'field';
 if(el.required&&!v)return el.tagName==='SELECT'?'selection':'required';
 if(!v)return '';
 if(el.id==='full_name'&&v.length<2)return 'name';
 if(el===phone&&!/^\+?[0-9]{7,15}$/.test(normalizePhone(v)))return 'phone';
 if(el.id==='email'&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||el.validity.typeMismatch))return 'email';
 if(el.id==='age'&&(!/^\d{2,3}$/.test(v)||Number(v)<18||Number(v)>120))return 'age';
 if(el.id==='telegram'&&!/^@?[A-Za-z0-9_]{5,32}$/.test(v))return 'telegram';
 if(el.validity.rangeUnderflow||el.validity.rangeOverflow||el.validity.stepMismatch||el.validity.tooLong)return 'field';
 return '';
}
function markField(el,issue){
 const error=errorNodes.get(el);
 el.closest('.reg-field,.reg-consent').classList.toggle('reg-invalid',!!issue);
 if(issue){
  el.setAttribute('aria-invalid','true');
  error.dataset.fieldError=issue;error.textContent=text(issue);error.hidden=false;
 }else{
  el.removeAttribute('aria-invalid');delete error.dataset.fieldError;error.hidden=true;error.textContent='';
 }
}
function validateForm(focus=false){
 const invalid=[];
 for(const el of controls){
  const issue=fieldIssue(el);markField(el,issue);if(issue)invalid.push(el);
 }
 const missingCourse=!courses.some(x=>x.checked);
 courseChoices.classList.toggle('reg-invalid',missingCourse);
 courseChoices.toggleAttribute('data-invalid',missingCourse);
 if(missingCourse){courseChoices.setAttribute('aria-invalid','true');courseError.textContent=text('course');invalid.push(courses[0])}
 else{courseChoices.removeAttribute('aria-invalid');courseError.textContent=''}
 courseError.hidden=!missingCourse;
 if(focus&&invalid.length){
  invalid.sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  invalid[0].focus({preventScroll:true});
  invalid[0].scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 return invalid.length===0;
}
function refreshValidation(){
 if(!attempted||busy||done)return;
 const valid=validateForm();
 if(valid&&state==='missing')show(ready?(token?'ready':'challenge'):'offline');
 else if(!valid&&state!=='missing')show('missing');
}
form.addEventListener('input',refreshValidation);
form.addEventListener('change',refreshValidation);
function clearValidation(){
 attempted=false;
 for(const el of controls)markField(el,'');
 courseChoices.classList.remove('reg-invalid');courseChoices.removeAttribute('data-invalid');
 courseChoices.removeAttribute('aria-invalid');courseError.hidden=true;courseError.textContent='';
}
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
    callback:value=>{token=value;if(state==='missing')render();else show('ready')},
    'expired-callback':()=>{token='';if(!busy&&!done)show('verify')},
    'error-callback':()=>{token='';if(!done)show('verify')}
   });
   ready=true;if(state==='missing')render();else show(token?'ready':'challenge');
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
 if(busy||done)return;
 attempted=true;
 if(!validateForm(true)){show('missing');return}
 if(!ready){show('offline');return}
 if(!token){show('challenge');document.querySelector('#registration-guard').scrollIntoView({block:'center'});return}
 const normalized=normalizePhone(phone.value);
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
   done=true;reference=result.reference;form.reset();clearValidation();syncCourses();show('success');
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
