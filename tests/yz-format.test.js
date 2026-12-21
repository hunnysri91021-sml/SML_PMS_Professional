const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html');await p.waitForTimeout(800);
const h=await p.evaluate(()=>yzCells(['x',56.7,30,86.7,'B','Submitted'],true));
const ok=/<b>86\.70<\/b>/.test(h)&&/>56\.70</.test(h);
console.log(ok?'PASS':'FAIL',h);await b.close();process.exit(ok?0:1)})();
