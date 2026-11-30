import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookCheck,
  CheckCircle2,
  ChevronDown,
  Code2,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import { TechTrack, type DocTopic } from '../types/curriculum';
import { filterTopics, TRACK_LABELS } from '../utils/studyProgress';
import { CodeBlock } from './CodeBlock';
import { InlineProse } from './InlineProse';
import { SimulatorHost } from './simulators/SimulatorHost';

interface DocumentationViewProps {
  topics: DocTopic[];
  activeTopicId: string;
  onSelectTopic: (topicId: string) => void;
  completedTopics: string[];
  onToggleTopicComplete: (topicId: string) => void;
  onOpenDrill: (drillId: string) => void;
  onOpenQuestionsForTrack: (track: TechTrack) => void;
}

type LessonStep = 'visual' | 'theory' | 'code' | 'pitfalls' | 'all';

const TRACK_FILTER_OPTIONS: { id: TechTrack | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: TechTrack.SpringBoot, label: 'Spring Boot' },
  { id: TechTrack.PostgreSQL, label: 'PostgreSQL' },
  { id: TechTrack.Java, label: 'Java' },
  { id: TechTrack.Kotlin, label: 'Kotlin' },
  { id: TechTrack.FullStack, label: 'Full-Stack' },
];

const GUIDED_STEPS: { id: Exclude<LessonStep, 'all'>; num: string; label: string }[] = [
  { id: 'visual', num: '01', label: 'Interactive Model' },
  { id: 'theory', num: '02', label: 'Core Mechanics' },
  { id: 'code', num: '03', label: 'Production Code' },
  { id: 'pitfalls', num: '04', label: 'Pitfalls & Practice' },
];

