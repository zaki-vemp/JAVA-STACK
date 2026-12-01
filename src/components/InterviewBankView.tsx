import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  DifficultyLevel,
  MasteryStatus,
  TechTrack,
  type InterviewQuestion,
  type StudyProgressState,
} from '../types/curriculum';
import { filterInterviewQuestions, TRACK_LABELS } from '../utils/studyProgress';
import { CodeBlock } from './CodeBlock';
import { InlineProse } from './InlineProse';

interface InterviewBankViewProps {
  questions: InterviewQuestion[];
  progress: StudyProgressState;
  importedIds: ReadonlySet<string>;
  startWithImported: boolean;
  initialTrackFilter: TechTrack | 'all';
  onUpdateQuestionStatus: (questionId: string, status: MasteryStatus) => void;
}

type StudyMode = 'focus' | 'list';
const PAGE_SIZE = 12;

export function InterviewBankView({
  questions,
  progress,
  importedIds,
  startWithImported,
  initialTrackFilter,
  onUpdateQuestionStatus,
}: InterviewBankViewProps) {
  const [studyMode, setStudyMode] = useState<StudyMode>('list');
  const [trackFilter, setTrackFilter] = useState<TechTrack | 'all'>(initialTrackFilter);
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<MasteryStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [importedOnly, setImportedOnly] = useState(startWithImported);
  const [page, setPage] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const [openAnswerId, setOpenAnswerId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(
    () =>
      filterInterviewQuestions(importedOnly ? questions.filter((question) => importedIds.has(question.id)) : questions, {
        track: trackFilter,
        level: levelFilter,
        status: statusFilter,
        query: searchQuery,
        progress,
      }),
    [questions, importedIds, importedOnly, trackFilter, levelFilter, statusFilter, searchQuery, progress]
  );

  useEffect(() => {
    setFocusIndex(0);
    setOpenAnswerId(null);
    setPage(0);
  }, [trackFilter, levelFilter, statusFilter, searchQuery, importedOnly]);

  const safeIndex = Math.min(focusIndex, Math.max(0, filtered.length - 1));
  const currentCard = filtered[safeIndex];
  const focusAnswerOpen = currentCard != null && currentCard.id === openAnswerId;
  const lastPage = Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1);
  const visiblePage = Math.min(page, lastPage);

  const masteredCount = questions.filter(
    (q) => progress.questionStatus[q.id] === MasteryStatus.Mastered
  ).length;
  const reviewCount = questions.filter(
    (q) => progress.questionStatus[q.id] === MasteryStatus.Review
  ).length;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setTrackFilter('all');
    setLevelFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    setImportedOnly(false);
  };

  const goToFocusCard = (nextIdx: number) => {
    setFocusIndex(nextIdx);
    setOpenAnswerId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderAnswerBody = (q: InterviewQuestion) => (
    <div className="space-y-6 border-t border-neutral-200 pt-6 dark:border-zinc-800">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60 space-y-2 min-w-0">
          <h3 className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
            Theoretical Foundation
          </h3>
          <p className="text-[14.5px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
            <InlineProse text={q.theoreticalAnswer} />
          </p>
        </div>

        <div className="rounded-md bg-teal-50/60 p-5 dark:bg-teal-950/25 space-y-2 min-w-0">
          <h3 className="font-display text-sm font-bold text-teal-950 dark:text-teal-200">
            Practical Production Answer
          </h3>
          <p className="text-[14.5px] text-neutral-800 dark:text-zinc-200 leading-relaxed">
            <InlineProse text={q.practicalAnswer} />
          </p>
        </div>
      </div>

      {q.codeSnippet && (
        <CodeBlock
          label={q.codeSnippet.label}
          language={q.codeSnippet.language}
          code={q.codeSnippet.code}
          caption={q.codeSnippet.caption}
        />
      )}

      {q.followUps.length > 0 && (
        <div className="space-y-2.5 border-t border-neutral-200/80 pt-5 dark:border-zinc-800">
          <h3 className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
            Likely Follow-Up Questions
          </h3>
          <ul className="space-y-2 text-sm text-neutral-700 dark:text-zinc-300">
            {q.followUps.map((f, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span className="min-w-0">
                  <InlineProse text={f} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="divide-y divide-neutral-200 [overflow-wrap:anywhere] dark:divide-zinc-800">
      {/* Flush Header & Filter Controls */}
      <div data-enter className="px-5 py-6 sm:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1
              className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-zinc-50 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Interview question bank
            </h1>
            <p className="text-sm text-neutral-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Browse prompts and model answers, or practice one question at a time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-xs font-mono text-neutral-600 dark:text-zinc-400 tabular-nums">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">{masteredCount}</span> mastered
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">{reviewCount}</span> review
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{questions.length} total</span>
            </div>

            <div
              className="inline-flex rounded-md bg-neutral-100 p-1 border border-neutral-200/80 dark:border-zinc-800 dark:bg-zinc-950"
              role="group"
              aria-label="Study view mode"
            >
              <button
                type="button"
                aria-pressed={studyMode === 'focus'}
                onClick={() => setStudyMode('focus')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  studyMode === 'focus'
                    ? 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Focus Mode</span>
              </button>
              <button
                type="button"
                aria-pressed={studyMode === 'list'}
                onClick={() => setStudyMode('list')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                  studyMode === 'list'
                    ? 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Browse list</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 dark:text-zinc-500" />
            <label htmlFor="interview-search" className="sr-only">
              Search interview questions
            </label>
            <input
              id="interview-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions and answers"
              className="w-full min-h-11 rounded-md border border-neutral-200 bg-neutral-50/70 py-2 pl-10 pr-3.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-teal-700 focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-teal-400"
            />
          </div>

          <div className="md:col-span-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <label htmlFor="level-filter-select" className="sr-only">
              Filter by seniority level
            </label>
            <select
              id="level-filter-select"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as DifficultyLevel | 'all')}
              className="min-h-11 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 focus:border-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All Levels</option>
              {Object.values(DifficultyLevel).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <label htmlFor="status-filter-select" className="sr-only">
              Filter by mastery status
            </label>
            <select
              id="status-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as MasteryStatus | 'all')}
              className="min-h-11 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 focus:border-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All Statuses</option>
              <option value={MasteryStatus.Unseen}>Unseen</option>
              <option value={MasteryStatus.Review}>Needs Review</option>
              <option value={MasteryStatus.Mastered}>Mastered</option>
            </select>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter interview questions by stack"
        >
          <button
            type="button"
            aria-pressed={trackFilter === 'all'}
            onClick={() => setTrackFilter('all')}
            className={`min-h-11 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              trackFilter === 'all'
                ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
            }`}
          >
            All tracks
          </button>
          {Object.values(TechTrack).map((track) => (
            <button
              key={track}
              aria-pressed={trackFilter === track}
              type="button"
              onClick={() => setTrackFilter(track)}
              className={`min-h-11 rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                trackFilter === track
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
              }`}
            >
              {TRACK_LABELS[track]}
            </button>
          ))}
        </div>
        {importedIds.size > 0 && (
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm text-neutral-700 dark:text-zinc-300">
            <input type="checkbox" checked={importedOnly} onChange={(event) => setImportedOnly(event.target.checked)} />
            Imported questions only
          </label>
        )}
      </div>

      {/* Content Area */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center space-y-3">
          <div className="text-sm font-semibold text-neutral-900 dark:text-zinc-100">
            No interview questions match your current filters
          </div>
          <p className="text-xs text-neutral-500 dark:text-zinc-400">
            Clear your search or switch back to all stacks.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : studyMode === 'focus' && currentCard ? (
        /* FOCUS MODE: Equal-Edge Single-Card Study Stage */
        <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
          <div className="flex items-center justify-between gap-4 bg-neutral-50/60 px-5 py-3 sm:px-8 text-xs text-neutral-600 dark:bg-zinc-950/40 dark:text-zinc-400">
            <span className="font-mono font-medium tabular-nums">
              Card {safeIndex + 1} of {filtered.length}
            </span>
            <div className="flex-1 max-w-sm h-1.5 rounded-sm bg-neutral-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-teal-700 dark:bg-teal-400 transition-all duration-300"
                style={{ width: `${Math.round(((safeIndex + 1) / filtered.length) * 100)}%` }}
              />
            </div>
            <span className="font-medium">
              {progress.questionStatus[currentCard.id] === MasteryStatus.Mastered
                ? 'Mastered'
                : progress.questionStatus[currentCard.id] === MasteryStatus.Review
                  ? 'Needs Review'
                  : 'Unseen'}
            </span>
          </div>

          <article className="px-5 py-7 sm:px-8 sm:py-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-zinc-400">
                <span className="font-semibold text-teal-800 dark:text-teal-300">
                  {TRACK_LABELS[currentCard.track]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentCard.topicTag}</span>
                <span aria-hidden="true">·</span>
                <span>{currentCard.level}</span>
              </div>

              {progress.questionStatus[currentCard.id] === MasteryStatus.Mastered && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mastered</span>
                </span>
              )}
            </div>

            <h2
              className="font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-zinc-50 leading-snug max-w-4xl"
              style={{ textWrap: 'balance' }}
            >
              <InlineProse text={currentCard.prompt} />
            </h2>

            <div className="rounded-md bg-neutral-50 px-4 py-3.5 text-sm text-neutral-700 dark:bg-zinc-950/60 dark:text-zinc-300 leading-relaxed max-w-4xl">
              <span className="font-semibold text-neutral-950 dark:text-zinc-100">
                Interviewer Signal:{' '}
              </span>
              <InlineProse text={currentCard.whatTheyTest} />
            </div>

            {!focusAnswerOpen ? (
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-neutral-500 dark:text-zinc-400">
                  Explain both the internal runtime mechanism and production trade-off aloud before revealing.
                </p>
                <button
                  type="button"
                  onClick={() => setOpenAnswerId(currentCard.id)}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center justify-center gap-2 rounded-md bg-neutral-950 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white whitespace-nowrap shrink-0 transition-all duration-150"
                >
                  <span>Reveal Model Answer</span>
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                {renderAnswerBody(currentCard)}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-neutral-200 pt-5 dark:border-zinc-800">
                  <span className="text-xs font-medium text-neutral-600 dark:text-zinc-400">
                    Grade your recall:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQuestionStatus(currentCard.id, MasteryStatus.Review)}
                      className={`min-h-[42px] sm:min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold active:scale-[0.98] transition-all duration-150 ${
                        progress.questionStatus[currentCard.id] === MasteryStatus.Review
                          ? 'bg-amber-600 text-white'
                          : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                      }`}
                    >
                      Mark Needs Review
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateQuestionStatus(currentCard.id, MasteryStatus.Mastered)}
                      className={`min-h-[42px] sm:min-h-[38px] rounded-md px-4 py-2 text-xs font-semibold active:scale-[0.98] transition-all duration-150 ${
                        progress.questionStatus[currentCard.id] === MasteryStatus.Mastered
                          ? 'bg-emerald-600 text-white'
                          : 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      }`}
                    >
                      Mark Mastered
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenAnswerId(null)}
                      className="inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-1 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Hide Answer</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>

          <div className="flex items-center justify-between gap-3 bg-neutral-50/50 px-5 py-4 sm:px-8 dark:bg-zinc-950/40">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => goToFocusCard(Math.max(0, safeIndex - 1))}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous Question</span>
            </button>

            <button
              type="button"
              disabled={safeIndex >= filtered.length - 1}
              onClick={() => goToFocusCard(Math.min(filtered.length - 1, safeIndex + 1))}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md bg-neutral-950 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
            >
              <span>Next Question</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* BROWSE ALL MODE: Flush Hairline Rows */
        <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
          <div className="bank-pagination" aria-label="Question pages">
            <span role="status">Questions {visiblePage * PAGE_SIZE + 1}–{Math.min((visiblePage + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
            {lastPage > 0 && (
              <div className="bank-page-controls">
                <button className="workspace-button" type="button" aria-label="Previous page" disabled={visiblePage === 0} onClick={() => setPage(visiblePage - 1)}>
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
                <button className="workspace-button" type="button" aria-label="Next page" disabled={visiblePage === lastPage} onClick={() => setPage(visiblePage + 1)}>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          {filtered.slice(visiblePage * PAGE_SIZE, (visiblePage + 1) * PAGE_SIZE).map((q) => {
            const isOpen = !!expandedIds[q.id];
            const currentStatus = progress.questionStatus[q.id] ?? MasteryStatus.Unseen;

            return (
              <article key={q.id} className="px-5 py-6 sm:px-8 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-zinc-400">
                    <span className="font-semibold text-teal-800 dark:text-teal-300">
                      {TRACK_LABELS[q.track]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.topicTag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.level}</span>
                  </div>

                  <div
                    className="inline-flex w-fit rounded-md bg-neutral-100 p-1 dark:bg-zinc-800 shrink-0"
                    role="group"
                    aria-label={`Mastery status for ${q.topicTag}`}
                  >
                    {[
                      { status: MasteryStatus.Unseen, label: 'Unseen' },
                      { status: MasteryStatus.Review, label: 'Review' },
                      { status: MasteryStatus.Mastered, label: 'Mastered' },
                    ].map((opt) => (
                      <button
                        key={opt.status}
                        type="button"
                        aria-pressed={currentStatus === opt.status}
                        onClick={() => onUpdateQuestionStatus(q.id, opt.status)}
                        className={`min-h-[34px] sm:min-h-[30px] rounded-sm px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                          currentStatus === opt.status
                            ? opt.status === MasteryStatus.Mastered
                              ? 'bg-emerald-600 text-white'
                              : opt.status === MasteryStatus.Review
                                ? 'bg-amber-600 text-white'
                                : 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-950 dark:text-zinc-50'
                            : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <h2 className="font-display text-base sm:text-lg font-semibold text-neutral-950 dark:text-zinc-50 leading-snug max-w-4xl">
                  <InlineProse text={q.prompt} />
                </h2>

                <p className="text-xs sm:text-sm text-neutral-600 dark:text-zinc-400 leading-relaxed max-w-4xl">
                  <span className="font-semibold text-neutral-900 dark:text-zinc-100">
                    Interviewer Signal:{' '}
                  </span>
                  <InlineProse text={q.whatTheyTest} />
                </p>

                <div>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleExpand(q.id)}
                    className="inline-flex min-h-[42px] sm:min-h-[36px] items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-4 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-all duration-150"
                  >
                    {isOpen ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        <span>Hide Model Answer</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        <span>Reveal Model Answer</span>
                      </>
                    )}
                  </button>
                </div>

                {isOpen && renderAnswerBody(q)}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
