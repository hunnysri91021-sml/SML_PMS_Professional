const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const mk=(c,n,role,l1,l2,l3)=>{const u=new Array(22).fill('');u[0]=c;u[1]=n;u[2]=role;u[3]='G';u[4]='S';u[6]='D';u[7]='พนักงาน';u[9]=l1;u[10]=l2;u[12]='active';u[19]=l3;return u;};
  MASTER_USERS.push(mk('T90','หัวหน้าแผนกT','l1','','',''), mk('T91','ผจกT','l2','','',''), mk('T01','ไม่มีL2L3','emp','','',''), mk('T02','มีL2','emp','','หัวหน้าแผนกT',''), mk('T03','มีL3','emp','','','ผจกT'));
  const adm=MASTER_USERS.find(u=>u[2]==='sysadmin'||u[2]==='admin'); CURRENT_SESSION_USER=adm;
  renderReviewL1Queue(); renderReviewQueue();
  const t1=document.getElementById('reviewl1Rows').innerText, t2=document.getElementById('reviewRows').innerText;
  return {l2_noL2:!t1.includes('ไม่มีL2L3')&&!t1.includes('มีL3'), l2_has:t1.includes('มีL2'), l3_noL3:!t2.includes('ไม่มีL2L3')&&!t2.includes('มีL2'), l3_has:t2.includes('มีL3')};
 });
 const ok=Object.values(r).every(Boolean);
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
