/* พนักงานแจ้งข้อมูลเวลา/วันลาไม่ถูกต้อง → HR เห็น/ตอบกลับ (CLAUDE.md #343) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT); await p.evaluate(()=>__mockGraph());
  const r=await p.evaluate(async()=>{
    const out={}; const toasts=[]; window.smlToast=m=>toasts.push(m);
    __emp('EA1',{name:'พนักงาน เอ',email:'a@x.com',level:'of'}); __emp('ADM9',{name:'แอดมิน',role:'admin',email:'adm@x.com'});
    ATTENDANCE['EA1']={absentDay:0,lateCount:1,earlyCount:0,personalDay:1,sickDay:0};
    window.isWorkerConfigured=()=>true; window.__calls=[]; window.__rows=[];
    window.workerFetch=async(c,path,o)=>{ window.__calls.push({path,body:o&&o.body?JSON.parse(o.body):null}); return {ok:true}; };
    window.graphAddTableRow=async(t,row)=>{ window.__rows.push({t,row}); return 'ok'; };
    // ยังไม่เปิดให้ดู → แจ้งไม่ได้
    __login(MASTER_USERS.find(u=>u[0]==='EA1')); await submitAttReport(); out.blocked=!getAttReport('EA1',getCurrentEvalCycleYear());
    const cy=String(getCurrentEvalCycleYear());
    localStorage.setItem(ATT_RELEASE_KEY,JSON.stringify({[cy]:{on:true,at:new Date().toISOString()}}));
    renderMyAttStats(); out.formShown=!!document.getElementById('attRepNote');
    // ตรวจเงื่อนไข
    await submitAttReport(); out.noItem=toasts.pop();
    document.querySelector('.attrep-chk').checked=true; document.getElementById('attRepNote').value='สั้น'; await submitAttReport(); out.shortNote=toasts.pop();
    document.getElementById('attRepNote').value='ลากิจวันที่ 5 ม.ค. ไม่ถูกนับ ทั้งที่มีใบลาแล้ว'; await submitAttReport();
    out.saved=getAttReport('EA1',cy)?.status; out.pushStep=(window.__rows.find(x=>x.t==='Approvals')||{row:[]}).row[3];
    out.adminMail=window.__calls.some(c=>c.path==='/send-mail'&&c.body.toEmail==='adm@x.com'); out.groupTried=window.__calls.some(c=>c.path==='/send-line-group');
    out.statusShown=/รอ HR ตรวจสอบ/.test(document.getElementById('myAttReportBox').textContent)&&!document.getElementById('attRepNote');
    // แจ้งซ้ำขณะรอ → ไม่เพิ่มแถว
    const n0=window.__rows.length; await submitAttReport(); out.noDup=window.__rows.length===n0;
    // Admin เห็นและตอบกลับ
    __login(MASTER_USERS.find(u=>u[0]==='ADM9')); renderAttReportAdmin();
    out.adminSees=document.getElementById('attReportCard').style.display!=='none'&&/พนักงาน เอ/.test(document.getElementById('attReportList').textContent);
    window.prompt=()=> 'แก้ไขข้อมูลแล้ว'; await resolveAttReport('EA1|'+cy);
    out.resolved=getAttReport('EA1',cy)?.status; out.resolveStep=window.__rows.filter(x=>x.t==='Approvals').pop().row[3];
    // พนักงานเห็นคำตอบ และแจ้งใหม่ได้
    __login(MASTER_USERS.find(u=>u[0]==='EA1')); renderMyAttStats();
    out.empSeesReply=/HR ตอบกลับแล้ว/.test(document.getElementById('myAttReportBox').textContent)&&!!document.getElementById('attRepNote');
    // sync จากเครื่องอื่น: แถวใหม่กว่าชนะ
    window.graphListTableRows=async()=>[['E2','คนอื่น',cy,'AttReportRaised','คนอื่น',new Date().toISOString(),'| ATTREPORT:'+JSON.stringify({status:'open',items:['ขาดงาน'],note:'ทดสอบ sync ข้ามเครื่อง',raisedAt:new Date().toISOString(),raisedBy:'คนอื่น'})]];
    await ms365SyncAttReports(true); out.synced=getAttReport('E2',cy)?.status;
    // แถว AttReport ไม่บังธงตีกลับ: ไม่ throw และไม่ถูกนับเป็นขั้นอนุมัติ
    await ms365SyncRejectFlags(true); out.noCrash=true;
    return out;
  });
  ok(r.blocked,'ก่อน Admin เปิดให้ดู แจ้งไม่ได้');
  ok(r.formShown,'เปิดแล้วเห็นช่องแจ้ง');
  ok(/เลือก/.test(r.noItem||'')&&/10/.test(r.shortNote||''),'ต้องเลือกรายการ + อธิบาย ≥10 ตัวอักษร');
  ok(r.saved==='open'&&r.pushStep==='AttReportRaised','บันทึก + push Approvals (AttReportRaised)');
  ok(r.adminMail&&r.groupTried,'แจ้ง Admin ทางอีเมล + กลุ่ม LINE');
  ok(r.statusShown,'ระหว่างรอ แสดงสถานะ ไม่ให้แจ้งซ้ำ');
  ok(r.noDup,'กดซ้ำไม่เพิ่มแถว');
  ok(r.adminSees,'Admin เห็นรายการค้าง');
  ok(r.resolved==='resolved'&&r.resolveStep==='AttReportResolved','Admin ตอบกลับ/ปิดเรื่อง + push');
  ok(r.empSeesReply,'พนักงานเห็นคำตอบ และแจ้งใหม่ได้');
  ok(r.synced==='open'&&r.noCrash,'sync ข้ามเครื่องได้ และไม่รบกวน sync ธงตีกลับ');
  ok(errs.length===0,'no page errors '+errs);
  await b.close(); done();
})();
