const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await pg.waitForTimeout(600);
const r=await pg.evaluate(()=>{ATTENDANCE['X1']={medCert:'10.5.0'};ATTENDANCE['X2']={medCert:''};ATTENDANCE['X3']={medCert:'3 ใบ'};
return [myMedCertText('X1'),myMedCertText('X2'),myMedCertText('X3'),myMedCertText('ZZ')]});
const ok=r[0]==='10 วัน 5 ชม. 0 นาที'&&r[1]==='—'&&r[2]==='3 ใบ'&&r[3]==='—';
console.log(ok?'PASS':'FAIL',JSON.stringify(r));await b.close();process.exit(ok?0:1)})();
