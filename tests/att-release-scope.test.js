/* เปิดให้พนักงานดูสถิติเวลาเฉพาะบางหน่วย/บางคน (CLAUDE.md #344) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT); await p.evaluate(()=>__mockGraph());
  const r=await p.evaluate(async()=>{
    const out={}; window.smlToast=()=>{}; window.confirm=()=>true;
    window.isWorkerConfigured=()=>true; window.__calls=[];
    window.workerFetch=async(c,path,o)=>{ window.__calls.push({path,body:JSON.parse(o.body)}); return {ok:true}; };
    const mk=(c,dept)=>{ const e=__emp(c,{name:'พนง '+c,email:c+'@x.com',level:'of'}); e[6]=dept; ATTENDANCE[c]={absentDay:0,lateCount:1,earlyCount:0,personalDay:0,sickDay:0}; };
    mk('S1','ฝ่ายขาย'); mk('S2','ฝ่ายขาย'); mk('P1','ฝ่ายผลิต'); mk('P2','ฝ่ายผลิต');
    __emp('ADM9',{name:'แอดมิน',role:'admin'});
    __login(MASTER_USERS.find(u=>u[0]==='ADM9')); renderAttRelease();
    // เลือกหน่วย → ว่าง: ไม่ปล่อย
    document.getElementById('attRelMode').value='select'; renderAttRelScopeUi();
    out.optVals=[...document.querySelectorAll('#attRelVals input')].map(i=>i.value);
    await releaseAttStats(); out.emptyBlocked=!isAttReleased();
    // เปิดเฉพาะฝ่ายขาย + P1 รายบุคคล
    document.querySelector('#attRelVals input[value="ฝ่ายขาย"]').checked=true;
    document.getElementById('attRelEmp').value='P1'; addAttRelEmp(); renderAttRelScopeUi();
    out.preview=document.getElementById('attRelPreview').textContent;
    await releaseAttStats();
    out.mail=window.__calls.filter(c=>c.path==='/send-mail').map(c=>c.body.toEmail).sort().join();
    const see=c=>{ __login(MASTER_USERS.find(u=>u[0]===c)); renderMyAttStats(); return document.getElementById('myAttStatsCard').style.display!=='none' && document.getElementById('navMyAtt').style.display==='flex'; };
    out.s1=see('S1'); out.p1=see('P1'); out.p2=see('P2');
    // เพิ่มฝ่ายผลิตทีหลัง (รวมกับเดิม ไม่ทับ)
    __login(MASTER_USERS.find(u=>u[0]==='ADM9')); renderAttRelease();
    document.getElementById('attRelMode').value='select'; document.getElementById('attRelField').value='department'; renderAttRelScopeUi();
    _attRelEmps=[]; document.querySelector('#attRelVals input[value="ฝ่ายผลิต"]').checked=true; renderAttRelScopeUi();
    await releaseAttStats();
    out.p2after=see('P2'); out.s1after=see('S1');
    out.text=attScopeText(getAttRelease()[String(getCurrentEvalCycleYear())]);
    // ทุกคน
    __login(MASTER_USERS.find(u=>u[0]==='ADM9')); document.getElementById('attRelMode').value='all'; renderAttRelScopeUi(); await releaseAttStats();
    out.allMode=getAttRelease()[String(getCurrentEvalCycleYear())].mode;
    return out;
  });
  ok(r.optVals.includes('ฝ่ายขาย')&&r.optVals.includes('ฝ่ายผลิต'),'ตัวเลือกหน่วยงานดึงจากข้อมูลจริง');
  ok(r.emptyBlocked,'โหมดเลือกแต่ไม่เลือกอะไร = ไม่เปิด');
  ok(/3/.test(r.preview),'พรีวิวนับคนที่จะเปิดให้ (ขาย 2 + P1 = 3): '+r.preview);
  ok(r.mail==='P1@x.com,S1@x.com,S2@x.com','แจ้งเฉพาะคนในขอบเขต: '+r.mail);
  ok(r.s1&&r.p1&&!r.p2,'เห็นเฉพาะฝ่ายขาย + P1; P2 ไม่เห็น');
  ok(r.p2after&&r.s1after,'เปิดเพิ่มภายหลังแบบรวมกับเดิม ไม่ทับ');
  ok(/ฝ่ายขาย/.test(r.text)&&/ฝ่ายผลิต/.test(r.text),'สรุปขอบเขต: '+r.text);
  ok(r.allMode==='all','เลือกทุกคนได้');
  ok(errs.length===0,'ไม่มี pageerror '+errs.join('|'));
  await done(b);
})();
