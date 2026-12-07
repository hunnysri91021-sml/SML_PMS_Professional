const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const e=MASTER_USERS.find(x=>x[2]==='emp'&&x[12]==='active'); e[18]='';
  const admin=MASTER_USERS.find(x=>x[2]==='admin')||MASTER_USERS[0];
  const out={};
  CURRENT_SESSION_USER=admin;
  localStorage.setItem('smlPmsEvalEligibility',JSON.stringify({mode:'all',depts:[],emps:[]}));
  try{loadEvalEligibility();}catch(x){}
  document.getElementById('evalCodeGate').value=e[0];
  onEvalCodeGateChange();
  out.adminLevel=currentLevel; out.adminNote=document.getElementById('evalLevelAssignedNote').textContent;
  currentLevel=null;
  CURRENT_SESSION_USER=[...e]; CURRENT_SESSION_USER[2]='emp';
  onEvalCodeGateChange();
  out.empLevel=currentLevel; out.empNote=document.getElementById('evalLevelAssignedNote').textContent;
  return out;
 });
 const ok=!!r.adminLevel&&r.adminNote.includes('Admin ดูแบบฟอร์ม')&&!r.empLevel&&r.empNote.includes('ยังไม่ได้กำหนด');
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
