/** 로컬 작업본(I: 드라이브)을 GitHub 배포본으로 동기화 전 비교한다. 기본값은 dry-run(아무것도 쓰지 않음). */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { PROJECT_ROOT } from './lib.mjs';

const DEFAULT_TARGET = 'C:\\Users\\samsung\\Documents\\github\\ShoppingThings.github.io';
const targetArg = process.argv.find((arg) => arg.startsWith('--target='));
const TARGET_ROOT = path.resolve(targetArg ? targetArg.slice('--target='.length) : DEFAULT_TARGET);
const APPLY = process.argv.includes('--apply');

// 로컬에만 두는 파일: 배포본에 복사하지 않는다 (스냅샷·로컬 QA 로그·에디터 설정).
const EXCLUDED = new Set([
  '.phcode.json',
  'index_1.html',
  'index 261206.html',
  'dev-harness/docs/qa-log.tsv',
  'dev-harness/docs/review-match-audit.tsv',
]);
const EXCLUDED_DIRS = new Set(['.git', '.cursor', 'node_modules']);

const toPosix = (p) => p.split(path.sep).join('/');

function scanFiles(root) {
  const files = new Map();
  const warnings = [];
  const visit = (current) => {
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      warnings.push(`읽을 수 없어 건너뜀: ${toPosix(path.relative(root, current))}`);
      return;
    }
    for (const entry of entries) {
      if (entry.isDirectory() && EXCLUDED_DIRS.has(entry.name)) continue;
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else if (entry.isFile()) files.set(toPosix(path.relative(root, absolute)), absolute);
    }
  };
  visit(root);
  return { files, warnings };
}

function digest(absolute) {
  return crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex');
}

function findGit() {
  const candidates = [];
  if (process.env.GIT) candidates.push(process.env.GIT);
  candidates.push('git');
  const desktop = path.join(process.env.LOCALAPPDATA || '', 'GitHubDesktop');
  if (fs.existsSync(desktop)) {
    for (const app of fs.readdirSync(desktop).sort().reverse()) {
      candidates.push(path.join(desktop, app, 'resources', 'app', 'git', 'cmd', 'git.exe'));
    }
  }
  for (const candidate of candidates) {
    const result = spawnSync(candidate, ['--version'], { encoding: 'utf8' });
    if (result.status === 0) return candidate;
  }
  return null;
}

function assertTarget() {
  if (!fs.existsSync(path.join(TARGET_ROOT, '.git'))) {
    throw new Error(`배포본에 .git이 없습니다: ${TARGET_ROOT}`);
  }
  const config = fs.readFileSync(path.join(TARGET_ROOT, '.git', 'config'), 'utf8');
  if (!config.includes('ShoppingThings.github.io')) {
    throw new Error('배포본의 .git/config에 ShoppingThings.github.io 원격이 없어 중단합니다.');
  }
  if (path.resolve(TARGET_ROOT) === path.resolve(PROJECT_ROOT)) {
    throw new Error('배포본 경로가 작업본과 같습니다.');
  }
}

function protocolWarnings() {
  const warnings = [];
  const read = (root) => {
    const file = path.join(root, 'datas', 'devices.json');
    return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  };
  const local = read(PROJECT_ROOT);
  const remote = read(TARGET_ROOT);
  if (local && remote) {
    const removed = (remote.protocols || []).filter((p) => !(local.protocols || []).includes(p));
    for (const protocol of removed) {
      warnings.push(`datas/devices.json protocols에서 제거됨: ${protocol} — 의도한 변경인지 푸시 전 확인하세요.`);
    }
  }
  return warnings;
}

assertTarget();
const localScan = scanFiles(PROJECT_ROOT);
const remoteScan = scanFiles(TARGET_ROOT);
const localFiles = new Map([...localScan.files].filter(([rel]) => !EXCLUDED.has(rel)));
const remoteFiles = remoteScan.files;

const added = [];
const changed = [];
const repoOnly = [];
for (const [rel, absolute] of localFiles) {
  const remoteAbsolute = remoteFiles.get(rel);
  if (!remoteAbsolute) added.push(rel);
  else if (digest(absolute) !== digest(remoteAbsolute)) changed.push(rel);
}
for (const rel of remoteFiles.keys()) {
  if (!localFiles.has(rel) && !EXCLUDED.has(rel)) repoOnly.push(rel);
}
added.sort();
changed.sort();
repoOnly.sort();

console.log(`\n=== GitHub 배포본 동기화 ${APPLY ? '(--apply: 복사 실행)' : '(dry-run: 복사하지 않음)'} ===`);
console.log(`작업본:   ${PROJECT_ROOT}`);
console.log(`배포본:   ${TARGET_ROOT}`);
console.log(`신규 ${added.length}건 · 변경 ${changed.length}건 · 배포본에만 있음 ${repoOnly.length}건 (자동 삭제하지 않음)`);
for (const rel of added) console.log(`  + 신규   ${rel}`);
for (const rel of changed) console.log(`  ± 변경   ${rel}`);
for (const rel of repoOnly) console.log(`  ! 배포본에만 있음(삭제 안 함): ${rel}`);
for (const warning of [...localScan.warnings, ...remoteScan.warnings, ...protocolWarnings()]) {
  console.log(`  ⚠ ${warning}`);
}

if (!APPLY) {
  console.log('\n실제 복사하려면: npm run sync:github -- --apply');
  console.log('커밋/푸시는 이 스크립트가 하지 않습니다. 복사 후 GitHub Desktop에서 변경을 확인하고 커밋·푸시하세요.');
  process.exit(0);
}

const git = findGit();
if (git) {
  const status = spawnSync(git, ['-C', TARGET_ROOT, 'status', '--porcelain'], { encoding: 'utf8' });
  if (status.stdout && status.stdout.trim()) {
    throw new Error('배포본에 커밋되지 않은 변경이 있어 중단합니다. GitHub Desktop에서 먼저 처리하세요.');
  }
}

for (const rel of [...added, ...changed]) {
  const destination = path.join(TARGET_ROOT, ...rel.split('/'));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(localFiles.get(rel), destination);
}

console.log(`\n복사 완료: 신규 ${added.length}건 · 변경 ${changed.length}건`);
console.log('다음 단계(사용자 직접): GitHub Desktop에서 변경 확인 → 커밋 → 푸시 → https://shoppingthings.github.io/ 확인');
