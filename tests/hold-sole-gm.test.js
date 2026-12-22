/* #369: GM ผู้ประเมินคนเดียว กด "บันทึกไว้ก่อน" ที่ขั้น L2Reviewed ได้ (เดิมเด้ง "ไม่รองรับ") และสถานะไม่เลื่อน */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph(); window.confirm=()=>true; window.isWorkerConfigured=()=>false;
    const cy=getCurrentEvalCycleYear();
    const gm=__emp('G1',{name:'จีเอ็ม',role:'gm'});
    __emp('M1',{name:'เอ็มจีอาร์',role:'l2',level:'mgr',l4:'จีเอ็ม'});
    __draft('M1','L2Reviewed',80,{level:'mgr'});
    __login(gm);
    openReviewerForm('mgr','เอ็มจีอาร์','M1','',cy,false);
    document.querySelectorAll('#reviewerFormArea .reviewer-table tbody tr').forEach(tr=>{ const bt=tr.querySelector('.review-score'); if(bt) bt.click(); });
    await saveReviewerHold();
    const d=getDrafts().find(x=>x[0]==='M1');
    return {st:d&&d[d.length-1], held:isHeld(draftKey(d))};
  });
  ok(r.st==='L2Reviewed','สถานะไม่เลื่อน ('+r.st+')');
  ok(r.held,'ติดธงพักไว้');
  ok(errs.length===0,'no page errors '+errs.join('|'));
  await b.close(); done();
})();
