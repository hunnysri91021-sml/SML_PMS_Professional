const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const u=MASTER_USERS.find(x=>x[12]==='active'); u[14]='1/1/2560'; u[20]='';
  ATTENDANCE[u[0]]={personalDay:2,personalHr:3,sickDay:1,sickHr:2,lateCount:0,earlyCount:0,absentDay:0};
  const cyc=getCurrentEvalCycleYear();
  const d=[u[0],u[1],cyc,'op',2,2,2,2,2,2,2,2,3,3,0,0,0,0,50,30,80,'B','Approved'];
  localStorage.setItem(MS365_LOCAL_DRAFT_KEY,JSON.stringify([d]));
  const t=raiseTenure('1/1/2560','2026-12-07');
  const rep=buildRaiseReport('2026-12-07',{A:8,B:5,C:3,D:1,E:0});
  const row=rep.rows.find(x=>x[1]===u[0]);
  // export + save pct
  CURRENT_SESSION_USER=MASTER_USERS.find(x=>x[2]==='sysadmin'||x[2]==='admin')||CURRENT_SESSION_USER;
  openM('mRaiseReport');
  document.getElementById('rr_pct_C').value='3';
  let cap=null; window.downloadCsv=(n,h,rows)=>{cap={h,rows};};
  exportRaiseReport();
  return {t,row,hl:rep.rows[0].length,head1:rep.head1.length,head1txt:rep.head1.join('|'),cap:!!cap,saved:loadRaisePct()};
 });
 const row=r.row||[];
 const ok=r.t.y===9&&r.t.m===11&&row.length===21&&r.hl===21&&r.head1===21&&row[10]===22&&row[12]===3&&row[13]===5&&row[16]==='B'&&row[17]===5
  &&/J\d+/.test(row[18])&&/R\d+/.test(row[18])&&/ณ วันที่/.test(r.head1txt)&&/2 ส่วน/.test(r.head1txt)&&r.cap&&r.saved.C===3;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
