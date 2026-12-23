/* #391 */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(()=>{ __mockGraph();
    const ad=__emp('AD1',{name:'A',role:'admin'}); __emp('E1',{name:'พนง',role:'emp',level:'of'}); __emp('E2',{name:'พนง2',role:'emp',level:'of'});
    __draft('E1','Submitted',88,{level:'of'}); __draft('E2','Submitted',88,{level:'of'});
    ATTENDANCE['E1']={absentDay:5,lateCount:0,earlyCount:0,sickDay:0,personalDay:0}; delete ATTENDANCE['E2'];
    __login(ad);
    const live=computeZScore('of','E1').score;
    const v1=dispYZX(getDrafts().find(d=>d[0]==='E1')), v2=dispYZX(getDrafts().find(d=>d[0]==='E2'));
    const cells=yzCells(getDrafts().find(d=>d[0]==='E1'),true);
    return {live,v1,v2,cells:String(cells)};});
  ok('Z สดตรงข้อมูลเวลา',Math.abs(r.v1.Z-r.live)<0.01);
  ok('ไม่มีข้อมูลเวลา = Z ว่าง',r.v2.Z===null && r.v2.noAtt===true);
  ok('yzCells ใช้ Z สด',r.cells.includes(r.live.toFixed(2))||r.cells.includes(r.v1.Z.toFixed(2)));
  ok('ไม่มี pageerror',errs.length===0); await done(b);
})();
