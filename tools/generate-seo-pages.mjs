// 2027-01-01 푸터 연도 2025-2027 (index.html 셸 공유, 프리렌더 동일) 재생성 트리거.
// 2027-01-01 계정 실기기 capability/스펙 채우기: 버튼 스펙 2->17, INSPELNING/KB카드 실측 교체 (프리렌더 재생성 트리거)
// Product heading titles use Samsung Sharp Sans (.font-name in index.html shell).
// 2027-01-01 용어 정정: 삼성 충전 표준/Wi-Fi 표준 (표준/규격 구분, R27) 프리렌더 재생성 트리거.
// 제품별 정적 상세페이지(device/<id>.html)와 sitemap.xml 생성.
// 대표 URL은 device/<id>.html 하나로 통일한다. 내부링크·canonical·og·JSON-LD가 모두 이 URL을 가리키고,
// 주소창을 ?iotdevice= 로 바꾸지 않는다(구 링크는 index.html이 호환 처리).
// 본문은 noscript가 아니라 실제 body에 제품 고유 내용을 정적으로 넣어 크롤러가 JS 없이 읽게 한다.
// JS가 로드되면 상세 렌더링이 이 프리렌더 본문을 같은 화면으로 교체한다.
// 2026-12-31: 프로토콜 카드는 protocol-profiles.json 전체 항목 표시(미공개·일반값 표기)에
// 로고·주파수 스펙트럼·출력/게인/도달거리 바·버전 배지 재디자인을 입혔다(index.html과 동일 코드).
// capability는 실측>fingerprint>WWST>상속 우선순위의 specs.json을 그대로 프리렌더한다.
// specs.json만 바뀐 푸시는 워크플로 트리거에 걸리지 않으므로 이 파일 변경으로 재생성을 트리거한다.
// 2027-01-01: 프로토콜 아이콘 버튼 박스 128x64 통일, 연결 요약 그라데이션 복원(index.html CSS).
// 2027-01-01 디자인 원래 모습 복원 + 폰트 Pretendard 교체 (프리렌더 재생성 트리거)
// 2027-01-01: 제품 스펙 그룹 분할(기본 정보/성능/전원·충전/연결/크기·설치/부가기능 아이콘 토글, index.html과 동일 코드).
// 2026-12-31 Edge fingerprint 전수 매칭 반영: Zigbee manufacturer/model ID 70제품, capability 69제품 wholesale 교체(specs.json 재생성).
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'fs';

const ORIGIN = 'https://shoppingthings.github.io';
const data = JSON.parse(readFileSync('datas/devices.json', 'utf8'));
const shell = readFileSync('index.html', 'utf8');
let specs = {};
try { specs = JSON.parse(readFileSync('datas/specs.json', 'utf8')); } catch { specs = {}; }
let protoProfiles = {};
try { protoProfiles = JSON.parse(readFileSync('datas/protocol-profiles.json', 'utf8')).protocols || {}; } catch { protoProfiles = {}; }

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PROTOCOL_SORT_ORDER = ['Zigbee', 'Z-Wave', 'Wi-Fi', 'Matter', 'Thread', 'Bluetooth', 'LAN', 'Galaxy Find Network', 'HCA', 'IR', 'NFC', 'UWB', 'Aliro'];
const protocolRank = name => { let v = String(name || '').toLowerCase(); if (v.includes('hca') || v.includes('home connectivity')) v = 'hca';
  const i = PROTOCOL_SORT_ORDER.findIndex(l => v === l.toLowerCase() || v.startsWith(l.toLowerCase())); return i < 0 ? PROTOCOL_SORT_ORDER.length : i; };
const sortProtocols = list => [...list].sort((a, b) => protocolRank(a) - protocolRank(b) || String(a).localeCompare(String(b), 'ko'));
const productUrl = id => `${ORIGIN}/device/${id}.html`;
const absImg = path => ORIGIN + '/' + String(path).split('/').map(encodeURIComponent).join('/');
// 카탈로그 최종 갱신일을 lastmod로 쓴다. 전부 오늘 날짜로 찍으면 검색엔진이 무시한다.
const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(data.last_updated || '') ? data.last_updated : null;

const redirectPath = 'device/index.html';
const redirect = existsSync(redirectPath) ? readFileSync(redirectPath, 'utf8') : null;
if (existsSync('device')) rmSync('device', { recursive: true });
mkdirSync('device', { recursive: true });
if (redirect !== null) writeFileSync(redirectPath, redirect);

// 프리렌더에서 제외할 필드: FCC ID만 노출하지 않는다. manufacturer/model ID는 핵심 행으로 기본 노출한다.
const SKIP_SPEC_FIELDS = new Set(['fcc_id']); // FCC ID만 노출 금지, manufacturer/model ID는 기본 노출
const specValue = s => {
  const v = String(s.value ?? '');
  if (/^(true|false)$/i.test(v)) return /^true$/i.test(v) ? '지원' : '미지원';
  return v + (s.unit && s.unit !== '-' && !v.includes(s.unit) ? ' ' + s.unit : '');
};
const row = (k, v) => v ? `<div class="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"><dt class="shrink-0 text-base font-bold text-slate-400">${esc(k)}</dt><dd class="text-base font-semibold text-slate-800 dark:text-slate-100 sm:text-right">${esc(v)}</dd></div>` : '';
const withUnit = (v, unit) => { const t = String(specValue({ value: v, unit: '' })); if (!unit || unit === '-' || t.includes(unit)) return t; if ((unit === 'm' || unit === '개') && !/^[\d.]/.test(t)) return t; return t + ' ' + unit; };


