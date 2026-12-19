/**
 * datas/devices.json 로컬 사전 검증.
 * tools/google-sheets/ExportDevicesJson.gs 의 검증 규칙을 웹 배포 직전에도 재확인한다.
 */
import {
  Report,
  fileExists,
  isDate,
  isHexColor,
  isHttpUrl,
  isId,
  normalizeKey,
  readJson,
  hasFlag,
} from './lib.mjs';

const report = new Report('devices.json 스키마 · 상호참조 검증');
const json = hasFlag('json');

let catalog;
try {
  catalog = readJson('datas/devices.json');
} catch (error) {
  report.error(error.message);
  report.finish({ json });
}

if (!catalog || typeof catalog !== 'object' || Array.isArray(catalog)) {
  report.error('최상위 값은 객체여야 합니다.');
  report.finish({ json });
}

if (catalog.schemaVersion !== 3) {
  report.error(`schemaVersion은 3이어야 합니다. (현재: ${String(catalog.schemaVersion)})`);
  report.note('웹 initializeCatalog()는 schemaVersion 2도 읽을 수 있지만, 현재 파이프라인은 3만 배포합니다.');
}
if (!isDate(catalog.last_updated)) {
  report.error(`last_updated는 YYYY-MM-DD 형식이어야 합니다. (현재: ${String(catalog.last_updated)})`);
} else {
  const ageDays = Math.floor((Date.now() - new Date(`${catalog.last_updated}T00:00:00Z`).getTime()) / 86400000);
  if (ageDays > 90) report.warn(`last_updated가 ${ageDays}일 전입니다. 시트에서 다시 내보내는지 확인하세요.`);
}

const requireArray = (value, label) => {
  if (!Array.isArray(value)) {
    report.error(`${label}은 배열이어야 합니다.`);
    return [];
  }
  return value;
};

const requireObject = (value, label) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    report.error(`${label}은 객체여야 합니다.`);
    return {};
  }
  return value;
};

const uniqueStrings = (values, label, { allowEmpty = true } = {}) =>
  values.map((value, index) => {
    if (typeof value !== 'string' || (!allowEmpty && !value.trim())) {
      report.error(`${label}[${index}]은 빈 문자열이 아닌 문자열이어야 합니다.`);
      return '';
    }
    return value.trim();
  }).filter(Boolean);

// ── device_types ───────────────────────────────────────────────────────────
const deviceTypes = requireArray(catalog.device_types, 'device_types');
const typeById = new Map();
const canonicalOwner = new Map();
const aliasOwner = new Map();

deviceTypes.forEach((type, index) => {
  const label = `device_types[${index}]`;
  const row = requireObject(type, label);
  if (!isId(row.id)) report.error(`${label}.id는 영문 소문자/숫자/밑줄만 가능합니다: ${String(row.id)}`);
  if (!row.name || typeof row.name !== 'string') report.error(`${label}.name이 없습니다.`);
  if (!row.category || typeof row.category !== 'string') report.error(`${label}.category가 없습니다.`);
  if (!isId(row.icon)) report.error(`${label}.icon은 영문 소문자/숫자/밑줄만 가능합니다: ${String(row.icon)}`);

  if (row.id && typeById.has(row.id)) report.error(`중복 device_types.id: ${row.id}`);
  if (row.name && canonicalOwner.has(normalizeKey(row.name))) {
    report.error(`중복 device_types.name: ${row.name}`);
  }
  if (row.id) typeById.set(row.id, row);
  if (row.name) canonicalOwner.set(normalizeKey(row.name), row.id);

  uniqueStrings(requireArray(row.capabilities, `${label}.capabilities`), `${label}.capabilities`);
  const aliases = uniqueStrings(requireArray(row.aliases, `${label}.aliases`), `${label}.aliases`);
  for (const alias of aliases) {
    const key = normalizeKey(alias);
    const canonical = canonicalOwner.get(key);
    if (canonical && canonical !== row.id) report.error(`별칭이 다른 기기의 정식 name과 충돌합니다: ${alias}`);
    const owner = aliasOwner.get(key);
    if (owner && owner !== row.id) report.error(`같은 별칭이 여러 기기에 연결되어 있습니다: ${alias}`);
    aliasOwner.set(key, row.id);
  }
});
if (!deviceTypes.length) report.error('device_types가 비어 있습니다.');

