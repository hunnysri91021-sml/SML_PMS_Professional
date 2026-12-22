const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const cyc=getCurrentEvalCycleYear();
  const me=MASTER_USERS.find(u=>u[12]==='active'); CURRENT_SESSION_USER=me;
  const d=[me[0],'x',cyc,'op',1,1,1,1,1,1,1,1,1,1,0,0,0,0,50,20,70,'B','ResultSent'];
  localStorage.setItem(MS365_LOCAL_DRAFT_KEY,JSON.stringify([d]));
  renderMyResult();
  const hidden=document.getElementById('myResultCommentsCard').style.display==='none';
  localStorage.setItem(EVAL_COMMENTS_KEY,JSON.stringify({[me[0]+'|'+cyc]:{L1Reviewed:[{by:'หัวหน้า <b>B',byCode:'b',byRole:'l1',at:'2026-01-02T01:00:00Z',strength:'เด่นมาก',dev:'พัฒนาX'}]}}));
  renderMyResult();
  const c=document.getElementById('myResultCommentsCard');
  return {hidden,shown:c.style.display!=='none',txt:c.innerHTML.includes('เด่นมาก')&&c.innerHTML.includes('พัฒนาX'),esc:c.innerHTML.includes('&lt;b&gt;')};
 });
 const ok=r.hidden&&r.shown&&r.txt&&r.esc;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