// 프로토콜 로고 자산 (index.html PROTOCOL_ICON_FILES와 동일하게 유지)
const PROTOCOL_ICON_FILES = {
  'wi-fi': 'icon_wifi.svg', 'wifi': 'icon_wifi.svg',
  'z-wave': 'icon_z-wave.svg', 'zwave': 'icon_z-wave.svg',
  'thread': 'icon_thread.svg', 'zigbee': 'icon_zigbee.svg',
  'matter': 'icon_matter.svg', 'bluetooth': 'icon_bluetooth.svg',
  'lan': 'icon_lan.svg', 'hca': 'icon_hca.png',
  'galaxy find network': 'icon_galaxyfindnetwork.svg'
};
function protocolCardIcons(name) {
  const lower = String(name).replace(' (전송계층 미확정)','').trim().toLowerCase();
  const names = lower === 'matter over thread' ? ['Matter', 'Thread']
    : (lower === 'matter over wi-fi' || lower === 'matter over wifi') ? ['Matter', 'Wi-Fi'] : [name];
  return names.map(n => {
    const l = String(n).trim().toLowerCase();
    const key = (l.includes('hca') || l.includes('home connectivity')) ? 'hca' : l;
    const file = PROTOCOL_ICON_FILES[key];
    return file ? { src: 'images/icons/protocols/' + file, alt: n } : null; // base href="../" 기준
  }).filter(Boolean);
}

    // ---- 프로토콜 카드 (index.html JS와 tools/generate-seo-pages.mjs 프리렌더가 동일 코드 사용) ----
    // 로고는 원본 비율 그대로(object-fit:contain, 높이만 고정) 흰 타일 위에 올린다.
    // 버전 필드(protocol_version, *_version)에 값이 있으면 헤더 배지로 올리고 본문 행에서는 뺀다.
    // Matter 단독 표기 금지 (R28): 전송계층으로 확정 분류한다. 시트 Products/Product Protocols가
    // 원본이고 아래 맵은 devices.json 재Export 전까지의 표시 보정이다. 근거 없는 제품은 미확정으로 남긴다.
    const PC_MATTER_TRANSPORT = {
      both: ['smartthings_hub_v3','smartthings_station','thingsone_smart_home_hub_v4','smartthings_dongle','aeotec_smart_home_hub','aqara_hub_m3','google_nest_hub','samsung_soundbar_hw_q990c','smartthings_hub_v4','zemismart_m1_hub','samsung_neo_qled_kq75qnc95afxkr','ikea_dirigera_hub','samsung_soundbar_hw_q990f','samsung_neo_qled_qnf95_2025'],
      wifi: ['aqara_camera_g3','tplink_tapo_l535e','wiz_matter_a19_60w_color','philips_wiz_a60_rgb_matter_8_5w','smartthings_hub_v2','samsung_bespoke_ai_combo_wd90h25ahy','dreame_x50_master','samsung_bespoke_ai_combo_wd80h25bhs'],
      remove: ['nanoleaf_essentials_bulb_3pack','aqara_door_sensor_p2','nanoleaf_essentials_bulb','switchbot_hub2','meross_smart_plug_matter','eve_energy_matter','tplink_tapo_t315'],
    };
    function pcNormalizeMatter(deviceId, names) {
      const out = [];
      for (const n of names) {
        if (n !== 'Matter') { out.push(n); continue; }
        if (PC_MATTER_TRANSPORT.both.includes(deviceId)) out.push('Matter over Wi-Fi', 'Matter over Thread');
        else if (PC_MATTER_TRANSPORT.wifi.includes(deviceId)) out.push('Matter over Wi-Fi');
        else if (PC_MATTER_TRANSPORT.remove.includes(deviceId)) continue;
        else out.push('Matter (전송계층 미확정)');
      }
      return [...new Set(out)];
    }
    const PC_HERO_FIELDS = ['frequency_band', 'tx_power_dbm', 'antenna_gain_dbi', 'typical_range_m', 'ir_range'];
    const pcIsUnknown = v => /^(미공개|정보 없음|unknown|n\/a|-)$/i.test(String(v ?? '').trim());
    const pcIsVersionField = id => id === 'protocol_version' || id === 'wifi_standard' || /_version$/.test(id || '');
    // 프로토콜 스펙표 공통 골격 (2027-01-01 기준, 하네스/시트 R28):
    // 1) 헤더 = 로고 + 이름 + 버전 배지 딱 1곳. 버전은 헤더에만 있고 본문 행(핵심/접기)에
    //    어떤 상태(수집/일반/미공개)로도 다시 나오지 않는다. 수집값 없으면 "버전 미공개" 배지.
    // 2) 히어로 = 주파수/송신출력/안테나게인/도달거리 게이지 (수집값만).
    // 3) 핵심 행(접기 밖) = 아래 PC_CORE_ORDER 순서 고정: 프로토콜 식별자 -> 허브/제어/메시 역할
    //    -> 프로토콜 고유 핵심(multi_admin 등). 데이터의 core 플래그에 의존하지 않는다.
    // 4) 나머지 전부 접기 안, PC_REST_ORDER 티어 순서. 핵심 행이 없어도 접기 규칙은 동일하다
    //    (BLE/LAN/IR 포함 전 프로토콜 동일).
    // 5) 값 표기 통일: 수집값 그대로, 일반값 "(일반)", 없으면 "미공개" 점선 칩, na는 해당 없음 문구.
    const PC_CORE_ORDER = ['manufacturer_name','model_id','manufacturer_id','vendor_id','product_id',
      'product_type_id','company_id','region_frequency','hub_required','control_path','mesh_role',
      'thread_role','border_router','multi_admin','icd_support','onboarding','bridge','controller','antenna_type'];
    const PC_REST_ORDER = ['security','channel','antenna_count','chipset_module','certification',
      'battery_impact','device_type','clusters','command_classes','services','appearance'];
    const pcTier = (order, id) => { const i = order.indexOf(id); return i < 0 ? 99 : i; };
    const pcSplitTop = s => { // 괄호 밖 ';'만 구간 구분자로 본다 (예: "5GHz: 2.2 (U-NII-3 max; U-NII-1 2.0)")
      const out = []; let depth = 0, cur = '';
      for (const ch of String(s)) {
        if (ch === '(') depth++; else if (ch === ')') depth = Math.max(0, depth - 1);
        if (ch === ';' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
      }
      if (cur.trim()) out.push(cur);
      return out.map(x => x.trim()).filter(Boolean);
    };
    // "2.4GHz: 18.00 (max tune-up)" -> {label:'2.4GHz', num:18, note:'max tune-up'}
    const pcParseSegments = value => pcSplitTop(value).map(seg => {
      let label = '', rest = seg;
      const m = seg.match(/^([^:()]{1,24}?)\s*:\s*(.+)$/);
      if (m && /ghz|mhz|band|대역/i.test(m[1])) { label = m[1].trim(); rest = m[2].trim(); }
      const numM = rest.match(/([≤<]?\s*-?\d+(?:\.\d+)?)/);
      const noteM = rest.match(/\(([^)]*)\)/);
      return { label, num: numM ? parseFloat(numM[1].replace(/[≤<\s]/g, '')) : NaN,
               le: /[≤<]/.test(numM ? numM[1] : ''), note: noteM ? noteM[1].trim() : '' };
    }).filter(s => Number.isFinite(s.num));
    const pcPct = (v, min, max) => Math.max(0, Math.min(100, (v - min) / (max - min) * 100));
    const pcFmtNum = v => (Math.round(v * 100) / 100).toString();
    function pcBarHtml(segments, unit, min, max, esc) {
      const zero = min < 0 ? '<span class="pc-bar-zero" style="left:' + pcPct(0, min, max).toFixed(1) + '%"></span>' : '';
      if (segments.length === 1 && !segments[0].label) {
        const s = segments[0];
        return '<div class="pc-bar" role="img" aria-label="' + esc((s.le ? '최대 ' : '') + pcFmtNum(s.num) + ' ' + unit) + '">'
          + '<span class="pc-bar-fill" style="width:' + pcPct(s.num, min, max).toFixed(1) + '%"></span>' + zero + '</div>'
          + (s.note ? '<p class="pc-note">' + esc(s.note) + '</p>' : '');
      }
      return segments.map(s => '<div class="pc-seg"><span class="pc-seg-label">' + esc(s.label || unit) + '</span>'
        + '<span class="pc-bar pc-bar-seg"><span class="pc-bar-fill" style="width:' + pcPct(s.num, min, max).toFixed(1) + '%"></span>' + zero + '</span>'
        + '<span class="pc-seg-value">' + (s.le ? '≤' : '') + pcFmtNum(s.num) + '<small> ' + esc(unit) + '</small></span></div>'
        + (s.note ? '<p class="pc-note pc-note-seg">' + esc(s.note) + '</p>' : '')).join('');
    }
    function pcMetricHtml(label, valueHtml, bodyHtml, scaleHtml, esc) {
      return '<div class="pc-metric"><div class="pc-metric-head"><span class="pc-metric-label">' + esc(label) + '</span>'
        + (valueHtml ? '<span class="pc-metric-value">' + valueHtml + '</span>' : '') + '</div>' + bodyHtml
        + (scaleHtml ? '<div class="pc-scale">' + scaleHtml + '</div>' : '') + '</div>';
    }
    function pcFrequencyHtml(field, esc) {
      const raw = String(field.value ?? '').trim();
      const ranges = [], singles = [];
      // "5180-5240 / 5745-5825 MHz"처럼 MHz가 뒤에만 붙어도 범위로 본다. 채널 "11-26"은 300 미만이라 제외.
      for (const m of raw.matchAll(/(\d+(?:\.\d+)?)\s*[-–~]\s*(\d+(?:\.\d+)?)(\s*MHz)?/gi))
        if (parseFloat(m[1]) >= 300) ranges.push([parseFloat(m[1]), parseFloat(m[2])]);
      const rest = raw.replace(/(\d+(?:\.\d+)?)\s*[-–~]\s*(\d+(?:\.\d+)?)(\s*MHz)?/gi,
        (m, a) => parseFloat(a) >= 300 ? ' ' : m);
      for (const m of rest.matchAll(/(\d+(?:\.\d+)?)\s*MHz/gi)) singles.push(parseFloat(m[1]));
      const ghz = [...new Set([...raw.matchAll(/(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?)\s*)?GHz/gi)]
        .flatMap(m => [m[1], m[2]].filter(Boolean).map(Number)))];
      const chips = [];
      const seen = new Set();
      for (const [a, b] of ranges) { const t = pcFmtNum(a) + '–' + pcFmtNum(b) + ' MHz'; if (!seen.has(t)) { seen.add(t); chips.push(t); } }
      for (const v of singles) { const t = pcFmtNum(v) + ' MHz'; if (!seen.has(t)) { seen.add(t); chips.push(t); } }
      if (!chips.length) for (const g of ghz) chips.push(pcFmtNum(g) + ' GHz');
      // 스펙트럼: 로그 스케일 0.8–7.2GHz. MHz 범위가 없으면 공칭 대역(연한 색)으로만 표시한다.
      const NOMINAL = { '0.9': [902, 928], '2.4': [2400, 2483.5], '5': [5150, 5850], '6': [5925, 7125] };
      let segs = ranges.map(([a, b]) => ({ a, b, nominal: false }))
        .concat(singles.map(v => ({ a: v, b: v, nominal: false })));
      if (!segs.length) segs = ghz.filter(g => NOMINAL[String(g)]).map(g => ({ a: NOMINAL[String(g)][0], b: NOMINAL[String(g)][1], nominal: true }));
      const logPct = mhz => pcPct(Math.log(mhz), Math.log(800), Math.log(7200));
      let spectrum = '';
      if (segs.length) {
        const segHtml = segs.map(s => {
          const left = logPct(s.a), width = Math.max(0, logPct(s.b) - left);
          return '<span class="pc-spec-seg' + (s.nominal ? ' is-nominal' : '') + '" style="left:' + left.toFixed(1) + '%;width:' + width.toFixed(1) + '%"></span>';
        }).join('');
        const ticks = [[900, '0.9'], [2400, '2.4'], [5000, '5 GHz']]
          .map(([v, t]) => '<span style="left:' + logPct(v).toFixed(1) + '%">' + t + '</span>').join('');
        spectrum = '<div class="pc-spec" role="img" aria-label="주파수 대역 ' + esc(chips.join(', ')) + '">' + segHtml + '</div>'
          + '<div class="pc-spec-ticks">' + ticks + '</div>';
      }
      const noteM = raw.match(/\(([^)]*)\)/);
      const note = noteM && chips.length && !/mhz|ghz/i.test(noteM[1]) ? noteM[1].trim() : '';
      const body = chips.length
        ? '<div class="pc-chips">' + chips.map(c => '<span class="pc-chip">' + esc(c) + '</span>').join('') + '</div>' + spectrum
          + (note ? '<p class="pc-note">' + esc(note) + '</p>' : '')
        : '<p class="pc-plain-value">' + esc(raw) + '</p>';
      return pcMetricHtml(field.name_ko || '주파수 대역', '', body, '', esc);
    }
    function pcRangeHtml(field, esc) {
      const raw = String(field.value ?? '').trim();
      const nums = [...raw.matchAll(/(\d+(?:\.\d+)?)\s*(?:[-–~]\s*(\d+(?:\.\d+)?)\s*)?m\b/gi)]
        .flatMap(m => [m[1], m[2]].filter(Boolean).map(Number));
      const bare = nums.length ? nums : (/^\d+(?:\.\d+)?$/.test(raw) ? [parseFloat(raw)] : []);
      if (!bare.length) return pcMetricHtml(field.name_ko || '도달 거리', '', '<p class="pc-plain-value">' + esc(raw) + '</p>', '', esc);
      const max = Math.max(...bare);
      const display = /^\d+(?:\.\d+)?$/.test(raw) ? pcFmtNum(max) + '<small> m</small>' : esc(raw);
      const body = '<div class="pc-bar" role="img" aria-label="도달 거리 ' + esc(raw) + '">'
        + '<span class="pc-bar-fill" style="width:' + pcPct(max, 0, 150).toFixed(1) + '%"></span></div>';
      return pcMetricHtml(field.name_ko || '도달 거리', display, body,
        '<span>0</span><span>50</span><span>100</span><span>150 m</span>', esc);
    }
    function pcVersionBadge(name, fields) {
      // 버전은 헤더 배지 1곳만. 전용 필드(zigbee_version 등)를 공통 protocol_version보다 우선하고,
      // 같은 값 중복은 하나로 합친다. 수집값이 없으면 미공개로 명시한다.
      const cands = fields.filter(f => pcIsVersionField(f.field_id) && f.state === 'collected')
        .sort((a, b) => (a.field_id === 'protocol_version') - (b.field_id === 'protocol_version'));
      const seen = new Set(), parts = [];
      for (const f of cands) {
        let v = String(f.value ?? '').trim().replace(/\s*\([^)]*\)\s*$/, '').trim();
        if (!v || pcIsUnknown(v) || /^(true|false)$/i.test(v)) continue;
        const base = f.field_id === 'ble_version' ? 'BLE' : String(name).split(' over ')[0];
        if (!new RegExp('^' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(v)) v = base + ' ' + v;
        const key = v.toLowerCase().replace(/\s+/g, '');
        if (seen.has(key)) continue;
        seen.add(key); parts.push(v);
        if (f.field_id !== 'protocol_version') break; // 전용 버전 하나면 충분, 공통 필드와 겹치지 않게
      }
      return parts.length ? parts.join(' · ') : '버전 미공개';
    }
    // SmartThings 용어로 표시한다: 코디네이터→허브, 메시 역할은 허브/라우터(중계)/말단 기기.
    // 데이터 원본 표기가 달라도 화면은 허브/라우터(중계)/말단 기기로 통일된다.
    function pcNormalizeTerms(protocolName, field) {
      let v = String(field.value ?? '');
      const isZigbee = /zigbee/i.test(String(protocolName));
      if (field.field_id === 'mesh_role' || field.field_id === 'thread_role') {
        if (/해당없음|전송계층/.test(v)) return v;
        const roles = [];
        if (/코디네이터|coordinator/i.test(v)) roles.push('허브');
        if (/(^|[^더])라우터|(?<!border )router/i.test(v)) roles.push('라우터 (중계)');
        if (/엔드\s?디바이스|end\s?device|말단/i.test(v)) roles.push('말단 기기');
        if (roles.length) {
          const qual = v.match(/\(([^)]*)\)/);
          const keep = qual && !/코디네이터|엔드|중계/.test(qual[1]) ? ' (' + qual[1].trim() + ')' : '';
          return roles.join(' / ') + keep;
        }
      }
      v = v.replace(/코디네이터/g, '허브').replace(/coordinator/gi, '허브');
      v = v.replace(/sleepy end device/gi, '절전 말단 기기')
           .replace(/엔드\s?디바이스/g, '말단 기기').replace(/end device/gi, '말단 기기');
      return v;
    }
    function protocolCardHtml(name, fields, esc, icons, headingLevel, confirmed, target) {
      const list = (Array.isArray(fields) ? fields : [])
        .map(f => ({ ...f, value: pcNormalizeTerms(name, f) }));
      const byId = id => list.find(f => f.field_id === id && f.state === 'collected');
      const version = pcVersionBadge(name, list);
      const logoHtml = icons && icons.length
        ? '<span class="pc-logo' + (icons.length > 1 ? ' is-multi' : '') + '">'
          + icons.map(i => '<img src="' + esc(i.src) + '" alt="' + esc(i.alt) + ' 로고" loading="lazy" onerror="this.remove()">').join('') + '</span>'
        : '';
      const h = headingLevel === 3 ? 'h3' : 'h4';
      const head = '<div class="pc-head">' + logoHtml
        + '<' + h + ' class="pc-name">' + esc(name) + '</' + h + '>'
        + '<span class="pc-ver" title="프로토콜 버전">' + esc(version) + '</span>'
        + (target ? '<span class="pc-count" title="확인된 항목 수">확인 ' + confirmed + '/' + target + '</span>' : '') + '</div>';
      // 핵심 수치 히어로
      const hero = [];
      const freq = byId('frequency_band');
      if (freq && !pcIsUnknown(freq.value)) hero.push(pcFrequencyHtml(freq, esc));
      const tx = byId('tx_power_dbm');
      if (tx && !pcIsUnknown(tx.value)) {
        const segs = pcParseSegments(tx.value);
        if (segs.length) {
          const single = segs.length === 1 && !segs[0].label;
          hero.push(pcMetricHtml(tx.name_ko || '송신 출력',
            single ? (segs[0].le ? '≤' : '') + pcFmtNum(segs[0].num) + '<small> dBm</small>' : '',
            pcBarHtml(segs, 'dBm', -10, 25, esc),
            '<span>-10</span><span>0</span><span>10</span><span>20</span><span>25 dBm</span>', esc));
        }
      }
      const gain = byId('antenna_gain_dbi');
      const antennaType = byId('antenna_type');
      if (gain && !pcIsUnknown(gain.value)) {
        const segs = pcParseSegments(gain.value);
        if (segs.length) {
          const single = segs.length === 1 && !segs[0].label;
          const typeNote = antennaType && !pcIsUnknown(antennaType.value)
            ? '<p class="pc-note">안테나 ' + esc(String(antennaType.value).trim()) + '</p>' : '';
          hero.push(pcMetricHtml(gain.name_ko || '안테나 게인',
            single ? (segs[0].le ? '≤' : '') + pcFmtNum(segs[0].num) + '<small> dBi</small>' : '',
            pcBarHtml(segs, 'dBi', -2, 6, esc) + typeNote,
            '<span>-2</span><span>0</span><span>2</span><span>4</span><span>6 dBi</span>', esc));
        }
      }
      const range = byId('typical_range_m') || byId('ir_range');
      if (range && !pcIsUnknown(range.value)) hero.push(pcRangeHtml(range, esc));
      // 나머지 전체 항목 행: 프로파일 전체를 유지한다(수집값 > 해당 없음 > 일반값 > 미공개).
      // 히어로·버전 배지로 올린 수집값만 행에서 빼고, 핵심 행은 펼치고 나머지는 접는다.
      const heroRendered = new Set();
      if (freq && !pcIsUnknown(freq.value)) heroRendered.add('frequency_band');
      if (tx && !pcIsUnknown(tx.value) && pcParseSegments(tx.value).length) heroRendered.add('tx_power_dbm');
      if (gain && !pcIsUnknown(gain.value) && pcParseSegments(gain.value).length) { heroRendered.add('antenna_gain_dbi'); heroRendered.add('antenna_type'); }
      if (range && !pcIsUnknown(range.value)) heroRendered.add(range.field_id);
      const rowHtml = f => {
        const v = String(f.value ?? '').trim();
        let dd;
        if (f.state === 'unknown' || pcIsUnknown(v)) dd = '<span class="pc-unknown">미공개</span>';
        else if (/^true$/i.test(v)) dd = '<span class="pc-bool is-yes">지원</span>';
        else if (/^false$/i.test(v)) dd = '<span class="pc-bool">미지원</span>';
        else {
          const unit = f.unit && f.unit !== '-' && !v.includes(f.unit)
            && !((f.unit === 'm' || f.unit === '개') && !/^[\d.]/.test(v)) ? ' ' + f.unit : '';
          dd = esc(v + unit + (f.state === 'typical' ? ' (일반)' : ''));
        }
        return '<div class="pc-row"><dt>' + esc(f.name_ko || f.field_id) + '</dt><dd'
          + (f.state === 'na' ? ' class="is-na"' : '') + '>' + dd + '</dd></div>';
      };
      // 버전 행은 상태와 무관하게 본문에서 전부 뺀다 (헤더 배지가 유일한 자리).
      const visible = list.filter(f => !heroRendered.has(f.field_id) && !pcIsVersionField(f.field_id));
      const coreRows = visible.filter(f => PC_CORE_ORDER.includes(f.field_id))
        .sort((a, b) => pcTier(PC_CORE_ORDER, a.field_id) - pcTier(PC_CORE_ORDER, b.field_id));
      const restRows = visible.filter(f => !PC_CORE_ORDER.includes(f.field_id))
        .map((f, i) => [f, i]).sort((a, b) => pcTier(PC_REST_ORDER, a[0].field_id) - pcTier(PC_REST_ORDER, b[0].field_id) || a[1] - b[1])
        .map(x => x[0]);
      let body = '';
      if (hero.length) body += '<div class="pc-hero">' + hero.join('') + '</div>';
      if (coreRows.length) body += '<dl class="pc-rows">' + coreRows.map(rowHtml).join('') + '</dl>';
      if (restRows.length)
        body += '<details class="pc-more"><summary>나머지 ' + restRows.length + '개 항목 펼치기</summary>'
          + '<dl class="pc-rows">' + restRows.map(rowHtml).join('') + '</dl></details>';
      if (!hero.length && !visible.length)
        body = '<div class="pc-empty"><p class="pc-empty-title">상세 정보 미공개</p>'
          + '<p class="pc-empty-sub">공개된 프로토콜 사양이 아직 없어요.</p></div>';
      return '<article class="pc-card">' + head + body + '</article>';
    }
    // 제품 스펙 그룹 분할: 프로토콜 아이콘 토글과 같은 패턴. 그룹 버튼(아이콘+이름+개수)을
    // 누르면 그 그룹만 펼쳐진다(한 번에 하나, 첫 그룹 기본 펼침).
    // 그룹은 시트 Category Specs.group 열이 원본이고 specs.json의 group으로 내려온다.
    // group이 없는 구 데이터는 field_id 규칙으로 분류한다. index.html JS와
    // tools/generate-seo-pages.mjs 프리렌더가 동일 코드를 쓴다.
    const SPEC_GROUPS = [
      { name: '기본 정보', icon: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/>' },
      { name: '성능', icon: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>' },
      { name: '전원·충전', icon: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
      { name: '연결', icon: '<path d="M5 13a10 10 0 0 1 14 0"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><line x1="12" x2="12.01" y1="20" y2="20"/>' },
      { name: '크기·설치', icon: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>' },
      { name: '부가기능', icon: '<path d="M12 3v3m0 12v3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M3 12h3m12 0h3M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/><circle cx="12" cy="12" r="3.2"/>' },
    ];
    function specGroupOf(s) {
      if (s.group && SPEC_GROUPS.some(g => g.name === s.group)) return s.group;
      const f = String(s.field_id || '').toLowerCase();
      if (/battery|charge|charging|power|adapter|cable_included|kinetic|usb_|standby|energy|voltage|current|plug_type|socket|outlet|phases|neutral|emergency_power|backup_power|solar|powertrain|input_port/.test(f)) return '전원·충전';
      if (/connect|hub_builtin|app_|remote|voice|bluetooth|^lte$|gps|uwb|network|binding|multiway|interconnect|linkage|sync|sharing|compatible|host_device|edge_|smartthings|car_to_home|home_to_car|cooktop_link|hood_link|streaming|hdmi|multiroom|stereo|receiver|rf_support|^ir_|code_database|supported|smart_tv|gaming_hub|health_sync|location|lost_mode|left_behind/.test(f)) return '연결';
      if (/size|dimension|depth|width|height|thickness|weight|install|mount|attachment|cutout|door_thickness|pipe|duct|rail|wall_mount|indoor_outdoor|outdoor|form_factor|case_|cuff|bowl_shape|threshold|gap_|strip_length|body_size|body_height|material|panel_material|top_material|nozzle_material|inner_pot|bowl_material/.test(f)) return '크기·설치';
      if (/accuracy|range|capacity|brightness|resolution|refresh|frame|contrast|color_|noise|suction|airflow|cadr|coverage|distance|angle|speed|torque|pressure|flow|temp_|humidity|co2|pm25|measured|measurement|sensing|sensor|detection|sensitivity|rating|grade|certification|validation|warranty|_life|runtime|volume|output|channels|frequency|response|input_lag|throw_ratio|screen|display_size|cooling|heating|dehumidify|humidify|filtration|filter_|spin|drying_time|warmup|cooldown|reading|update_interval|sampling|mard|bia|electrode|segmental|visceral|spo2|heart|hrv|respiratory|skin_temp|health_sensors|_count|max_|min_|levels|zones|zone_|gang|burner|blade|bolt/.test(f)) return '성능';
      if (/^ai_|auto_|_mode|mode$|function|feature|alert|recognition|tracking|care|sleep|pet|steam|steril|hygiene|clean|wash|dry|deodor|fresh|schedule|timer|preset|scene|macro|button|chime|siren|light|led|strobe|custom|label|panel_custom|privacy|security|safety|lock|unlock|fingerprint|temporary|digital_key|mechanical|override|shutter|damper|bypass|anti_|freeze|overheat|overload|tamper|fall|snore|apnea|afib|irregular|morning|pregnancy|away|patrol|obstacle|mapping|navigation|mobility|oscillation|tilt|pan_|keystone|focus|upscaling|dolby|hdr|vrr|backlight|dimming|flicker|entertainment|subscription|rental|consumable|self_|manual/.test(f)) return '부가기능';
      return '기본 정보';
    }
    function specGroupSectionHtml(specs, esc, rowHtml) {
      const byGroup = new Map(SPEC_GROUPS.map(g => [g.name, []]));
      (specs || []).forEach(s => byGroup.get(specGroupOf(s)).push(s));
      const groups = SPEC_GROUPS.filter(g => byGroup.get(g.name).length);
      if (!groups.length) return '';
      if (groups.length === 1) // 그룹이 하나뿐이면 토글 없이 그대로 (무겁지 않음)
        return '<dl class="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">'
          + byGroup.get(groups[0].name).map(rowHtml).join('') + '</dl>';
      const buttons = groups.map((g, i) =>
        '<button type="button" class="sg-toggle" data-sg-toggle="' + i + '" aria-expanded="' + (i === 0) + '" aria-controls="sg-panel-' + i
        + '" title="' + esc(g.name) + '" aria-label="' + esc(g.name) + ' 스펙 펼치기">'
        + '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g.icon + '</svg>'
        + '<span class="sg-toggle-label">' + esc(g.name) + '</span><span class="sg-toggle-count">' + byGroup.get(g.name).length + '</span></button>').join('');
      const panels = groups.map((g, i) =>
        '<div id="sg-panel-' + i + '" data-sg-panel="' + i + '"' + (i === 0 ? '' : ' hidden') + '>'
        + '<dl class="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">'
        + byGroup.get(g.name).map(rowHtml).join('') + '</dl></div>').join('');
      return '<div class="pc-toggle-row" role="group" aria-label="스펙 그룹 선택">' + buttons + '</div>'
        + '<div class="pc-panels">' + panels + '</div>';
    }
    // 프로토콜별 정보: 아이콘만 먼저 보이고, 아이콘을 누르면 그 프로토콜 카드가 펼쳐진다.
    // index.html JS와 tools/generate-seo-pages.mjs 프리렌더가 동일 코드를 쓴다.
    function protocolSectionHtml(cards, esc) {
      if (!cards.length) return '';
      const buttons = cards.map((c, i) => {
        const inner = c.icons && c.icons.length
          ? c.icons.map(ic => '<img src="' + esc(ic.src) + '" alt="" loading="lazy" onerror="this.remove()">').join('')
          : esc(c.name); // 아이콘 자산이 없는 프로토콜(IR)만 이름으로 대체
        return '<button type="button" class="pc-toggle' + (c.icons && c.icons.length > 1 ? ' is-multi' : '')
          + '" data-pc-toggle="' + i + '" aria-expanded="false" aria-controls="pc-panel-' + i
          + '" title="' + esc(c.name) + '" aria-label="' + esc(c.name) + ' 정보 펼치기">' + inner + '</button>';
      }).join('');
      const panels = cards.map((c, i) =>
        '<div id="pc-panel-' + i + '" data-pc-panel="' + i + '" hidden>' + c.html + '</div>').join('');
      return '<div class="pc-toggle-row" role="group" aria-label="프로토콜 선택">' + buttons + '</div>'
        + '<div class="pc-panels">' + panels + '</div>';
    }
function prerender(p) {
  const img = (p.images || [])[0];
  const colors = (p.colors || []).map(c => [c.name, c.model_code].filter(Boolean).join(' ')).filter(Boolean).join(', ');
  const status = p.smartthings_support?.status === 'official_wwst' ? 'Works with SmartThings 공식 지원'
    : p.smartthings_support?.status === 'community_edge_driver' ? '커뮤니티 Edge 드라이버 지원' : '';
  const fields = [
    row('브랜드', p.brand), row('모델명', p.model_name), row('모델코드', p.model_code),
    row('카테고리', p.category), row('지원 프로토콜', sortProtocols(pcNormalizeMatter(p.device_id, p.protocols || [])).join(', ')),
    row('색상', colors), row('SmartThings', status),
    row('연결 방식', p.smartthings_support?.connection_type),
    row('허브 필요', p.smartthings_support ? (p.smartthings_support.requires_hub ? '필요' : '불필요') : ''),
  ].join('');
  const entry = specs[p.device_id] || {};
  const typeById = Object.fromEntries((data.device_types || []).map(t => [t.id, t]));
  const typeList = (p.device_type_ids || []).map(id => typeById[id]).filter(Boolean);
  const typeHtml = typeList.length ? `<div class="detail-type-list">` + typeList.map(t =>
    `<span class="detail-type"><img src="images/icons/deviceprofiles/${esc(t.icon)}.png" alt="" loading="lazy" onerror="this.onerror=null;this.src='images/icons/deviceprofiles/${esc(t.icon)}.webp';this.onerror=()=>this.remove()">${esc(t.name)}</span>`).join('') + `</div>` : '';
  const specRows = specGroupSectionHtml((entry.specs || []).filter(s => !SKIP_SPEC_FIELDS.has(s.field_id)),
    esc, s => row(s.name_ko || s.field_id, specValue(s)));
  const protoData = {}; (entry.protocols || []).forEach(g => { protoData[g.protocol] = g.fields || []; });
  // 프로토콜 카드: protocol-profiles.json 전체 항목을 프로파일 순서로. index.html loadDetailSpecs와 같은 규칙.
  const protoCards = protocolSectionHtml(sortProtocols(pcNormalizeMatter(p.device_id, [...new Set([...(p.protocols || []), ...Object.keys(protoData)])])).map(name => {
    const profile = (protoProfiles[name.replace(' (전송계층 미확정)', '')] || {}).fields || [];
    const collected = {};
    (protoData[name] || []).forEach(f => { const v = String(f.value ?? '').trim(); if (!v) return;
      if (!collected[f.field_id]) collected[f.field_id] = { ...f, values: [v] };
      else if (!collected[f.field_id].values.includes(v)) collected[f.field_id].values.push(v); });
    const fields = profile.map(f => {
      const c = collected[f.field_id];
      if (c) return { field_id: f.field_id, name_ko: f.name_ko, value: c.values.join('; '), unit: f.unit, core: !!f.core, state: 'collected' };
      if (f.na) return { field_id: f.field_id, name_ko: f.name_ko, value: f.na, unit: '', core: !!f.core, state: 'na' };
      if (f.typical) return { field_id: f.field_id, name_ko: f.name_ko, value: f.typical, unit: f.unit, core: !!f.core, state: 'typical' };
      return { field_id: f.field_id, name_ko: f.name_ko, value: '미공개', unit: '', core: !!f.core, state: 'unknown' };
    });
    Object.values(collected).filter(c => !profile.some(f => f.field_id === c.field_id))
      .forEach(c => fields.push({ field_id: c.field_id, name_ko: c.name_ko || c.field_id, value: c.values.join('; '), unit: c.unit, core: true, state: 'collected' }));
    const target = profile.filter(f => !f.na).length;
    const confirmed = profile.filter(f => !f.na && collected[f.field_id]).length;
    return { name, icons: protocolCardIcons(name), html: protocolCardHtml(name, fields, esc, protocolCardIcons(name), 3, confirmed, target) };
  }), esc);
  const chips = (entry.capabilities || []).length
    ? `<div class="flex flex-wrap gap-2">` + (entry.capabilities || []).map(c =>
      `<span class="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 text-base font-bold text-brand">${esc(c.name || c.id)}</span>`).join('') + `</div>` : '';
  const reviews = (p.community_reviews || []).slice(0, 12).map(r =>
    `<li><a class="text-base font-semibold text-slate-700 hover:text-brand-dark dark:text-slate-200" href="${esc(r.url)}">${esc(r.title)}</a></li>`).join('');
  const related = data.devices
    .filter(q => q.device_id !== p.device_id && q.category === p.category &&
      (q.device_type_ids || []).some(t => (p.device_type_ids || []).includes(t)))
    .slice(0, 8)
    .map(q => `<li><a class="text-base font-semibold text-slate-700 hover:text-brand-dark dark:text-slate-200" href="device/${esc(q.device_id)}.html">${esc(q.model_name)}</a></li>`).join('');
  return `<article id="seo-prerender">`
    + `<p class="mb-5"><a href="../?view=catalog" class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-base font-bold text-slate-500 hover:bg-white hover:shadow dark:text-slate-300 dark:hover:bg-slate-800">← 기기 목록</a></p>`
    + `<div class="grid gap-8 lg:grid-cols-2">`
    + `<section class="flex min-w-0 flex-col gap-3" aria-label="제품 이미지"><div class="relative w-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">`
    + (img ? `<img class="aspect-square w-full object-contain" src="${esc(img.split('/').map(encodeURIComponent).join('/'))}" alt="${esc(p.model_name)}">` : '')
    + `</div></section>`
    + `<section class="flex flex-col justify-center"><p class="text-base font-bold text-brand">${esc(p.brand || '')}</p>`
    + `<h1 class="font-name mt-2 text-3xl tracking-[-0.02em] text-slate-900 dark:text-white md:text-4xl">${esc(p.model_name)}</h1>`
    + (p.model_code ? `<p class="mt-4 text-lg font-bold text-slate-500 dark:text-slate-300">${esc(p.model_code)}</p>` : '')
    + `<p class="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">${esc(p.brand || '')} ${esc(p.model_name)}${p.model_code ? ' (' + esc(p.model_code) + ')' : ''}의 SmartThings 호환성, 지원 프로토콜(${sortProtocols(p.protocols || []).map(esc).join(', ')}), 색상·모델코드와 커뮤니티 리뷰를 확인하세요.</p>`
    + `</section></div>`
    + `<section class="mt-10"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">제품 데이터</h2>`
    + `<dl class="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">${fields}</dl></section>`
    + ((specRows || typeHtml) ? `<section class="mt-10"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">제품 스펙</h2>${typeHtml}` + specRows + `</section>` : '')
    + (protoCards ? `<section class="mt-10"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">프로토콜별 정보</h2>${protoCards}</section>` : '')
    + (chips ? `<section class="mt-10"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">SmartThings에서 보이는 기능</h2>${chips}</section>` : '')
    + (reviews ? `<section class="mt-10"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">커뮤니티 리뷰</h2><ul class="space-y-2">${reviews}</ul></section>` : '')
    + (related ? `<nav class="mt-10" aria-label="관련 제품"><h2 class="mb-4 text-xl font-bold text-slate-900 dark:text-white">관련 제품</h2><ul class="space-y-2">${related}</ul></nav>` : '')
    + `</article>`;
}

const urls = [`${ORIGIN}/`];
for (const p of data.devices) {
  const url = productUrl(p.device_id);
  urls.push(url);
  const desc = [p.brand, p.model_name, p.model_code, (p.protocols || []).join('·')].filter(Boolean).join(' ')
    + ' — SmartThings 호환성, 색상·모델코드, 커뮤니티 리뷰를 ShoppingThings에서 확인하세요.';
  const img = (p.images || [])[0] ? absImg(p.images[0]) : `${ORIGIN}/images/icons/general/logo_shoppingthings_512h.png`;
  const ld = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: p.model_name,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    model: p.model_code || undefined, url, description: desc, image: img,
  }).replace(/</g, '\\u003c');
  const seo = `<title>${esc(p.model_name)} | ShoppingThings</title>`
    + `<meta name="description" content="${esc(desc)}">`
    + `<link rel="canonical" href="${url}">`
    + `<meta property="og:site_name" content="ShoppingThings">`
    + `<meta property="og:title" content="${esc(p.model_name)} | ShoppingThings">`
    + `<meta property="og:description" content="${esc(desc)}">`
    + `<meta property="og:type" content="product">`
    + `<meta property="og:url" content="${url}">`
    + `<meta property="og:image" content="${esc(img)}">`
    + `<meta name="twitter:card" content="summary_large_image">`
    + `<meta name="twitter:title" content="${esc(p.model_name)} | ShoppingThings">`
    + `<meta name="twitter:description" content="${esc(desc)}">`
    + `<meta name="twitter:image" content="${esc(img)}">`
    + `<script type="application/ld+json" id="product-jsonld">${ld}</script>`;
  const html = shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta property="og:[^>]*>/g, '')
    .replace(/<meta name="twitter:[^>]*>/g, '')
    // base는 head 맨 앞이어야 상대경로 아이콘·manifest가 루트 기준으로 풀린다.
    .replace(/<head>/, '<head><base href="../">')
    .replace('</head>', seo + '</head>')
    // 정적 본문이 처음부터 상세 화면으로 보이게: 체크리스트 숨기고 상세 뷰에 프리렌더 삽입.
    .replace('<div id="view-checklist" class="w-full', '<div id="view-checklist" class="hidden w-full')
    .replace('<div id="view-product-detail" class="hidden w-full pb-28 md:pb-12 animate-fadeIn"></div>',
      `<div id="view-product-detail" class="w-full pb-28 md:pb-12 animate-fadeIn">${prerender(p)}</div>`);
  if (!html.includes('id="seo-prerender"')) throw new Error(`prerender 삽입 실패: ${p.device_id} (index.html 상세 뷰 마크업 변경 확인)`);
  writeFileSync(`device/${p.device_id}.html`, html);
}

const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(u => `  <url><loc>${u}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')
  + '\n</urlset>\n';
writeFileSync('sitemap.xml', sitemap);
console.log(urls.length, 'urls, lastmod', lastmod);
