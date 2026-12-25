/* Physio Companion source-record quality audit (v85).
 * Deterministic metadata and reference-integrity checks only; no network or clinical validity claims.
 * Run: node audit-source-quality.js
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const context = {};
vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8')}\nthis.__PC = PC;`, context, { timeout: 5000 });
const pc = context.__PC;
if (!pc || !Array.isArray(pc.sources)) {
  console.error('FAIL: Kaynak kataloğu yüklenemedi.');
  process.exit(1);
}
const issues = [];
const domains = new Map();
const normalizedTitles = new Map();
const evidenceTypes = new Map();
let secureUrls = 0;
let annotated = 0;
let detailedAnnotations = 0;
const add = (severity, title, reason) => issues.push({ severity, title, reason });
for (const [index, record] of pc.sources.entries()) {
  if (!Array.isArray(record) || record.length < 4) {
    add('ERROR', `Kayıt #${index + 1}`, 'Dört alanlı kaynak şeması eksik.');
    continue;
  }
  const [title, annotation, rawUrl, evidenceType] = record;
  if (typeof title !== 'string' || !title.trim()) add('ERROR', `Kayıt #${index + 1}`, 'Kaynak başlığı boş veya metin değil.');
  if (typeof annotation !== 'string' || !annotation.trim()) add('ERROR', title || `Kayıt #${index + 1}`, 'Klinik kapsam notu boş.');
  else {
    annotated++;
    if (annotation.trim().length >= 80) detailedAnnotations++;
    if (annotation.trim().length < 35) add('REVIEW', title, `Kapsam notu kısa (${annotation.trim().length} karakter); neyi desteklediği editoryal olarak netleştirilmeli.`);
  }
  if (typeof evidenceType !== 'string' || !evidenceType.trim()) add('ERROR', title || `Kayıt #${index + 1}`, 'Kanıt/kaynak türü etiketi boş.');
  else evidenceTypes.set(evidenceType.trim(), (evidenceTypes.get(evidenceType.trim()) || 0) + 1);
  let url;
  try { url = new URL(rawUrl); }
  catch { add('ERROR', title || `Kayıt #${index + 1}`, 'Kaynak URL biçimi geçersiz.'); }
  if (url) {
    if (!['https:', 'http:'].includes(url.protocol)) add('ERROR', title, `Desteklenmeyen URL protokolü: ${url.protocol}`);
    else {
      if (url.protocol === 'https:') secureUrls++;
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      domains.set(host, (domains.get(host) || 0) + 1);
    }
  }
  const normalized = String(title || '').toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (normalized) {
    if (normalizedTitles.has(normalized)) add('REVIEW', title, `Başka bir kayıtla normalize başlık eşleşmesi var: ${normalizedTitles.get(normalized)}.`);
    else normalizedTitles.set(normalized, title);
  }
}
const titleSet = new Set(pc.sources.filter(Array.isArray).map(x => x[0]));
const moduleRefs = [];
const modulesBySource = new Map();
for (const condition of pc.conditions || []) {
  for (const ref of condition.source || []) {
    if (!titleSet.has(ref)) add('ERROR', condition.title, `Kaynak katalogda bulunamadı: ${ref}`);
    moduleRefs.push({ module: condition.title, ref });
    if (!modulesBySource.has(ref)) modulesBySource.set(ref, []);
    modulesBySource.get(ref).push(condition.title);
  }
}
const summary = {
  catalogRecords: pc.sources.length,
  recordsWithAnnotation: annotated,
  annotationsAtLeast80Chars: detailedAnnotations,
  httpsLinks: secureUrls,
  distinctDomains: domains.size,
  evidenceTypeLabels: evidenceTypes.size,
  orthopedicModuleReferences: moduleRefs.length,
  errors: issues.filter(x => x.severity === 'ERROR').length,
  editorialReviewFlags: issues.filter(x => x.severity === 'REVIEW').length
};
const lines = [
  'Physio Companion — Kaynak kayıt kalitesi ve izlenebilirlik denetimi (v85)',
  ...Object.entries(summary).map(([k, v]) => `${k}: ${v}`),
  '',
  'Kanıt/kaynak türü dağılımı:',
  ...[...evidenceTypes.entries()].sort((a,b) => b[1]-a[1]).map(([k,v]) => `- ${k}: ${v}`),
  '',
  'Alan adı dağılımı (en sık 20):',
  ...[...domains.entries()].sort((a,b) => b[1]-a[1]).slice(0,20).map(([k,v]) => `- ${k}: ${v}`),
  '',
  'Kontrol bulguları:',
  ...(issues.length ? issues.map(x => `- [${x.severity}] ${x.title}: ${x.reason}`) : ['- Bulgu yok.']),
  '',
  'Sınırlar: Bu betik kayıt şemasını, not uzunluğunu, URL biçimini, başlık tekrarlarını ve modül-katalog referans eşleşmesini denetler. URL erişilebilirliğini, yayının varlığını/güncelliğini, kaynak-iddia uygunluğunu veya klinik önerinin doğruluğunu doğrulamaz. REVIEW kayıtları otomatik hata değildir; insan editoryal incelemesi içindir.'
];
const output = lines.join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'source-quality-v85.txt'), output);
const csvCell = value => `\"${String(value).replace(/\"/g, '\"\"')}\"`;
const csv = ['Kaynak başlığı,Modül sayısı,Modül adları', ...pc.sources.map(record => [record[0], (modulesBySource.get(record[0]) || []).length, (modulesBySource.get(record[0]) || []).join('; ')].map(csvCell).join(','))].join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'source-module-map-v85.csv'), '\uFEFF' + csv);
console.log(lines.slice(0, 8).join('\n'));
if (summary.errors) process.exitCode = 1;
