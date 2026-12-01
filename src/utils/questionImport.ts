import { DifficultyLevel, TechTrack, type CodeBlockExample, type InterviewQuestion } from '../types/curriculum';

interface QuestionBatch {
  questions: InterviewQuestion[];
  issues: string[];
}

const TRACKS = Object.values(TechTrack);
const LEVELS = Object.values(DifficultyLevel);
const LANGUAGES = ['java', 'kotlin', 'sql', 'yaml', 'javascript', 'typescript', 'tsx'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function textValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function getChoice<T extends string>(value: unknown, choices: readonly T[]): T | undefined {
  const normalized = textValue(value).toLowerCase();
  return choices.find((choice) => choice.toLowerCase() === normalized);
}

export function validateQuestionBatch(
  value: unknown,
  existingQuestions: readonly Pick<InterviewQuestion, 'id'>[] = [],
): QuestionBatch {
  if (!Array.isArray(value) || !value.length) {
    return { questions: [], issues: ['Use a JSON array with at least one question.'] };
  }

  const questions: InterviewQuestion[] = [];
  const issues: string[] = [];
  const existingIds = new Set(existingQuestions.map(({ id }) => id.toLowerCase()));
  const inputIds = new Map<string, number>();

  value.forEach((item, index) => {
    const row = index + 1;
    const issue = (field: string, message: string) => issues.push(`Question ${row} · ${field}: ${message}`);
    if (!isRecord(item)) {
      issue('record', 'Use a JSON object.');
      return;
    }

    const rowIssueStart = issues.length;
    const requiredText = (record: Record<string, unknown>, key: string, path = key) => {
      const text = textValue(record[key]);
      if (!text) issue(path, 'Enter a non-empty string.');
      return text;
    };

    const id = textValue(item.id).toLowerCase();
    if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(id) || Object.hasOwn(Object.prototype, id)) {
      issue('id', 'Use a unique identifier such as java-collections-01.');
    } else {
      if (existingIds.has(id)) issue('id', `"${id}" already exists in the question bank.`);
      const priorRow = inputIds.get(id);
      if (priorRow) {
        issue('id', `"${id}" is already used by question ${priorRow} in this batch.`);
      } else {
        inputIds.set(id, row);
      }
    }

    const track = getChoice(item.track, TRACKS);
    const level = getChoice(item.level, LEVELS);
    if (!track) issue('track', `Use one of ${TRACKS.join(', ')}.`);
    if (!level) issue('level', `Use one of ${LEVELS.join(', ')}.`);

    const topicTag = requiredText(item, 'topicTag');
    const prompt = requiredText(item, 'prompt');
    const whatTheyTest = requiredText(item, 'whatTheyTest');
    const theoreticalAnswer = requiredText(item, 'theoreticalAnswer');
    const practicalAnswer = requiredText(item, 'practicalAnswer');

    const followUps: string[] = [];
    if (!Array.isArray(item.followUps)) {
      issue('followUps', 'Use an array of strings or an empty array.');
    } else {
      item.followUps.forEach((followUp, followUpIndex) => {
        const text = textValue(followUp);
        if (text) followUps.push(text);
        else issue(`followUps[${followUpIndex}]`, 'Enter a non-empty string.');
      });
    }

    let codeSnippet: CodeBlockExample | undefined;
    if (item.codeSnippet !== undefined) {
      if (!isRecord(item.codeSnippet)) {
        issue('codeSnippet', 'Use a JSON object or omit this field.');
      } else {
        const label = requiredText(item.codeSnippet, 'label', 'codeSnippet.label');
        const language = getChoice(item.codeSnippet.language, LANGUAGES);
        const { code, caption } = item.codeSnippet;
        if (!language) issue('codeSnippet.language', `Use one of ${LANGUAGES.join(', ')}.`);
        if (!textValue(code)) issue('codeSnippet.code', 'Enter a non-empty string.');
        if (caption !== undefined && typeof caption !== 'string') {
          issue('codeSnippet.caption', 'Use a string or omit this field.');
        }
        if (language && typeof code === 'string') {
          codeSnippet = { label, language, code, ...(textValue(caption) && { caption: textValue(caption) }) };
        }
      }
    }

    if (issues.length === rowIssueStart && track && level) {
      questions.push({
        id, track, level, topicTag, prompt, whatTheyTest, theoreticalAnswer, practicalAnswer, followUps,
        ...(codeSnippet && { codeSnippet }),
      });
    }
  });

  return { questions: issues.length ? [] : questions, issues };
}

export function parseQuestionImport(
  source: string,
  existingQuestions: readonly Pick<InterviewQuestion, 'id'>[] = [],
): QuestionBatch {
  let data: unknown;
  try {
    data = JSON.parse(source.trim());
  } catch (error) {
    const detail = error instanceof SyntaxError ? ` ${error.message.slice(0, 180)}` : '';
    return { questions: [], issues: [`Fix the JSON syntax and preview again.${detail}`] };
  }
  return validateQuestionBatch(data, existingQuestions);
}
