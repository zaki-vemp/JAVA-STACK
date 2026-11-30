import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, FileJson, X } from 'lucide-react';
import { DifficultyLevel, TechTrack, type InterviewQuestion } from '../types/curriculum';
import { parseQuestionImport } from '../utils/questionImport';
import { TRACK_LABELS } from '../utils/studyProgress';

interface QuestionImportDialogProps {
  existingQuestions: readonly InterviewQuestion[];
  savedQuestions: readonly InterviewQuestion[];
  onImport: (questions: InterviewQuestion[]) => Promise<void>;
  onClose: () => void;
}

const TEMPLATE: InterviewQuestion[] = [{
  id: 'java-iteration-order-01',
  track: TechTrack.Java,
  level: DifficultyLevel.Mid,
  topicTag: 'Collections',
  prompt: 'When would you use a LinkedHashMap to build a report?',
  whatTheyTest: 'Choosing a collection with a predictable iteration order.',
  theoreticalAnswer: 'LinkedHashMap preserves encounter order. With the default insertion-order policy, updating the value for an existing key leaves that key in its original position.',
  practicalAnswer: 'Use a LinkedHashMap to collect report sections in the order they arrive, then iterate its entries when writing the report.',
  followUps: ['When would you configure a LinkedHashMap for access-order iteration?'],
}];
const TEMPLATE_URL = `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(TEMPLATE, null, 2))}`;
const buttonStyle = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3.5 text-sm font-semibold transition hover:-translate-y-px active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:pointer-events-none disabled:opacity-45';
const outlineStyle = 'border border-stone-300 text-stone-800 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800';