// ── protocols ──────────────────────────────────────────────────────────────
const protocols = requireArray(catalog.protocols, 'protocols');
const protocolSet = new Set();
const siteProtocolSet = new Set();
protocols.forEach((protocol, index) => {
  if (typeof protocol !== 'string' || !protocol.trim()) {
    report.error(`protocols[${index}]은 빈 문자열이 아닌 문자열이어야 합니다.`);
    return;
  }
  const key = normalizeKey(protocol);
  if (protocolSet.has(key)) report.error(`중복 프로토콜: ${protocol}`);
  protocolSet.add(key);
  siteProtocolSet.add(key.replace(/\s+\((?:local|cloud)\)$/, '').trim());
});
if (!protocols.length) report.error('protocols가 비어 있습니다.');

const protocolLabel = (value) => String(value ?? '');

// ── presets ────────────────────────────────────────────────────────────────
const presets = requireArray(catalog.presets, 'presets');
presets.forEach((preset, index) => {
  const label = `presets[${index}]`;
  const row = requireObject(preset, label);
  if (!row.name || typeof row.name !== 'string') report.error(`${label}.name이 없습니다.`);
  if (typeof row.device !== 'string' || !row.device.trim()) report.error(`${label}.device가 없습니다.`);
  if (!typeById.has(row.deviceId)) report.error(`${label}.deviceId가 device_types에 없습니다: ${row.deviceId}`);
  if (!protocolSet.has(normalizeKey(row.protocol))) {
    if (siteProtocolSet.has(normalizeKey(row.protocol))) {
      report.warn(`${label}.protocol '${row.protocol}'은 사이트 정규화 후에는 맞지만 시트에는 없는 표기입니다.`);
    } else {
      report.error(`${label}.protocol이 protocols에 없습니다: ${row.protocol}`);
    }
  }
  if (!Number.isInteger(row.qty) || row.qty < 1 || row.qty > 99) {
    report.error(`${label}.qty는 1~99 정수여야 합니다: ${row.qty}`);
  }
  const resolved = canonicalOwner.get(normalizeKey(row.device)) || aliasOwner.get(normalizeKey(row.device));
  if (resolved && resolved !== row.deviceId) {
    report.error(`${label}의 device 라벨과 deviceId가 일치하지 않습니다: ${row.name}`);
  }
});

// ── devices(제품) ──────────────────────────────────────────────────────────
const products = requireArray(catalog.devices, 'devices');
const productById = new Set();
let imageRefs = 0;

