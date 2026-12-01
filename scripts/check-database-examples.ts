import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { MONGODB_INTERVIEW_QUESTIONS } from '../src/data/interview/mongodb';
import { MYSQL_INTERVIEW_QUESTIONS } from '../src/data/interview/mysql';
import { POSTGRESQL_INTERVIEW_QUESTIONS } from '../src/data/interview/postgresql';

const engines = [
  {
    image: 'mongo:8.0',
    options: [],
    client: ['mongosh', '--quiet', '--norc', '--file', '/dev/stdin', 'mongodb://127.0.0.1:27017/stackatlas'],
    versionQuery: 'print(db.version());',
    language: 'javascript',
    questions: MONGODB_INTERVIEW_QUESTIONS,
  },
  {
    image: 'mysql:8.4',
    options: ['-e', 'MYSQL_ALLOW_EMPTY_PASSWORD=yes', '-e', 'MYSQL_DATABASE=stackatlas'],
    client: ['mysql', '--host=127.0.0.1', '--user=root', '--batch', '--raw', '--skip-column-names', '--database=stackatlas'],
    versionQuery: 'SELECT VERSION();',
    language: 'sql',
    questions: MYSQL_INTERVIEW_QUESTIONS,
  },
  {
    image: 'postgres:16',
    options: ['-e', 'POSTGRES_HOST_AUTH_METHOD=trust', '-e', 'POSTGRES_DB=stackatlas'],
    client: ['psql', '-h', '127.0.0.1', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-U', 'postgres', '-d', 'stackatlas'],
    versionQuery: 'SHOW server_version;',
    language: 'sql',
    questions: POSTGRESQL_INTERVIEW_QUESTIONS,
  },
];

const expectedSql = new Map<string, string>([
  ['mysql-library-latest-event-tied-clock', '10\t3\n20\t4'],
  ['mysql-library-duplicate-key-upsert', 'BOOK\t5'],
  ['mysql-library-json-indexed-field', '2\teu'],
  ['mysql-library-savepoint-and-locks', '115'],
  ['mysql-library-atomic-ddl-implicit-commit', '1'],
  ['postgresql-library-distinct-on-determinism', 'east|2|18\nwest|4|21'],
  ['postgresql-library-window-peer-frame', '1|30|10\n2|30|30\n3|35|35'],
  ['postgresql-library-version-guarded-upsert', '7|4|84\n8|3|79'],
  ['postgresql-library-unique-null-single-placeholder', '1|1\n2|1'],
  ['postgresql-library-jsonb-missing-versus-null', 'shipped|t|null|f|t'],
]);

function docker(args: string[], input?: string, timeout = 20_000) {
  return execFileSync('docker', args, { encoding: 'utf8', input, timeout, stdio: 'pipe' });
}

async function waitForDatabase(connection: string[], query: string) {
  const deadline = Date.now() + 60_000;
  for (;;) {
    try {
      return docker(connection, query, 5_000).trim();
    } catch (error) {
      if (Date.now() >= deadline) throw error;
      await setTimeout(1000);
    }
  }
}

for (const { image, options, client, versionQuery, language, questions } of engines) {
  const examples = questions.filter(({ codeSnippet }) => codeSnippet);
  assert.ok(examples.length, `Expected runnable ${image} examples`);
  const container = docker(['run', '--detach', '--rm', '--network', 'none', ...options, image], undefined, 120_000).trim();
  try {
    const connection = ['exec', '-i', container, ...client];
    const version = await waitForDatabase(connection, versionQuery);

    for (const { id, codeSnippet } of examples) {
      assert.ok(codeSnippet);
      assert.equal(codeSnippet.language, language, id);
      console.log(`Checking ${id}`);
      const output = docker(connection, `${codeSnippet.code}\n`);
      if (language === 'sql') {
        assert.ok(expectedSql.has(id), `Missing expected SQL output for ${id}`);
        assert.equal(output.replace(/\r?\n$/, ''), expectedSql.get(id), id);
        expectedSql.delete(id);
      }
    }
    console.log(`${image} (${version}) passed ${examples.length} examples.`);
  } finally {
    spawnSync('docker', ['rm', '--force', '--volumes', container], { timeout: 15_000 });
  }
}

assert.equal(expectedSql.size, 0, 'Unused expected SQL outputs');
