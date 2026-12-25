/* Physio Companion bibliography usage audit. Run with: node audit-sources.js */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
const context = {};
vm.runInNewContext(`${source}\nthis.__PC = PC;`, context, { timeout: 5000 });
const pc = context.__PC;
if (!pc || !Array.isArray(pc.sources)) {
  console.error('FAIL: Kaynak kataloğu yüklenemedi.');
  process.exit(1);
}

// These references are rendered by the anatomy detail view rather than stored
// on each anatomy profile, so count them as active UI references.
const anatomyUiRefs = [
  'StatPearls — Anatomy, Back, Lumbosacral Trunk',
  'StatPearls — Anatomy, Abdomen and Pelvis: Femoral Region',
  'StatPearls — Anatomy, Bony Pelvis and Lower Limb: Femur',
  'Anatomy and Biomechanics of Lower Extremity Tendons: Imaging Implications (2023)',
  'Overview of Thigh and Leg Anatomical and Sonographic Landmarks in Rheumatic Patients (2024)',
  'Chasing footprints in time – reframing our understanding of human foot function in the context of current evidence and emerging insights (2023)',
  'Role of the intrinsic subtalar ligaments in subtalar instability and consequences for clinical practice (2023)'
];

const usage = new Map();
const add = (title, area) => {
  if (!usage.has(title)) usage.set(title, new Set());
  usage.get(title).add(area);
};
for (const condition of pc.conditions || [])
  for (const title of condition.source || []) add(title, `Ortopedik modül: ${condition.title}`);
for (const key of ['medicationSafety', 'modalitySafety', 'measurementTools'])
  for (const record of pc[key] || [])
    for (const title of record.sources || []) add(title, `${key}: ${record.title}`);
for (const title of anatomyUiRefs) add(title, 'Anatomi ayrıntı görünümü');

const titles = (pc.sources || []).map(record => record[0]);
const catalog = new Set(titles);
const missing = [...usage.keys()].filter(title => !catalog.has(title));
const unused = titles.filter(title => !usage.has(title));
const counts = {
  catalogRecords: titles.length,
  usedRecords: titles.length - unused.length,
  unusedCatalogRecords: unused.length,
  activeReferences: [...usage.values()].reduce((n, areas) => n + areas.size, 0),
  missingCatalogRecords: missing.length
};
console.log('Physio Companion — Kaynak kullanım denetimi');
for (const [key, value] of Object.entries(counts)) console.log(`${key}: ${value}`);
if (missing.length) {
  console.error('\nKatalogda bulunmayan aktif kaynaklar:');
  for (const title of missing) console.error(`- ${title}`);
  process.exitCode = 1;
}
if (unused.length) {
  console.log('\nArayüzde aktif referansı bulunmayan katalog kayıtları (silinmedi; editoryal inceleme adayı):');
  for (const title of unused) console.log(`- ${title}`);
}
console.log('\nNot: Bu denetim kaynakların içerik uygunluğunu, bibliyografik doğruluğunu veya URL erişilebilirliğini doğrulamaz.');
