import assert from 'node:assert/strict';
import worker from './course-worker.js';
const origin='https://qumix.ir',url=origin+'/api/course-registration';
const env={TELEGRAM_BOT_TOKEN:'mock-only',TELEGRAM_CHAT_ID:'mock-only',TURNSTILE_SECRET_KEY:'mock-only',TURNSTILE_SITE_KEY:'mock-public-key'};
const data={full_name:'Test Applicant',phone:'09120000000',age:'30',city:'Test City',occupation:'Test',courses:['prompt','apps_script','other'],other_course:'Test course',experience:'beginner',ai_account:'free',coding:'none',goal:'Learn tools',expectations:'Practical',format:'home',consent:true,turnstile:'mock-token'};
const req=(body,headers={})=>new Request(url,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
let sendCount=0,verdict=true,telegramOk=true;
const originalFetch=globalThis.fetch;
globalThis.fetch=async(address,opts)=>{
 if(address==='https://challenges.cloudflare.com/turnstile/v0/siteverify')return Response.json({success:verdict,hostname:'qumix.ir',action:'course_registration'});
 if(address==='https://api.telegram.org/botmock-only/sendMessage'){
  sendCount++;const body=JSON.parse(opts.body);assert.equal(body.chat_id,'mock-only');assert.equal(body.parse_mode,undefined);
  assert(body.text.includes('Learn tools'));assert(body.text.includes('Test course'));assert(body.text.includes('09120000000'));assert(body.text.includes('30'));assert(body.text.includes('Google Apps Script'));assert(body.text.length<4096);
  return Response.json({ok:telegramOk},{status:telegramOk?200:400});
 }
 throw Error('Unexpected network request');
};
try{
 assert.equal((await worker.fetch(new Request(url),{})).status,503);
 assert.equal((await (await worker.fetch(new Request(url),env)).json()).siteKey,env.TURNSTILE_SITE_KEY);
 assert.equal((await worker.fetch(req({...data,consent:false}),env)).status,400);
 assert.equal((await worker.fetch(req({...data,courses:['other'],other_course:''}),env)).status,400);
 assert.equal((await worker.fetch(req({...data,format:''}),env)).status,400);
 assert.equal((await worker.fetch(req({...data,age:'999'}),env)).status,400);
 assert.equal((await worker.fetch(req(data,{Origin:'https://example.com'}),env)).status,403);
 const api='https://register-api.qumix.ir/api/course-registration';
 const preflight=await worker.fetch(new Request(api,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST'}}),env);
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),origin);
 assert.equal((await worker.fetch(new Request(api),env)).status,200);
 assert.equal(sendCount,0);
 verdict=false;assert.equal((await worker.fetch(req(data),env)).status,403);assert.equal(sendCount,0);
 verdict=true;const success=await worker.fetch(req(data),env);assert.equal(success.status,200);assert.match((await success.json()).reference,/^QX-[A-F0-9]{8}$/);assert.equal(sendCount,1);
 telegramOk=false;assert.equal((await worker.fetch(req(data),env)).status,502);assert.equal(sendCount,2);
 console.log('Course registration worker: configuration, validation, origin checks, CAPTCHA, delivery and failure tests passed (mock calls only).');
}finally{globalThis.fetch=originalFetch}
