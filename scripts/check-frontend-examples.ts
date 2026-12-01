import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JAVASCRIPT_INTERVIEW_QUESTIONS } from '../src/data/interview/javascript';
import { TYPESCRIPT_INTERVIEW_QUESTIONS } from '../src/data/interview/typescript';

const compiler = fileURLToPath(new URL('./bin/tsc', import.meta.resolve('typescript/package.json')));
const directory = mkdtempSync(join(tmpdir(), 'stackatlas-frontend-'));

try {
  const typeScriptFiles: string[] = [];
  const runtimeFiles: string[] = [];

  for (const { id, codeSnippet } of [...JAVASCRIPT_INTERVIEW_QUESTIONS, ...TYPESCRIPT_INTERVIEW_QUESTIONS]) {
    if (!codeSnippet) continue;
    assert.match(id, /^[a-z0-9-]+$/);

    const runtimeFile = join(directory, `${id}.mjs`);
    if (codeSnippet.language === 'typescript') {
      const sourceFile = join(directory, `${id}.mts`);
      writeFileSync(sourceFile, codeSnippet.code);
      typeScriptFiles.push(sourceFile);
    } else {
      assert.equal(codeSnippet.language, 'javascript', `${id} must be a Node-compatible example`);
      writeFileSync(runtimeFile, codeSnippet.code);
    }
    runtimeFiles.push(runtimeFile);
  }

  assert.ok(typeScriptFiles.length, 'Expected TypeScript examples in the question bank');
  execFileSync(process.execPath, [
    compiler, '--ignoreConfig', '--strict', '--exactOptionalPropertyTypes', '--noUncheckedIndexedAccess', '--verbatimModuleSyntax',
    '--target', 'ES2022', '--module', 'NodeNext', ...typeScriptFiles,
  ], { stdio: 'inherit' });

  for (const file of runtimeFiles) {
    execFileSync(process.execPath, [file], { stdio: 'inherit', timeout: 5000 });
  }

  console.log(`Compiled ${typeScriptFiles.length} TypeScript examples and ran ${runtimeFiles.length} frontend examples.`);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
