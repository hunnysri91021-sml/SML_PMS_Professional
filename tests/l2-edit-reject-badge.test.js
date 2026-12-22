/* #372: L2 แก้คะแนนหลังส่งต่อ + ป้าย "ตีกลับประเมินใหม่" ในแถวผู้ประเมินที่ต้องแก้ */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT);
  const r=await p.evaluate(async()=>{
    __mockGraph(); window.confirm=()=>true;
    const sent=[]; window.isWorkerConfigured=()=>true;
    window.workerFetch=async(c,path,o)=>{ sent.push({path,body:JSON.parse(o.body)}); return {ok:true}; };
    const cy=getCurrentEvalCycleYear();
    __emp('L2',{name:'หัวหน้าแผนก',role:'l1',email:'l2@x.com'});
    __emp('U1',{name:'หัวหน้าหน่วย',role:'unit',email:'u1@x.com'});
    __emp('E1',{name:'พนักงาน1',role:'emp',level:'of',l1:'หัวหน้าหน่วย',l2:'หัวหน้าแผนก'});
    __draft('E1','L1Reviewed',80,{level:'of'});
    recordStageSigner('E1',cy,'Submitted','U1','หัวหน้าหน่วย');
    __login(MASTER_USERS.find(u=>u[0]==='L2'));
    renderReviewL1Queue();
    const out={};
    const html=document.getElementById('reviewl1Rows').innerHTML;
    out.btn=html.includes('แก้ไขคะแนน');
    openGmEditForm('of','พนักงาน1','E1',cy,'L2');
    out.label=document.getElementById('reviewerGmEditBtn').textContent;
    document.querySelectorAll('#reviewerFormArea .reviewer-table tbody tr').forEach(tr=>{ const bt=tr.querySelector('.review-score'); if(bt) bt.click(); });
    window.prompt=()=>'ปรับตามหลักฐาน';
    await saveGmEdit();
    const d=getDrafts().find(x=>x[0]==='E1'); out.status=d[d.length-1];
    out.mail=sent.filter(s=>s.path==='/send-mail').map(s=>s.body.toEmail);
    // ป้ายตีกลับ
    saveDrafts(getDrafts().filter(x=>x[0]!=='E1')); __draft('E1','Submitted',80,{level:'of'});
    markNeedsReconfirm('E1|'+cy+'|of'); setRejectInfo('E1|'+cy+'|of',{reason:'คะแนนวินัยสูงเกินไป',by:'ผู้ตรวจ'});
    renderReviewL1Queue();
    out.badge=document.getElementById('reviewl1Rows').innerHTML.includes('ตีกลับประเมินใหม่')&&document.getElementById('reviewl1Rows').innerHTML.includes('คะแนนวินัยสูงเกินไป');
    return out;
  });
  console.log(JSON.stringify(r));
  ok(r.btn,'แถว L2 มีปุ่มแก้ไขคะแนน');
  ok(r.label.includes('L2'),'ป้ายปุ่ม L2');
  ok(r.status==='L1Reviewed','สถานะไม่เลื่อน');
  ok(r.mail.includes('u1@x.com'),'แจ้งผู้ประเมินก่อนหน้า '+r.mail);
  ok(r.badge,'ป้ายตีกลับประเมินใหม่ + เหตุผล');
  ok(errs.length===0,'no page errors '+errs.join('|'));
  await b.close(); done();
})();
