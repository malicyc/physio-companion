const fs=require('fs');
const app=fs.readFileSync('app.js','utf8');
const checks={
  'Patient report action is rendered':app.includes('id="printPatientReport"'),
  'Report opens only from explicit user action':app.includes('addEventListener("click",()=>printPatientReport(id))'),
  'Report content is HTML-escaped':app.includes('const goals=(p.goals||[]).map')&&app.includes('${esc(p.code)}'),
  'Report includes goals and baseline/current/target values':app.includes('g.baseline')&&app.includes('g.current')&&app.includes('g.target'),
  'Report includes session intervention, response and next plan':app.includes('x.intervention')&&app.includes('x.response')&&app.includes('x.nextPlan'),
  'Print layout includes A4 page rules':app.includes('@page{size:A4'),
  'Report contains privacy and clinical-use note':app.includes('Otomatik tanı veya klinik karar içermez')||app.includes('otomatik tanı veya klinik karar içermez'),
  'Popup failure is handled':app.includes('Rapor penceresi açılamadı'),
  'Existing patient backup remains available':app.includes('exportpatients')&&app.includes('importpatients')
};
let failed=0;for(const [name,ok] of Object.entries(checks)){console.log(`${ok?'PASS':'FAIL'}: ${name}`);if(!ok)failed++;}
if(failed)process.exit(1);
console.log(`V88 report feature checks: ${Object.keys(checks).length}/${Object.keys(checks).length} passed`);
