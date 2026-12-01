/* เว็บ: แจ้งกลุ่ม LINE Admin เมื่อมีคนส่งแบบประเมิน/ไม่มีผู้สอบทาน (CLAUDE.md #340) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT); await p.evaluate(()=>__mockGraph());
  const r=await p.evaluate(async()=>{
    const out={}; window.__calls=[];
    __emp('ADM1',{name:'แอดมิน',role:'admin',email:'adm@x.com'});
    window.isWorkerConfigured=()=>true;
    // ตั้งกลุ่มแล้ว: ส่งทั้งกลุ่ม + อีเมล Admin
    window.workerFetch=async(cfg,path,opt)=>{ window.__calls.push({path,body:JSON.parse(opt.body)}); return {ok:true}; };
    const a=await notifyAdminOfEvalSubmission(['E9','สมชาย','2569','of']);
    const g=window.__calls.find(x=>x.path==='/send-line-group');
    out.group=[a.group&&a.group.sent, !!g&&/สมชาย/.test(g.body.message), !!g&&!/คะแนน|X=/.test(g.body.message), window.__calls.some(x=>x.path==='/send-mail')];
    const m=await notifyAdminOfMissingReviewChain(['E9','สมชาย','2569','of']);
    out.missing=[m.group&&m.group.sent, window.__calls.filter(x=>x.path==='/send-line-group').length];
    // ไม่ได้ตั้ง LINE_GROUP_ID ที่ Worker → เงียบ ไม่ใช่ error และไม่ล้มอีเมล
    window.__calls.length=0;
    window.workerFetch=async(cfg,path,opt)=>{ window.__calls.push({path}); if(path==='/send-line-group'){ const e=new Error('ยังไม่ได้ตั้งค่า LINE_GROUP_ID ใน Worker'); e.status=400; throw e; } return {ok:true}; };
    const c=await notifyAdminOfEvalSubmission(['E9','สมชาย','2569','of']);
    out.noGroup=[c.group.sent, c.group.notConfigured===true, c.sent>=1];
    // Worker ล้มเหลวอย่างอื่น → บอกเหตุผล + log ลง Sync Log (ไม่เงียบ)
    window.workerFetch=async(cfg,path)=>{ if(path==='/send-line-group') throw new Error('LINE push failed: 400'); return {ok:true}; };
    const d=await notifyAdminGroupLine('ทดสอบ');
    out.fail=[d.sent, /LINE push failed/.test(d.reason||'')];
    // ปุ่มทดสอบ (Admin) แสดงผลจริงทั้ง 3 กรณี
    const toasts=[]; window.smlToast=(m)=>toasts.push(m);
    CURRENT_SESSION_USER=MASTER_USERS.find(u=>u[0]==='ADM1');
    window.workerFetch=async()=>({ok:true}); await testLineGroup();
    window.workerFetch=async()=>{ const e=new Error('ยังไม่ได้ตั้งค่า LINE_GROUP_ID ใน Worker'); throw e; }; await testLineGroup();
    window.workerFetch=async()=>{ throw new Error('LINE push failed: 400'); }; await testLineGroup();
    out.toasts=toasts;
    return out;
  });
  ok(/✅/.test(r.toasts[0])&&/LINE_GROUP_ID/.test(r.toasts[1])&&/❌.*400/.test(r.toasts[2]),'ปุ่มทดสอบแจ้งผลจริงทั้ง 3 กรณี: '+r.toasts.join(' | '));
  ok(r.group.join()==='true,true,true,true','ส่งกลุ่ม LINE (ไม่มีคะแนน) และอีเมล Admin ยังส่ง: '+r.group);
  ok(r.missing.join()==='true,2','สายบังคับบัญชาไม่ครบ → แจ้งกลุ่มด้วย: '+r.missing);
  ok(r.noGroup.join()==='false,true,true','ไม่ตั้ง LINE_GROUP_ID → ข้ามเงียบๆ อีเมลยังส่ง: '+r.noGroup);
  ok(r.fail.join()==='false,true','ล้มเหลวอื่น → คืนเหตุผลจริง: '+r.fail);
  ok(errs.length===0,'no page errors '+errs);
  await b.close(); done();
})();
