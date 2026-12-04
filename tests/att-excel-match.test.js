const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{
  const u=MASTER_USERS.filter(x=>x[12]==='active').slice(0,3).map(x=>x[0]);
  ATTENDANCE={}; ATTENDANCE[u[0]]={lateCount:1,earlyCount:0,sickDay:2,personalDay:0,absentDay:0};
  ATTENDANCE[u[1]]={lateCount:0,earlyCount:0,sickDay:1,personalDay:0,absentDay:0};
  ATTENDANCE[u[2]]={lateCount:5,earlyCount:0,sickDay:0,personalDay:0,absentDay:0};
  isMs365Configured=()=>true;
  graphListTableRows=async t=> t==='Attendance'?[[u[0],'',2569,1,0,2,0,0,'','',''],[u[1],'',2569,0,0,3,0,0,'','','']]:[];
  await ms365SyncAttendance(true);
  const st=attExcelStateLoad();
  return {a:st[u[0]].s,b:st[u[1]].s,c:st[u[2]].s,html:document.getElementById('attRows').innerText};
 });
 console.log(JSON.stringify(r).slice(0,300));
 const ok=r.a==='match'&&r.b==='updated'&&r.c==='webonly'&&r.html.includes('✓ Excel')&&r.html.includes('เว็บเท่านั้น');
 console.log(ok&&!errs.length?'PASS':'FAIL',errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
