import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Code2,
  FileCode2,
  FolderTree,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import {
  SPRING_BOOT_ANNOTATIONS,
  SPRING_BOOT_CHAPTERS,
  SPRING_BOOT_PROJECT_TREE,
} from '../data/springBootGuide';
import { TechTrack } from '../types/curriculum';
import {
  filterSpringBootChapters,
  findProjectFileById,
  getJpaQueryComparison,
  type JpaQueryComparison,
} from '../utils/springBootExplorer';
import { CodeBlock } from './CodeBlock';
import { InlineProse } from './InlineProse';

interface SpringBootGuideViewProps {
  onOpenDrill: (drillId: string) => void;
  onOpenSpringQuestions: (track: TechTrack) => void;
}

type SpringBootTab = 'chapters' | 'blueprint' | 'lab';
type ChapterStep = 'flow' | 'theory' | 'code' | 'pitfalls' | 'all';

const CATEGORY_OPTIONS = [
  'all',
  'Core & IoC',
  'Architecture',
  'Web & APIs',
  'Data & Persistence',
  'Transactions & Async',
  'Ops & Config',
  'Testing',
] as const;

const CHAPTER_STEPS: { id: Exclude<ChapterStep, 'all'>; num: string; label: string }[] = [
  { id: 'flow', num: '01', label: 'Lifecycle Flow' },
  { id: 'theory', num: '02', label: 'Core Rules' },
  { id: 'code', num: '03', label: 'Production Code' },
  { id: 'pitfalls', num: '04', label: 'Pitfalls & Practice' },
];

