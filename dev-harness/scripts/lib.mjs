import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));

/** 프로젝트 루트(ShoppingThings/) 절대 경로. 하네스 폴더 위치와 무관하게 계산한다. */
export const PROJECT_ROOT = path.resolve(SCRIPTS_DIR, '..', '..');

export const resolveProject = (...segments) => path.resolve(PROJECT_ROOT, ...segments);

export function readJson(relativePath) {
  const absolute = resolveProject(relativePath);
  if (!fs.existsSync(absolute)) throw new Error(`${relativePath} 파일이 없습니다.`);
  try {
    return JSON.parse(fs.readFileSync(absolute, 'utf8'));
  } catch (error) {
    throw new Error(`${relativePath} JSON 파싱 실패: ${error.message}`);
  }
}

export function fileExists(relativePath) {
  return fs.existsSync(resolveProject(relativePath));
}

export const normalizeKey = (value) => String(value ?? '').trim().toLowerCase();
export const isId = (value) => /^[a-z0-9_]+$/.test(String(value ?? ''));
export const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value ?? ''));
export const isHttpUrl = (value) => /^https?:\/\//i.test(String(value ?? ''));
export const isHexColor = (value) => /^#[0-9a-fA-F]{6}$/.test(String(value ?? ''));

/** 하네스 문서/스크립트가 공통으로 쓰는 검사 결과 수집기. */
export class Report {
  constructor(title) {
    this.title = title;
    this.errors = [];
    this.warnings = [];
    this.notes = [];
  }

  error(message) { this.errors.push(message); return this; }
  warn(message) { this.warnings.push(message); return this; }
  note(message) { this.notes.push(message); return this; }
  get ok() { return this.errors.length === 0; }

  toJson() {
    return {
      title: this.title,
      ok: this.ok,
      errors: this.errors,
      warnings: this.warnings,
      notes: this.notes,
    };
  }

  print({ json = false } = {}) {
    if (json) {
      console.log(JSON.stringify(this.toJson(), null, 2));
      return;
    }
    console.log(`\n=== ${this.title} ===`);
    for (const message of this.notes) console.log(`  · ${message}`);
    for (const message of this.warnings) console.log(`  ⚠ ${message}`);
    for (const message of this.errors) console.log(`  ✗ ${message}`);
    if (this.ok) {
      console.log(`  ✓ 통과 (경고 ${this.warnings.length}건)`);
    } else {
      console.log(`  ✗ 실패 (오류 ${this.errors.length}건, 경고 ${this.warnings.length}건)`);
    }
  }

  /** 오류가 있으면 프로세스를 실패 코드로 종료한다. */
  finish({ json = false } = {}) {
    this.print({ json });
    if (!this.ok) process.exitCode = 1;
    return this.ok;
  }
}

/** 프로젝트 루트 기준 상대 경로 문자열을 정리한다. */
export function toPosix(relativePath) {
  return relativePath.split(path.sep).join('/');
}

/** 지정 디렉터리 아래 파일들을 프로젝트 루트 기준 상대 경로로 재귀 수집한다. */
export function walkFiles(relativeDir) {
  const absolute = resolveProject(relativeDir);
  if (!fs.existsSync(absolute)) return [];
  const found = [];
  const visit = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (['node_modules', '.git'].includes(entry.name)) continue;
      const absoluteChild = path.join(current, entry.name);
      if (entry.isDirectory()) visit(absoluteChild);
      else if (entry.isFile()) found.push(toPosix(path.relative(PROJECT_ROOT, absoluteChild)));
    }
  };
  visit(absolute);
  return found.sort();
}

export function hasFlag(name) {
  return process.argv.includes(`--${name}`);
}
