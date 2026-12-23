/* #392 */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(()=>{ __mockGraph();
    const ad=__emp('AD1',{name:'A',role:'admin'}); __emp('E1',{name:'a',role:'emp',level:'of'}); __emp('E2',{name:'b',role:'emp',level:'of'});
    __draft('E1','Submitted',88,{level:'of'}); __draft('E2','Submitted',88,{level:'of'});
    ATTENDANCE['E1']={absentDay:5,lateCount:0,earlyCount:0,sickDay:0,personalDay:0}; delete ATTENDANCE['E2'];
    __login(ad); const rd=getReportData();
    return {e1:rd.find(x=>x.code==='E1'),e2:rd.find(x=>x.code==='E2'),live:computeZScore('of','E1').score};});
  ok('มีข้อมูลเวลา = Z สด',Math.abs(r.e1.Z-r.live)<0.01);
  ok('ไม่มีข้อมูลเวลา = Z ว่าง',r.e2.Z===null);
  ok('ไม่มี pageerror',errs.length===0); await done(b);
})();
