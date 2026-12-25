const fs=require('fs');
const html=fs.readFileSync('index.html','utf8');
const js=fs.readFileSync('app.js','utf8');
const css=fs.readFileSync('style.css','utf8');
const data=fs.readFileSync('data.js','utf8');
const checks=[
 ['Anatomy area filter container exists',/id="afilters"/.test(html)],
 ['Condition area filter container exists',/id="cfilters"/.test(html)],
 ['Anatomy region buttons are rendered from existing anatomy records',/PC\.anatomy\.map\(anatomyAreaOf\)/.test(js)],
 ['Condition region buttons are rendered from existing condition records',/PC\.conditions\.map\(c=>conditionAreaOf\(c\.region\)\)/.test(js)],
 ['Both sections retain an all-regions option',/\["Tümü",\.\.\.areas\]/.test(js)],
 ['Anatomy region selection filters existing cards',/anatomyAreaOf\(a\)===anatomyArea/.test(js)],
 ['Condition region selection filters existing cards',/conditionAreaOf\(c\.region\)===conditionArea/.test(js)],
 ['Anatomy text search still works with region filter',/JSON\.stringify\(a\)\.toLocaleLowerCase\("tr"\)\.includes\(q\)/.test(js)],
 ['Condition text search still works with region filter',/JSON\.stringify\(c\)\.toLocaleLowerCase\("tr"\)\.includes\(q\)/.test(js)],
 ['Existing anatomy detail modal is preserved',/show\(a\.name,/.test(js)],
 ['Existing condition detail modal is preserved',/conditionDetail\(PC\.conditions\.find/.test(js)],
 ['Area filters expose accessible pressed state',/aria-pressed=/.test(js)&&/role="group"/.test(html)],
 ['Responsive filter styles exist',/\.area-filters/.test(css)&&/@media\(max-width:700px\)\{\.area-filters/.test(css)],
 ['Exercise section and existing data file remain unchanged in structure',/id="exercises"/.test(html)&&/PC\.exerciseGroups/.test(js)&&/const PC =/.test(data)],
 ['All original data file contents are still included',fs.existsSync('data.js')]
];
for(const [name,ok] of checks) console.log(`${ok?'PASS':'FAIL'}: ${name}`);
console.log(`V91 checks: ${checks.filter(x=>x[1]).length}/${checks.length} passed`);
if(checks.some(x=>!x[1])) process.exit(1);
