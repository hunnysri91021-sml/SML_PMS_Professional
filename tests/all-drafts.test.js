const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>{
  const act=MASTER_USERS.filter(x=>x[12]==='active');
  const e=act.find(x=>x[2]==='emp');
  CURRENT_SESSION_USER=[...(MASTER_USERS.find(x=>x[2]==='admin')||MASTER_USERS[0])]; CURRENT_SESSION_USER[2]='admin';
  const d=new Array(24).fill(0); d[0]=e[0]; d[1]=e[1]; d[2]=getCurrentEvalCycleYear(); d[3]='op'; d[d.length-5]=40; d[d.length-4]=25; d[d.length-3]=65; d[d.length-2]='C'; d[d.length-1]='Draft';
  saveDrafts([d]);
  renderAllDrafts();
  const all=document.querySelectorAll('#adRows tr').length;
  document.getElementById('adStatus').value='__none__'; renderAllDrafts();
  const noneRows=document.querySelectorAll('#adRows tr').length;
  document.getElementById('adStatus').value='Draft'; renderAllDrafts();
  const draftRows=document.querySelectorAll('#adRows tr').length;
  document.getElementById('adStatus').value=''; document.getElementById('adSearch').value=e[0]; renderAllDrafts();
  const one=document.querySelectorAll('#adRows tr').length;
  document.getElementById('adSearch').value=''; renderAllDrafts();
  const dsel=document.getElementById('adDept');
  const opts=[...dsel.options].filter(o=>o.value);
  let orgOk=opts.length>0;
  if(orgOk){ dsel.value=opts[0].value; renderAllDrafts();
    const expect=act.filter(u=>String(u[6]||'').trim()===opts[0].value).length;
    const got=document.querySelectorAll('#adRows tr').length; orgOk=(got===expect)&&got>0;
    adClearFilters(); orgOk=orgOk&&document.querySelectorAll('#adRows tr').length===act.length; }
  document.getElementById('adLvl').value='op'; renderAllDrafts();
  const lvlRows=document.querySelectorAll('#adRows tr').length;
  return {orgOk,lvlRows,act:act.length,all,noneRows,draftRows,one,hasBtn:document.querySelector('#adRows button')!==null};
 });
 const ok=r.all===r.act&&r.noneRows===r.act-1&&r.draftRows===1&&r.one===1&&r.hasBtn&&r.orgOk&&r.lvlRows===1;
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
