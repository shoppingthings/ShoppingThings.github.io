/** 배포 전 전체 검사를 한 번에 실행한다. */
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hasFlag } from './lib.mjs';

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const json = hasFlag('json');
const checks = ['validate-catalog.mjs', 'audit-images.mjs', 'static-check.mjs'];
const results = [];

for (const script of checks) {
  const run = spawnSync(process.execPath, [path.join(scriptsDir, script), ...(json ? ['--json'] : [])], {
    encoding: 'utf8',
  });
  if (run.stdout) process.stdout.write(run.stdout);
  if (run.stderr) process.stderr.write(run.stderr);
  let parsed = null;
  if (json) {
    try { parsed = JSON.parse(run.stdout); } catch { /* 파싱 실패는 실패로 처리 */ }
  }
  results.push({
    script,
    ok: run.status === 0 && (!json || parsed?.ok === true),
  });
}

const allOk = results.every((result) => result.ok);
if (json) {
  console.log(JSON.stringify({ ok: allOk, checks: results }, null, 2));
} else {
  console.log(`\n=== doctor 요약: ${allOk ? '통과' : '실패'} ===`);
  for (const result of results) console.log(`  ${result.ok ? '✓' : '✗'} ${result.script}`);
}
if (!allOk) process.exitCode = 1;
