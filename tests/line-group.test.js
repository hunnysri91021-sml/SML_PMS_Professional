/* Worker + เว็บ: ส่งประกาศเข้ากลุ่ม LINE ของ Admin/HR (CLAUDE.md #340) */
const crypto=require('crypto'); const path=require('path');
const {ok,done}=require('./helpers');
const W='file://'+path.resolve(__dirname,'..','tools','sml-pms-proxy-worker.js');
const BASE={TENANT_ID:'t',CLIENT_ID:'c',CLIENT_SECRET:'s',SITE_URL:'https://x.sharepoint.com/sites/s',FILE_PATH:'f.xlsx',SESSION_SECRET:'test-secret-0123456789',LINE_CHANNEL_SECRET:'sec',LINE_CHANNEL_ACCESS_TOKEN:'tok',SEND_AS_EMAIL:'hr@x.com'};
const sha=(p)=>crypto.createHash('sha256').update(p).digest('hex');
const row=(v,i=0)=>({index:i,values:[v]});
const thai=(add)=>new Date(Date.now()+7*3600e3+add*86400e3).toISOString().slice(0,10);
let calls=[];
function mock(){
  global.fetch=async(url,o={})=>{
    const u=String(url); const m=o.method||'GET'; calls.push({u,m,body:o.body});
    const j=(x)=>({ok:true,status:200,json:async()=>x,text:async()=>JSON.stringify(x)});
    if(u.includes('login.microsoftonline.com')) return j({access_token:'T',expires_in:3600});
    if(u.includes('/drive/root:')) return j({id:'ITEM'});
    if(u.includes('/drive')&&!u.includes('/rows')) return j({id:'DRV'});
    if(u.includes('/sites/')&&!u.includes('/rows')&&!u.includes('/lists')) return j({id:'SITE'});
    if(u.includes("tables('FormWeights')/rows")&&m==='GET') return j({value:[
      row(['__autoremind__',JSON.stringify({on:true,email:true,line:true}),'']),
      row(['__steps__CY1',JSON.stringify({steps:[{id:'s1',order:1,name:'ประเมินตนเอง',end:thai(3),remind:'3',stage:'self'}]}),''])]});
    if(u.includes("tables('Cycles')/rows")) return j({value:[row(['CY1','2569','','','','','','Active'])]});
    if(u.includes("tables('Employees')/rows")) return j({value:[
      row(['E1','สมชาย','emp','','','','','','','e1@x.com','','','','','','active']),
      row(['A1','HR','admin','','','','','','','a1@x.com','','','','','','active'])]});
    if(u.includes("tables('EmployeeSettings')/rows")) return j({value:[row(['E1',sha('1234'),'','','','U1']),row(['A1',sha('9999'),'','','','U9'])]});
    if(u.includes("tables('Appraisals')/rows")&&m==='GET') return j({value:[]});
    return j({});
  };
}
async function fresh(){ const mod=await import(W+'?'+Math.random()); return mod.default; }
async function cron(env){
  calls=[]; mock(); const w=await fresh(); const ps=[];
  await w.scheduled({},env,{waitUntil:p=>ps.push(p)}); await Promise.all(ps); return calls;
}
async function hook(env,events){
  calls=[]; mock(); const w=await fresh();
  const body=JSON.stringify({events});
  const sig=crypto.createHmac('sha256','sec').update(body).digest('base64');
  const res=await w.fetch(new Request('https://w/webhook/line',{method:'POST',headers:{'x-line-signature':sig},body}),env);
  return {res,calls};
}
(async()=>{
  // 1) Cron + มี LINE_GROUP_ID → สรุป Admin เข้ากลุ่ม ไม่ส่ง LINE รายคนซ้ำให้ Admin
  let c=await cron({...BASE,LINE_GROUP_ID:'CGROUP1'});
  const push=c.filter(x=>x.u.includes('/message/push'));
  ok(push.length===1&&JSON.parse(push[0].body).to==='CGROUP1','สรุปเตือนส่งเข้ากลุ่ม LINE (C…) 1 ครั้ง');
  ok(/สรุปความคืบหน้า/.test(push[0].body),'ข้อความกลุ่มเป็นสรุปของ Admin');
  const multi=c.filter(x=>x.u.includes('/message/multicast')).map(x=>x.body).join('|');
  ok(multi.includes('U1')&&!multi.includes('สรุปความคืบหน้า'),'พนักงานยังได้ LINE รายคน แต่สรุปของ Admin ไม่ส่งรายคนซ้ำ (ไปที่กลุ่มแทน)');
  ok(c.some(x=>x.u.includes('/sendMail')&&x.body.includes('a1@x.com')),'อีเมล Admin ยังส่งตามเดิม');
  // 2) Cron ไม่มี LINE_GROUP_ID → Admin ได้ LINE รายคนเหมือนเดิม
  c=await cron(BASE);
  ok(c.filter(x=>x.u.includes('/message/push')).length===0,'ไม่ตั้งกลุ่ม → ไม่ push เข้ากลุ่ม');
  ok(c.filter(x=>x.u.includes('/message/multicast')).map(x=>x.body).join('|').includes('สรุปความคืบหน้า'),'ไม่ตั้งกลุ่ม → Admin ได้สรุป LINE รายคนเหมือนเดิม');
  // 3) webhook: พิมพ์ groupid ในกลุ่ม → ตอบ Group ID โดยไม่เรียก Graph
  let r=await hook({...BASE},[{type:'message',replyToken:'rt1',source:{type:'group',groupId:'CABC123',userId:'Ux'},message:{type:'text',text:' GroupID '}}]);
  const rep=r.calls.find(x=>x.u.includes('/message/reply'));
  ok(r.res.status===200&&rep&&JSON.parse(rep.body).messages[0].text.includes('CABC123'),'พิมพ์ groupid ในกลุ่ม → บอตตอบ Group ID');
  ok(!r.calls.some(x=>x.u.includes('login.microsoftonline.com')),'คำสั่ง groupid ไม่ต้องใช้ Graph');
  // 4) ข้อความอื่นในกลุ่ม → เงียบ ไม่ตอบ "ไม่พบรหัสพนักงาน"
  r=await hook({...BASE},[{type:'message',replyToken:'rt2',source:{type:'group',groupId:'CABC123'},message:{type:'text',text:'E1'}}]);
  ok(!r.calls.some(x=>x.u.includes('/message/reply')),'ข้อความทั่วไปในกลุ่ม → ไม่ตอบ');
  // 5) แชทส่วนตัวยังลงทะเบียนเหมือนเดิม
  r=await hook({...BASE},[{type:'message',replyToken:'rt3',source:{type:'user',userId:'U55'},message:{type:'text',text:'E1'}}]);
  ok(r.calls.some(x=>x.u.includes('/message/reply')),'แชทส่วนตัวพิมพ์รหัส → ยังตอบ/ลงทะเบียนตามเดิม');
  // 6) /send-line-group
  calls=[]; mock(); let w=await fresh();
  const login=async(code,pin,env)=>{const rs=await w.fetch(new Request('https://w/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code,pin})}),env); return (await rs.json()).token;};
  const envG={...BASE,LINE_GROUP_ID:'CGROUP1'};
  const tok=await login('E1','1234',envG);
  const send=async(env,body,t)=>{const rs=await w.fetch(new Request('https://w/send-line-group',{method:'POST',headers:{'content-type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:JSON.stringify(body)}),env); let j={}; try{j=await rs.json();}catch(e){} return {s:rs.status,j};};
  ok((await send(envG,{message:'x'},null)).s===401,'ไม่มีบัตรผ่าน → 401');
  calls=[]; let s=await send(envG,{message:'มีการส่งแบบประเมิน'},tok);
  const p=calls.find(x=>x.u.includes('/message/push')); const pb=p&&JSON.parse(p.body);
  ok(s.s===200&&pb&&pb.to==='CGROUP1'&&pb.messages[0].text.startsWith('[SML PMS] '),'ส่งเข้ากลุ่ม + ติดป้าย [SML PMS]');
  s=await send(envG,{message:'x'.repeat(5000)},tok);
  ok(JSON.parse(calls.filter(x=>x.u.includes('/message/push')).pop().body).messages[0].text.length<=1000,'ข้อความถูกจำกัดความยาว');
  s=await send(BASE,{message:'hi'},await login('E1','1234',BASE));
  ok(s.s===400&&s.j.notConfigured===true,'ไม่ตั้ง LINE_GROUP_ID → 400 notConfigured');
  done();
})();
