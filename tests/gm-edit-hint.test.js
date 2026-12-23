/* #388 */
const {open,ok,done,INJECT}=require('./helpers');
(async()=>{
  const {b,p,errs}=await open(); await p.evaluate(INJECT);
  const r=await p.evaluate(()=>{ __mockGraph(); const cy=getCurrentEvalCycleYear();
    const sa=__emp('SA1',{name:'S',role:'sysadmin'}); __emp('E1',{name:'พนง',role:'emp',level:'of'}); __draft('E1','Approved',80,{level:'of'}); __login(sa);
    openGmEditForm('of','พนง','E1',cy,'SA'); openGmEditForm('of','พนง','E1',cy,'SA');
    return {hints:document.querySelectorAll('#gmEditHint').length, txt:(document.getElementById('gmEditHint')||{}).textContent||''};});
  ok('แถบแนะนำมี 1 อัน (ไม่ซ้ำ)',r.hints===1); ok('บอกให้กดบันทึกการแก้ไข',r.txt.includes('บันทึกการแก้ไข'));
  ok('ไม่มี pageerror',errs.length===0); await done(b);
})();
