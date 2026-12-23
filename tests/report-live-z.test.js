const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  CURRENT_SESSION_USER=[...MASTER_USERS.find(x=>x[2]==='admin')||MASTER_USERS[0]]; CURRENT_SESSION_USER[2]='admin';
  const emps=MASTER_USERS.filter(x=>x[12]==='active'&&x[2]==='emp'&&x[20]!=='1').slice(0,2);
  const cy=getCurrentEvalCycleYear();
  const mk=(e,st)=>{const d=new Array(24).fill(0); d[0]=e[0]; d[1]=e[1]; d[2]=cy; d[3]='op'; d[d.length-5]=60;d[d.length-4]=30;d[d.length-3]=90;d[d.length-2]='A';d[d.length-1]=st; return d;};
  saveDrafts([mk(emps[0],'L1Reviewed'),mk(emps[1],'Approved')]);
  ATTENDANCE[emps[0][0]]={lateCount:0,earlyCount:0,sickDay:5,sickHr:6,personalDay:8,personalHr:5,absentDay:0};
  ATTENDANCE[emps[1][0]]={lateCount:0,earlyCount:0,sickDay:15,personalDay:5,absentDay:0};
  const rd=getReportData(); const a=rd.find(x=>x.code===emps[0][0]), b=rd.find(x=>x.code===emps[1][0]);
  const live=computeZScore('op',emps[0][0]).score;
  const rep=buildRaiseReport('2026-12-23',{A:0,B:0,C:0,D:0,E:0});
  const row=rep.rows.find(x=>x[1]===emps[0][0]);
  return {az:a.Z,ax:a.X,live,bz:b.Z,bstale:b.zStale,days:row[12],hrs:row[13],rz:row[14]};
 });
 const ok=Math.abs(r.az-r.live)<0.01&&Math.abs(r.ax-(60+r.live))<0.02&&r.bz===30&&r.bstale===true&&r.days===14&&r.hrs===3&&Math.abs(r.rz-r.live)<0.01;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