products.forEach((product, index) => {
  const label = `devices[${index}]`;
  const row = requireObject(product, label);

  if (!isId(row.device_id)) report.error(`${label}.device_id 형식 오류: ${String(row.device_id)}`);
  if (productById.has(row.device_id)) report.error(`중복 devices.device_id: ${row.device_id}`);
  productById.add(row.device_id);

  let typeIds = row.device_type_ids;
  if (!Array.isArray(typeIds) && typeof row.device_type_id === 'string') {
    typeIds = [row.device_type_id];
    report.warn(`${label}.device_type_id는 구 형식입니다. device_type_ids 배열을 사용하세요.`);
  }
  typeIds = uniqueStrings(requireArray(typeIds, `${label}.device_type_ids`), `${label}.device_type_ids`, { allowEmpty: false });
  if (!typeIds.length) report.error(`${label}.device_type_ids가 비어 있습니다.`);
  const typeCategories = [];
  for (const typeId of typeIds) {
    const type = typeById.get(typeId);
    if (!type) {
      report.error(`${label}에 없는 device_type_id: ${typeId}`);
      continue;
    }
    typeCategories.push(type.category);
  }
  if (!row.brand || typeof row.brand !== 'string') report.error(`${label}.brand가 없습니다.`);
  if (!row.model_name || typeof row.model_name !== 'string') report.error(`${label}.model_name이 없습니다.`);
  if (!row.category || typeof row.category !== 'string') report.error(`${label}.category가 없습니다.`);
  if (row.category && typeCategories.length && !typeCategories.includes(row.category)) {
    report.error(`${label}.category가 연결된 device_type_ids의 카테고리와 일치하지 않습니다: ${row.category}`);
  }
  if (row.country !== undefined && typeof row.country !== 'string') report.error(`${label}.country는 문자열이어야 합니다.`);

  const images = uniqueStrings(requireArray(row.images ?? [], `${label}.images`), `${label}.images`);
  imageRefs += images.length;
  for (const image of images) {
    if (!image.startsWith('images/')) {
      report.error(`${label}.images는 images/ 상대경로여야 합니다: ${image}`);
      continue;
    }
    if (!image.startsWith('images/devices/')) report.warn(`${label} 이미지가 images/devices/ 규칙을 벗났습니다: ${image}`);
    if (!fileExists(image)) report.error(`${label} 이미지 파일이 없습니다: ${image}`);
  }

  const productProtocols = uniqueStrings(requireArray(row.protocols, `${label}.protocols`), `${label}.protocols`);
  for (const protocol of productProtocols) {
    if (!protocolSet.has(normalizeKey(protocol))) {
      report.error(`${label}.protocols에 등록되지 않은 프로토콜: ${protocol}`);
    }
  }
  for (const field of ['local_protocols', 'cloud_protocols']) {
    const list = uniqueStrings(requireArray(row[field] ?? [], `${label}.${field}`), `${label}.${field}`);
    for (const protocol of list) {
      if (!productProtocols.some((value) => normalizeKey(value) === normalizeKey(protocol))) {
        report.warn(`${label}.${field} '${protocol}'이 protocols에 없습니다.`);
      }
    }
  }
  if (row.model_code !== undefined && typeof row.model_code !== 'string') report.error(`${label}.model_code는 문자열이어야 합니다.`);

  const colors = requireArray(row.colors ?? [], `${label}.colors`);
  colors.forEach((color, colorIndex) => {
    const colorLabel = `${label}.colors[${colorIndex}]`;
    const cell = requireObject(color, colorLabel);
    if (!cell.name || typeof cell.name !== 'string') report.error(`${colorLabel}.name이 없습니다.`);
    if (!isHexColor(cell.hex)) report.error(`${colorLabel}.hex는 #RRGGBB 형식이어야 합니다: ${cell.hex}`);
  });

  const support = requireObject(row.smartthings_support ?? {}, `${label}.smartthings_support`);
  if (support.status !== undefined && typeof support.status !== 'string') report.error(`${label}.smartthings_support.status는 문자열이어야 합니다.`);
  if (support.driver_type !== undefined && typeof support.driver_type !== 'string') report.error(`${label}.smartthings_support.driver_type은 문자열이어야 합니다.`);
  if (support.connection_type !== undefined && typeof support.connection_type !== 'string') report.error(`${label}.smartthings_support.connection_type은 문자열이어야 합니다.`);
  for (const urlKey of ['edge_driver_invite_url', 'edge_driver_docs_url']) {
    if (support[urlKey] !== undefined && !isHttpUrl(support[urlKey])) report.error(`${label}.smartthings_support.${urlKey}는 http(s) URL이어야 합니다.`);
  }
  if (typeof support.requires_hub !== 'boolean') {
    report.error(`${label}.smartthings_support.requires_hub는 boolean이어야 합니다.`);
  }
  const hubRequirements = uniqueStrings(requireArray(support.hub_requirements ?? [], `${label}.hub_requirements`), `${label}.hub_requirements`);
  for (const required of hubRequirements) {
    if (!productProtocols.some((value) => normalizeKey(value) === normalizeKey(required))) {
      report.error(`${label}의 허브 요구 프로토콜이 제품 protocols에 없습니다: ${required}`);
    }
  }
  if (support.requires_hub === true && !productProtocols.length) {
    report.error(`${label}은 허브가 필요한데 protocols가 비어 있습니다.`);
  }

  if (row.clean_things !== undefined) {
    const clean = requireObject(row.clean_things, `${label}.clean_things`);
    if (clean.grade !== undefined && typeof clean.grade !== 'string') report.error(`${label}.clean_things.grade는 문자열이어야 합니다.`);
    if (clean.verified_date !== undefined && !isDate(clean.verified_date)) report.error(`${label}.clean_things.verified_date 형식 오류: ${clean.verified_date}`);
    if (clean.reference_url !== undefined && !isHttpUrl(clean.reference_url)) report.error(`${label}.clean_things.reference_url은 http(s)여야 합니다.`);
  }

  const reviews = requireArray(row.community_reviews ?? [], `${label}.community_reviews`);
  reviews.forEach((review, reviewIndex) => {
    const reviewLabel = `${label}.community_reviews[${reviewIndex}]`;
    const item = requireObject(review, reviewLabel);
    if (!item.source || !item.title || !isHttpUrl(item.url)) {
      report.error(`${reviewLabel}의 source/title/url을 확인하세요.`);
    }
    if (item.published_at !== undefined && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(item.published_at)) {
      report.error(`${reviewLabel}.published_at 형식 오류: ${item.published_at}`);
    }
    if (item.published_date !== undefined && !isDate(item.published_date)) {
      report.error(`${reviewLabel}.published_date 형식 오류: ${item.published_date}`);
    }
    if (item.image && isHttpUrl(item.image)) report.note(`${reviewLabel}.image는 외부 URL입니다(제품 이미지 규칙과 별개).`);
    for (const field of ['comment_count', 'like_count']) {
      if (item[field] !== undefined && !Number.isFinite(item[field])) report.error(`${reviewLabel}.${field}는 숫자여야 합니다.`);
    }
  });

  const capabilities = uniqueStrings(requireArray(row.capabilities ?? [], `${label}.capabilities`), `${label}.capabilities`);
  if (capabilities.length) report.note(`${row.device_id}: 제품 capabilities ${capabilities.length}개 (현재 자동화 점수는 device_types.capabilities 사용)`);

  const links = requireArray(row.purchase_links ?? [], `${label}.purchase_links`);
  links.forEach((link, linkIndex) => {
    const linkLabel = `${label}.purchase_links[${linkIndex}]`;
    const item = requireObject(link, linkLabel);
    if (!item.store || typeof item.store !== 'string') report.error(`${linkLabel}.store가 없습니다.`);
    if (!isHttpUrl(item.url)) report.error(`${linkLabel}.url은 http(s)여야 합니다: ${item.url}`);
    if (item.price_krw !== undefined && (!Number.isFinite(item.price_krw) || item.price_krw < 0)) {
      report.error(`${linkLabel}.price_krw는 0 이상의 숫자여야 합니다.`);
    }
    if (typeof item.in_stock !== 'boolean') report.error(`${linkLabel}.in_stock은 boolean이어야 합니다.`);
  });

  const specs = requireObject(row.category_specs ?? {}, `${label}.category_specs`);
  for (const [key, value] of Object.entries(specs)) {
    if (!key) report.error(`${label}.category_specs에 빈 key가 있습니다.`);
    try {
      JSON.stringify(value);
    } catch {
      report.error(`${label}.category_specs.${key}는 JSON 직렬화할 수 없습니다.`);
    }
  }
});
if (!products.length) report.error('devices(제품)가 비어 있습니다.');

report.note(`schemaVersion ${catalog.schemaVersion} · device_types ${deviceTypes.length} · protocols ${protocols.length} · presets ${presets.length} · products ${products.length} · 이미지 참조 ${imageRefs}`);
report.finish({ json });
