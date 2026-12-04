const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await pg.waitForTimeout(600);
const r=await pg.evaluate(()=>{
  const act=MASTER_USERS.filter(u=>u[12]==='active').slice(0,3).map(u=>u[0]);
  Object.keys(ATTENDANCE).forEach(k=>delete ATTENDANCE[k]);
  ATTENDANCE[act[0]]={absentDay:1,lateCount:2,earlyCount:1,lateMin:30,personalDay:2,personalHr:3,personalMin:10,sickDay:1,sickHr:5,sickMin:20,medCert:''};
  ATTENDANCE[act[1]]={absentDay:0.5,lateCount:1,earlyCount:0,lateMin:15,personalDay:1,personalHr:2,personalMin:0,sickDay:0,sickHr:4,sickMin:5,medCert:''};
  let got=null; window.downloadCsv=(n,h,rows)=>{got={n,h,rows};};
  exportAttendanceList();
  const list=got; got=null;
  const tt=attendanceExportTotals(act);
  const code1=act[0]; return {row1:attendanceExportCells(code1), last:list.rows[list.rows.length-1], hlen:list.h.length, tt, cols:ATT_EXPORT_HEADERS.length, nrows:list.rows.length};
});
const L=r.last;
const exp=[3,1,4,45,0,3,5,10,'3 วัน 5 ชม. 10 นาที',1,9,25,'2 วัน 1 ชม. 25 นาที',4,14,35,'5 วัน 6 ชม. 35 นาที',5.5,1.5,10,'รวม 2 คน (มีข้อมูล)'];
const ok = r.tt && r.tt.length===r.cols && L.length===r.hlen && L[0]==='รวม' && L[1]==='รวม 16 คน'.replace('16',String(r.nrows-1))
  && JSON.stringify(r.tt.map(x=>typeof x==='number'?Math.round(x*100)/100:x))===JSON.stringify(exp) && r.row1.slice(3,7).join(',')==='30,0,2,3';
console.log(ok?'PASS':'FAIL',JSON.stringify(r));await b.close();process.exit(ok?0:1)})();
