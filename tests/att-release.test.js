/* Admin กดเปิดให้พนักงานดูสถิติเวลาทำงาน/คะแนน Z ของตนเอง (CLAUDE.md #342) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT); await p.evaluate(()=>__mockGraph());
  const r=await p.evaluate(async()=>{
    const out={}; const toasts=[]; window.smlToast=m=>toasts.push(m);
    const emp=__emp('EA1',{name:'พนักงาน เอ',email:'a@x.com',level:'of'}); emp[21]='U'+'a'.repeat(32);
    __emp('EB1',{name:'พนักงาน บี',email:'b@x.com'});
    __emp('ADM9',{name:'แอดมิน',role:'admin'});
    ATTENDANCE['EA1']={absentDay:1,lateCount:9,earlyCount:0,personalDay:2,sickDay:1};
    saveAttendance&&saveAttendance();
    window.isWorkerConfigured=()=>true; window.__calls=[];
    window.workerFetch=async(c,path,o)=>{ window.__calls.push({path,body:JSON.parse(o.body)}); return {ok:true}; };
    // ก่อนเปิด: พนักงานไม่เห็น
    __login(MASTER_USERS.find(u=>u[0]==='EA1')); renderMyAttStats();
    out.navBefore=document.getElementById('navMyAtt').style.display;
    out.before=document.getElementById('myAttStatsCard').style.display;
    out.relBefore=isAttReleased();
    // พนักงานกดเปิดเองไม่ได้
    await releaseAttStats(); out.empBlocked=isAttReleased();
    // Admin เปิด
    __login(MASTER_USERS.find(u=>u[0]==='ADM9'));
    await releaseAttStats();
    out.relAfter=isAttReleased();
    out.mail=window.__calls.filter(c=>c.path==='/send-mail').map(c=>c.body.toEmail);
    out.line=window.__calls.filter(c=>c.path==='/send-line').map(c=>c.body.userIds);
    out.msgNoScore=!/คะแนน Z\s*[=:]\s*\d|\d+\.\d\d/.test((window.__calls.find(c=>c.path==='/send-mail')||{body:{body:''}}).body.body);
    // พนักงานเห็นของตัวเอง
    __login(MASTER_USERS.find(u=>u[0]==='EA1')); renderMyAttStats();
    out.navAfter=document.getElementById('navMyAtt').style.display; out.inResult=!!document.querySelector('#pg-myresult #myAttStatsCard');
    out.after=document.getElementById('myAttStatsCard').style.display;
    out.text=document.getElementById('myAttStatsBody').textContent;
    // คนไม่มีข้อมูลเวลา ไม่เห็นการ์ด
    __login(MASTER_USERS.find(u=>u[0]==='EB1')); renderMyAttStats();
    out.noRec=document.getElementById('myAttStatsCard').style.display;
    // sync ข้ามเครื่อง: remote ปิด (ใหม่กว่า) → ปิดตาม
    const cy=String(getCurrentEvalCycleYear());
    mergeAttReleaseRemote({[cy]:{on:false,at:new Date(Date.now()+5000).toISOString()}});
    out.afterRemoteOff=isAttReleased();
    return out;
  });
  ok(r.navBefore==='none'&&r.navAfter==='flex'&&!r.inResult,'เมนู/หน้าแยกจากผลประเมิน: ซ่อนก่อนเปิด แสดงหลังเปิด');
  ok(r.before==='none'&&!r.relBefore,'ก่อนเปิด พนักงานไม่เห็นการ์ด');
  ok(!r.empBlocked,'พนักงานเปิดเองไม่ได้');
  ok(r.relAfter,'Admin เปิดให้ดูได้');
  ok(r.mail.join()==='a@x.com','อีเมลส่งเฉพาะคนที่มีข้อมูลเวลา: '+r.mail);
  ok(r.line.length===1&&r.line[0].length===1,'LINE ส่งเฉพาะคนที่มี LINE ID');
  ok(r.msgNoScore,'ข้อความแจ้งไม่ใส่ตัวเลขคะแนนรายบุคคล');
  ok(r.after!=='none'&&/ขาดงาน/.test(r.text)&&/คะแนนเวลาทำงาน/.test(r.text),'เปิดแล้วพนักงานเห็นสถิติของตนเอง');
  ok(r.noRec==='none','คนไม่มีข้อมูลเวลาไม่เห็นการ์ด');
  ok(!r.afterRemoteOff,'sync: remote ปิดที่ใหม่กว่าชนะ');
  ok(errs.length===0,'no page errors '+errs);
  await b.close(); done();
})();
