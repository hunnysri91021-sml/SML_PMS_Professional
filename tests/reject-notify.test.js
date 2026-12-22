/* #373: ตีกลับแล้วแจ้งผู้ที่ต้องแก้ + ป้ายตีกลับที่หน้าทีม/กระดิ่ง */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph(); window.confirm=()=>true;
    const sent=[]; window.isWorkerConfigured=()=>true;
    window.workerFetch=async(c,path,o)=>{ sent.push({path,body:JSON.parse(o.body)}); return {ok:true}; };
    window.prompt=()=>'คะแนนสูงเกินจริง ให้ทบทวน';
    const cy=getCurrentEvalCycleYear(); const out={};
    __emp('L2',{name:'หัวหน้าแผนก',role:'l1',email:'l2@x.com'});
    __emp('L3',{name:'ผจก.ส่วน',role:'l2',email:'l3@x.com'});
    __emp('E1',{name:'พนักงาน1',role:'emp',level:'of',email:'e1@x.com',l2:'หัวหน้าแผนก'});
    // L3 ตีกลับ L1Reviewed -> Submitted : แจ้ง L2
    __emp('E1',{name:'พนักงาน1',role:'emp',level:'of',email:'e1@x.com',l2:'หัวหน้าแผนก',l3:'ผจก.ส่วน'});
    __draft('E1','L1Reviewed',80,{level:'of'});
    __login(MASTER_USERS.find(u=>u[0]==='L3'));
    const k='E1|'+cy+'|of';
    document.body.insertAdjacentHTML('beforeend','<input type="checkbox" class="review-chk" value="'+k+'" checked>');
    await rejectReviewSelected();
    out.status=getDrafts().find(d=>d[0]==='E1').slice(-1)[0];
    out.mail=sent.filter(s=>s.path==='/send-mail').map(s=>s.body.toEmail);
    out.mailHasReason=sent.some(s=>s.path==='/send-mail'&&s.body.body.includes('คะแนนสูงเกินจริง'));
    // ป้ายบนหน้าทีม + กระดิ่งของพนักงาน
    out.rj=rejectNotifyToast({notified:1,total:1});
    __login(MASTER_USERS.find(u=>u[0]==='E1'));
    out.bell=getNotifications().some(i=>i.text.includes('ถูกตีกลับ'));
    __login(MASTER_USERS.find(u=>u[0]==='L2'));
    out.badge=rejectedBadgeHtml(k).includes('ตีกลับประเมินใหม่');
    // ไม่มีอีเมล/Worker → บอกเหตุผลจริง
    window.isWorkerConfigured=()=>false;
    const r2=await notifyRejectTargets([k],'ทดสอบ'); out.noWorker=r2.notified===0 && !!r2.reason;
    return out;
  });
  console.log(JSON.stringify(r));
  ok(r.status==='Submitted','ตีกลับถอย 1 ขั้น');
  ok(r.mail.includes('l2@x.com'),'แจ้งหัวหน้าแผนกที่ต้องแก้ '+r.mail);
  ok(r.mailHasReason,'อีเมลมีเหตุผล');
  ok(r.bell,'กระดิ่งพนักงานแจ้งใบถูกตีกลับ');
  ok(r.badge,'ป้ายตีกลับ');
  ok(r.noWorker,'ไม่มี Worker บอกเหตุผลจริง');
  ok(errs.length===0,'no page errors '+errs.join('|'));
  await b.close(); done();
})();
