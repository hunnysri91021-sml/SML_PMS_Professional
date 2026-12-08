const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const pg = await b.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
  await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await pg.waitForTimeout(800);
  const r = await pg.evaluate(()=>{
    const mk=(c,n,role,l1,l2,l3,l4)=>{const u=new Array(22).fill('');u[0]=c;u[1]=n;u[2]=role;u[9]=l1;u[10]=l2;u[11]=l4;u[12]='active';u[19]=l3;return u;};
    MASTER_USERS.push(mk('T1','หน่วย','unit','','','',''),mk('T2','แผนก','l1','','','',''),mk('T3','ผจกส่วน','l2','','','',''),mk('T4','จีเอ็ม','gm','','','',''),mk('T5','พนง','emp','หน่วย','แผนก','ผจกส่วน','จีเอ็ม'));
    const html = buildSignBoxesHtml('T5','2569','Submitted');
    return {html, n:(html.match(/class="F-sign/g)||[]).length, hasL3:/ผจกส่วน/.test(html), hasL4:/จีเอ็ม/.test(html), hasL1:/หน่วย/.test(html)};
  });
  console.log(JSON.stringify({n:r.n,hasL1:r.hasL1,hasL3:r.hasL3,hasL4:r.hasL4,errs}));
  const ok = r.hasL1&&r.hasL3&&r.hasL4&&!errs.length && /L3/.test(r.html);
  console.log(ok?'PASS':'FAIL'); await b.close(); process.exit(ok?0:1);
})();