export function SpringBootGuideView({
  onOpenDrill,
  onOpenSpringQuestions,
}: SpringBootGuideViewProps) {
  const [activeTab, setActiveTab] = useState<SpringBootTab>('chapters');
  const [selectedChapterId, setSelectedChapterId] = useState<string>(SPRING_BOOT_CHAPTERS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [chapterStep, setChapterStep] = useState<ChapterStep>('flow');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);

  const [selectedFileId, setSelectedFileId] = useState<string>(SPRING_BOOT_PROJECT_TREE[2].id);
  const [jpaMode, setJpaMode] = useState<JpaQueryComparison['mode']>('naive-n-plus-one');

  const visibleChapters = useMemo(
    () => filterSpringBootChapters(SPRING_BOOT_CHAPTERS, categoryFilter, searchQuery),
    [categoryFilter, searchQuery]
  );

  const activeChapter =
    SPRING_BOOT_CHAPTERS.find((c) => c.id === selectedChapterId) ??
    visibleChapters[0] ??
    SPRING_BOOT_CHAPTERS[0];

  const activeChapterIdx = SPRING_BOOT_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = activeChapterIdx > 0 ? SPRING_BOOT_CHAPTERS[activeChapterIdx - 1] : null;
  const nextChapter =
    activeChapterIdx >= 0 && activeChapterIdx < SPRING_BOOT_CHAPTERS.length - 1
      ? SPRING_BOOT_CHAPTERS[activeChapterIdx + 1]
      : null;

  const safeStepIdx = Math.min(activeStepIdx, Math.max(0, activeChapter.lifecycleSteps.length - 1));
  const activeLifecycleStep = activeChapter.lifecycleSteps[safeStepIdx];

  const activeFile = useMemo(
    () => findProjectFileById(SPRING_BOOT_PROJECT_TREE, selectedFileId),
    [selectedFileId]
  );

  const jpaComparison = useMemo(() => getJpaQueryComparison(jpaMode), [jpaMode]);

  const currentStepIdx = CHAPTER_STEPS.findIndex((s) => s.id === chapterStep);
  const prevChapterStep = currentStepIdx > 0 ? CHAPTER_STEPS[currentStepIdx - 1] : null;
  const nextChapterStep =
    currentStepIdx >= 0 && currentStepIdx < CHAPTER_STEPS.length - 1
      ? CHAPTER_STEPS[currentStepIdx + 1]
      : null;

  const handleSelectChapter = (id: string) => {
    setSelectedChapterId(id);
    setActiveStepIdx(0);
    setChapterStep('flow');
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderChapterNav = (searchId: string) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-neutral-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-900 dark:text-zinc-100">
            Chapter Index
          </span>
          <span className="font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
            {SPRING_BOOT_CHAPTERS.length} chapters
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400 dark:text-zinc-500" />
          <label htmlFor={searchId} className="sr-only">
            Search Spring Boot chapters
          </label>
          <input
            id={searchId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter IoC, JPA, testing..."
            className="w-full min-h-[38px] rounded-md border border-neutral-200 bg-neutral-50/70 py-1.5 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-teal-400"
          />
        </div>

        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter Spring Boot chapters by category">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[30px] rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                categoryFilter === cat
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-950 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-neutral-200/80 dark:divide-zinc-800/80 lg:max-h-[640px] lg:overflow-y-auto">
        {visibleChapters.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 dark:text-zinc-400">
            No chapters match "{searchQuery}".
          </div>
        ) : (
          visibleChapters.map((ch) => {
            const selected = ch.id === activeChapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelectChapter(ch.id)}
                className={`w-full min-h-[56px] px-4 py-3 text-left transition-colors ${
                  selected
                    ? 'bg-teal-50/70 text-neutral-950 dark:bg-teal-950/30 dark:text-zinc-50'
                    : 'text-neutral-700 hover:bg-neutral-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'
                }`}
              >
                <div
                  className={`text-[11px] font-mono tabular-nums ${
                    selected
                      ? 'text-teal-800 font-semibold dark:text-teal-300'
                      : 'text-neutral-500 dark:text-zinc-400'
                  }`}
                >
                  {ch.order} · {ch.category}
                </div>
                <div
                  className={`mt-1 text-[13px] leading-snug ${
                    selected ? 'font-semibold text-neutral-950 dark:text-white' : 'font-medium'
                  }`}
                >
                  {ch.title}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div>
      {/* Flush Hub Header & 3-View Switcher */}
      <div
        data-enter
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-neutral-200 px-5 py-6 sm:px-8 dark:border-zinc-800"
      >
        <div className="space-y-1.5">
          <h1
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-zinc-50"
            style={{ textWrap: 'balance' }}
          >
            Spring Boot 3 Architecture Guide
          </h1>
          <p className="text-sm text-neutral-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            Study IoC startup, package-by-feature architecture, production source files, and JPA SQL execution plans.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-md bg-neutral-100 p-1 dark:bg-zinc-950 border border-neutral-200/80 dark:border-zinc-800 overflow-x-auto max-w-full shrink-0"
          role="tablist"
          aria-label="Spring Boot guide views"
        >
          {[
            { id: 'chapters' as const, label: '7-Chapter Guide' },
            { id: 'blueprint' as const, label: '8-File Codebase' },
            { id: 'lab' as const, label: 'JPA SQL & Annotations' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] sm:min-h-[34px] rounded-sm px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: FLUSH 2-COLUMN 7-CHAPTER SPRING BOOT GUIDE */}
      {activeTab === 'chapters' && (
        <div className="lg:grid lg:grid-cols-[296px_minmax(0,1fr)] lg:divide-x lg:divide-neutral-200 dark:lg:divide-zinc-800">
          {/* Mobile Compact Chapter Switcher */}
          <div className="lg:hidden border-b border-neutral-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              className="w-full min-h-[54px] flex items-center justify-between gap-3 bg-white px-4 py-3 text-left dark:bg-zinc-900 hover:bg-neutral-50 dark:hover:bg-zinc-800/70"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
                  Chapter {activeChapter.order} of 0{SPRING_BOOT_CHAPTERS.length} · {activeChapter.category}
                </div>
                <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-50 truncate">
                  {activeChapter.title}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 dark:text-teal-300 whitespace-nowrap shrink-0">
                <span>Browse Chapters</span>
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
          </div>

          {mobileDrawerOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Browse Spring Boot chapters"
              className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-neutral-950/60 backdrop-blur-xs"
            >
              <div className="max-h-[85vh] flex flex-col rounded-t-lg border-t border-neutral-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-2xl">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-zinc-800">
                  <h2 className="font-display text-base font-bold text-neutral-950 dark:text-zinc-50">
                    Spring Boot Chapters
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close chapter index"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="overflow-y-auto pb-8">{renderChapterNav('mobile-sb-search')}</div>
              </div>
            </div>
          )}

          {/* Desktop Flush Chapter Index */}
          <aside aria-label="Spring Boot chapter navigation" className="hidden lg:block bg-white dark:bg-zinc-900">
            {renderChapterNav('desktop-sb-search')}
          </aside>

          {/* Active Chapter Reader */}
          <article className="min-w-0 flex flex-col justify-between">
            <div>
              <header className="border-b border-neutral-200 px-5 py-6 sm:px-8 dark:border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-zinc-400">
                  <span className="font-semibold text-teal-800 dark:text-teal-300">
                    Spring Boot 3.x
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeChapter.readMinutes} min study</span>
                </div>

                <h2
                  className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-zinc-50 leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {activeChapter.order}. {activeChapter.title}
                </h2>
                <p className="text-[15px] text-neutral-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
                  {activeChapter.subtitle}
                </p>
              </header>

              {/* Flush Underline Stepper */}
              <div
                className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50/50 px-5 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950/40 overflow-x-auto"
                role="tablist"
                aria-label="Chapter study steps"
              >
                <div className="flex items-center gap-6 shrink-0">
                  {CHAPTER_STEPS.map((step) => {
                    const active = chapterStep === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setChapterStep(step.id)}
                        className={`relative min-h-[44px] py-3 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'text-neutral-950 dark:text-zinc-50'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                      >
                        <span className="font-mono text-[11px] mr-1.5 text-teal-700 dark:text-teal-400 tabular-nums">
                          {step.num}
                        </span>
                        <span>{step.label}</span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-700 dark:bg-teal-400"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  role="tab"
                  aria-selected={chapterStep === 'all'}
                  onClick={() => setChapterStep('all')}
                  className={`relative min-h-[44px] py-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    chapterStep === 'all'
                      ? 'text-neutral-950 font-semibold dark:text-zinc-50'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <span>View All Steps</span>
                  {chapterStep === 'all' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-neutral-950 dark:bg-zinc-100"
                    />
                  )}
                </button>
              </div>

              <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
                {/* STEP 1: LIFECYCLE FLOW */}
                {(chapterStep === 'flow' || chapterStep === 'all') && (
                  <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-6">
                    <div className="rounded-md bg-teal-50/70 p-5 dark:bg-teal-950/30 space-y-1.5">
                      <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                        Core Takeaway
                      </div>
                      <p className="text-sm sm:text-[15px] text-neutral-900 dark:text-zinc-100 leading-relaxed [overflow-wrap:anywhere]">
                        <InlineProse text={activeChapter.summaryTakeaway} />
                      </p>
                    </div>

                    <div aria-label="Spring runtime execution pipeline" className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400">
                            Interactive Execution Sequence
                          </div>
                          <h3 className="font-display text-lg font-bold text-neutral-950 dark:text-zinc-50">
                            Inspect Each Runtime Stage
                          </h3>
                        </div>
                        <span className="text-xs font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
                          Stage {safeStepIdx + 1} of {activeChapter.lifecycleSteps.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                        {activeChapter.lifecycleSteps.map((s, idx) => {
                          const selected = idx === safeStepIdx;
                          return (
                            <button
                              key={s.step}
                              type="button"
                              onClick={() => setActiveStepIdx(idx)}
                              className={`min-h-[46px] rounded-md px-3 py-2 text-left text-xs transition-all duration-150 active:scale-[0.98] min-w-0 ${
                                selected
                                  ? 'bg-neutral-950 text-white font-semibold dark:bg-zinc-100 dark:text-zinc-950'
                                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                              }`}
                            >
                              <div className="truncate">{s.step}</div>
                            </button>
                          );
                        })}
                      </div>

                      {activeLifecycleStep && (
                        <div className="rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-mono font-semibold text-teal-800 dark:text-teal-300 [overflow-wrap:anywhere]">
                              {activeLifecycleStep.component}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={safeStepIdx === 0}
                                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                                className="min-h-[34px] rounded-md border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                              >
                                Previous Stage
                              </button>
                              <button
                                type="button"
                                disabled={safeStepIdx >= activeChapter.lifecycleSteps.length - 1}
                                onClick={() =>
                                  setActiveStepIdx((i) =>
                                    Math.min(activeChapter.lifecycleSteps.length - 1, i + 1)
                                  )
                                }
                                className="min-h-[34px] rounded-md border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                              >
                                Next Stage
                              </button>
                            </div>
                          </div>
                          <p className="text-sm sm:text-[15px] text-neutral-800 dark:text-zinc-200 leading-relaxed [overflow-wrap:anywhere]">
                            <InlineProse text={activeLifecycleStep.responsibility} />
                          </p>
                        </div>
                      )}
                    </div>
                  </section>
                )}

                {/* STEP 2: CORE RULES */}
                {(chapterStep === 'theory' || chapterStep === 'all') && (
                  <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-7">
                    <div className="space-y-4 max-w-3xl">
                      <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                        Internal Architecture Mechanics
                      </h3>
                      <div className="space-y-4 text-[15px] sm:text-base text-neutral-700 dark:text-zinc-300 leading-relaxed">
                        {activeChapter.theoryParagraphs.map((p, idx) => (
                          <p key={idx}>
                            <InlineProse text={p} />
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-md bg-neutral-50 p-5 sm:p-6 dark:bg-zinc-950/60 space-y-3">
                      <h3 className="font-display text-base font-bold text-neutral-950 dark:text-zinc-50">
                        Production Architecture Rules
                      </h3>
                      <ul className="divide-y divide-neutral-200/80 dark:divide-zinc-800 text-sm text-neutral-700 dark:text-zinc-300">
                        {activeChapter.architectureRules.map((rule, idx) => (
                          <li key={idx} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                            <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums shrink-0">
                              0{idx + 1}.
                            </span>
                            <span className="leading-relaxed min-w-0">
                              <InlineProse text={rule} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                )}

                {/* STEP 3: PRODUCTION CODE */}
                {(chapterStep === 'code' || chapterStep === 'all') && (
                  <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                        Production Reference Implementation
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('blueprint')}
                        className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 dark:text-teal-300 dark:hover:text-teal-200"
                      >
                        <FolderTree className="h-4 w-4" />
                        <span>Inspect 8-File Codebase</span>
                      </button>
                    </div>

                    <div className="space-y-5">
                      {activeChapter.codeExamples.map((ex) => (
                        <CodeBlock
                          key={ex.label}
                          label={ex.label}
                          language={ex.language}
                          code={ex.code}
                          caption={ex.caption}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* STEP 4: PITFALLS & PRACTICE */}
                {(chapterStep === 'pitfalls' || chapterStep === 'all') && (
                  <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-7">
                    <div className="space-y-4">
                      <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                        Common Failure Modes & Fixes
                      </h3>
                      <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
                        {activeChapter.pitfalls.map((pitfall) => (
                          <div key={pitfall.title} className="py-5 first:pt-0 last:pb-0 space-y-3.5">
                            <h4 className="font-display text-base font-semibold text-neutral-950 dark:text-zinc-50">
                              {pitfall.title}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-[13px] leading-relaxed">
                              <div className="rounded-md bg-rose-50/80 p-4 dark:bg-rose-950/30 min-w-0">
                                <div className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                                  Symptom
                                </div>
                                <p className="mt-1.5 text-neutral-700 dark:text-zinc-200">
                                  <InlineProse text={pitfall.symptom} />
                                </p>
                              </div>
                              <div className="rounded-md bg-amber-50/80 p-4 dark:bg-amber-950/30 min-w-0">
                                <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                                  Root Cause
                                </div>
                                <p className="mt-1.5 text-neutral-700 dark:text-zinc-200">
                                  <InlineProse text={pitfall.rootCause} />
                                </p>
                              </div>
                              <div className="rounded-md bg-emerald-50/80 p-4 dark:bg-emerald-950/30 min-w-0">
                                <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                                  Production Fix
                                </div>
                                <p className="mt-1.5 text-neutral-700 dark:text-zinc-200">
                                  <InlineProse text={pitfall.fix} />
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60">
                      <div className="space-y-1">
                        <div className="font-display text-base font-semibold text-neutral-950 dark:text-zinc-50">
                          Reinforce this chapter
                        </div>
                        <p className="text-sm text-neutral-600 dark:text-zinc-400">
                          Write Spring Boot code in Code Practice or drill Spring Boot interview questions.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenSpringQuestions(TechTrack.SpringBoot)}
                          className="inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 whitespace-nowrap shrink-0 transition-all duration-150"
                        >
                          <HelpCircle className="h-4 w-4" />
                          <span>Practice Questions</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDrill(activeChapter.linkedDrillId)}
                          className="inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-2 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white whitespace-nowrap shrink-0 transition-all duration-150"
                        >
                          <Code2 className="h-4 w-4" />
                          <span>Open Code Drill</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            </div>

            <footer className="border-t border-neutral-200 bg-neutral-50/50 px-5 py-5 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950/40 space-y-4">
              {chapterStep !== 'all' && (
                <div className="flex items-center justify-between gap-3">
                  {prevChapterStep ? (
                    <button
                      type="button"
                      onClick={() => {
                        setChapterStep(prevChapterStep.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Previous: {prevChapterStep.label}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextChapterStep ? (
                    <button
                      type="button"
                      onClick={() => {
                        setChapterStep(nextChapterStep.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                    >
                      <span>Continue to {nextChapterStep.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    nextChapter && (
                      <button
                        type="button"
                        onClick={() => handleSelectChapter(nextChapter.id)}
                        className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400 transition-all duration-150"
                      >
                        <span>Start Chapter {nextChapter.order}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {prevChapter ? (
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(prevChapter.id)}
                    className="min-h-[56px] flex items-center gap-3 rounded-md border border-neutral-200 bg-white px-4 py-3 text-left hover:-translate-y-0.5 hover:border-neutral-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 transition-all duration-150"
                  >
                    <ArrowLeft className="h-4 w-4 text-neutral-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400">
                        Previous Chapter
                      </div>
                      <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-100 truncate">
                        {prevChapter.order}. {prevChapter.title}
                      </div>
                    </div>
                  </button>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextChapter && (
                  <button
                    type="button"
                    onClick={() => handleSelectChapter(nextChapter.id)}
                    className="min-h-[56px] flex items-center justify-between gap-3 rounded-md border border-neutral-200 bg-white px-4 py-3 text-left hover:-translate-y-0.5 hover:border-teal-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400 transition-all duration-150"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                        Next Chapter
                      </div>
                      <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-100 truncate">
                        {nextChapter.order}. {nextChapter.title}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  </button>
                )}
              </div>
            </footer>
          </article>
        </div>
      )}

      {/* TAB 2: FLUSH 8-FILE PRODUCTION CODEBASE EXPLORER */}
      {activeTab === 'blueprint' && (
        <section
          aria-label="Spring Boot production project structure explorer"
          className="lg:grid lg:grid-cols-12 lg:divide-x lg:divide-neutral-200 dark:lg:divide-zinc-800"
        >
          <div className="lg:col-span-5 min-w-0 divide-y divide-neutral-200 dark:divide-zinc-800">
            <div className="p-5 sm:p-6 space-y-1">
              <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-zinc-50">
                Package-by-Feature Codebase
              </h2>
              <p className="text-xs text-neutral-600 dark:text-zinc-400 leading-relaxed">
                Select any source file to inspect its layer contract, annotations, and implementation.
              </p>
            </div>

            <div className="divide-y divide-neutral-200/80 dark:divide-zinc-800/80">
              {SPRING_BOOT_PROJECT_TREE.map((file) => {
                const selected = file.id === activeFile.id;
                const shortName = file.path.split('/').pop() ?? file.path;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedFileId(file.id)}
                    className={`w-full min-h-[56px] px-5 py-3.5 text-left transition-colors flex items-start gap-3 ${
                      selected
                        ? 'bg-teal-50/70 text-neutral-950 dark:bg-teal-950/30 dark:text-zinc-50'
                        : 'text-neutral-700 hover:bg-neutral-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <FileCode2
                      className={`h-4 w-4 mt-0.5 shrink-0 ${
                        selected ? 'text-teal-700 dark:text-teal-400' : 'text-neutral-400'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs sm:text-[13px] font-semibold truncate">
                          {shortName}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400 shrink-0">
                          {file.layer}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono text-neutral-500 dark:text-zinc-400 truncate">
                        {file.path}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-7 space-y-5 min-w-0 border-t lg:border-t-0 border-neutral-200 dark:border-zinc-800">
            <div className="rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-zinc-400">
                <span className="font-semibold text-teal-800 dark:text-teal-300">
                  {activeFile.layer}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono break-all">{activeFile.path}</span>
              </div>

              <p className="text-sm sm:text-[15px] text-neutral-800 dark:text-zinc-200 leading-relaxed">
                {activeFile.roleSummary}
              </p>

              <div className="border-t border-neutral-200 pt-3 dark:border-zinc-800 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-neutral-900 dark:text-zinc-100">
                    Key Annotations:{' '}
                  </span>
                  <span className="font-mono text-teal-800 dark:text-teal-300">
                    {activeFile.keyAnnotations.join(' · ')}
                  </span>
                </div>
                <p className="text-neutral-600 dark:text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-neutral-900 dark:text-zinc-100">
                    Architecture Rule:{' '}
                  </span>
                  <InlineProse text={activeFile.architecturalRule} />
                </p>
              </div>
            </div>

            <CodeBlock
              label={activeFile.path.split('/').pop() ?? activeFile.path}
              language={activeFile.language}
              code={activeFile.code}
            />
          </div>
        </section>
      )}

      {/* TAB 3: JPA N+1 SQL LAB & ANNOTATIONS */}
      {activeTab === 'lab' && (
        <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
          <section
            aria-label="Spring Data JPA query strategy comparator"
            className="p-5 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400">
                  Interactive Query Comparison
                </div>
                <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                  JPA N+1 vs @EntityGraph vs DTO Projection
                </h2>
              </div>

              <div
                className="flex flex-wrap gap-1 rounded-md bg-neutral-100 p-1 dark:bg-zinc-800 w-fit max-w-full"
                role="group"
                aria-label="JPA fetch strategy"
              >
                {(
                  [
                    { id: 'naive-n-plus-one', label: 'Lazy Loop (N+1)' },
                    { id: 'entity-graph', label: '@EntityGraph' },
                    { id: 'dto-projection', label: 'DTO Projection' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setJpaMode(opt.id)}
                    className={`min-h-[38px] sm:min-h-[34px] rounded-sm px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      jpaMode === opt.id
                        ? 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-950 dark:text-zinc-50'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60">
                <div className="text-xs text-neutral-500 dark:text-zinc-400">
                  SQL Queries (50 Orders)
                </div>
                <div
                  className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                    jpaComparison.sqlCountFor50Orders > 1
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {jpaComparison.sqlCountFor50Orders}{' '}
                  {jpaComparison.sqlCountFor50Orders === 1 ? 'query' : 'queries'}
                </div>
              </div>
              <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60">
                <div className="text-xs text-neutral-500 dark:text-zinc-400">
                  Estimated DB Round-Trip
                </div>
                <div className="mt-1 font-mono text-2xl font-bold text-neutral-950 dark:text-zinc-50 tabular-nums">
                  {jpaComparison.estimatedDbTimeMs} ms
                </div>
              </div>
              <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60">
                <div className="text-xs text-neutral-500 dark:text-zinc-400">
                  Memory Footprint
                </div>
                <div className="mt-1 text-sm font-semibold text-neutral-900 dark:text-zinc-100">
                  {jpaComparison.memoryFootprint}
                </div>
              </div>
            </div>

            <CodeBlock
              label={`Generated PostgreSQL SQL — ${jpaComparison.label}`}
              language="sql"
              code={jpaComparison.sampleSql}
            />

            <p className="text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed max-w-4xl">
              <InlineProse text={jpaComparison.explanation} />
            </p>
          </section>

          <section aria-label="Core Spring Boot annotations reference" className="p-5 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
              Spring Boot Annotations Reference
            </h2>
            <div className="divide-y divide-neutral-200 dark:divide-zinc-800 border-t border-neutral-200 dark:border-zinc-800">
              {SPRING_BOOT_ANNOTATIONS.map((item) => (
                <div
                  key={item.annotation}
                  className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
                >
                  <div className="md:col-span-3 space-y-0.5">
                    <div className="font-mono text-xs sm:text-sm font-semibold text-teal-800 dark:text-teal-300 [overflow-wrap:anywhere]">
                      {item.annotation}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-zinc-400">
                      {item.stereotypeOrLayer}
                    </div>
                  </div>
                  <div className="md:col-span-5 text-xs sm:text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed">
                    <InlineProse text={item.runtimeBehavior} />
                  </div>
                  <div className="md:col-span-4 text-xs sm:text-[13px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
                    <span className="font-semibold text-teal-800 dark:text-teal-300">
                      Interview Rule:{' '}
                    </span>
                    <InlineProse text={item.interviewRule} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
