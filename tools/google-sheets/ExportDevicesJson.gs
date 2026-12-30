/**
 * Container-bound Google Apps Script for the ShoppingThings device catalog.
 * Adds a menu that validates the workbook, then creates or updates one Drive
 * file named devices.json and shows a direct download link.
 */
const SHOPPINGTHINGS_EXPORT = {
  schemaVersion: 3,
  fileName: 'devices.json',
  propertyKey: 'SHOPPINGTHINGS_DEVICES_JSON_FILE_ID',
};
function driverTypeToConnectionType_(driverType, requiresHub) {
  const value = text_(driverType);
  if (!value) return '';
  const known = ['Direct Connected Device', 'Hub Connected Device', 'Cloud Connected Device', 'Mobile Connected Device'];
  const exact = known.find(label => label.toLowerCase() === value.toLowerCase());
  if (exact) return exact;
  if (/cloud/i.test(value)) return 'Cloud Connected Device';
  if (/direct/i.test(value)) return 'Direct Connected Device';
  if (/mobile/i.test(value)) return 'Mobile Connected Device';
  if (/matter/i.test(value)) return requiresHub === false ? 'Direct Connected Device' : 'Hub Connected Device';
  if (/edge|hub/i.test(value)) return 'Hub Connected Device';
  return '';
}

