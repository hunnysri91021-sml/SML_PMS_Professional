/* #390 */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{ __mockGraph(); const cy=getCurrentEvalCycleYear();
    const sa=__emp('SA1',{name:'S',role:'sysadmin'}); __emp('E1',{name:'พนง',role:'emp',level:'of'});
    __draft('E1','Approved',88,{level:'of'}); ATTENDANCE['E1']={absentDay:5,lateCount:0,earlyCount:0,sickDay:0,personalDay:0};
    __login(sa); window.confirm=()=>true; window.prompt=()=>'ปรับตามข้อมูลเวลา';
    const g0=getDrafts()[0].slice(-2,-1)[0], z0=Number(getDrafts()[0].slice(-4)[0]);
    await adSyncApprovedZ(); const d=getDrafts()[0]; const L=d.length;
    renderAllDrafts();
    return {z0,z:Number(d[L-4]),live:computeZScore('of','E1').score,g0,g:d[L-2],st:d[L-1],btn:document.getElementById('adSyncApprovedZBtn').style.display};});
  ok('Z ตรงข้อมูลเวลา',Math.abs(r.z-r.live)<0.01&&Math.abs(r.z-r.z0)>0.005);
  ok('เกรด/สถานะคงเดิม',r.g===r.g0&&r.st==='Approved'); ok('ปุ่มแสดงให้ Super Admin',r.btn==='');
  ok('ไม่มี pageerror',errs.length===0); await done(b);
})();
