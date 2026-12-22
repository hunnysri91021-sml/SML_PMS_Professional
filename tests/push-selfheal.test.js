/* #375: เครื่องนี้สถานะก้าวหน้ากว่า Excel → sync ส่งซ้ำเอง */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph();
    __emp('E1',{name:'พนง',role:'emp',level:'of'});
    __draft('E1','L2Reviewed',80,{level:'of'});
    const cy=getCurrentEvalCycleYear(); const pushed=[];
    window.pushDraftRowToExcel=(d)=>{ pushed.push(d[0]+':'+d[d.length-1]); return Promise.resolve({ok:true}); };
    const old=getDrafts().find(d=>d[0]==='E1').slice(); old[old.length-1]='L1Reviewed';
    window.isMs365Configured=()=>true;
    window.graphListTableRows=async()=>[old];
    await ms365SyncAppraisals(true);
    const st=getDrafts().find(d=>d[0]==='E1').slice(-1)[0];
    const pushed1=pushed.slice();
    // remote ไม่มีแถว → ไม่ฟื้น
    pushed.length=0; window.graphListTableRows=async()=>[];
    await ms365SyncAppraisals(true);
    return {pushed1:pushed1,st,none:pushed.length};
  });
  console.log(JSON.stringify(r));
  ok(r.st==='L2Reviewed','local ไม่ถูกทับถอยหลัง');
  ok(r.pushed1.includes('E1:L2Reviewed'),'ส่งซ้ำสถานะที่ก้าวหน้ากว่า '+r.pushed1);
  ok(r.none===0,'ไม่มีแถวใน Excel ไม่ฟื้น');
  ok(errs.length===0,'no page errors '+errs.join('|'));
  await b.close(); done();
})();
