import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPRESS_INTERVIEW_QUESTIONS } from '../src/data/interview/express';
import { JAVASCRIPT_INTERVIEW_QUESTIONS } from '../src/data/interview/javascript';
import { NODEJS_INTERVIEW_QUESTIONS } from '../src/data/interview/nodejs';
import { TYPESCRIPT_INTERVIEW_QUESTIONS } from '../src/data/interview/typescript';

const suite = process.argv[2];
assert.ok(suite === 'frontend' || suite === 'backend', 'Choose frontend or backend examples');
const tracks = suite === 'frontend'
  ? [JAVASCRIPT_INTERVIEW_QUESTIONS, TYPESCRIPT_INTERVIEW_QUESTIONS]
  : [NODEJS_INTERVIEW_QUESTIONS, EXPRESS_INTERVIEW_QUESTIONS];
for (const questions of tracks) {
  assert.ok(questions.some(({ codeSnippet }) => codeSnippet), `Expected ${questions[0]?.track} examples`);
}

// Keep the temporary modules under node_modules so Express resolves as a normal import.
const directory = mkdtempSync(fileURLToPath(new URL('../node_modules/.stackatlas-examples-', import.meta.url)));

try {
  const typeScriptFiles: string[] = [];
  const runtimeFiles: string[] = [];

  for (const { id, codeSnippet } of tracks.flat()) {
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

  if (typeScriptFiles.length) {
    const compiler = fileURLToPath(new URL('./bin/tsc', import.meta.resolve('typescript/package.json')));
    execFileSync(process.execPath, [
      compiler, '--ignoreConfig', '--strict', '--exactOptionalPropertyTypes', '--noUncheckedIndexedAccess', '--verbatimModuleSyntax',
      '--target', 'ES2022', '--module', 'NodeNext', ...typeScriptFiles,
    ], { stdio: 'inherit' });
    console.log(`Compiled ${typeScriptFiles.length} TypeScript examples.`);
  }

  for (const file of runtimeFiles) {
    execFileSync(process.execPath, [file], { stdio: 'inherit', timeout: 5000 });
  }

  console.log(`Ran ${runtimeFiles.length} ${suite} examples.`);
} finally {
  rmSync(directory, { recursive: true, force: true });
}