export function QuestionImportDialog({
  existingQuestions, savedQuestions, onImport, onClose,
}: QuestionImportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRead = useRef(0);
  const [source, setSource] = useState('');
  const [preview, setPreview] = useState<ReturnType<typeof parseQuestionImport>>();
  const [loadPending, setLoadPending] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    headingRef.current?.focus();
    return () => {
      fileRead.current += 1;
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  const readFile = async (file: File) => {
    const request = ++fileRead.current;
    setLoadPending(true);
    setPreview(undefined);
    setError('');
    try {
      const content = await file.text();
      if (request !== fileRead.current) return;
      setSource(content);
      setPreview(parseQuestionImport(content, existingQuestions));
    } catch {
      if (request === fileRead.current) setError(`Could not read "${file.name}". Choose another file or paste its JSON.`);
    } finally {
      if (request === fileRead.current) setLoadPending(false);
    }
  };

  const review = () => {
    setError('');
    setPreview(parseQuestionImport(source, existingQuestions));
  };

  const importBatch = async () => {
    if (saving) return;
    setError('');
    const validated = parseQuestionImport(source, existingQuestions);
    setPreview(validated);
    if (!validated.questions.length) return;
    setSaving(true);
    try {
      await onImport(validated.questions);
    } catch (failure) {
      setSaving(false);
      setError(failure instanceof Error && failure.message ? failure.message : 'Could not save the batch. Try again.');
      return;
    }
    onClose();
  };

  function downloadSavedQuestions() {
    const file = new Blob([JSON.stringify(savedQuestions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const download = document.createElement('a');
    download.href = url;
    download.download = 'stackatlas-imported-questions.json';
    download.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const readyCount = preview?.questions.length ?? 0;
  const issueCount = preview?.issues.length ?? 0;
  const importLabel = `Import ${readyCount.toLocaleString()} ${readyCount === 1 ? 'question' : 'questions'}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="question-import-title"
      className="m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-2xl overflow-hidden rounded-xl border border-stone-200 bg-white p-0 text-stone-950 shadow-2xl backdrop:bg-stone-950/55 sm:max-h-[calc(100dvh-3rem)] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
    >
      <div className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-h-[calc(100dvh-3rem)]">
        <header className="flex items-start justify-between gap-3 border-b border-stone-200 px-4 py-4 sm:px-6 dark:border-zinc-800">
          <div className="min-w-0">
            <h2 id="question-import-title" tabIndex={-1} ref={headingRef} className="text-xl font-bold tracking-tight sm:text-2xl">
              Import interview questions
            </h2>
            <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400">
              Preview a batch from a JSON array, then save it in this browser.
            </p>
          </div>
          <button type="button" aria-label="Close question import" disabled={saving} onClick={onClose} className={`${buttonStyle} ${outlineStyle} w-11 shrink-0 px-0`}>
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-wrap gap-2">
            <label className={`${buttonStyle} ${outlineStyle} relative cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-700`}>
              <FileJson size={17} aria-hidden="true" />
              Choose JSON file
              <input
                type="file"
                disabled={saving}
                accept=".json,application/json"
                className="sr-only"
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  event.currentTarget.value = '';
                  if (file) void readFile(file);
                }}
              />
            </label>
            <a href={TEMPLATE_URL} download="stackatlas-question-template.json" className={`${buttonStyle} ${outlineStyle}`}>
              <Download size={17} aria-hidden="true" />
              Download template
            </a>
            {savedQuestions.length > 0 && (
              <button type="button" onClick={downloadSavedQuestions} className={`${buttonStyle} ${outlineStyle}`}>
                <Download size={17} aria-hidden="true" />
                Download imported questions
              </button>
            )}
          </div>

          <div>
            <label htmlFor="question-import-source" className="mb-2 block text-sm font-semibold">Question JSON</label>
            <textarea
              id="question-import-source"
              value={source}
              onChange={(event) => {
                fileRead.current += 1;
                setLoadPending(false);
                setSource(event.target.value);
                setPreview(undefined);
                setError('');
              }}
              disabled={saving}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              rows={6}
              className="w-full rounded-md border border-stone-300 bg-white p-3 font-mono text-xs leading-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={review} disabled={saving || loadPending || !source.trim()} className={`${buttonStyle} ${outlineStyle}`}>
              Preview batch <ArrowRight size={16} aria-hidden="true" />
            </button>
            {loadPending && <p role="status" className="text-sm text-stone-600 dark:text-zinc-400">Reading file…</p>}
          </div>

          {error && (
            <p role="alert" className="break-words rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          )}

          {issueCount > 0 && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              <p role="alert" className="font-semibold">Fix {issueCount.toLocaleString()} {issueCount === 1 ? 'issue' : 'issues'} to import this batch.</p>
              <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto break-words ps-4" tabIndex={issueCount > 4 ? 0 : undefined}>
                {preview?.issues.map((issue, index) => <li key={index}>{issue}</li>)}
              </ul>
            </div>
          )}

          {readyCount > 0 && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
              <p role="status" className="flex items-center gap-2 font-semibold">
                <Check size={17} aria-hidden="true" />
                {readyCount.toLocaleString()} {readyCount === 1 ? 'question' : 'questions'} ready to import
              </p>
              <ul className="mt-2 divide-y divide-emerald-200/80 dark:divide-emerald-900">
                {preview?.questions.slice(0, 3).map((question) => (
                  <li key={question.id} className="py-2">
                    <span className="line-clamp-2 [overflow-wrap:anywhere]">{question.prompt}</span>
                    <span className="mt-0.5 block text-xs text-emerald-900 dark:text-emerald-200">{TRACK_LABELS[question.track]} · {question.level}</span>
                  </li>
                ))}
              </ul>
              {readyCount > 3 && <p className="mt-1 text-xs text-emerald-900 dark:text-emerald-200">And {(readyCount - 3).toLocaleString()} more in this batch.</p>}
            </div>
          )}
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-stone-200 px-4 py-3 sm:px-6 dark:border-zinc-800">
          <button type="button" onClick={onClose} disabled={saving} className={`${buttonStyle} ${outlineStyle}`}>Cancel</button>
          <button type="button" onClick={importBatch} disabled={saving || !readyCount} className={`${buttonStyle} bg-[#235b9a] text-white hover:bg-[#174579] dark:bg-sky-300 dark:text-sky-950 dark:hover:bg-sky-200`}>
            {saving ? 'Saving questions…' : readyCount ? importLabel : 'Import questions'}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
