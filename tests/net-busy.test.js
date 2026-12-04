const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await pg.waitForTimeout(600);
const r=await pg.evaluate(async()=>{
  sessionStorage.setItem(WORKER_TOKEN_KEY,'t');
  let fail=false;
  window.fetch=(u)=>new Promise((res,rej)=>setTimeout(()=>fail?res({ok:false,status:500,text:async()=>'{"error":"x"}'}):res({ok:true,status:200,text:async()=>'{}'}),900));
  const cfg={workerUrl:'http://w'};
  const out={};
  const el=()=>document.getElementById('netBusy');
  // 1) เร็วกว่า 0.4s ต้องไม่ขึ้น
  window.fetch=(u)=>new Promise(res=>setTimeout(()=>res({ok:true,status:200,text:async()=>'{}'}),100));
  await workerFetch(cfg,'/rows?table=A'); await new Promise(r=>setTimeout(r,600));
  out.quick = !el() || !el().classList.contains('show');
  // 2) ช้า → ขึ้น busy พร้อมจำนวน แล้ว done
  window.fetch=(u)=>new Promise(res=>setTimeout(()=>res({ok:true,status:200,text:async()=>'{}'}),900));
  const p1=workerFetch(cfg,'/rows?table=A'), p2=workerFetch(cfg,'/rows?table=B');
  await new Promise(r=>setTimeout(r,600));
  out.busy = el().classList.contains('busy') && /2 รายการ/.test(el().textContent);
  await Promise.all([p1,p2]); await new Promise(r=>setTimeout(r,100));
  out.done = el().classList.contains('done');
  await new Promise(r=>setTimeout(r,2500));
  out.hidden = !el().classList.contains('show');
  // 3) /system-status ไม่นับ
  const p3=workerFetch(cfg,'/system-status'); await new Promise(r=>setTimeout(r,600));
  out.sysIgnored = !el().classList.contains('busy'); await p3;
  // 4) ล้มเหลว → fail
  window.fetch=(u)=>new Promise(res=>setTimeout(()=>res({ok:false,status:500,text:async()=>'{"error":"x"}'}),700));
  try{ await workerFetch(cfg,'/rows/add'); }catch(e){}
  out.fail = el().classList.contains('fail');
  return out;
});
const ok=Object.values(r).every(v=>v===true);
console.log(ok?'PASS':'FAIL',JSON.stringify(r));await b.close();process.exit(ok?0:1)})();
