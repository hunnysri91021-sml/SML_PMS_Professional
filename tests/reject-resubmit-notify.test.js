/* #374: แก้ใบที่ถูกตีกลับแล้วส่งต่อ → แจ้งผู้ตีกลับว่าแก้แล้ว รอตรวจซ้ำ (ครั้งเดียวต่อการตีกลับ) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph(); window.confirm=()=>true;
    const sent=[]; window.isWorkerConfigured=()=>true;
    window.workerFetch=async(c,path,o)=>{ sent.push({path,body:JSON.parse(o.body)}); return {ok:true}; };
    const cy=getCurrentEvalCycleYear(); const out={};
    __emp('L2',{name:'หัวหน้าแผนก',role:'l1',email:'l2@x.com'});
    __emp('L3',{name:'ผจก.ส่วน',role:'l2',email:'l3@x.com'});
    __emp('E1',{name:'พนักงาน1',role:'emp',level:'of',email:'e1@x.com',l2:'หัวหน้าแผนก',l3:'ผจก.ส่วน'});
    __draft('E1','Submitted',80,{level:'of'});
    const k='E1|'+cy+'|of';
    // L3 เคยตีกลับ (เก็บ info) แล้ว L2 แก้และส่งต่อ
    setRejectInfo(k,{reason:'x',by:'ผจก.ส่วน',byCode:'L3',at:new Date().toISOString(),step:'RejectedL2Review'});
    __login(MASTER_USERS.find(u=>u[0]==='L2'));
    __draft('E1','L1Reviewed',80,{level:'of'});
    const r1=await notifyNextEvaluators([{empCode:'E1',cycle:cy}]);
    out.mail=sent.filter(s=>s.path==='/send-mail'&&s.body.toEmail==='l3@x.com'&&s.body.subject.includes('แก้ไขใบประเมินที่ท่านตีกลับ')).length;
    out.flag=!!getRejectInfo(k).resubNotified;
    out.toast=nextNotifyToast(r1).includes('แจ้งผู้ตีกลับว่าแก้แล้ว');
    // ส่งซ้ำ → ไม่แจ้งซ้ำ
    const r2=await notifyNextEvaluators([{empCode:'E1',cycle:cy}]);
    out.again=sent.filter(s=>s.body.subject&&s.body.subject.includes('แก้ไขใบประเมินที่ท่านตีกลับ')).length;
    // ผู้ตีกลับกับผู้แก้เป็นคนเดียวกัน → ไม่แจ้ง
    setRejectInfo(k,{reason:'y',by:'หัวหน้าแผนก',byCode:'L2',at:new Date().toISOString(),step:'RejectedL1Review'});
    const before=sent.length; await notifyNextEvaluators([{empCode:'E1',cycle:cy}]);
    out.self=sent.slice(before).filter(s=>s.body.subject&&s.body.subject.includes('แก้ไขใบประเมินที่ท่านตีกลับ')).length;
    return out;
  });
  console.log(JSON.stringify(r));
  ok(r.mail===1,'แจ้งผู้ตีกลับ (L3) 1 ฉบับ');
  ok(r.flag,'ทำเครื่องหมายแจ้งแล้ว');
  ok(r.toast,'toast บอกว่าแจ้งผู้ตีกลับ');
  ok(r.again===1,'ส่งซ้ำไม่แจ้งซ้ำ');
  ok(r.self===0,'ผู้ตีกลับ=ผู้ส่งต่อ ไม่แจ้งตัวเอง');
  ok(errs.length===0,'no page errors '+errs.join('|'));
  await b.close(); done();
})();
