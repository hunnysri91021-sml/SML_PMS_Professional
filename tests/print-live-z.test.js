const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const emps=MASTER_USERS.filter(x=>x[12]==='active'&&x[2]==='emp'&&x[20]!=='1').slice(0,2);
  const cy=getCurrentEvalCycleYear();
  const mk=(e,st)=>{const d=new Array(24).fill(0); d[0]=e[0]; d[1]=e[1]; d[2]=cy; d[3]='op'; d[d.length-5]=60;d[d.length-4]=30;d[d.length-3]=90;d[d.length-2]='A';d[d.length-1]=st; return d;};
  const att={lateCount:0,earlyCount:0,sickDay:15,personalDay:5,absentDay:0};
  ATTENDANCE[emps[0][0]]={...att}; ATTENDANCE[emps[1][0]]={...att};
  const live=computeZScore('op',emps[0][0]).score;
  const open=buildEvalPrintPage(mk(emps[0],'L1Reviewed'),'x');
  const appr=buildEvalPrintPage(mk(emps[1],'Approved'),'x');
  return {live, openHasLive:open.includes('Z = '+live.toFixed(2)), openNo30:!open.includes('Z = 30.00'),
          openWarn:open.includes('ข้อมูลเวลาไม่ตรง'), apprKeep:appr.includes('Z = 30.00'), apprWarn:appr.includes('ข้อมูลเวลาไม่ตรง')};
 });
 const ok=r.live<30&&r.openHasLive&&r.openNo30&&!r.openWarn&&r.apprKeep&&r.apprWarn;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
