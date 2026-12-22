const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const cyc=getCurrentEvalCycleYear();
  localStorage.setItem(EVAL_COMMENTS_KEY,JSON.stringify({['X1|'+cyc]:{
    Submitted:[{by:'พนักงาน A',byCode:'a',byRole:'emp',at:'2026-01-01T01:00:00Z',strength:'ดี1',dev:''}],
    L1Reviewed:[{by:'หัวหน้า B',byCode:'b',byRole:'l1',at:'2026-01-02T01:00:00Z',strength:'',dev:'พัฒนา2'}],
    L2Reviewed:[{by:'<i>C</i>',byCode:'c',byRole:'l2',at:'2026-01-03T01:00:00Z',strength:'ดี3',dev:'พัฒนา3'}]}}));
  const h=buildPrevCommentsHtml('X1',cyc,true);
  return {a:h.includes('พนักงาน A')&&h.includes('หัวหน้า B')&&h.includes('&lt;i&gt;C'),both:h.includes('ดี3')&&h.includes('พัฒนา2')&&h.includes('ดี1'),role:h.includes('(')&&h.includes('ครบทุกคน')};
 });
 const ok=r.a&&r.both&&r.role;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
