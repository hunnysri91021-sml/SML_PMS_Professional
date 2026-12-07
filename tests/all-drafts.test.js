const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const e=MASTER_USERS.find(x=>x[2]==='emp'&&x[12]==='active');
  CURRENT_SESSION_USER=MASTER_USERS.find(x=>x[2]==='admin')||MASTER_USERS[0]; CURRENT_SESSION_USER=[...CURRENT_SESSION_USER]; CURRENT_SESSION_USER[2]='admin';
  const d=new Array(24).fill(0); d[0]=e[0]; d[1]=e[1]; d[2]='2569'; d[3]='op'; d[d.length-5]=40; d[d.length-4]=25; d[d.length-3]=65; d[d.length-2]='C'; d[d.length-1]='Draft';
  saveDrafts([d]);
  renderAllDrafts();
  const rows=document.querySelectorAll('#adRows tr').length;
  document.getElementById('adStatus').value='Approved'; renderAllDrafts();
  const none=document.getElementById('adRows').textContent.includes('ไม่พบ');
  document.getElementById('adStatus').value=''; document.getElementById('adSearch').value=e[0]; renderAllDrafts();
  return {rows,none,count:document.getElementById('adCount').textContent,hasBtn:document.querySelector('#adRows button')!==null};
 });
 const ok=r.rows===1&&r.none&&r.hasBtn&&r.count.includes('1 จาก 1');
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
