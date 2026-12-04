/* ปิดการแสดงสถิติเฉพาะบางหน่วย/บางคน (CLAUDE.md #345) */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open();
  await p.evaluate(INJECT); await p.evaluate(()=>__mockGraph());
  const r=await p.evaluate(async()=>{
    const out={}; window.smlToast=()=>{}; window.confirm=()=>true; window.isWorkerConfigured=()=>false;
    const mk=(c,d)=>{ const e=__emp(c,{name:'พนง '+c,level:'of'}); e[6]=d; ATTENDANCE[c]={absentDay:0,lateCount:1,earlyCount:0,personalDay:0,sickDay:0}; };
    mk('S1','ขาย'); mk('S2','ขาย'); mk('P1','ผลิต'); mk('P2','ผลิต'); __emp('ADM9',{name:'แอดมิน',role:'admin'});
    const adm=()=>{ __login(MASTER_USERS.find(u=>u[0]==='ADM9')); renderAttRelease(); };
    const see=c=>isAttReleased(null,c);
    adm(); document.getElementById('attRelMode').value='all'; renderAttRelScopeUi(); await releaseAttStats();
    out.allOn=['S1','S2','P1','P2'].map(see).join();
    // ปิดเฉพาะฝ่ายขาย (ขณะเปิดทุกคน)
    document.getElementById('attRelMode').value='select'; document.getElementById('attRelField').value='department'; renderAttRelScopeUi();
    document.querySelector('#attRelVals input[value="ขาย"]').checked=true; renderAttRelScopeUi();
    await withdrawAttStats();
    out.afterUnit=['S1','S2','P1','P2'].map(see).join();
    // ปิดรายบุคคล P1
    adm(); document.getElementById('attRelMode').value='select'; renderAttRelScopeUi();
    _attRelEmps=['P1']; renderAttRelScopeUi(); await withdrawAttStats();
    out.afterEmp=['S1','S2','P1','P2'].map(see).join();
    out.excl=attExclText(getAttRelease()[String(getCurrentEvalCycleYear())]);
    // เปิดฝ่ายขายกลับ
    adm(); document.getElementById('attRelMode').value='select'; renderAttRelScopeUi(); _attRelEmps=[];
    document.querySelector('#attRelVals input[value="ขาย"]').checked=true; renderAttRelScopeUi(); await releaseAttStats();
    out.reopen=['S1','S2','P1','P2'].map(see).join();
    // ปิดทั้งหมด
    adm(); document.getElementById('attRelMode').value='all'; renderAttRelScopeUi(); await withdrawAttStats();
    out.allOff=['S1','S2','P1','P2'].map(see).join();
    // เลือกโหมด select ว่างแล้วกดปิด = เตือน ไม่เปลี่ยน
    adm(); await releaseAttStats(); out.reon=see('S1');
    document.getElementById('attRelMode').value='select'; _attRelEmps=[]; document.querySelectorAll('#attRelVals input').forEach(i=>i.checked=false); renderAttRelScopeUi(); await withdrawAttStats(); out.emptyNoop=see('S1');
    return out;
  });
  ok(r.allOn==='true,true,true,true','เปิดทุกคน');
  ok(r.afterUnit==='false,false,true,true','ปิดเฉพาะฝ่ายขาย ฝ่ายผลิตยังเห็น: '+r.afterUnit);
  ok(r.afterEmp==='false,false,false,true','ปิดรายบุคคล P1: '+r.afterEmp);
  ok(/ขาย/.test(r.excl)&&/รายบุคคล/.test(r.excl),'สรุปรายการปิดเฉพาะ: '+r.excl);
  ok(r.reopen==='true,true,false,true'||r.reopen==='true,true,false,true','เปิดฝ่ายขายกลับ แต่ P1 ยังปิด: '+r.reopen);
  ok(r.allOff==='false,false,false,false','ปิดทั้งรอบ');
  ok(r.reon===true&&r.emptyNoop===true,'โหมดเลือกแต่ไม่เลือก = ไม่ปิดอะไร');
  ok(errs.length===0,'ไม่มี pageerror '+errs.join('|'));
  await done(b);
})();
