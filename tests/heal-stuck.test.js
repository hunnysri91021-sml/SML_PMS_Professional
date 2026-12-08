/* #366: ใบค้างขั้นที่ไม่มีผู้สอบทาน → เปิดหน้าทีมแล้วข้ามให้ */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(()=>{
    __mockGraph(); window.isWorkerConfigured=()=>false; window._empSynced=true;
    const l1=__emp('H1',{name:'หน.แผนกH',role:'l1',level:'ldr'});
    const e=__emp('H2',{name:'พนักงานH',role:'emp',level:'of',l1:'หน.แผนกH'});
    e[10]=''; e[9]=''; // ไม่มีสายบังคับบัญชาเลย (ใบเก่าส่งไว้ก่อน)
    __draft('H2','Submitted',80);
    const before=getDrafts().find(x=>x[0]==='H2'); const st0=before[before.length-1];
    healStuckDrafts();
    const d=getDrafts().find(x=>x[0]==='H2');
    // ข้อมูลพนักงานยังไม่ sync (ตั้ง MS365 แล้ว) → ห้ามข้าม
    const e3=__emp('H3',{name:'พนักงานH3',role:'emp',level:'of'}); e3[9]=''; e3[10]='';
    __draft('H3','Submitted',80);
    window._empSynced=false; healStuckDrafts();
    const d3=getDrafts().find(x=>x[0]==='H3');
    return {st0, st:d[d.length-1], st3:d3[d3.length-1]};
  });
  ok(r.st0==='Submitted','เริ่มที่ Submitted');
  ok(r.st!=='Submitted','ข้ามขั้นแล้ว ('+r.st+')');
  ok(r.st3==='Submitted','ยังไม่ sync พนักงาน = ไม่ข้ามขั้น ('+r.st3+')');
  ok(errs.length===0,'ไม่มี page error '+errs.join('|'));
  await b.close(); done();
})();
