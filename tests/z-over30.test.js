const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const u=MASTER_USERS.find(x=>x[12]==='active');
  ATTENDANCE[u[0]]={personalDay:20,sickDay:15,lateCount:0,earlyCount:0,absentDay:0};
  const over=computeZScore('op',u[0]);
  ATTENDANCE[u[0]]={personalDay:30,sickDay:0,lateCount:0,earlyCount:0,absentDay:0};
  const at30=computeZScore('op',u[0]);
  return {overDays:over.zDaysExact,overScore:over.score,idx:over.zDaysIdx,at30:at30.score,ldr:zTableValue('ldr',31),mgr:zTableValue('mgr',30.5)};
 });
 const ok=r.overDays===35&&r.overScore===0&&r.idx===30&&r.at30===1.25&&r.ldr===0&&r.mgr===0;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
