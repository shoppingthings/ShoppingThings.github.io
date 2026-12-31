// 제품별 정적 상세페이지(device/<id>.html)와 sitemap.xml 생성.
// 대표 URL은 device/<id>.html 하나로 통일한다. 내부링크·canonical·og·JSON-LD가 모두 이 URL을 가리키고,
// 주소창을 ?iotdevice= 로 바꾸지 않는다(구 링크는 index.html이 호환 처리).
// 본문은 noscript가 아니라 실제 body에 제품 고유 내용을 정적으로 넣어 크롤러가 JS 없이 읽게 한다.
// JS가 로드되면 상세 렌더링이 이 프리렌더 본문을 같은 화면으로 교체한다.
// 2026-12-31: 프로토콜 카드는 protocol-profiles.json 전체 항목 표시(미공개·일반값 표기),
// capability는 실측>fingerprint>WWST>상속 우선순위의 specs.json을 그대로 프리렌더한다.
// specs.json만 바뀐 푸시는 워크플로 트리거에 걸리지 않으므로 이 파일 변경으로 재생성을 트리거한다.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'fs';

const ORIGIN = 'https://shoppingthings.github.io';
const data = JSON.parse(readFileSync('datas/devices.json', 'utf8'));
const shell = readFileSync('index.html', 'utf8');
let specs = {};
try { specs = JSON.parse(readFileSync('datas/specs.json', 'utf8')); } catch { specs = {}; }
let protoProfiles = {};
try { protoProfiles = JSON.parse(readFileSync('datas/protocol-profiles.json', 'utf8')).protocols || {}; } catch { protoProfiles = {}; }

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const productUrl = id => `${ORIGIN}/device/${id}.html`;
const absImg = path => ORIGIN + '/' + String(path).split('/').map(encodeURIComponent).join('/');
// 카탈로그 최종 갱신일을 lastmod로 쓴다. 전부 오늘 날짜로 찍으면 검색엔진이 무시한다.
const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(data.last_updated || '') ? data.last_updated : null;

const redirectPath = 'device/index.html';
const redirect = existsSync(redirectPath) ? readFileSync(redirectPath, 'utf8') : null;
if (existsSync('device')) rmSync('device', { recursive: true });
mkdirSync('device', { recursive: true });
if (redirect !== null) writeFileSync(redirectPath, redirect);

// 프리렌더에서 제외할 필드: FCC ID는 노출하지 않고, manufacturer_name/model_id는
// 프로토콜 식별자 자리에 브랜드·공장명이 섞인 감사 결과가 있어 정정 전까지 정적 본문에 싣지 않는다.
const SKIP_SPEC_FIELDS = new Set(['fcc_id', 'manufacturer_name', 'model_id']);
const specValue = s => {
  const v = String(s.value ?? '');
  if (/^(true|false)$/i.test(v)) return /^true$/i.test(v) ? '지원' : '미지원';
  return v + (s.unit && s.unit !== '-' && !v.includes(s.unit) ? ' ' + s.unit : '');
};
const row = (k, v) => v ? `<div class="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"><dt class="shrink-0 text-sm font-bold text-slate-400">${esc(k)}</dt><dd class="text-sm font-semibold text-slate-800 dark:text-slate-100 sm:text-right">${esc(v)}</dd></div>` : '';
const unknownRow = k => `<div class="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"><dt class="shrink-0 text-sm font-bold text-slate-400">${esc(k)}</dt><dd class="text-sm font-semibold text-slate-400 sm:text-right">미공개</dd></div>`;
const withUnit = (v, unit) => { const t = String(specValue({ value: v, unit: '' })); if (!unit || unit === '-' || t.includes(unit)) return t; if ((unit === 'm' || unit === '개') && !/^[\d.]/.test(t)) return t; return t + ' ' + unit; };

