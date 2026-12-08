/* #365: สายไม่มี GM → แจ้ง HR/Admin ครั้งเดียว */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph(); window.confirm=()=>true;
    const cy=getCurrentEvalCycleYear();
    const calls=[]; window.isWorkerConfigured=()=>true;
    window.workerFetch=async(c,path,o)=>{ calls.push({path,body:o&&o.body}); return {}; };
    const adm=__emp('NG0',{name:'แอดมินNG',role:'admin',level:'mgr'}); adm[15]='hr@x.com';
    const l1=__emp('NG1',{name:'หัวหน้าแผนกNG',role:'l1',level:'ldr'});
    const e=__emp('NG2',{name:'พนักงานNG',role:'emp',level:'of',l1:'หัวหน้าแผนกNG',l2:'หัวหน้าแผนกNG'});
    __draft('NG2','Submitted',80);
    __login(l1);
    renderWorkflowPages();
    document.querySelectorAll('.reviewl1-chk').forEach(c=>{ if(c.value==='NG2|'+cy+'|of') c.checked=true; });
    await approveReviewL1Selected();
    await new Promise(r=>setTimeout(r,200));
    const out={};
    out.mail=calls.filter(c=>c.path==='/send-mail'&&/ไม่มี GM/.test(c.body||'')).length;
    out.group=calls.filter(c=>c.path==='/send-line-group').length;
    // เรียกซ้ำ ต้องไม่แจ้งซ้ำ
    const before=calls.length; await notifyHrOfNoGm(e,cy); out.dup=calls.length-before;
    return out;
  });
  ok(r.mail===1,'ส่งอีเมลแจ้ง HR 1 ฉบับ ('+r.mail+')');
  ok(r.group===1,'แจ้งกลุ่ม LINE 1 ครั้ง ('+r.group+')');
  ok(r.dup===0,'ไม่แจ้งซ้ำ');
  ok(errs.length===0,'ไม่มี page error '+errs.join('|'));
  await b.close(); done();
})();
