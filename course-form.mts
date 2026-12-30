// Shared site generator component for the bilingual training registration page.
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const t=(fa:string,en:string,tag='span')=>`<${tag} data-fa="${esc(fa)}" data-en="${esc(en)}">${esc(fa)}</${tag}>`;
const field=(id:string,fa:string,en:string,control:string,wide=false)=>`<div class="reg-field${wide?' reg-wide':''}"><label for="${id}">${t(fa,en)}</label>${control}</div>`;
const input=(id:string,attributes:string)=>`<input id="${id}" name="${id}" ${attributes}>`;
const select=(id:string,options:string[][],required=false)=>`<select id="${id}" name="${id}" ${required?'required':''}><option value="" data-fa="انتخاب کنید" data-en="Choose an option">انتخاب کنید</option>${options.map(([v,fa,en])=>`<option value="${v}" data-fa="${esc(fa)}" data-en="${esc(en)}">${esc(fa)}</option>`).join('')}</select>`;
const courses=[
 ['prompt','پرامپت‌نویسی','Prompt engineering'],
 ['vibe','وایب‌کدینگ','Vibe coding'],
 ['android','ساخت اپلیکیشن اندروید','Android app development'],
 ['ios','ساخت اپلیکیشن iOS','iOS app development'],
 ['web','طراحی و توسعه وب‌سایت','Web design & development'],
 ['automation','راه‌اندازی اتوماسیون','Workflow automation'],
 ['excel','کار با هوش مصنوعی در اکسل','AI in Excel'],
 ['sheets','گوگل شیت و هوش مصنوعی','Google Sheets & AI'],
 ['apps_script','برنامه‌نویسی Google Apps Script','Google Apps Script'],
 ['forms','ساخت فرم‌ها و وب‌اپ‌های هوشمند','Smart forms & web apps'],
 ['dashboard','ساخت داشبورد و گزارش‌های هوشمند','Smart dashboards & reporting'],
 ['analysis','تحلیل داده و گزارش‌گیری با هوش مصنوعی','AI-powered data analysis'],
 ['productivity','کاربرد هوش مصنوعی در کسب‌وکار','AI for business & productivity'],
 ['integration','اتصال ابزارها، API و پیام‌رسان‌ها','Integrations, APIs & messaging'],
 ['other','سایر (توضیح دهید)','Other (please specify)']
];
const checkbox=(v:string,fa:string,en:string)=>`<label class="reg-choice"><input type="checkbox" name="courses" value="${v}">${t(fa,en)}</label>`;
const step=(n:string,fa:string,en:string,descriptionFa:string,descriptionEn:string,body:string)=>`<fieldset class="reg-section"><legend><span class="reg-step" aria-hidden="true">${n}</span>${t(fa,en)}</legend><p class="reg-help">${t(descriptionFa,descriptionEn)}</p>${body}</fieldset>`;
const text=(id:string,required:boolean,max:number)=>`<textarea id="${id}" name="${id}" rows="4" maxlength="${max}" ${required?'required':''}></textarea>`;
export const courseForm=()=>`
<section class="reg-hero">
  <div><div class="capsule">${t('آموزش کیومیکس','QUMIX Learning')}</div>
  <h1>${t('ثبت‌نام دوره‌های آموزشی','Course registration')}</h1>
  <p class="lead">${t('تمام دوره‌ها به‌صورت خصوصی و یک‌نفره برگزار می‌شوند؛ غیرحضوری (آنلاین)، حضوری در آموزشگاه یا حضوری در منزل. موضوعات مورد علاقه خود را انتخاب کنید تا مسیر آموزشی متناسب با شما بررسی شود.','All courses are private, one-to-one sessions: online, in person at a training center, or in person at home. Select your interests so we can explore your learning path.')}</p></div>
  <div class="reg-hero-art" aria-hidden="true"><img src="assets/qumix-brand-logo.png" alt="" width="1254" height="1254" decoding="async"></div>
</section>
<div class="reg-layout">
 <form id="course-form" class="reg-form" action="https://qumix-course-registration.mehdisaeidiyar.workers.dev/api/course-registration" method="post">
  <p class="reg-required">${t('موارد ستاره‌دار الزامی هستند.','Fields marked with * are required.')}</p>
  ${step('۱','مشخصات فردی','Personal details','اطلاعات لازم برای معرفی و پیگیری درخواست شما.','Basic information to follow up on your application.',`<div class="reg-grid">
  ${field('full_name','نام و نام خانوادگی *','Full name *',input('full_name','required maxlength="100" autocomplete="name"'))}
  ${field('phone','شماره موبایل *','Mobile number *',input('phone','required type="tel" inputmode="tel" maxlength="22" autocomplete="tel" dir="ltr"'))}
  ${field('city','شهر محل سکونت (اختیاری)','City (optional)',input('city','maxlength="80" autocomplete="address-level2"'))}
  ${field('age','سن (اختیاری)','Age (optional)',input('age','type="number" inputmode="numeric" min="18" max="120" step="1"'))}
  ${field('occupation','شغل یا زمینه فعالیت (اختیاری)','Occupation / field (optional)',input('occupation','maxlength="100" autocomplete="organization-title"'))}
  ${field('email','ایمیل (اختیاری)','Email (optional)',input('email','type="email" maxlength="120" autocomplete="email" dir="ltr"'))}
  ${field('telegram','نام کاربری تلگرام (اختیاری)','Telegram username (optional)',input('telegram','maxlength="35" autocomplete="off" dir="ltr" pattern="@?[A-Za-z0-9_]{5,32}"'))}
  </div><p class="reg-help reg-age-note">${t('برای متقاضیان زیر ۱۸ سال، والد یا سرپرست فرم را با مشخصات تماس خودش تکمیل کند.','For applicants under 18, a parent or guardian should fill in the form with their own contact information.')}</p>`)}
  ${step('۲','انتخاب دوره *','Course interests *','یک یا چند موضوع مورد علاقه‌تان را انتخاب کنید.','Select one or more topics that interest you.',`<div class="reg-choices" id="course-choices">${courses.map(c=>checkbox(c[0],c[1],c[2])).join('')}</div>
  <div id="course-other" hidden>${field('other_course','توضیح دوره مورد نظر *','Describe your preferred course *',text('other_course',false,300),true)}</div>
  <p id="course-error" class="reg-error" hidden role="alert"></p>`)}
  ${step('۳','تجربه و امکانات','Experience & tools','برای شناخت سطح فعلی و امکانات شما.','Help us understand your current skill level and tools.',`<div class="reg-grid">
  ${field('experience','میزان آشنایی با هوش مصنوعی *','AI familiarity *',select('experience',[['none','هیچ آشنایی ندارم','None'],['beginner','مبتدی','Beginner'],['intermediate','متوسط','Intermediate'],['advanced','پیشرفته','Advanced']],true))}
  ${field('ai_account','اکانت هوش مصنوعی دارید؟ *','Do you have an AI account? *',select('ai_account',[['none','خیر','No'],['free','بله، رایگان','Yes, free account'],['paid','بله، اشتراکی','Yes, paid account'],['both','هر دو نوع','Both'],['unsure','مطمئن نیستم','Not sure']],true))}
  ${field('ai_tools','ابزارهایی که استفاده می‌کنید (اختیاری)','AI tools you use (optional)',input('ai_tools','maxlength="180"'),true)}
  ${field('coding','سابقه برنامه‌نویسی *','Programming experience *',select('coding',[['none','ندارم','None'],['beginner','کمی آشنا هستم','Some familiarity'],['intermediate','متوسط','Intermediate'],['advanced','حرفه‌ای','Advanced']],true))}
  ${field('device','دستگاه در دسترس (اختیاری)','Available device (optional)',select('device',[['phone','فقط موبایل','Mobile only'],['desktop','کامپیوتر یا لپ‌تاپ','Computer / laptop'],['both','هر دو','Both']]))}
  </div>`)}
  ${step('۴','هدف و انتظارات','Goals & expectations','دوست دارید بعد از دوره چه کاری بتوانید انجام دهید؟','What would you like to be able to do after training?',`<div class="reg-grid">
  ${field('goal','هدف شما از شرکت در دوره *','Your learning goal *',text('goal',true,650),true)}
  ${field('expectations','خواسته‌ها و انتظارات از دوره (اختیاری)','Your expectations (optional)',text('expectations',false,650),true)}
  ${field('format','شیوه برگزاری دوره *','Preferred course format *',select('format',[['online','غیرحضوری (آنلاین)','Online'],['academy','حضوری در آموزشگاه','In person at a training center'],['home','حضوری در منزل','In person at home'],['flexible','توافقی','To be arranged']],true))}
  ${field('schedule','زمان مناسب برای آموزش (اختیاری)','Preferred learning time (optional)',input('schedule','maxlength="120"'))}
  </div>`)}
  <div class="reg-consent"><label><input id="consent" name="consent" type="checkbox" required>${t('موافقم اطلاعات این فرم برای بررسی ثبت‌نام و پیگیری درخواست به تلگرام مدیریت کیومیکس ارسال شود.','I agree that this form data will be sent to QUMIX management via Telegram for registration review and follow-up.')}</label><p>${t('رمز عبور، اطلاعات مالی یا اطلاعات حساس را وارد نکنید.','Do not enter passwords, financial information, or sensitive personal details.')} <a href="privacy.html">${t('حریم خصوصی','Privacy policy')}</a></p></div>
  <div id="registration-guard" class="reg-guard"></div>
  <div id="registration-status" class="reg-status" role="status" aria-live="polite">${t('در حال بررسی امکان ارسال…','Checking registration availability…')}</div>
  <button class="btn primary reg-submit" id="registration-submit" type="submit" disabled><span data-submit-label>${t('ارسال درخواست ثبت‌نام','Submit registration request')}</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m3 11 18-8-5 18-5-7-8-3Zm8 3L21 3"/></svg></button>
  <noscript><p class="reg-error">برای ارسال فرم باید JavaScript فعال باشد. / JavaScript is required to submit the form.</p></noscript>
 </form>
 <aside class="reg-aside"><div class="reg-aside-card"><div class="reg-aside-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></svg></div>
 <h2>${t('آموزش خصوصی و یک‌نفره','Private one-to-one training')}</h2><p>${t('تمام دوره‌ها به‌صورت اختصاصی برای یک نفر و متناسب با نیاز، سطح و هدف متقاضی برگزار می‌شوند.','Every course is tailored to one individual’s needs, experience, and goals.')}</p>
 <div class="reg-aside-line"></div><h3>${t('بعد از ارسال چه می‌شود؟','What happens next?')}</h3><p>${t('درخواست شما برای بررسی به مجموعه کیومیکس می‌رسد. تکمیل فرم به‌تنهایی به معنای ثبت‌نام قطعی یا تعهد پرداخت هزینه نیست.','QUMIX receives your request for review. Submitting the form is not a confirmed enrollment or payment commitment.')}</p>
 <a class="inline-link" href="contact.html">${t('ارتباط با کیومیکس','Contact QUMIX')}</a></div></aside>
</div>`;