function prerender(p) {
  const img = (p.images || [])[0];
  const colors = (p.colors || []).map(c => [c.name, c.model_code].filter(Boolean).join(' ')).filter(Boolean).join(', ');
  const status = p.smartthings_support?.status === 'official_wwst' ? 'Works with SmartThings 공식 지원'
    : p.smartthings_support?.status === 'community_edge_driver' ? '커뮤니티 Edge 드라이버 지원' : '';
  const fields = [
    row('브랜드', p.brand), row('모델명', p.model_name), row('모델코드', p.model_code),
    row('카테고리', p.category), row('지원 프로토콜', (p.protocols || []).join(', ')),
    row('색상', colors), row('SmartThings', status),
    row('연결 방식', p.smartthings_support?.connection_type),
    row('허브 필요', p.smartthings_support ? (p.smartthings_support.requires_hub ? '필요' : '불필요') : ''),
  ].join('');
  const entry = specs[p.device_id] || {};
  const specRows = (entry.specs || []).filter(s => !SKIP_SPEC_FIELDS.has(s.field_id))
    .map(s => row(s.name_ko || s.field_id, specValue(s))).join('');
  const protoData = {}; (entry.protocols || []).forEach(g => { protoData[g.protocol] = g.fields || []; });
  // 프로토콜 카드: protocol-profiles.json 전체 항목을 프로파일 순서로. index.html loadDetailSpecs와 같은 규칙.
  const protoCards = [...new Set([...(p.protocols || []), ...Object.keys(protoData)])].map(name => {
    const profile = (protoProfiles[name] || {}).fields || [];
    const collected = {};
    (protoData[name] || []).forEach(f => { const v = String(f.value ?? '').trim(); if (!v) return;
      if (!collected[f.field_id]) collected[f.field_id] = { ...f, values: [v] };
      else if (!collected[f.field_id].values.includes(v)) collected[f.field_id].values.push(v); });
    const allRows = profile.map(f => {
      const c = collected[f.field_id];
      if (c) return { core: !!f.core, html: row(f.name_ko, withUnit(c.values.join('; '), f.unit)) };
      if (f.na) return { core: !!f.core, html: row(f.name_ko, f.na) };
      if (f.typical) return { core: !!f.core, html: row(f.name_ko, withUnit(f.typical, f.unit) + ' (일반)') };
      return { core: !!f.core, html: unknownRow(f.name_ko) };
    });
    Object.values(collected).filter(c => !profile.some(f => f.field_id === c.field_id))
      .forEach(c => allRows.push({ core: true, html: row(c.name_ko || c.field_id, withUnit(c.values.join('; '), c.unit)) }));
    const coreRows = allRows.filter(r => r.core), restRows = allRows.filter(r => !r.core);
    const target = profile.filter(f => !f.na).length;
    const confirmed = profile.filter(f => !f.na && collected[f.field_id]).length;
    const body = (coreRows.length ? coreRows : allRows).map(r => r.html).join('')
      + (coreRows.length && restRows.length ? `<details><summary class="cursor-pointer px-5 py-3.5 text-sm font-bold text-brand">나머지 ${restRows.length}개 항목 펼치기</summary><dl class="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">${restRows.map(r => r.html).join('')}</dl></details>` : '');
    return `<article class="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"><h3 class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 text-sm font-black text-brand dark:border-slate-800"><span>${esc(name)}</span><span class="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">확인 ${confirmed}/${target}</span></h3><dl class="divide-y divide-slate-100 dark:divide-slate-800">${body || '<p class="px-5 py-3.5 text-sm font-semibold text-slate-400">상세 정보 미공개</p>'}</dl></article>`;
  }).join('');
  const chips = (entry.capabilities || []).map(c =>
    `<span class="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand">${esc(c.name || c.id)}</span>`).join('');
  const reviews = (p.community_reviews || []).slice(0, 12).map(r =>
    `<li><a class="text-sm font-semibold text-slate-700 hover:text-brand dark:text-slate-200" href="${esc(r.url)}">${esc(r.title)}</a></li>`).join('');
  const related = data.devices
    .filter(q => q.device_id !== p.device_id && q.category === p.category &&
      (q.device_type_ids || []).some(t => (p.device_type_ids || []).includes(t)))
    .slice(0, 8)
    .map(q => `<li><a class="text-sm font-semibold text-slate-700 hover:text-brand dark:text-slate-200" href="device/${esc(q.device_id)}.html">${esc(q.model_name)}</a></li>`).join('');
  return `<article id="seo-prerender">`
    + `<p class="mb-5"><a href="../?view=catalog" class="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-slate-500 hover:bg-white hover:shadow dark:text-slate-300 dark:hover:bg-slate-800">← 기기 목록</a></p>`
    + `<div class="grid gap-8 lg:grid-cols-2">`
    + `<section class="flex min-w-0 flex-col gap-3" aria-label="제품 이미지"><div class="relative w-full overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">`
    + (img ? `<img class="aspect-square w-full object-contain" src="${esc(img.split('/').map(encodeURIComponent).join('/'))}" alt="${esc(p.model_name)}">` : '')
    + `</div></section>`
    + `<section class="flex flex-col justify-center"><p class="text-sm font-bold text-brand">${esc(p.brand || '')}</p>`
    + `<h1 class="mt-2 text-3xl tracking-tight text-slate-900 dark:text-white md:text-4xl">${esc(p.model_name)}</h1>`
    + (p.model_code ? `<p class="mt-4 text-lg font-bold text-slate-500 dark:text-slate-300">${esc(p.model_code)}</p>` : '')
    + `<p class="mt-4 text-sm leading-relaxed text-slate-500 dark:text-slate-400">${esc(p.brand || '')} ${esc(p.model_name)}${p.model_code ? ' (' + esc(p.model_code) + ')' : ''}의 SmartThings 호환성, 지원 프로토콜(${(p.protocols || []).map(esc).join(', ')}), 색상·모델코드와 커뮤니티 리뷰를 확인하세요.</p>`
    + `</section></div>`
    + `<section class="mt-10"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">제품 데이터</h2>`
    + `<dl class="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">${fields}</dl></section>`
    + (specRows ? `<section class="mt-10"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">제품 스펙</h2><dl class="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">${specRows}</dl></section>` : '')
    + (protoCards ? `<section class="mt-10"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">프로토콜별 정보</h2><div class="grid gap-4 md:grid-cols-2">${protoCards}</div></section>` : '')
    + (chips ? `<section class="mt-10"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">SmartThings에서 보이는 기능</h2><div class="flex flex-wrap gap-2">${chips}</div></section>` : '')
    + (reviews ? `<section class="mt-10"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">커뮤니티 리뷰</h2><ul class="space-y-2">${reviews}</ul></section>` : '')
    + (related ? `<nav class="mt-10" aria-label="관련 제품"><h2 class="mb-4 text-xl font-black text-slate-900 dark:text-white">관련 제품</h2><ul class="space-y-2">${related}</ul></nav>` : '')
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
