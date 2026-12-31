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

// Product Specs.protocol 열이 있으면 프로토콜별 카드로 묶는다(멀티프로토콜은 카드 여러 개).
// protocol 열이 없는 구 행 중 식별자 필드는 접두사로 프로토콜을 추정한다. fcc_id는 근거용이라 출력하지 않는다.
const FIELD_PROTOCOL = {
  zigbee_manufacturer_name: ['Zigbee', 'manufacturer_name'], zigbee_model_id: ['Zigbee', 'model_id'],
  matter_vendor_id: ['Matter', 'vendor_id'], matter_product_id: ['Matter', 'product_id'],
  matter_bridge: ['Matter', 'bridge'], matter_controller: ['Matter', 'controller'],
  thread_border_router: ['Thread', 'border_router'], bluetooth_company: ['Bluetooth', 'company_id'],
  zwave_manufacturer_id: ['Z-Wave', 'manufacturer_id'],
};
const RETAIL_LABEL = { retail_manufacturer: '판매 제조사', retail_model_code: '판매 모델코드' };
// protocol 표기 정규화: 수집 원본의 라디오/대역 단위 표기(wifi_5ghz 등)를 표준명으로 바꾼다.
// 미등록 protocol·프로파일에 없는 field_id는 조용히 버리지 않고 실패시킨다.
const PROTO_ORDER = ['Zigbee','Z-Wave','Wi-Fi','Matter','Matter over Wi-Fi','Matter over Thread','Thread','Bluetooth','LAN','Galaxy Find Network','HCA','IR']; // Zigbee>Z-Wave>Wi-Fi>Matter>Thread>기타
const CORE_ID_FIELDS = new Set(['manufacturer_name','model_id','manufacturer_id','vendor_id','product_id','product_type_id','company_id']); // ID는 접기 밖 핵심 행
const PROTOCOL_ALIASES = {
  zigbee: ['Zigbee'], thread: ['Thread'], matter: ['Matter'],
  matter_over_thread: ['Matter over Thread'], 'matter over thread': ['Matter over Thread'],
  matter_over_wifi: ['Matter over Wi-Fi'], matter_over_wi_fi: ['Matter over Wi-Fi'], 'matter over wi-fi': ['Matter over Wi-Fi'],
  wifi: ['Wi-Fi'], 'wi-fi': ['Wi-Fi'], wifi_2_4ghz: ['Wi-Fi', '2.4GHz'], wifi_5ghz: ['Wi-Fi', '5GHz'],
  'wifi 2.4ghz': ['Wi-Fi', '2.4GHz'], 'wifi 5ghz': ['Wi-Fi', '5GHz'],
  bluetooth: ['Bluetooth'], bluetooth_le: ['Bluetooth'], ble: ['Bluetooth'],
  'z-wave': ['Z-Wave'], z_wave: ['Z-Wave'], zwave: ['Z-Wave'],
  lan: ['LAN'], ethernet: ['LAN'], ir: ['IR'], infrared: ['IR'],
  galaxy_find_network: ['Galaxy Find Network'], 'galaxy find network': ['Galaxy Find Network'], hca: ['HCA'],
};
function normalizeProtocol(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (PROTO_ORDER.includes(raw.trim())) return [raw.trim(), ''];
  return PROTOCOL_ALIASES[key] ? [PROTOCOL_ALIASES[key][0], PROTOCOL_ALIASES[key][1] || ''] : null;
}
// 프로파일 순서(시트 Protocol Specs 행 순서)대로 정렬하기 위한 인덱스
const protoFieldOrder = new Map();
for (const r of protocolSpecs) {
  if (!protoFieldOrder.has(r.protocol)) protoFieldOrder.set(r.protocol, new Map());
  const m = protoFieldOrder.get(r.protocol);
  if (!m.has(r.field_id)) m.set(r.field_id, m.size);
}
const SPEC_GROUP_ORDER = ['기본 정보', '성능', '전원·충전', '연결', '크기·설치', '부가기능'];
const catFieldOrder = new Map(categorySpecs.map((r, i) => [r.device_type + '::' + r.field_id, i]));
const specsById = new Map(); const protoById = new Map(); const protoErrors = [];
for (const r of productSpecs) {
  const product = productById.get(r.device_id);
  if (!product || !r.field_id || r.field_id === 'fcc_id') continue;
  let protocol = (r.protocol || '').trim(); let fieldId = r.field_id; let band = '';
  if (!protocol && FIELD_PROTOCOL[fieldId]) [protocol, fieldId] = FIELD_PROTOCOL[fieldId];
  if (protocol) {
    const norm = normalizeProtocol(protocol);
    if (!norm) { protoErrors.push(`미등록 protocol "${protocol}" (${r.device_id}/${fieldId})`); continue; }
    [protocol, band] = norm;
    if (!protoDef.has(protocol + '::' + fieldId)) {
      protoErrors.push(`프로파일에 없는 field_id "${fieldId}" (${r.device_id}/${protocol})`); continue;
    }
  }
  const def = protocol ? protoDef.get(protocol + '::' + fieldId) : resolveDef(product, fieldId);
  const value = band && !String(r.value).startsWith(band) ? `${band}: ${r.value}` : r.value;
  const item = { field_id: fieldId, name_ko: RETAIL_LABEL[fieldId] || def?.field_name_ko || fieldId,
    value, unit: def?.unit || '', confidence: r.confidence || 'medium',
    // 제품 스펙 그룹(시트 Category Specs.group 열이 원본). 프로토콜 행은 카드가 따로라 제외.
    ...(protocol ? {} : { group: def?.group || '기본 정보' }) };
  if (protocol) {
    if (!protoById.has(r.device_id)) protoById.set(r.device_id, new Map());
    const m = protoById.get(r.device_id);
    if (!m.has(protocol)) m.set(protocol, new Map());
    const fm = m.get(protocol);
    // 같은 (기기, protocol, field_id) 중복은 대역 접두를 유지하며 합친다(동일 값은 중복 제거).
    if (!fm.has(fieldId)) fm.set(fieldId, item);
    else if (!fm.get(fieldId).value.split('; ').includes(value)) fm.get(fieldId).value += '; ' + value;
  } else {
    if (!specsById.has(r.device_id)) specsById.set(r.device_id, []);
    specsById.get(r.device_id).push(item);
  }
}
if (protoErrors.length) {
  console.error('protocol 정규화/프로파일 검증 실패:\n' + [...new Set(protoErrors)].join('\n'));
  process.exit(1);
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
for (const id of [...new Set([...specsById.keys(), ...protoById.keys(), ...capsById.keys()])].sort()) {
  const specs = (specsById.get(id) || []).sort((a, b) =>
    SPEC_GROUP_ORDER.indexOf(a.group) - SPEC_GROUP_ORDER.indexOf(b.group)
    || a.field_id.localeCompare(b.field_id));
  const pm = protoById.get(id) || new Map();
  const protocols = PROTO_ORDER.filter((p) => pm.has(p)).map((p) => ({
    protocol: p,
    fields: [...pm.get(p).values()].sort((a, b) =>
      (protoFieldOrder.get(p)?.get(a.field_id) ?? 999) - (protoFieldOrder.get(p)?.get(b.field_id) ?? 999)),
  }));
  const capabilities = [...(capsById.get(id)?.values() || [])].sort((a, b) => a.id.localeCompare(b.id));
  if (specs.length || protocols.length || capabilities.length) out[id] = { specs, protocols, capabilities };
}

writeFileSync('datas/specs.json', JSON.stringify(out, null, 1) + '\n');

// datas/protocol-profiles.json: 시트 Protocol Specs 정의(순서 포함)에
// 기존 파일의 typical(일반값)/core(핵심 행)/na(해당 없음) 표시를 보존해 다시 쓴다.
let prevProfiles = {};
try { prevProfiles = JSON.parse(readFileSync('datas/protocol-profiles.json', 'utf8')).protocols || {}; } catch { /* 없음 */ }
const profiles = {};
for (const name of PROTO_ORDER) {
  const prev = new Map(((prevProfiles[name] || {}).fields || []).map((f) => [f.field_id, f]));
  profiles[name] = { fields: protocolSpecs.filter((r) => r.protocol === name).map((r) => ({
    field_id: r.field_id, name_ko: r.field_name_ko, unit: r.unit, value_type: r.value_type,
    core: CORE_ID_FIELDS.has(r.field_id) || !!prev.get(r.field_id)?.core,
    typical: r.typical_value || prev.get(r.field_id)?.typical || '',
    na: prev.get(r.field_id)?.na || '',
  })) };
}
writeFileSync('datas/protocol-profiles.json', JSON.stringify({
  version: 1,
  source: 'Protocol Specs 시트 정의 + typical 일반값/core/na 표시',
  note: 'typical은 프로토콜 일반값이며 제품 실측이 아니다. na는 해당 없음/전송계층 참조.',
  protocols: profiles,
}, null, 1) + '\n');
console.log(`specs.json: ${Object.keys(out).length}개 제품, 스펙 ${Object.values(out).reduce((n, e) => n + e.specs.length, 0)}건, 역량 ${Object.values(out).reduce((n, e) => n + e.capabilities.length, 0)}건`);
