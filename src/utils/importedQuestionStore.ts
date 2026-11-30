import type { InterviewQuestion } from '../types/curriculum';
import { validateQuestionBatch } from './questionImport';

export const IMPORT_DATABASE = 'stackatlas-imported-questions';
const STORE = 'library';
const BANK = 'questions';

function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('This browser does not provide local question storage.'));
      return;
    }

    const request = window.indexedDB.open(IMPORT_DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Could not open local question storage.'));
  });
}

function readBank(value: unknown): InterviewQuestion[] {
  if (value === undefined) return [];
  const { questions, issues } = validateQuestionBatch(value);
  if (issues.length) throw new Error('Could not read saved questions.');
  return questions;
}

export async function readImportedQuestions(): Promise<InterviewQuestion[]> {
  const db = await openLibrary();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get(BANK);
      request.onsuccess = () => {
        try {
          resolve(readBank(request.result));
        } catch (error) {
          reject(error);
        }
      };
      request.onerror = () => reject(new Error('Could not read saved questions.'));
    });
  } finally {
    db.close();
  }
}

export async function saveImportedQuestions(
  batch: InterviewQuestion[],
  builtIn: InterviewQuestion[],
): Promise<InterviewQuestion[]> {
  const db = await openLibrary();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      const request = store.get(BANK);
      let updated: InterviewQuestion[];
      let issue: unknown;

      request.onsuccess = () => {
        try {
          const saved = readBank(request.result);
          const { questions, issues } = validateQuestionBatch(batch, [...builtIn, ...saved]);
          if (issues.length) throw new Error(issues[0]);
          updated = [...saved, ...questions];
          store.put(updated, BANK);
        } catch (error) {
          issue = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(updated);
      transaction.onabort = () => reject(issue ?? new Error(
        'Could not save the questions. Browser storage may be full or disabled.',
      ));
    });
  } finally {
    db.close();
  }
}
