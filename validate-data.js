/* Physio Companion static-data validator. Run with: node validate-data.js */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8');
const context = {};
vm.runInNewContext(`${source}\nthis.__PC = PC;`, context, { timeout: 5000 });
const pc = context.__PC;
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const unique = values => new Set(values).size === values.length;

check(pc && typeof pc === 'object', 'PC veri nesnesi yüklenemedi.');
if (!pc) process.exit(1);

const conditions = pc.conditions || [];
const anatomy = pc.anatomy || [];
const groups = pc.exerciseGroups || [];
const sources = pc.sources || [];
const details = pc.exerciseDetails || {};
const sourceTitles = new Set(sources.map(s => s[0]));
const sourceUrls = sources.map(s => s[2]);

check(unique(conditions.map(x => x.id)), 'Tekrarlanan ortopedik modül kimliği var.');
check(unique(anatomy.map(x => x.name)), 'Tekrarlanan anatomi profili adı var.');
check(unique(sources.map(x => x[0])), 'Tekrarlanan kaynak başlığı var.');
check(unique(sourceUrls), 'Tekrarlanan kaynak URL adresi var.');

for (const c of conditions) {
  for (const key of ['id','title','region','care','summary','assessment','cautions','measures','source','phases','assessmentPlan'])
    check(c[key] !== undefined && c[key] !== null, `Ortopedik modül alanı eksik: ${c.title || c.id} / ${key}`);
  check(Array.isArray(c.phases) && c.phases.length > 0, `Rehabilitasyon fazı yok: ${c.title}`);
  for (const [i, p] of (c.phases || []).entries()) {
    check(Array.isArray(p) && p.length >= 5, `Faz şeması eksik: ${c.title} / faz ${i+1}`);
    if (Array.isArray(p)) for (const [j, value] of p.entries())
      check(typeof value === 'string' ? value.trim().length > 0 : Array.isArray(value) ? value.length > 0 : value !== null && value !== undefined,
        `Faz alanı boş: ${c.title} / faz ${i+1} / alan ${j+1}`);
  }
  check(Array.isArray(c.source) && c.source.length > 0, `Bilimsel kaynak listesi boş: ${c.title}`);
  check(Array.isArray(c.assessmentPlan) && c.assessmentPlan.length > 0, `Klinik eşleştirme yok: ${c.title}`);
  for (const [i, item] of (c.assessmentPlan || []).entries())
    for (const key of ['finding','decision','recheck','guardrail'])
      check(typeof item[key] === 'string' && item[key].trim(), `Klinik eşleştirme alanı eksik: ${c.title} / ${i+1} / ${key}`);
  for (const ref of c.source || []) check(sourceTitles.has(ref), `Kaynak etiketi eşleşmiyor: ${c.title} / ${ref}`);
}

for (const a of anatomy) for (const key of ['type','region','origin','insertion','nerve','function','biomechanics','clinical'])
  check(typeof a[key] === 'string' && a[key].trim(), `Anatomi alanı eksik: ${a.name} / ${key}`);

let exerciseEntries = 0;
const referencedDetails = new Set();
for (const g of groups) {
  check(Array.isArray(g.items), `Egzersiz grubu öğeleri eksik: ${g.name}`);
  for (const item of g.items || []) {
    exerciseEntries++;
    check(Array.isArray(item) && item.length >= 4, `Egzersiz kaydı eksik alan içeriyor: ${g.name}`);
    if (!Array.isArray(item)) continue;
    referencedDetails.add(item[0]);
    check(Boolean(details[item[0]]), `Egzersiz detay kartı bulunamadı: ${item[0]}`);
    try { const u = new URL(item[3]); check(['http:','https:'].includes(u.protocol), `Güvensiz egzersiz URL: ${item[0]}`); }
    catch { check(false, `Geçersiz egzersiz URL: ${item[0]}`); }
  }
}
for (const [id, d] of Object.entries(details)) {
  for (const key of ['target','start','steps','errors','regress','progress','caution','clinical'])
    check(d[key] !== undefined && d[key] !== null && (Array.isArray(d[key]) ? d[key].length > 0 : String(d[key]).trim().length > 0), `Egzersiz detay alanı eksik: ${id} / ${key}`);
}
for (const s of sources) {
  check(Array.isArray(s) && s.length >= 4, 'Kaynak kaydı şeması eksik.');
  if (Array.isArray(s)) {
    check(typeof s[0] === 'string' && s[0].trim(), 'Kaynak başlığı boş.');
    check(typeof s[1] === 'string' && s[1].trim(), `Kaynak kapsam notu boş: ${s[0]}`);
    check(typeof s[3] === 'string' && s[3].trim(), `Kaynak türü etiketi boş: ${s[0]}`);
  }
  try { const u = new URL(s[2]); check(['http:','https:'].includes(u.protocol), `Güvensiz kaynak URL: ${s[0]}`); }
  catch { check(false, `Geçersiz kaynak URL: ${s[0]}`); }
}


