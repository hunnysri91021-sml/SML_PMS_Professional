const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const u=MASTER_USERS.find(x=>x[12]==='active'); const cyc=getCurrentEvalCycleYear();
  const d=[u[0],u[1],cyc,'op',3,2,1,1,1,1,1,1,1,1,0,0,0,0,50,30,80,'B','Submitted'];
  localStorage.setItem(MS365_LOCAL_DRAFT_KEY,JSON.stringify([d]));
  const none=buildEvalPrintPage(d,'x');
  localStorage.setItem(EVAL_COMMENTS_KEY,JSON.stringify({[u[0]+'|'+cyc]:{L1Reviewed:[{by:'<b>หัวหน้า</b>',byCode:'x',at:'2026-01-02T03:04:05Z',strength:'ดีมาก',dev:'ควรพัฒนา'}]}}));
  const withC=buildEvalPrintPage(d,'x');
  let cap=null; window.downloadCsv=(n,h,rows)=>{cap={h,rows};}; exportIndividualSummary();
  return {none:none.includes('ความเห็นผู้ประเมิน (ทุกขั้นตอน)'),withC:withC.includes('ความเห็นผู้ประเมิน (ทุกขั้นตอน)'),esc:withC.includes('&lt;b&gt;หัวหน้า'),raw:withC.includes('ดีมาก'),sec5:withC.includes('ส่วนที่ 5'),cap};
 });
 const row=r.cap.rows[r.cap.rows.findIndex(x=>x[10]!=='')];
 const ok=!r.none&&r.withC&&r.esc&&r.raw&&r.sec5&&row&&row[10]===13&&row[11]===3&&row[12]===2;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r).slice(0,300),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
