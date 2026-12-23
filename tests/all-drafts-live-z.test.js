/* #389 */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(()=>{ __mockGraph(); const cy=getCurrentEvalCycleYear();
    const ad=__emp('AD1',{name:'A',role:'admin'}); __emp('E1',{name:'พนง',role:'emp',level:'of'}); __emp('E2',{name:'พนง2',role:'emp',level:'of'});
    __draft('E1','Approved',88,{level:'of'}); __draft('E2','Submitted',88,{level:'of'});
    ATTENDANCE['E1']={absentDay:5,lateCount:0,earlyCount:0,sickDay:0,personalDay:0}; ATTENDANCE['E2']={absentDay:5,lateCount:0,earlyCount:0,sickDay:0,personalDay:0};
    __login(ad);
    const d1=getDrafts().find(d=>d[0]==='E1'), d2=getDrafts().find(d=>d[0]==='E2');
    const a=adLiveScores(d1), c=adLiveScores(d2), live=computeZScore('of','E1').score;
    return {a,c,live,stored:Number(d1[d1.length-4])};});
  ok('Approved ติดธง stale + มีค่าสด',r.a.stale===true && r.a.liveZ!==null);
  ok('Approved คงค่าที่บันทึก',Number(r.a.Z)===r.stored);
  ok('Submitted ใช้ Z สด',r.c.stale===false && Math.abs(Number(r.c.Z)-r.live)<0.01);
  ok('ไม่มี pageerror',errs.length===0); await done(b);
})();
