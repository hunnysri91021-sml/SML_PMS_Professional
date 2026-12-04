/* ช่องทางเข้าเว็บประเมินจากแชท LINE (#346) */
const crypto=require('crypto'); const path=require('path');
const {ok,done}=require('./helpers');
const W='file://'+path.resolve(__dirname,'..','tools','sml-pms-proxy-worker.js');
const ENV={TENANT_ID:'t',CLIENT_ID:'c',CLIENT_SECRET:'s',SITE_URL:'https://x.sharepoint.com/sites/s',FILE_PATH:'f.xlsx',SESSION_SECRET:'x',LINE_CHANNEL_SECRET:'sec',LINE_CHANNEL_ACCESS_TOKEN:'tok',APP_URL:'https://app.example.com/SML_PMS_v14.html'};
const SETS=[['E1','','','','0','Ume']]; const out=[]; let graphCalls=0;
global.fetch=async(url,opt={})=>{ const u=String(url),m=opt.method||'GET'; const j=o=>({ok:true,status:200,json:async()=>o,text:async()=>JSON.stringify(o)});
  if(u.includes('login.microsoftonline.com')) return j({access_token:'T',expires_in:3600});
  if(u.includes('/drive/root:')) return j({id:'ITEM'});
  if(u.includes('/drive')&&!u.includes('/rows')&&!u.includes('/range')) return j({id:'DRV'});
  if(u.includes('/sites/')&&!u.includes('/rows')) return j({id:'SITE'});
  if(u.includes("tables('EmployeeSettings')/rows")&&m==='GET'){ graphCalls++; return j({value:SETS.map((r,i)=>({index:i,values:[r]}))}); }
  if(u.includes("tables('Employees')/rows")&&m==='GET') return j({value:[]});
  if(u.includes('api.line.me')&&u.includes('/reply')){ out.push(JSON.parse(opt.body).messages[0]); return j({}); }
  return j({value:[]}); };
(async()=>{
  const w=(await import(W+'?'+Math.random())).default;
  const hook=async(userId,text,env=ENV)=>{ const body=JSON.stringify({events:[{type:'message',replyToken:'r',source:{userId},message:{type:'text',text}}]});
    const sig=crypto.createHmac('sha256','sec').update(body).digest('base64');
    await w.fetch(new Request('https://w/webhook/line',{method:'POST',headers:{'x-line-signature':sig},body}),env); };
  await hook('Ume','ประเมิน');
  let m=out.pop();
  ok(m&&m.type==='template'&&m.template.actions[0].type==='uri','พิมพ์ "ประเมิน" → ได้ปุ่มลิงก์ (template/uri)');
  ok(m.template.actions[0].uri==='https://app.example.com/SML_PMS_v14.html?ackCode=E1','LINE ที่ลงทะเบียนแล้ว → ลิงก์เติมรหัสพนักงานให้ (ไม่ใส่ PIN/คะแนน)');
  await hook('Ustranger','MENU'); m=out.pop();
  ok(m.template.actions[0].uri==='https://app.example.com/SML_PMS_v14.html','ยังไม่ลงทะเบียน → ลิงก์เปล่า (ตัวพิมพ์ใหญ่ก็ได้) + บอกให้ลงทะเบียน');
  ok(/ลงทะเบียน/.test(m.template.text),'ข้อความบอกวิธีลงทะเบียน');
  await hook('Ume','เมนู',{...ENV,APP_URL:''}); m=out.pop();
  ok(m.type==='text'&&/ยังไม่ได้ตั้งค่าลิงก์/.test(m.text),'ไม่ตั้ง APP_URL → บอกตรงๆ ไม่เดาลิงก์');
  await hook('Ume','ประเมินผลงานของฉันดี',{...ENV}); m=out.pop();
  ok(m.type==='text'&&/ไม่พบรหัสพนักงาน/.test(m.text),'ข้อความอื่น (ไม่ตรงคำสั่ง) ยังเข้าเส้นทางรหัสพนักงานเดิม');
  done();
})();