export function DocumentationView({
  topics,
  activeTopicId,
  onSelectTopic,
  completedTopics,
  onToggleTopicComplete,
  onOpenDrill,
  onOpenQuestionsForTrack,
}: DocumentationViewProps) {
  const [trackFilter, setTrackFilter] = useState<TechTrack | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeExampleIndex, setActiveExampleIndex] = useState(0);
  const [lessonStep, setLessonStep] = useState<LessonStep>('visual');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const visibleTopics = useMemo(
    () => filterTopics(topics, trackFilter, searchQuery),
    [topics, trackFilter, searchQuery]
  );

  const activeTopic =
    topics.find((t) => t.id === activeTopicId) ?? visibleTopics[0] ?? topics[0];

  const activeIdxInAll = topics.findIndex((t) => t.id === activeTopic.id);
  const prevTopic = activeIdxInAll > 0 ? topics[activeIdxInAll - 1] : null;
  const nextTopic =
    activeIdxInAll >= 0 && activeIdxInAll < topics.length - 1
      ? topics[activeIdxInAll + 1]
      : null;

  const isCompleted = completedTopics.includes(activeTopic.id);
  const examples = activeTopic.practicalImplementation.examples;
  const safeExampleIdx = Math.min(activeExampleIndex, Math.max(0, examples.length - 1));
  const activeExample = examples[safeExampleIdx];

  const handleSelectTopic = (id: string) => {
    setActiveExampleIndex(0);
    setLessonStep('visual');
    onSelectTopic(id);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentStepIndex = GUIDED_STEPS.findIndex((s) => s.id === lessonStep);
  const prevStep = currentStepIndex > 0 ? GUIDED_STEPS[currentStepIndex - 1] : null;
  const nextStep =
    currentStepIndex >= 0 && currentStepIndex < GUIDED_STEPS.length - 1
      ? GUIDED_STEPS[currentStepIndex + 1]
      : null;

  const goToStep = (step: LessonStep) => {
    setLessonStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderLessonIndex = (inputId: string) => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-neutral-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-900 dark:text-zinc-100">
            Curriculum Index
          </span>
          <span className="font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
            {completedTopics.length}/{topics.length} done
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400 dark:text-zinc-500" />
          <label htmlFor={inputId} className="sr-only">
            Search curriculum lessons
          </label>
          <input
            id={inputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter lessons..."
            className="w-full min-h-[38px] rounded-md border border-neutral-200 bg-neutral-50/70 py-1.5 pl-8 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-teal-400"
          />
        </div>

        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter lessons by track">
          {TRACK_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTrackFilter(opt.id)}
              className={`min-h-[30px] rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                trackFilter === opt.id
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-950 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-neutral-200/80 dark:divide-zinc-800/80 lg:max-h-[680px] lg:overflow-y-auto">
        {visibleTopics.length === 0 ? (
          <div className="p-6 text-center text-xs text-neutral-500 dark:text-zinc-400">
            No lessons match "{searchQuery}".
          </div>
        ) : (
          visibleTopics.map((topic) => {
            const selected = topic.id === activeTopic.id;
            const done = completedTopics.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleSelectTopic(topic.id)}
                className={`w-full min-h-[56px] px-4 py-3 text-left transition-colors ${
                  selected
                    ? 'bg-teal-50/70 text-neutral-950 dark:bg-teal-950/30 dark:text-zinc-50'
                    : 'text-neutral-700 hover:bg-neutral-50 dark:text-zinc-300 dark:hover:bg-zinc-800/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-mono tabular-nums ${
                      selected
                        ? 'text-teal-800 font-semibold dark:text-teal-300'
                        : 'text-neutral-500 dark:text-zinc-400'
                    }`}
                  >
                    {topic.order} · {TRACK_LABELS[topic.track]}
                  </span>
                  {done && (
                    <CheckCircle2
                      aria-label="Completed"
                      className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                    />
                  )}
                </div>
                <div
                  className={`mt-1 text-[13px] leading-snug ${
                    selected ? 'font-semibold text-neutral-950 dark:text-white' : 'font-medium'
                  }`}
                >
                  {topic.title}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[296px_minmax(0,1fr)] lg:divide-x lg:divide-neutral-200 dark:lg:divide-zinc-800">
      {/* Mobile Flush Lesson Switcher */}
      <div className="lg:hidden border-b border-neutral-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-expanded={mobileDrawerOpen}
          className="w-full min-h-[54px] flex items-center justify-between gap-3 bg-white px-4 py-3 text-left dark:bg-zinc-900 hover:bg-neutral-50 dark:hover:bg-zinc-800/70"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
              Lesson {activeTopic.order} of {topics.length} · {TRACK_LABELS[activeTopic.track]}
            </div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-50 truncate">
              {activeTopic.title}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 dark:text-teal-300 whitespace-nowrap shrink-0">
            <span>Browse Index</span>
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>
      </div>

      {/* Mobile Bottom Sheet Lesson Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose a study lesson"
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-neutral-950/60 backdrop-blur-xs"
        >
          <div className="max-h-[85vh] flex flex-col rounded-t-lg border-t border-neutral-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-zinc-800">
              <h2 className="font-display text-base font-bold text-neutral-950 dark:text-zinc-50">
                Curriculum Index
              </h2>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close curriculum index"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto pb-8">{renderLessonIndex('mobile-lesson-search')}</div>
          </div>
        </div>
      )}

      {/* Desktop Left Curriculum Rail (Exact 296px Flush Column) */}
      <aside aria-label="Curriculum index" className="hidden lg:block bg-white dark:bg-zinc-900">
        {renderLessonIndex('desktop-lesson-search')}
      </aside>

      {/* Right Reading & Simulator Workspace (Fills to Exact Right Edge) */}
      <article className="min-w-0 flex flex-col justify-between">
        <div>
          {/* Hero Lesson Header with Single Entrance */}
          <header
            data-enter
            className="border-b border-neutral-200 px-5 py-6 sm:px-8 sm:py-7 dark:border-zinc-800 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 dark:text-zinc-400">
                <span className="font-semibold text-teal-800 dark:text-teal-300">
                  {TRACK_LABELS[activeTopic.track]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeTopic.level}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeTopic.readMinutes} min study</span>
              </div>

              <button
                type="button"
                onClick={() => onToggleTopicComplete(activeTopic.id)}
                className={`inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-semibold active:scale-[0.98] whitespace-nowrap shrink-0 transition-all duration-150 ${
                  isCompleted
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                    : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800'
                }`}
              >
                <BookCheck className="h-3.5 w-3.5" />
                <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <h1
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-zinc-50 leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {activeTopic.order}. {activeTopic.title}
              </h1>
              <p className="text-[15px] text-neutral-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
                {activeTopic.subtitle}
              </p>
            </div>
          </header>

          {/* Flush Underline Step Navigation Bar */}
          <div
            className="flex items-center justify-between gap-4 border-b border-neutral-200 bg-neutral-50/50 px-5 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950/40 overflow-x-auto"
            role="tablist"
            aria-label="Lesson study steps"
          >
            <div className="flex items-center gap-6 shrink-0">
              {GUIDED_STEPS.map((step) => {
                const active = lessonStep === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setLessonStep(step.id)}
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
              aria-selected={lessonStep === 'all'}
              onClick={() => setLessonStep('all')}
              className={`relative min-h-[44px] py-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                lessonStep === 'all'
                  ? 'text-neutral-950 font-semibold dark:text-zinc-50'
                  : 'text-neutral-500 hover:text-neutral-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <span>View All Steps</span>
              {lessonStep === 'all' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-neutral-950 dark:bg-zinc-100"
                />
              )}
            </button>
          </div>

          {/* Active Step Workspace Body (Flush Hairline Sections, Zero Nested Borders) */}
          <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
            {/* STEP 1: INTERACTIVE MODEL + MENTAL CUES */}
            {(lessonStep === 'visual' || lessonStep === 'all') && (
              <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-8">
                {activeTopic.simulator && activeTopic.simulatorTitle && activeTopic.simulatorSummary && (
                  <SimulatorHost
                    kind={activeTopic.simulator}
                    title={activeTopic.simulatorTitle}
                    summary={activeTopic.simulatorSummary}
                  />
                )}

                {activeTopic.visualCues.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-zinc-50">
                      Core Mental Models
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeTopic.visualCues.map((cue) => (
                        <div
                          key={cue.cueLabel}
                          className="rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60 space-y-2 min-w-0"
                        >
                          <div className="text-xs font-mono font-semibold text-teal-800 dark:text-teal-300">
                            {cue.cueLabel}
                          </div>
                          <h3 className="font-display text-base font-semibold text-neutral-950 dark:text-zinc-50">
                            {cue.title}
                          </h3>
                          <p className="text-sm text-neutral-600 dark:text-zinc-300 leading-relaxed">
                            <InlineProse text={cue.explanation} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!activeTopic.simulator && (
                  <div className="space-y-3">
                    <h2 className="font-display text-lg font-bold text-neutral-950 dark:text-zinc-50">
                      Architectural Invariants
                    </h2>
                    <ul className="divide-y divide-neutral-200/80 dark:divide-zinc-800 text-sm text-neutral-700 dark:text-zinc-300">
                      {activeTopic.theoreticalDeepDive.keyInvariants.map((inv, idx) => (
                        <li key={idx} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                          <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums shrink-0">
                            0{idx + 1}.
                          </span>
                          <span className="leading-relaxed min-w-0">
                            <InlineProse text={inv} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* STEP 2: CORE MECHANICS */}
            {(lessonStep === 'theory' || lessonStep === 'all') && (
              <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-7">
                <div className="space-y-4 max-w-3xl">
                  <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                    {activeTopic.theoreticalDeepDive.heading}
                  </h2>
                  <div className="space-y-4 text-[15px] sm:text-base text-neutral-700 dark:text-zinc-300 leading-relaxed">
                    {activeTopic.theoreticalDeepDive.paragraphs.map((p, idx) => (
                      <p key={idx}>
                        <InlineProse text={p} />
                      </p>
                    ))}
                  </div>
                </div>

                <div className="rounded-md bg-neutral-50 p-5 sm:p-6 dark:bg-zinc-950/60 space-y-3">
                  <h3 className="font-display text-base font-bold text-neutral-950 dark:text-zinc-50">
                    Interview Invariants Checklist
                  </h3>
                  <ul className="divide-y divide-neutral-200/80 dark:divide-zinc-800 text-sm text-neutral-700 dark:text-zinc-300">
                    {activeTopic.theoreticalDeepDive.keyInvariants.map((inv, idx) => (
                      <li key={idx} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums shrink-0">
                          0{idx + 1}.
                        </span>
                        <span className="leading-relaxed min-w-0">
                          <InlineProse text={inv} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* STEP 3: PRODUCTION CODE */}
            {(lessonStep === 'code' || lessonStep === 'all') && (
              <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                      {activeTopic.practicalImplementation.heading}
                    </h2>
                    <p className="text-sm text-neutral-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                      {activeTopic.practicalImplementation.summary}
                    </p>
                  </div>

                  {examples.length > 1 && (
                    <div
                      className="inline-flex w-fit rounded-md bg-neutral-100 p-1 dark:bg-zinc-800 shrink-0"
                      role="tablist"
                    >
                      {examples.map((ex, idx) => (
                        <button
                          key={ex.label}
                          type="button"
                          role="tab"
                          aria-selected={safeExampleIdx === idx}
                          onClick={() => setActiveExampleIndex(idx)}
                          className={`min-h-[36px] sm:min-h-[32px] rounded-sm px-3 py-1 text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            safeExampleIdx === idx
                              ? 'bg-white text-neutral-950 shadow-xs dark:bg-zinc-950 dark:text-zinc-50'
                              : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                          }`}
                        >
                          {ex.language.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {activeExample && (
                  <CodeBlock
                    label={activeExample.label}
                    language={activeExample.language}
                    code={activeExample.code}
                    caption={activeExample.caption}
                  />
                )}
              </section>
            )}

            {/* STEP 4: PITFALLS & PRACTICE */}
            {(lessonStep === 'pitfalls' || lessonStep === 'all') && (
              <section className="px-5 py-6 sm:px-8 sm:py-8 space-y-7">
                <div className="space-y-4">
                  <h2 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                    Failure Modes & Production Fixes
                  </h2>
                  <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
                    {activeTopic.pitfalls.map((pitfall) => (
                      <div key={pitfall.title} className="py-5 first:pt-0 last:pb-0 space-y-3.5">
                        <h3 className="font-display text-base font-semibold text-neutral-950 dark:text-zinc-50">
                          {pitfall.title}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-sm leading-relaxed">
                          <div className="rounded-md bg-rose-50/80 p-4 dark:bg-rose-950/30 min-w-0">
                            <div className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                              Symptom
                            </div>
                            <p className="mt-1.5 text-neutral-700 dark:text-zinc-200 text-[13px]">
                              <InlineProse text={pitfall.symptom} />
                            </p>
                          </div>
                          <div className="rounded-md bg-amber-50/80 p-4 dark:bg-amber-950/30 min-w-0">
                            <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                              Root Cause
                            </div>
                            <p className="mt-1.5 text-neutral-700 dark:text-zinc-200 text-[13px]">
                              <InlineProse text={pitfall.rootCause} />
                            </p>
                          </div>
                          <div className="rounded-md bg-emerald-50/80 p-4 dark:bg-emerald-950/30 min-w-0">
                            <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                              Production Fix
                            </div>
                            <p className="mt-1.5 text-neutral-700 dark:text-zinc-200 text-[13px]">
                              <InlineProse text={pitfall.fix} />
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Practice Action Strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-md bg-neutral-50 p-5 dark:bg-zinc-950/60">
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-neutral-950 dark:text-zinc-50">
                      Verify your recall
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-zinc-400">
                      Write the production pattern from memory or quiz yourself on this track.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenQuestionsForTrack(activeTopic.track)}
                      className="inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 whitespace-nowrap shrink-0 transition-all duration-150"
                    >
                      <HelpCircle className="h-4 w-4" />
                      <span>Practice Questions</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDrill(activeTopic.linkedDrillId)}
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

        {/* Flush Equal-Edge Step & Lesson Footer */}
        <footer className="border-t border-neutral-200 bg-neutral-50/50 px-5 py-5 sm:px-8 dark:border-zinc-800 dark:bg-zinc-950/40 space-y-4">
          {lessonStep !== 'all' && (
            <div className="flex items-center justify-between gap-3">
              {prevStep ? (
                <button
                  type="button"
                  onClick={() => goToStep(prevStep.id)}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Previous: {prevStep.label}</span>
                </button>
              ) : (
                <div />
              )}

              {nextStep ? (
                <button
                  type="button"
                  onClick={() => goToStep(nextStep.id)}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                >
                  <span>Continue to {nextStep.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                nextTopic && (
                  <button
                    type="button"
                    onClick={() => handleSelectTopic(nextTopic.id)}
                    className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-md bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 active:scale-[0.98] dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400 transition-all duration-150"
                  >
                    <span>Start Lesson {nextTopic.order}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {prevTopic ? (
              <button
                type="button"
                onClick={() => handleSelectTopic(prevTopic.id)}
                className="min-h-[56px] flex items-center gap-3 rounded-md border border-neutral-200 bg-white px-4 py-3 text-left hover:-translate-y-0.5 hover:border-neutral-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 transition-all duration-150"
              >
                <ArrowLeft className="h-4 w-4 text-neutral-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400">
                    Previous Lesson
                  </div>
                  <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-100 truncate">
                    {prevTopic.order}. {prevTopic.title}
                  </div>
                </div>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextTopic && (
              <button
                type="button"
                onClick={() => handleSelectTopic(nextTopic.id)}
                className="min-h-[56px] flex items-center justify-between gap-3 rounded-md border border-neutral-200 bg-white px-4 py-3 text-left hover:-translate-y-0.5 hover:border-teal-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400 transition-all duration-150"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-teal-700 dark:text-teal-400">
                    Next Lesson
                  </div>
                  <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-100 truncate">
                    {nextTopic.order}. {nextTopic.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
              </button>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