function buildDevicesJson_() {
  const devicesInput = readSheetRows_('Devices', ['id', 'name', 'category', 'icon', 'st_supported_label?']);
  const capabilitiesInput = readSheetRows_('Capabilities', ['deviceId', 'capability']);
  const aliasesInput = readSheetRows_('Aliases', ['deviceId', 'alias']);
  const protocolsInput = readSheetRows_('Protocols', ['protocol']);
  const presetsInput = readSheetRows_('Presets', ['name', 'deviceId', 'device', 'protocol', 'qty']);
  const productsInput = readSheetRows_('Products', [
    'device_id', 'device_type_id?', 'device_type_ids?', 'brand', 'model_name', 'category', 'smartthings_status?',
    'driver_type?', 'connection_type?', 'connection_subtype?', 'requires_hub?', 'clean_things_grade?', 'verified_date?', 'reason_note?', 'reference_url?', 'country?', 'images?',
    'protocols?', 'local_protocols?', 'cloud_protocols?', 'model_code?', 'colors_json?', 'view_count?',
  ]);
  const productProtocolsInput = readSheetRows_('Product Protocols', ['device_id', 'protocol']);
  const hubRequirementsInput = readSheetRows_('Hub Requirements', ['device_id', 'protocol']);
  const productCapabilitiesInput = readSheetRows_('Product Capabilities', ['device_id', 'capability']);
  const reviewsInput = readSheetRows_('Community Reviews', [
    'device_id', 'source', 'title', 'url', 'author?', 'author_type?', 'published_at?', 'published_date?', 'image?', 'comment_count?', 'like_count?', 'view_count?', 'post_prefix?',
  ]);
  const purchaseLinksInput = readSheetRows_('Purchase Links', [
    'device_id', 'store', 'url', 'price_krw', 'in_stock',
  ]);
  const categorySpecsInput = readCategorySpecs_();

  if (!devicesInput.length) throw new Error('Devices 탭에 기기를 하나 이상 입력하세요.');
  if (!protocolsInput.length) throw new Error('Protocols 탭에 프로토콜을 하나 이상 입력하세요.');

  const devices = [];
  const idSet = new Set();
  const nameToId = new Map();
  const capabilitiesById = new Map();
  const aliasesById = new Map();
  for (const row of devicesInput) {
    const id = text_(row.id);
    // 앱 미노출 기기는 name이 의도적으로 비어 있을 수 있다. 공식 영문 라벨 → id 순으로 대체한다.
    const name = text_(row.name) || text_(row.st_supported_label) || id;
    const category = text_(row.category);
    const icon = /^[a-z0-9_]+$/.test(text_(row.icon)) ? text_(row.icon) : 'other';
    if (!/^[a-z0-9_]+$/.test(id)) throw new Error('기기 id는 영문 소문자, 숫자, 밑줄만 사용할 수 있습니다: ' + id);
    if (!name || !category) throw new Error('Devices 탭의 필수값을 확인하세요: ' + id);
    if (idSet.has(id)) throw new Error('중복 기기 id: ' + id);
    const nameKey = key_(name);
    if (nameToId.has(nameKey)) throw new Error('중복 기기 name: ' + name);
    idSet.add(id);
    nameToId.set(nameKey, id);
    capabilitiesById.set(id, []);
    aliasesById.set(id, []);
    devices.push({ id, name, category, icon, capabilities: [], aliases: [] });
  }

  const deviceById = new Map(devices.map(device => [device.id, device]));
  for (const row of capabilitiesInput) {
    const deviceId = text_(row.deviceId);
    const capability = text_(row.capability);
    if (!idSet.has(deviceId)) throw new Error('Capabilities 탭에 없는 deviceId: ' + deviceId);
    if (!capability) throw new Error('Capabilities 탭에 빈 capability가 있습니다.');
    const values = capabilitiesById.get(deviceId);
    if (!values.includes(capability)) values.push(capability);
  }

  const aliasOwner = new Map();
  for (const row of aliasesInput) {
    const deviceId = text_(row.deviceId);
    const alias = text_(row.alias);
    if (!idSet.has(deviceId)) throw new Error('Aliases 탭에 없는 deviceId: ' + deviceId);
    if (!alias) throw new Error('Aliases 탭에 빈 alias가 있습니다.');
    const normalized = key_(alias);
    const canonicalOwner = nameToId.get(normalized);
    if (canonicalOwner && canonicalOwner !== deviceId) {
      throw new Error('별칭이 다른 기기의 정식 name과 충돌합니다: ' + alias);
    }
    const existingOwner = aliasOwner.get(normalized);
    if (existingOwner && existingOwner !== deviceId) {
      throw new Error('같은 별칭이 여러 기기에 연결되어 있습니다: ' + alias);
    }
    aliasOwner.set(normalized, deviceId);
    const values = aliasesById.get(deviceId);
    if (!values.some(value => key_(value) === normalized)) values.push(alias);
  }

  for (const device of devices) {
    device.capabilities = capabilitiesById.get(device.id);
    device.aliases = aliasesById.get(device.id);
  }

  const protocols = [];
  const protocolSet = new Set();
  for (const row of protocolsInput) {
    const protocol = text_(row.protocol);
    if (!protocol) throw new Error('Protocols 탭에 빈 프로토콜이 있습니다.');
    const normalized = key_(protocol);
    if (protocolSet.has(normalized)) throw new Error('중복 프로토콜: ' + protocol);
    protocolSet.add(normalized);
    protocols.push(protocol);
  }

  const presets = presetsInput.map((row, index) => {
    const name = text_(row.name);
    const deviceId = text_(row.deviceId);
    const device = text_(row.device);
    const protocol = text_(row.protocol);
    const qty = Number(row.qty);
    if (!name || !device || !deviceById.has(deviceId)) throw new Error('Presets 탭의 name/device/deviceId를 확인하세요 (행 ' + (index + 2) + ').');
    if (!protocolSet.has(key_(protocol))) throw new Error('허용되지 않은 preset protocol: ' + protocol);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) throw new Error('preset qty는 1–99 정수여야 합니다 (행 ' + (index + 2) + ').');
    const resolvedId = nameToId.get(key_(device)) || aliasOwner.get(key_(device));
    if (resolvedId && resolvedId !== deviceId) throw new Error('preset device label과 deviceId가 일치하지 않습니다: ' + name);
    return { name, deviceId, device, protocol, qty };
  });

  const productById = new Map();
  const products = productsInput.map((row, index) => {
    const device_id = text_(row.device_id);
    const rawTypeIds = text_(row.device_type_ids) || text_(row.device_type_id);
    const device_type_ids = [...new Set(rawTypeIds.split(/[,;|]/).map(text_).filter(Boolean))];
    const brand = text_(row.brand);
    const model_name = text_(row.model_name);
    const inputCategory = text_(row.category);
    const smartthings_status = text_(row.smartthings_status);
    const requires_hub = boolean_(row.requires_hub, 'Products.requires_hub', index + 2);
    const viewCountRaw = text_(row.view_count);
    const view_count = viewCountRaw === '' ? null : Number(viewCountRaw);
    if (view_count !== null && !Number.isFinite(view_count)) throw new Error('Products.view_count는 숫자여야 합니다 (행 ' + (index + 2) + ').');
    // driver_type은 기존 시트 호환용입니다. connection_type이 없으면 값만 변환해 사용하고 JSON에는 내보내지 않습니다.
    const connection_type = text_(row.connection_type) || driverTypeToConnectionType_(text_(row.driver_type), requires_hub);
    const connection_subtype = text_(row.connection_subtype);
    const clean_things_grade = text_(row.clean_things_grade);
    const verified_date = dateText_(row.verified_date);
    const reason_note = text_(row.reason_note);
    const reference_url = text_(row.reference_url);
    const country = text_(row.country);
    const images = [...new Set(text_(row.images).split(/[;|\n]/).map(text_).filter(Boolean))];
    const protocols = splitList_(row.protocols);
    const local_protocols = splitList_(row.local_protocols);
    const cloud_protocols = splitList_(row.cloud_protocols);
    const model_code = text_(row.model_code);
    let colors = [];
    try { colors = row.colors_json ? JSON.parse(text_(row.colors_json)) : []; } catch (error) { throw new Error('colors_json은 유효한 JSON 배열이어야 합니다: ' + device_id); }
    if (!Array.isArray(colors)) throw new Error('colors_json은 JSON 배열이어야 합니다: ' + device_id);

    if (!/^[a-z0-9_]+$/.test(device_id)) throw new Error('Products.device_id는 영문 소문자, 숫자, 밑줄만 사용할 수 있습니다 (행 ' + (index + 2) + ').');
    if (productById.has(device_id)) throw new Error('중복 Products.device_id: ' + device_id);
    for (const deviceTypeId of device_type_ids) if (!idSet.has(deviceTypeId)) throw new Error('Products에 없는 device_type_id: ' + deviceTypeId);
    const typeCategories = device_type_ids.map(deviceTypeId => devices.find(device => device.id === deviceTypeId).category);
    if (inputCategory && typeCategories.length && !typeCategories.includes(inputCategory)) {
      throw new Error('Products.category는 연결한 device_type_ids의 상위 카테고리와 일치해야 합니다 (행 ' + (index + 2) + ').');
    }
    const category = inputCategory || typeCategories[0] || '';
    if (!brand || !model_name || !category) throw new Error('Products의 필수값(브랜드, 모델명, 카테고리 또는 디바이스 타입)을 확인하세요 (행 ' + (index + 2) + ').');
    if (verified_date && !/^\d{4}-\d{2}-\d{2}$/.test(verified_date)) throw new Error('verified_date는 YYYY-MM-DD 형식이어야 합니다: ' + device_id);
    if (reference_url && !/^https?:\/\//i.test(reference_url)) throw new Error('reference_url은 http(s) URL이어야 합니다: ' + device_id);
    if (images.some(image => !image.startsWith('images/'))) throw new Error('Products.images는 images/ 폴더 아래의 상대 경로여야 합니다: ' + device_id);

    const product = {
      device_id,
      ...(device_type_ids.length ? { device_type_ids } : {}),
      brand,
      model_name,
      category,
      ...(country ? { country } : {}),
      ...(images.length ? { images } : {}),
      protocols,
      ...(local_protocols.length ? { local_protocols } : {}),
      ...(cloud_protocols.length ? { cloud_protocols } : {}),
      ...(model_code ? { model_code } : {}),
      ...(colors.length ? { colors } : {}),
      ...(view_count !== null && Number.isFinite(view_count) ? { view_count } : {}),
      smartthings_support: {
        ...(smartthings_status ? { status: smartthings_status } : {}),
        ...(connection_type ? { connection_type } : {}),
        ...(connection_subtype ? { connection_subtype } : {}),
        ...(requires_hub !== null ? { requires_hub } : {}),
        hub_requirements: [],
      },
      ...(clean_things_grade || verified_date || reason_note || reference_url ? { clean_things: {
        ...(clean_things_grade ? { grade: clean_things_grade } : {}),
        ...(verified_date ? { verified_date } : {}),
        ...(reason_note ? { reason_note } : {}),
        ...(reference_url ? { reference_url } : {}),
      } } : {}),
      community_reviews: [],
      capabilities: [],
      purchase_links: [],
      category_specs: {},
    };
    productById.set(device_id, product);
    return product;
  });

  for (const [sheetName, rows, field, target] of [
    ['Product Protocols', productProtocolsInput, 'protocol', 'protocols'],
    ['Hub Requirements', hubRequirementsInput, 'protocol', 'hub_requirements'],
    ['Product Capabilities', productCapabilitiesInput, 'capability', 'capabilities'],
  ]) {
    for (const [index, row] of rows.entries()) {
      const productId = text_(row.device_id);
      const value = text_(row[field]);
      const product = productById.get(productId);
      if (!product) throw new Error(sheetName + '에 없는 device_id: ' + productId);
      if (!value) throw new Error(sheetName + '에 빈 ' + field + '가 있습니다 (행 ' + (index + 2) + ').');
      if (target !== 'capabilities' && !protocolSet.has(key_(value))) throw new Error('Protocols 탭에 등록되지 않은 프로토콜: ' + value);
      const list = target === 'hub_requirements'
        ? product.smartthings_support.hub_requirements
        : (product[target] || (product[target] = []));
      if (!list.some(item => key_(item) === key_(value))) list.push(value);
    }
  }
  for (const product of products) {
    if (product.smartthings_support.requires_hub && !(product.protocols && product.protocols.length)) {
      throw new Error(product.device_id + '은 허브가 필요하지만 Product Protocols가 비어 있습니다.');
    }
    for (const required of product.smartthings_support.hub_requirements) {
      if (!(product.protocols || []).some(protocol => key_(protocol) === key_(required))) {
        throw new Error(product.device_id + '의 허브 요구 프로토콜이 제품 프로토콜에 없습니다: ' + required);
      }
    }
  }

  for (const [index, row] of reviewsInput.entries()) {
    const rawDeviceId = text_(row.device_id);
    if (!rawDeviceId) continue;
    const product = productById.get(rawDeviceId);
    const source = text_(row.source);
    const title = text_(row.title);
    const url = text_(row.url);
    const author = text_(row.author);
    const author_type = text_(row.author_type);
    const published_at = timestampText_(row.published_at);
    const published_date = dateText_(row.published_date);
    const image = text_(row.image);
    const commentCountRaw = text_(row.comment_count);
    const likeCountRaw = text_(row.like_count);
    const viewCountRaw = text_(row.view_count);
    const comment_count = commentCountRaw === '' ? null : Number(commentCountRaw);
    const like_count = likeCountRaw === '' ? null : Number(likeCountRaw);
    const view_count = viewCountRaw === '' ? null : Number(viewCountRaw);
    const post_prefix = text_(row.post_prefix);
    if (!product) throw new Error('Community Reviews에 없는 device_id (행 ' + (index + 2) + ').');
    if (!source || !title || !/^https?:\/\//i.test(url)) throw new Error('Community Reviews 필수값을 확인하세요 (행 ' + (index + 2) + ').');
    if (published_date && !/^\d{4}-\d{2}-\d{2}$/.test(published_date)) throw new Error('published_date는 YYYY-MM-DD 형식이어야 합니다 (행 ' + (index + 2) + ').');
    product.community_reviews.push({
      source, title, url,
      ...(author ? { author } : {}),
      ...(author_type ? { author_type } : {}),
      ...(published_at ? { published_at } : {}),
      ...(published_date ? { published_date } : {}),
      ...(image ? { image } : {}),
      ...(comment_count !== null && Number.isFinite(comment_count) ? { comment_count } : {}),
      ...(like_count !== null && Number.isFinite(like_count) ? { like_count } : {}),
      ...(view_count !== null && Number.isFinite(view_count) ? { view_count } : {}),
      ...(post_prefix ? { post_prefix } : {}),
    });
  }

  for (const [index, row] of purchaseLinksInput.entries()) {
    const product = productById.get(text_(row.device_id));
    const store = text_(row.store);
    const url = text_(row.url);
    const priceText = text_(row.price_krw);
    const price_krw = priceText === '' ? null : Number(priceText);
    const in_stock = boolean_(row.in_stock, 'Purchase Links.in_stock', index + 2);
    if (!product) throw new Error('Purchase Links에 없는 device_id (행 ' + (index + 2) + ').');
    if (!store || !/^https?:\/\//i.test(url) || (price_krw !== null && (!Number.isFinite(price_krw) || price_krw < 0)) || in_stock === null) {
      throw new Error('Purchase Links 필수값, URL, 가격, 재고 여부를 확인하세요 (행 ' + (index + 2) + ').');
    }
    product.purchase_links.push({ store, url, ...(price_krw !== null ? { price_krw } : {}), in_stock });
  }

  if (categorySpecsInput.mode === 'legacy') {
    for (const [index, row] of categorySpecsInput.rows.entries()) {
      const product = productById.get(text_(row.device_id));
      const specKey = text_(row.key);
      if (!product) throw new Error('Category Specs에 없는 device_id (행 ' + (index + 2) + ').');
      if (!specKey || Object.prototype.hasOwnProperty.call(product.category_specs, specKey)) throw new Error('비어 있거나 중복된 category_specs key (행 ' + (index + 2) + ').');
      try {
        product.category_specs[specKey] = JSON.parse(text_(row.value_json));
      } catch (error) {
        throw new Error('Category Specs.value_json이 올바른 JSON이 아닙니다 (행 ' + (index + 2) + ').');
      }
    }
  } else {
    // 신규 구조: 기기 종류별 스펙 필드 정의 탭. 제품별 값은 아직 내보내지 않고 정의만 검증한다.
    const seenSpec = new Set();
    for (const [index, row] of categorySpecsInput.rows.entries()) {
      const deviceType = text_(row.device_type);
      const fieldId = text_(row.field_id);
      if (!idSet.has(deviceType)) throw new Error('Category Specs에 없는 device_type: ' + deviceType + ' (행 ' + (index + 2) + ').');
      if (!fieldId) throw new Error('Category Specs에 빈 field_id가 있습니다 (행 ' + (index + 2) + ').');
      const specKey = deviceType + '::' + fieldId;
      if (seenSpec.has(specKey)) throw new Error('Category Specs 중복 정의: ' + specKey + ' (행 ' + (index + 2) + ').');
      seenSpec.add(specKey);
    }
  }

  const startSheet = SpreadsheetApp.getActive().getSheetByName('Start Here');
  let lastUpdated = '';
  if (startSheet) {
    const startValues = startSheet.getDataRange().getValues();
    const found = startValues.find(r => key_(r[0]) === '마지막 업데이트' || key_(r[0]) === 'last_updated');
    if (found) lastUpdated = dateText_(found[1]);
  }
  if (!lastUpdated) lastUpdated = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');

  return {
    schemaVersion: SHOPPINGTHINGS_EXPORT.schemaVersion,
    last_updated: lastUpdated,
    device_types: devices,
    protocols,
    presets,
    devices: products,
  };
}

function boolean_(value, label, rowNumber) {
  const normalized = key_(value);
  if (normalized === 'true' || normalized === 'yes' || normalized === '예') return true;
  if (normalized === 'false' || normalized === 'no' || normalized === '아니오') return false;
  if (normalized === '') return null;
  throw new Error(label + '는 TRUE 또는 FALSE여야 합니다 (행 ' + rowNumber + ').');
}

function splitList_(value) { return [...new Set(text_(value).split(/[;,|\n]/).map(text_).filter(Boolean))]; }

function timestampText_(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ssXXX");
  const raw = text_(value);
  const match = raw.match(/^(\d{4})[.\/-](\d{2})[.\/-](\d{2})[ T](\d{2}:\d{2}:\d{2})$/);
  if (match) return match[1] + '-' + match[2] + '-' + match[3] + 'T' + match[4] + '+09:00';
  return raw;
}

function dateText_(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return text_(value);
}

function readSheetRows_(sheetName, requiredHeaders) {
  const sheet = SpreadsheetApp.getActive().getSheetByName(sheetName);
  if (!sheet) throw new Error('필요한 탭을 찾지 못했습니다: ' + sheetName);
  const values = sheet.getDataRange().getValues();
  if (!values.length) throw new Error(sheetName + ' 탭에 헤더가 없습니다.');
  const headers = values[0].map(value => text_(value));
  const indexes = {};
  for (const requestedHeader of requiredHeaders) {
    const optional = requestedHeader.endsWith('?');
    const header = optional ? requestedHeader.slice(0, -1) : requestedHeader;
    indexes[header] = headers.indexOf(header);
    if (indexes[header] < 0 && !optional) throw new Error(sheetName + ' 탭에 ' + header + ' 헤더가 없습니다.');
  }
  return values.slice(1)
    .filter(row => row.some(value => text_(value) !== ''))
    .map(row => Object.fromEntries(requiredHeaders.map(requestedHeader => {
      const header = requestedHeader.endsWith('?') ? requestedHeader.slice(0, -1) : requestedHeader;
      return [header, indexes[header] < 0 ? '' : row[indexes[header]]];
    })));
}

function readCategorySpecs_() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Category Specs');
  if (!sheet) throw new Error('필요한 탭을 찾지 못했습니다: Category Specs');
  const values = sheet.getDataRange().getValues();
  if (!values.length) throw new Error('Category Specs 탭에 헤더가 없습니다.');
  const headers = values[0].map(value => text_(value));
  if (headers.includes('device_id')) {
    return { mode: 'legacy', rows: readSheetRows_('Category Specs', ['device_id', 'key', 'value_json']) };
  }
  const required = ['device_type', 'field_id'];
  for (const header of required) {
    if (!headers.includes(header)) throw new Error('Category Specs 탭에 ' + header + ' 헤더가 없습니다.');
  }
  const rows = values.slice(1)
    .filter(row => row.some(value => text_(value) !== ''))
    .map(row => Object.fromEntries(required.map(header => [header, row[headers.indexOf(header)]])));
  return { mode: 'definitions', rows };
}

