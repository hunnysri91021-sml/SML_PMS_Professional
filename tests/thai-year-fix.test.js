const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(()=>({a:fixThaiDateYear('1/9/3644'),b:fixThaiDateYear('1/4/4730'),c:fixThaiDateYear('5/12/7987'),d:fixThaiDateYear('28/2/2555'),e:fixThaiDateYear('15/12/2535'),f:fixThaiDateYear('abc'),
  iso:thaiDateToIso('1/9/3644'),t:raiseTenure('1/9/3644','2026-12-07'),
  rep:(()=>{const u=MASTER_USERS.find(x=>x[12]==='active');u[14]='1/6/4186';const row=buildRaiseReport('2026-12-07',{}).rows.find(x=>x[1]===u[0]);return row[6];})()}));
 const ok=r.a==='1/9/2558'&&r.b==='1/4/2558'&&r.c==='5/12/2557'&&r.d==='28/2/2555'&&r.e==='15/12/2535'&&r.f==='abc'&&r.iso==='2015-09-01'&&r.t.y===11&&r.rep==='1/6/2557';
 console.log(ok&&!errs.length?'PASS':'FAIL',JSON.stringify(r),errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
