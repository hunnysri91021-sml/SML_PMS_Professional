const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  window.confirm=()=>true; window.alert=()=>{}; window.pushDraftRowToExcel=()=>{};
  CURRENT_SESSION_USER=[...MASTER_USERS.find(x=>x[2]==='admin')||MASTER_USERS[0]]; CURRENT_SESSION_USER[2]='admin';
  const emps=MASTER_USERS.filter(x=>x[12]==='active'&&x[2]==='emp').slice(0,3);
  const cy=getCurrentEvalCycleYear();
  const mk=(e,st)=>{const d=new Array(24).fill(0); d[0]=e[0]; d[1]=e[1]; d[2]=cy; d[3]='op'; for(let i=4;i<14;i++)d[i]=9; d[d.length-5]=60;d[d.length-4]=30;d[d.length-3]=90;d[d.length-2]='A';d[d.length-1]=st; return d;};
  saveDrafts([mk(emps[0],'L1Reviewed'),mk(emps[1],'Approved'),mk(emps[2],'L1Reviewed')]);
  ATTENDANCE[emps[0][0]]={lateCount:0,earlyCount:0,sickDay:15,personalDay:5,absentDay:0};
  ATTENDANCE[emps[1][0]]={lateCount:0,earlyCount:0,sickDay:15,personalDay:5,absentDay:0};
  delete ATTENDANCE[emps[2][0]];
  const sc=adStaleZScan(cy);
  adRecalcStaleZ();
  const ds=getDrafts();
  const g=c=>ds.find(d=>d[0]===c);
  const z0=g(emps[0][0])[g(emps[0][0]).length-4], z1=g(emps[1][0])[g(emps[1][0]).length-4], z2=g(emps[2][0])[g(emps[2][0]).length-4];
  const a0=g(emps[0][0]);
  return {sc:[sc.stale.length,sc.approved.length,sc.missing.length],z0,z1,z2,grade:a0[a0.length-2],st:a0[a0.length-1]};
 });
 const ok=r.sc.join()==='1,1,1'&&Math.abs(r.z0-12.75)<0.01&&r.z1===30&&r.z2===30&&r.grade==='A'&&r.st==='L1Reviewed';
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
