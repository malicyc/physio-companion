const fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
const js=fs.readFileSync('app.js','utf8');
const css=fs.readFileSync('style.css','utf8');
const checks=[
 ['Active/archive/all filters are present',/id="patientfilter"[\s\S]*value="active"[\s\S]*value="archived"[\s\S]*value="all"/.test(html)],
 ['Patient search control is present',/id="patientsearch"/.test(html)],
 ['Live patient count is present',/id="patientlistcount"[^>]*aria-live="polite"/.test(html)],
 ['Active list is the default view',/\$\("#patientfilter"\)\?\.value\|\|"active"/.test(js)],
 ['Archived records are excluded from active view',/mode==="archived"\?Boolean\(p\.archivedAt\):!p\.archivedAt/.test(js)],
 ['Search checks code, diagnosis and goal',/\[p\.code,p\.diagnosis,p\.mainGoal\]/.test(js)],
 ['Archive action requires confirmation',/const archiving=!target\.archivedAt;const promptText=/.test(js)&&/if\(!confirm\(promptText\)\)return/.test(js)],
 ['Archive operation preserves record and toggles archivedAt',/if\(archiving\)target\.archivedAt=localDateString\(\);else delete target\.archivedAt/.test(js)],
 ['Archive operation persists through existing storage writer',/if\(writePatients\(records\)\)renderPatients\(\)/.test(js)],
 ['Permanent deletion remains a separate confirmed action',/permanently|kalıcı olarak silmek/.test(js)&&/\[data-delete\]/.test(js)],
 ['Mobile layout for patient filters is present',/@media\(max-width:700px\)\{\.patient-list-toolbar/.test(css)],
 ['Existing JSON backup/import controls remain available',/id="exportpatients"/.test(html)&&/id="importpatients"/.test(html)&&/id="importpatientfile"/.test(html)],
 ['Existing clinical data is still referenced',/data\.js/.test(html)&&fs.existsSync('data.js')],
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'}: ${name}`);
console.log(`V90 workflow checks: ${checks.filter(x=>x[1]).length}/${checks.length} passed`);
if(checks.some(x=>!x[1]))process.exit(1);
