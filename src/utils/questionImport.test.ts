import assert from 'node:assert/strict';
import test from 'node:test';
import { DifficultyLevel, TechTrack } from '../types/curriculum';
import { parseQuestionImport } from './questionImport';

test('Bulk question import normalizes a large batch and rejects it atomically when any record is invalid', () => {
  const row = {
    id: ' java-library-01 ',
    track: ' JAVA ',
    level: ' mid-level ',
    topicTag: ' Collections ',
    prompt: ' What order does a List retain? ',
    whatTheyTest: 'Collection contracts',
    theoreticalAnswer: 'A List is an ordered sequence.',
    practicalAnswer: 'Use an ArrayList when you want indexed access and append operations.',
    followUps: [' How does a Set differ? '],
    codeSnippet: { label: 'Create a list', language: 'JAVA', code: '  List.of(1, 2);\n' },
  };
  const input = Array.from({ length: 500 }, (_, index) => index === 0 ? row : { ...row, id: `java-extra-${index}` });
  const batch = parseQuestionImport(`\uFEFF${JSON.stringify(input)}`);
  assert.deepEqual(batch.issues, []);
  assert.equal(batch.questions.length, 500);
  assert.deepEqual(batch.questions[0], {
    ...row,
    id: 'java-library-01',
    track: TechTrack.Java,
    level: DifficultyLevel.Mid,
    topicTag: 'Collections',
    prompt: 'What order does a List retain?',
    followUps: ['How does a Set differ?'],
    codeSnippet: { ...row.codeSnippet, language: 'java' },
  });

  const invalid = parseQuestionImport(JSON.stringify([
    row,
    { ...row, id: 'JAVA-LIBRARY-01', track: 1, codeSnippet: { language: 'xml' } },
    { ...row, id: 'constructor', followUps: [''] },
  ]), [{ id: 'java-library-01' }]);
  assert.deepEqual(invalid.questions, []);
  assert.match(invalid.issues.join('\n'), /Question 1 · id: .*already exists/);
  assert.match(invalid.issues.join('\n'), /Question 2 · id: .*already used by question 1/);
  assert.match(invalid.issues.join('\n'), /Question 2 · track:/);
  assert.match(invalid.issues.join('\n'), /Question 2 · codeSnippet.language:/);
  assert.match(invalid.issues.join('\n'), /Question 3 · id:/);
  assert.match(invalid.issues.join('\n'), /Question 3 · followUps\[0\]:/);
  assert.match(parseQuestionImport('{ bad JSON').issues[0], /Fix the JSON syntax/);
  assert.match(parseQuestionImport('[]').issues[0], /at least one question/);
});
