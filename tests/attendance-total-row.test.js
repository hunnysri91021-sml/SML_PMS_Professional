const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await pg.waitForTimeout(600);
const r=await pg.evaluate(()=>{
  const codes=MASTER_USERS.slice(0,2).map(u=>u[0]);
  Object.keys(ATTENDANCE).forEach(k=>delete ATTENDANCE[k]);
  ATTENDANCE[codes[0]]={absentDay:1,lateCount:2,earlyCount:1,lateMin:30,personalDay:2,personalHr:3,personalMin:10,sickDay:1,sickHr:5,sickMin:20,medCert:''};
  ATTENDANCE[codes[1]]={absentDay:0.5,lateCount:1,earlyCount:0,lateMin:15,personalDay:1,personalHr:2,personalMin:0,sickDay:0,sickHr:4,sickMin:5,medCert:''};
  renderAttendanceList();
  const cells=[...document.querySelectorAll('#attFoot tr td')].map(td=>td.textContent.trim().replace(/\s+/g,' '));
  const t=attendanceStatsTotals(codes);
  // ค้นหาให้เหลือ 1 คน
  document.getElementById('attSearch').value=codes[0]; renderAttendanceList();
  const one=document.querySelector('#attFoot tr td').textContent;
  document.getElementById('attSearch').value='zzzz-no'; renderAttendanceList();
  const none=document.getElementById('attFoot').innerHTML.trim()==='';
  return {cells,t,one,none};
});
const c=r.cells;
const ok = c[0].startsWith('รวม 2 คน') && c[1]==='1.5' && c[2]==='4' && c[3]==='45'
  && c[4]==='3' && c[5]==='5' && c[6]==='10' && c[7]==='1' && c[8]==='9' && c[9]==='25'
  && c[10]==='4' && c[11]==='14' && c[12]==='35' && r.one.includes('รวม 1 คน') && r.one.includes('ตามที่ค้นหา') && r.none;
console.log(ok?'PASS':'FAIL',JSON.stringify(r));await b.close();process.exit(ok?0:1)})();
