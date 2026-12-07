const {chromium}=require('playwright'); const fs=require('fs'),cp=require('child_process');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/SML_PMS_v14.html'); await p.waitForTimeout(800);
 const r=await p.evaluate(async()=>{
  const u=MASTER_USERS.find(x=>x[12]==='active'); u[14]='1/1/2560';
  const d=[u[0],u[1],getCurrentEvalCycleYear(),'op',2,2,2,2,2,2,2,2,3,3,0,0,0,0,50,30,80,'B','Approved'];
  localStorage.setItem(MS365_LOCAL_DRAFT_KEY,JSON.stringify([d]));
  const caps={}; const orig=URL.createObjectURL; let last=null;
  URL.createObjectURL=bl=>{last=bl;return 'blob:x';};
  HTMLAnchorElement.prototype.click=function(){caps.name=this.download;};
  const rep=buildRaiseReport('2026-12-07',{A:8,B:5,C:3,D:1,E:0});
  downloadCsv('รายงานปรับเงินเดือนตามผลประเมิน_123.csv',rep.head1,rep.rows,{titleRow:true,headRows:2,sheet:'ปรับเงินเดือน',merges:['H2:I2','A2:A3']});
  const buf=new Uint8Array(await last.arrayBuffer()); let s=''; buf.forEach(x=>s+=String.fromCharCode(x));
  const out={name:caps.name,b64:btoa(s)};
  downloadCsv('x_1.csv',['รหัส','ชื่อ'],[['00123','สมชาย'],[5,'=A2']]);
  const b2=new Uint8Array(await last.arrayBuffer()); let s2=''; b2.forEach(x=>s2+=String.fromCharCode(x)); out.b64b=btoa(s2);
  return out;
 });
 fs.writeFileSync('/tmp/claude-0/s/704346091898/scratchpad/r.xlsx',Buffer.from(r.b64,'base64'));
 fs.writeFileSync('/tmp/claude-0/s/704346091898/scratchpad/s.xlsx',Buffer.from(r.b64b,'base64'));
 const py=`
import openpyxl
w=openpyxl.load_workbook('/tmp/claude-0/s/704346091898/scratchpad/r.xlsx');ws=w.active
print(ws.title, ws.max_row, ws.max_column, ws.freeze_panes, ws['A2'].border.left.style, ws['A2'].fill.fgColor.rgb, ws['A4'].border.top.style, ws['A1'].border.left.style, sorted(map(str,ws.merged_cells.ranges)), ws['S4'].value)
w2=openpyxl.load_workbook('/tmp/claude-0/s/704346091898/scratchpad/s.xlsx');v=w2.active
print(repr(v['A2'].value), v['A3'].value, v['B3'].value)`;
 const o=cp.execSync("python3 -c \""+py.replace(/"/g,'\\"')+"\"").toString().trim();
 console.log(r.name,'|',o);
 const ok=r.name==='รายงานปรับเงินเดือนตามผลประเมิน_123.xlsx'&&/ปรับเงินเดือน 5 21 A4 thin 1F4E79|ปรับเงินเดือน \d+ 21 A4 thin FF1F4E79/.test(o)&&/'00123' 5 =A2/.test(o.split('\n')[1]||'');
 console.log(ok&&!errs.length?'PASS':'FAIL',errs); await b.close(); process.exit(ok&&!errs.length?0:1);
})();
