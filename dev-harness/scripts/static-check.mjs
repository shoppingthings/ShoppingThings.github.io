/** 정적 사이트 구조·로컬 참조·PWA 필수 파일을 검사한다. */
import fs from 'node:fs';
import vm from 'node:vm';
import {
  Report,
  fileExists,
  hasFlag,
  readJson,
  resolveProject,
} from './lib.mjs';

const report = new Report('정적 사이트 구조 검사');
const json = hasFlag('json');

const requiredFiles = [
  'index.html',
  'device.html',
  'device/index.html',
  'datas/devices.json',
  'datas/app-store.json',
  'manifest.json',
  'service-worker.js',
  'robots.txt',
  'sitemap.xml',
  'js/export-service.js',
  'js/tutorial-controller.js',
  'one-ui-components.md',
];
const requiredDirs = [
  'datas',
  'fonts',
  'images/devices',
  'images/icons/general',
  'images/icons/deviceprofiles',
  'images/icons/store',
  'js',
];
for (const file of requiredFiles) {
  if (!fileExists(file)) report.error(`필수 파일이 없습니다: ${file}`);
}
for (const dir of requiredDirs) {
  if (!fs.existsSync(resolveProject(dir))) report.error(`필수 폴더가 없습니다: ${dir}`);
}

// 루트 CLAUDE.md / 컴포넌트 문서가 가리키는 디자인 시스템 문서 확인
if (!fileExists('one-ui-design-system.md')) {
  report.warn('one-ui-design-system.md가 없습니다. one-ui-components.md의 --oui-* 토큰 참조가 끊겨 있습니다.');
}

const readText = (relativePath) => fs.readFileSync(resolveProject(relativePath), 'utf8');

if (fileExists('index.html')) {
  const html = readText('index.html');
  for (const needle of [
    "fetch('datas/devices.json'",
    "fetch('datas/app-store.json'",
    'function initializeCatalog',
    'schemaVersion === 3',
    'shoppingthings:rooms:v10',
    "get('iotdevice')",
  ]) {
    if (!html.includes(needle)) report.error(`index.html에서 누락된 핵심 코드: ${needle}`);
  }
  for (const view of ['view-checklist', 'view-catalog', 'view-help', 'view-product-detail']) {
    if (!html.includes(`id="${view}"`)) report.error(`index.html에 뷰가 없습니다: #${view}`);
  }

  // 정적 로컬 참조(src/href/url) 파일 존재 확인
  const refs = new Set();
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) refs.add(match[1]);
  for (const match of html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) refs.add(match[1]);
  for (const raw of refs) {
    if (!raw || raw.startsWith('#') || raw.startsWith('?') || raw.startsWith('data:')) continue;
    if (/^(?:https?:|mailto:|tel:|javascript:)/i.test(raw)) continue;
    if (raw.includes('${') || raw.includes('+') || raw.includes("'") || raw.includes('`')) continue; // 인라인 JS 문자열 연결은 제외
    const clean = decodeURIComponent(raw.split(/[?#]/)[0]);
    if (!fileExists(clean)) report.error(`index.html 로컬 참조가 없습니다: ${clean}`);
  }
}

for (const [file, needle] of [
  ['device.html', "get('iotdevice')"],
  ['device/index.html', "set('iotdevice',id)"],
]) {
  if (fileExists(file) && !readText(file).includes(needle)) {
    report.error(`${file} 리다이렉트가 iotdevice 파라미터를 전달하지 않습니다.`);
  }
}

for (const file of ['service-worker.js', 'js/export-service.js', 'js/tutorial-controller.js']) {
  if (!fileExists(file)) continue;
  try {
    new vm.Script(readText(file), { filename: file });
  } catch (error) {
    report.error(`${file} 문법 오류: ${error.message}`);
  }
}

if (fileExists('manifest.json')) {
  try {
    const manifest = JSON.parse(readText('manifest.json'));
    if (!manifest.name || !manifest.start_url || !Array.isArray(manifest.icons) || !manifest.icons.length) {
      report.error('manifest.json에 name/start_url/icons가 필요합니다.');
    }
    for (const icon of manifest.icons ?? []) {
      if (icon.src && !fileExists(icon.src)) report.error(`manifest 아이콘이 없습니다: ${icon.src}`);
    }
  } catch (error) {
    report.error(`manifest.json 파싱 실패: ${error.message}`);
  }
}

if (fileExists('sitemap.xml')) {
  const sitemap = readText('sitemap.xml');
  if (!sitemap.includes('shoppingthings.github.io')) report.error('sitemap.xml에 배포 도메인이 없습니다.');
}

try {
  const apps = readJson('datas/app-store.json');
  if (!Array.isArray(apps)) report.error('datas/app-store.json은 배열이어야 합니다.');
  else {
    apps.forEach((app, index) => {
      const label = `datas/app-store.json[${index}]`;
      if (!app.name || !Array.isArray(app.tags) || !/^https?:\/\//i.test(app.url) || !app.logo) {
        report.error(`${label}의 name/tags/url/logo를 확인하세요.`);
      }
      if (app.logo && !fileExists(`images/icons/store/${app.logo}`)) {
        report.error(`${label} 로고가 없습니다: images/icons/store/${app.logo}`);
      }
    });
    report.note(`앱 스토어 링크 ${apps.length}개`);
  }
} catch (error) {
  report.error(error.message);
}

report.finish({ json });