function text_(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function key_(value) {
  return text_(value).toLowerCase();
}

const SHOPPINGTHINGS_CURRENT_SNAPSHOT = {
  "products": [
    {
      "device_id": "smartthings_hub_v3",
      "device_type_id": "hub",
      "device_type_ids": "hub",
      "brand": "SmartThings",
      "model_name": "SmartThings Hub V3",
      "category": "허브/연결",
      "country": "South Korea",
      "images": "images/devices/smartthings hub v3/SmartThings V3 Korea.png",
      "protocols": "Matter;Thread;Zigbee;Z-Wave;LAN;Wi-Fi",
      "local_protocols": "Zigbee;Z-Wave",
      "cloud_protocols": "Wi-Fi",
      "model_code": "IM6001-V3P01",
      "colors_json": "[{\"name\":\"화이트\",\"hex\":\"#F4F4F2\"}]",
      "smartthings_status": "official_wwst",
      "connection_type": "Direct Connected Device",
      "requires_hub": "FALSE",
      "clean_things_grade": "CleanThings",
      "verified_date": "",
      "reason_note": "",
      "reference_url": ""
    },
    {
      "device_id": "smartthings_station",
      "device_type_id": "hub",
      "device_type_ids": "hub;wireless_charger;remote_button",
      "brand": "SmartThings",
      "model_name": "SmartThings Station",
      "category": "허브/연결",
      "country": "South Korea",
      "images": "images/devices/smartthings station/SmartThings Station_001.avif;images/devices/smartthings station/SmartThings Station_002.webp",
      "protocols": "Matter;Thread;Zigbee;Wi-Fi;Galaxy Find Network",
      "local_protocols": "Zigbee",
      "cloud_protocols": "Wi-Fi",
      "model_code": "EP-P9500",
      "colors_json": "[{\"name\":\"블랙\",\"hex\":\"#292B2E\",\"model_code\":\"EP-P9500TBEGKR\"},{\"name\":\"화이트\",\"hex\":\"#F4F4F2\",\"model_code\":\"EP-P9500TWEGKR\"}]",
      "smartthings_status": "official_wwst",
      "connection_type": "Direct Connected Device",
      "requires_hub": "FALSE",
      "clean_things_grade": "CleanThings",
      "verified_date": "",
      "reason_note": "",
      "reference_url": ""
    },
    {
      "device_id": "samsung_air_monitor_plus",
      "device_type_id": "air_quality_sensor",
      "device_type_ids": "air_quality_sensor",
      "brand": "Samsung",
      "model_name": "삼성 에어모니터 플러스 (온습도,이산화탄소,미세먼지,가스)",
      "category": "센서/보안",
      "country": "South Korea",
      "images": "images/devices/air monitor plus/air monitor plus 001.webp;images/devices/air monitor plus/air monitor plus 002.avif;images/devices/air monitor plus/air monitor plus 003.avif;images/devices/air monitor plus/air monitor plus 004.avif;images/devices/air monitor plus/air monitor plus 005.avif;images/devices/air monitor plus/air monitor plus 006.avif;images/devices/air monitor plus/air monitor plus 007.avif;images/devices/air monitor plus/air monitor plus 008.avif;images/devices/air monitor plus/air monitor plus 009.avif",
      "protocols": "Wi-Fi",
      "local_protocols": "",
      "cloud_protocols": "",
      "model_code": "ACM-B1M1SC",
      "colors_json": "[]",
      "smartthings_status": "",
      "connection_type": "",
      "requires_hub": "FALSE",
      "clean_things_grade": "",
      "verified_date": "",
      "reason_note": "",
      "reference_url": ""
    },
    {
      "device_id": "samsung_galaxy_home_mini",
      "device_type_id": "speaker",
      "device_type_ids": "speaker",
      "brand": "Samsung",
      "model_name": "갤럭시 홈 미니",
      "category": "TV/엔터테인먼트",
      "country": "South Korea",
      "images": "images/devices/galaxy home mini/galaxy home mini.webp",
      "protocols": "Wi-Fi",
      "local_protocols": "",
      "cloud_protocols": "",
      "model_code": "",
      "colors_json": "[]",
      "smartthings_status": "",
      "connection_type": "",
      "requires_hub": "FALSE",
      "clean_things_grade": "",
      "verified_date": "",
      "reason_note": "",
      "reference_url": ""
    }
  ],
  "reviews": [
    {
      "device_id": "samsung_air_monitor_plus",
      "source": "smartthings_gallery",
      "title": "에어모니터 플러스와 에어모니터",
      "url": "https://gall.dcinside.com/mgallery/board/view/?id=smartthings&no=415",
      "author": "싱스",
      "author_type": "general",
      "published_at": "2022-10-26T07:10:21+09:00",
      "published_date": "",
      "image": ""
    },
    {
      "device_id": "samsung_air_monitor_plus",
      "source": "smartthings_gallery",
      "title": "에어모니터 플러스 이쁘다",
      "url": "https://gall.dcinside.com/mgallery/board/view/?id=smartthings&no=2373",
      "author": "ㅇㅇ(121.155)",
      "author_type": "general",
      "published_at": "2023-08-12T00:57:05+09:00",
      "published_date": "",
      "image": ""
    },
    {
      "device_id": "samsung_air_monitor_plus",
      "source": "smartthings_gallery",
      "title": "삼성 에어모니터 플러스 (온습도,이산화탄소,미세먼지,가스)",
      "url": "https://gall.dcinside.com/mgallery/board/view/?id=smartthings&no=2453",
      "author": "두더스마트싱스",
      "author_type": "general",
      "published_at": "2023-08-23T19:44:01+09:00",
      "published_date": "",
      "image": ""
    }
  ]
};

function syncCurrentCatalogSnapshot() {
  setupProductCatalogSheets(true);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const productsSheet = ss.getSheetByName('Products');
  const reviewsSheet = ss.getSheetByName('Community Reviews');
  upsertSnapshotRows_(productsSheet, SHOPPINGTHINGS_CURRENT_SNAPSHOT.products, 'device_id');
  upsertSnapshotRows_(reviewsSheet, SHOPPINGTHINGS_CURRENT_SNAPSHOT.reviews, 'device_id', 'url');
  SpreadsheetApp.getUi().alert('현재 JSON 기준 제품 ' + SHOPPINGTHINGS_CURRENT_SNAPSHOT.products.length + '개와 SmartThings 갤러리 리뷰 ' + SHOPPINGTHINGS_CURRENT_SNAPSHOT.reviews.length + '개를 동기화했습니다.');
}

function upsertSnapshotRows_(sheet, records, keyHeader, secondaryKeyHeader) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(text_);
  const keyIndex = headers.indexOf(keyHeader);
  if (keyIndex < 0) throw new Error(sheet.getName() + ' 탭에 ' + keyHeader + ' 헤더가 없습니다.');
  const secondaryIndex = secondaryKeyHeader ? headers.indexOf(secondaryKeyHeader) : -1;
  const current = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).getValues() : [];
  for (const record of records) {
    let rowIndex = current.findIndex(row => text_(row[keyIndex]) === text_(record[keyHeader]) && (secondaryIndex < 0 || text_(row[secondaryIndex]) === text_(record[secondaryKeyHeader])));
    if (rowIndex < 0) { rowIndex = current.length; current.push(Array(headers.length).fill('')); }
    const row = current[rowIndex];
    for (let column = 0; column < headers.length; column++) { const header = headers[column]; if (Object.prototype.hasOwnProperty.call(record, header)) row[column] = record[header]; }
  }
  if (current.length) sheet.getRange(2, 1, current.length, headers.length).setValues(current);
}
