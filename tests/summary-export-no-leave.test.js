const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const u=MASTER_USERS.find(x=>x[12]==='active'); ATTENDANCE[u[0]]={lateCount:3,sickDay:2,personalDay:1,absentDay:0};
  const cyc=getCurrentEvalCycleYear();
  const d=[u[0],u[1],cyc,'op',0,0,0,0,0,0,0,0,0,0,0,0,0,0,50,30,80,'B','Submitted'];
  localStorage.setItem(MS365_LOCAL_DRAFT_KEY,JSON.stringify([d]));
  let cap=null; window.downloadCsv=(n,h,rows)=>{cap={h,rows};}; exportIndividualSummary(); return cap;
 });
 const ok=r&&r.h.length===25&&r.h[0]==='รหัสพนักงาน'&&r.h[9]==='สถานะ'&&r.h[10]==='คะแนนดิบรวม'&&!r.h.some(x=>/ลากิจ|ลาป่วย|สาย/.test(x))&&r.rows.every(x=>x.length===25);
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r&&r.h),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
