const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();
await pg.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await pg.waitForTimeout(600);
const r=await pg.evaluate(()=>{ATTENDANCE['X1']={medCert:'10.5.0'};ATTENDANCE['X2']={medCert:''};ATTENDANCE['X3']={medCert:'3 ใบ'};ATTENDANCE['X4']={medCert:'2'};ATTENDANCE['X5']={medCert:'2.4'};
return [myMedCertText('X1'),myMedCertText('X2'),myMedCertText('X3'),myMedCertText('ZZ'),myMedCertText('X4'),myMedCertText('X5')]});
const ok=r[0]==='10 วัน 5 ชม. 0 นาที'&&r[1]==='—'&&r[2]==='3 ใบ'&&r[3]==='—'&&r[4]==='2 วัน'&&r[5]==='2 วัน 4 ชม.';
console.log(ok?'PASS':'FAIL',JSON.stringify(r));await b.close();process.exit(ok?0:1)})();
