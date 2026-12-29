// datas/specs.json 생성기: 시트 Category Specs(정의)·Protocol Specs(정의)·Product Specs(값)·Product Capabilities를 합쳐 상세페이지용 스펙/역량 사전을 만든다.
// 원본: Google Sheet ShoppingThings_Device_Catalog (아래 gid). 제품 목록·기기종류는 datas/devices.json을 따른다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SHEET_ID = '1kzUnCjIJczeCouLJhWT_uEbBV3ozTCQvcfr7qD04oqM';
const GID = {
  'product-specs': '1381681082',
  'protocol-specs': '354747591',
  'category-specs': '1556551746',
  'product-capabilities': '837108076',
  'st-capabilities': '1645257887',
};

async function fetchCsv(name) {
  const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${GID[name]}`;
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${name} CSV 실패: HTTP ${res.status}`);
  const text = await res.text();
  const rows = [];
  let cur = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ',') { cur.push(field); field = ''; }
    else if (c === '\n') { cur.push(field.replace(/\r$/, '')); rows.push(cur); cur = []; field = ''; }
    else field += c;
  }
  if (field || cur.length) { cur.push(field.replace(/\r$/, '')); rows.push(cur); }
  const head = rows[0].map((s) => s.trim());
  return rows.slice(1)
    .filter((r) => r.some((c) => String(c).trim() !== ''))
    .map((r) => Object.fromEntries(head.map((h, j) => [h, String(r[j] ?? '').trim()])));
}

const devicesData = JSON.parse(readFileSync('datas/devices.json', 'utf8'));
const productById = new Map(devicesData.devices.map((p) => [p.device_id, p]));

const [productSpecs, protocolSpecs, categorySpecs, productCaps, stCaps] = await Promise.all([
  fetchCsv('product-specs'),
  fetchCsv('protocol-specs'),
  fetchCsv('category-specs'),
  fetchCsv('product-capabilities'),
  fetchCsv('st-capabilities'),
]);

// 필드 정의 인덱스: (device_type|protocol, field_id) -> {name_ko, unit}
const catDef = new Map();
for (const r of categorySpecs) catDef.set(r.device_type + '::' + r.field_id, r);
const protoDef = new Map();
for (const r of protocolSpecs) protoDef.set(r.protocol + '::' + r.field_id, r);

function resolveDef(product, fieldId) {
  for (const t of product.device_type_ids || []) {
    const d = catDef.get(t + '::' + fieldId);
    if (d) return d;
  }
  for (const p of ['Common', ...(product.protocols || [])]) {
    const d = protoDef.get(p + '::' + fieldId);
    if (d) return d;
  }
  return null;
}

// capability 한글명 사전: 기존 specs.json 우선, 없으면 ST Capabilities 영문명, 마지막으로 id 자체
const capName = new Map();
if (existsSync('datas/specs.json')) {
  try {
    const old = JSON.parse(readFileSync('datas/specs.json', 'utf8'));
    for (const e of Object.values(old)) for (const c of e.capabilities || []) if (!capName.has(c.id)) capName.set(c.id, c.name);
  } catch { /* 무시 */ }
}
for (const r of stCaps) if (r.capability_id && r.name && !capName.has(r.capability_id)) capName.set(r.capability_id, r.name);

const specsById = new Map();
for (const r of productSpecs) {
  const product = productById.get(r.device_id);
  if (!product || !r.field_id) continue;
  const def = resolveDef(product, r.field_id);
  if (!specsById.has(r.device_id)) specsById.set(r.device_id, []);
  specsById.get(r.device_id).push({
    field_id: r.field_id,
    name_ko: def?.field_name_ko || r.field_id,
    value: r.value,
    unit: def?.unit || '',
    confidence: r.confidence || 'medium',
  });
}

const capsById = new Map();
for (const r of productCaps) {
  if (!productById.has(r.device_id) || !r.capability) continue;
  if (!capsById.has(r.device_id)) capsById.set(r.device_id, new Map());
  const m = capsById.get(r.device_id);
  if (!m.has(r.capability)) {
    m.set(r.capability, {
      id: r.capability,
      name: capName.get(r.capability) || r.capability,
      source: r.source || '',
      confidence: r.confidence || 'medium',
    });
  }
}

const out = {};
for (const id of [...new Set([...specsById.keys(), ...capsById.keys()])].sort()) {
  const specs = (specsById.get(id) || []).sort((a, b) => a.field_id.localeCompare(b.field_id));
  const capabilities = [...(capsById.get(id)?.values() || [])].sort((a, b) => a.id.localeCompare(b.id));
  if (specs.length || capabilities.length) out[id] = { specs, capabilities };
}

writeFileSync('datas/specs.json', JSON.stringify(out, null, 1) + '\n');
console.log(`specs.json: ${Object.keys(out).length}개 제품, 스펙 ${Object.values(out).reduce((n, e) => n + e.specs.length, 0)}건, 역량 ${Object.values(out).reduce((n, e) => n + e.capabilities.length, 0)}건`);