// Validate references used by every interactive safety/measurement section.
for (const key of ['medicationSafety','modalitySafety','measurementTools']) {
  const records = pc[key] || [];
  check(unique(records.map(x => x.id)), `Tekrarlanan kayıt kimliği: ${key}`);
  for (const item of records) {
    for (const field of ['id','title','summary'])
      check(typeof item[field] === 'string' && item[field].trim(), `${key} zorunlu alan eksik: ${item.title || item.id} / ${field}`);
    check(Array.isArray(item.sources), `${key} kaynak listesi eksik: ${item.title}`);
    for (const ref of item.sources || [])
      check(sourceTitles.has(ref), `${key} kaynak etiketi eşleşmiyor: ${item.title} / ${ref}`);
  }
}

check(unique(groups.map(x => x.name)), 'Tekrarlanan egzersiz grubu adı var.');
for (const id of referencedDetails)
  check(Object.prototype.hasOwnProperty.call(details, id), `Egzersiz detay referansı boşa düşüyor: ${id}`);
for (const id of Object.keys(details))
  check(referencedDetails.has(id), `Kullanıcı arayüzünde hiçbir gruptan erişilemeyen egzersiz detay kartı: ${id}`);

// The anatomy detail view uses this fixed bibliography; keep it synchronized with the catalog.
const anatomyRefs = [
  'StatPearls — Anatomy, Back, Lumbosacral Trunk',
  'StatPearls — Anatomy, Abdomen and Pelvis: Femoral Region',
  'StatPearls — Anatomy, Bony Pelvis and Lower Limb: Femur',
  'Anatomy and Biomechanics of Lower Extremity Tendons: Imaging Implications (2023)',
  'Overview of Thigh and Leg Anatomical and Sonographic Landmarks in Rheumatic Patients (2024)',
  'Chasing footprints in time – reframing our understanding of human foot function in the context of current evidence and emerging insights (2023)',
  'Role of the intrinsic subtalar ligaments in subtalar instability and consequences for clinical practice (2023)'
];
for (const ref of anatomyRefs)
  check(sourceTitles.has(ref), `Anatomi görünümünde kaynakça eşleşmiyor: ${ref}`);

const counts = {
  orthopedicModules: conditions.length,
  rehabPhases: conditions.reduce((n,c) => n + (c.phases || []).length, 0),
  clinicalCrosswalks: conditions.reduce((n,c) => n + (c.assessmentPlan || []).length, 0),
  anatomyProfiles: anatomy.length,
  exerciseGroups: groups.length,
  exerciseEntries,
  exerciseDetailCards: Object.keys(details).length,
  sourceRecords: sources.length,
  medicationSafetyRecords: (pc.medicationSafety || []).length,
  modalitySafetyRecords: (pc.modalitySafety || []).length,
  measurementTools: (pc.measurementTools || []).length
};

if (errors.length) {
  console.error(`FAIL: ${errors.length} veri kontrolü başarısız.`);
  for (const e of errors.slice(0, 100)) console.error(`- ${e}`);
  if (errors.length > 100) console.error(`... ve ${errors.length - 100} hata daha.`);
  process.exit(1);
}
console.log('PASS: Tüm statik veri kontrolleri başarılı.');
for (const [key, value] of Object.entries(counts)) console.log(`${key}: ${value}`);
