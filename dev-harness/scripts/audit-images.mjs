/** images/devices 폴더와 devices.json 이미지 참조를 대조한다. */
import path from 'node:path';
import {
  Report,
  fileExists,
  hasFlag,
  readJson,
  walkFiles,
} from './lib.mjs';

const report = new Report('images/devices 이미지 감사');
const json = hasFlag('json');
const allowedExtensions = new Set(['.png', '.webp', '.avif']);
const knownExtensions = new Set([...allowedExtensions, '.jpg', '.jpeg', '.gif', '.svg']);

let catalog;
try {
  catalog = readJson('datas/devices.json');
} catch (error) {
  report.error(error.message);
  report.finish({ json });
}

const products = Array.isArray(catalog.devices) ? catalog.devices : [];
const referenced = new Map();
for (const product of products) {
  const ids = referenced.get('__ids__') || [];
  ids.push(product?.device_id || '(unknown)');
  referenced.set('__ids__', ids);
  for (const image of product?.images ?? []) {
    if (typeof image !== 'string') {
      report.error(`${product?.device_id}: images 항목은 문자열이어야 합니다.`);
      continue;
    }
    const key = path.posix.normalize(image);
    if (!referenced.has(key)) referenced.set(key, []);
    referenced.get(key).push(product?.device_id || '(unknown)');
  }
}
referenced.delete('__ids__');

const refs = [...referenced.keys()];
const lowerRefs = new Map();
const nonTransparentCandidates = [];
for (const ref of refs) {
  const lower = ref.toLowerCase();
  if (lowerRefs.has(lower) && lowerRefs.get(lower) !== ref) {
    report.error(`대소문자만 다른 중복 이미지 경로: ${lowerRefs.get(lower)} / ${ref}`);
  }
  lowerRefs.set(lower, ref);

  if (ref.includes('\\') || ref.includes('..') || ref.includes('//')) {
    report.error(`비정상 이미지 경로: ${ref}`);
  }
  const extension = path.posix.extname(ref).toLowerCase();
  if (!knownExtensions.has(extension)) report.error(`알 수 없는 이미지 확장자: ${ref}`);
  else if (!allowedExtensions.has(extension)) nonTransparentCandidates.push(ref);
  if (!fileExists(ref)) report.error(`참조한 이미지가 없습니다: ${ref} (${referenced.get(ref).join(', ')})`);
}

if (nonTransparentCandidates.length) {
  report.warn(`투명 배경 규칙을 확인해야 하는 이미지 ${nonTransparentCandidates.length}개 (.jpg/.jpeg/.gif)`);
  for (const file of nonTransparentCandidates.slice(0, 5)) report.note(`예시: ${file}`);
  if (nonTransparentCandidates.length > 5) report.note(`… 외 ${nonTransparentCandidates.length - 5}개`);
}

const diskFiles = walkFiles('images/devices')
  .filter((file) => knownExtensions.has(path.posix.extname(file).toLowerCase()));
const lowerDisk = new Map();
for (const file of diskFiles) {
  const lower = file.toLowerCase();
  if (lowerDisk.has(lower) && lowerDisk.get(lower) !== file) {
    report.warn(`대소문자만 다른 중복 파일: ${lowerDisk.get(lower)} / ${file}`);
  }
  lowerDisk.set(lower, file);
}

const referencedSet = new Set(refs.map((ref) => ref.toLowerCase()));
const unreferenced = diskFiles.filter((file) => !referencedSet.has(file.toLowerCase()));
if (unreferenced.length) {
  report.warn(`참조되지 않는 이미지 ${unreferenced.length}개 (의도적 보관분일 수 있음)`);
  for (const file of unreferenced.slice(0, 12)) report.note(`미사용: ${file}`);
  if (unreferenced.length > 12) report.note(`… 외 ${unreferenced.length - 12}개`);
}

const folderCounts = new Map();
for (const ref of refs) {
  const folder = path.posix.dirname(ref);
  folderCounts.set(folder, (folderCounts.get(folder) || 0) + 1);
}
const emptyFolders = [...new Set(diskFiles.map((file) => path.posix.dirname(file)))].filter((folder) => !folderCounts.has(folder));
if (emptyFolders.length) report.warn(`이미지가 참조되지 않는 하위 폴더 ${emptyFolders.length}개`);

const extensions = {};
for (const file of diskFiles) {
  const extension = path.posix.extname(file).toLowerCase() || '(none)';
  extensions[extension] = (extensions[extension] || 0) + 1;
}
report.note(`제품 ${products.length}개 · 이미지 참조 ${refs.length}개 · 디스크 파일 ${diskFiles.length}개 · 사용 폴더 ${folderCounts.size}개`);
report.note(`확장자 분포: ${Object.entries(extensions).map(([key, value]) => `${key} ${value}`).join(', ') || '없음'}`);
report.finish({ json });
