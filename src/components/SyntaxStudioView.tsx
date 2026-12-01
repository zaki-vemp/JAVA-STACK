import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Play,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { TechTrack, type SyntaxDrill } from '../types/curriculum';
import { TRACK_LABELS } from '../utils/studyProgress';
import {
  evaluateBugSelection,
  evaluateSyntaxDrill,
  type EvaluationOutcome,
} from '../utils/syntaxEvaluator';
import { CodeBlock } from './CodeBlock';
import { InlineProse } from './InlineProse';

interface SyntaxStudioViewProps {
  drills: SyntaxDrill[];
  activeDrillId: string;
  onSelectDrill: (drillId: string) => void;
  solvedDrills: string[];
  onMarkDrillSolved: (drillId: string) => void;
}

export function SyntaxStudioView({
  drills,
  activeDrillId,
  onSelectDrill,
  solvedDrills,
  onMarkDrillSolved,
}: SyntaxStudioViewProps) {
  const [trackFilter, setTrackFilter] = useState<TechTrack | 'all'>('all');
  const [codeDraft, setCodeDraft] = useState<string>('');
  const [evaluation, setEvaluation] = useState<EvaluationOutcome | null>(null);
  const [selectedBugOption, setSelectedBugOption] = useState<string | null>(null);
  const [bugEvaluated, setBugEvaluated] = useState<boolean>(false);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const filteredDrills = useMemo(() => {
    if (trackFilter === 'all') return drills;
    return drills.filter((d) => d.track === trackFilter);
  }, [drills, trackFilter]);

  const activeDrill =
    drills.find((d) => d.id === activeDrillId) ?? filteredDrills[0] ?? drills[0];

  const activeIdx = drills.findIndex((d) => d.id === activeDrill.id);
  const prevDrill = activeIdx > 0 ? drills[activeIdx - 1] : null;
  const nextDrill = activeIdx >= 0 && activeIdx < drills.length - 1 ? drills[activeIdx + 1] : null;

  useEffect(() => {
    setCodeDraft(activeDrill.starterCode);
    setEvaluation(null);
    setSelectedBugOption(null);
    setBugEvaluated(false);
    setShowSolution(false);
  }, [activeDrill.id, activeDrill.starterCode]);

  const handleSelectDrill = (id: string) => {
    onSelectDrill(id);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleValidate = () => {
    if (activeDrill.mode === 'write') {
      const outcome = evaluateSyntaxDrill(codeDraft, activeDrill);
      setEvaluation(outcome);
      if (outcome.passed) {
        onMarkDrillSolved(activeDrill.id);
      }
    } else {
      setBugEvaluated(true);
      const outcome = evaluateBugSelection(activeDrill, selectedBugOption);
      if (outcome.answered && outcome.isCorrect) {
        onMarkDrillSolved(activeDrill.id);
      }
    }
  };

  const handleLoadSolution = () => {
    setCodeDraft(activeDrill.solutionCode);
    setShowSolution(true);
    setEvaluation(null);
  };

  const handleReset = () => {
    setCodeDraft(activeDrill.starterCode);
    setEvaluation(null);
    setSelectedBugOption(null);
    setBugEvaluated(false);
    setShowSolution(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = codeDraft.substring(0, start) + '    ' + codeDraft.substring(end);
      setCodeDraft(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 4;
      });
    }
  };

  const lineCount = Math.max(12, codeDraft.split('\n').length);
  const bugResult = bugEvaluated
    ? evaluateBugSelection(activeDrill, selectedBugOption)
    : null;
  const isSolved = solvedDrills.includes(activeDrill.id);

  const renderDrillPickerList = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter drills by stack">
        <button
          type="button"
          onClick={() => setTrackFilter('all')}
          className={`min-h-[36px] sm:min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            trackFilter === 'all'
              ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 dark:bg-zinc-800 dark:text-zinc-300'
          }`}
        >
          All ({drills.length})
        </button>
        {Object.values(TechTrack).filter((track) => drills.some((drill) => drill.track === track)).map((track) => (
          <button
            key={track}
            type="button"
            onClick={() => setTrackFilter(track)}
            className={`min-h-[36px] sm:min-h-[32px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              trackFilter === track
                ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200/80 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            {TRACK_LABELS[track]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {filteredDrills.map((drill) => {
          const selected = drill.id === activeDrill.id;
          const solved = solvedDrills.includes(drill.id);
          return (
            <button
              key={drill.id}
              type="button"
              onClick={() => handleSelectDrill(drill.id)}
              className={`min-h-[56px] rounded-md border px-3.5 py-3 text-left transition-colors ${
                selected
                  ? 'border-teal-600 bg-teal-50/70 text-neutral-950 dark:border-teal-400 dark:bg-teal-950/30 dark:text-zinc-50'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-zinc-400">
                <span className="truncate">
                  {TRACK_LABELS[drill.track]} · {drill.mode === 'write' ? 'Write Syntax' : 'Spot the Bug'}
                </span>
                {solved && (
                  <CheckCircle2
                    aria-label="Solved"
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                  />
                )}
              </div>
              <div className={`mt-1 text-sm ${selected ? 'font-semibold' : 'font-medium'}`}>
                {drill.title}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
      {/* Flush Top Drill Control Bar */}
      <div
        data-enter
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-6"
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-2 rounded-md border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 transition-all duration-150"
          >
            <span>Select Drill ({solvedDrills.length}/{drills.length})</span>
            <ChevronDown className="h-4 w-4 text-teal-700 dark:text-teal-400" />
          </button>

          <div className="min-w-0">
            <div className="text-[11px] font-mono text-neutral-500 dark:text-zinc-400 tabular-nums">
              Drill {activeIdx + 1} of {drills.length} · {TRACK_LABELS[activeDrill.track]}
            </div>
            <div className="text-sm font-semibold text-neutral-950 dark:text-zinc-50 truncate">
              {activeDrill.title}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!prevDrill}
            onClick={() => prevDrill && handleSelectDrill(prevDrill.id)}
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous Drill</span>
          </button>
          <button
            type="button"
            disabled={!nextDrill}
            onClick={() => nextDrill && handleSelectDrill(nextDrill.id)}
            className="inline-flex min-h-[40px] sm:min-h-[36px] items-center gap-1 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
          >
            <span>Next Drill</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Drill Picker Dialog */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Browse syntax and debugging drills"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-neutral-950/60 sm:p-4 backdrop-blur-xs"
        >
          <div className="w-full sm:max-w-3xl max-h-[85vh] flex flex-col rounded-t-lg sm:rounded-lg border border-neutral-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-zinc-800">
              <div>
                <h2 className="font-display text-base font-bold text-neutral-950 dark:text-zinc-50">
                  Choose a Practice Drill
                </h2>
                <p className="text-xs text-neutral-500 dark:text-zinc-400 tabular-nums">
                  {solvedDrills.length} of {drills.length} drills completed
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close drill browser"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 pb-8">{renderDrillPickerList()}</div>
          </div>
        </div>
      )}

      {/* Flush 2-Pane Split Studio (Prompt + Results Left | Editor / Bug Review Right) */}
      <div className="lg:grid lg:grid-cols-12 lg:divide-x lg:divide-neutral-200 dark:lg:divide-zinc-800">
        {/* Left Pane: Task Brief, Checklist & Validation Output */}
        <section className="lg:col-span-5 p-5 sm:p-7 space-y-6 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-zinc-400">
                <span className="font-semibold text-teal-800 dark:text-teal-300">
                  {TRACK_LABELS[activeDrill.track]}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{activeDrill.language}</span>
                <span aria-hidden="true">·</span>
                <span>{activeDrill.level}</span>
              </div>
              {isSolved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Solved</span>
                </span>
              )}
            </div>

            <h1
              className="font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-zinc-50 leading-snug"
              style={{ textWrap: 'balance' }}
            >
              {activeDrill.title}
            </h1>

            <p className="text-sm sm:text-[15px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
              <InlineProse text={activeDrill.prompt} />
            </p>

            {activeDrill.mode === 'write' && activeDrill.checks.length > 0 && (
              <div className="border-t border-neutral-200 pt-4 dark:border-zinc-800 space-y-2.5">
                <div className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">
                  Verification Checklist ({activeDrill.checks.length} checks)
                </div>
                <ul className="space-y-1.5 text-xs text-neutral-600 dark:text-zinc-400">
                  {activeDrill.checks.map((check, idx) => (
                    <li key={check.id} className="flex items-start gap-2 leading-relaxed">
                      <span className="font-mono text-teal-700 dark:text-teal-400 tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{check.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Live Evaluation Results */}
          {evaluation && (
            <div
              data-testid="syntax-evaluation-panel"
              className={`rounded-md p-4 sm:p-5 space-y-4 ${
                evaluation.passed
                  ? 'bg-emerald-50/85 dark:bg-emerald-950/35'
                  : 'bg-amber-50/85 dark:bg-amber-950/35'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-zinc-50">
                  {evaluation.passed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0" />
                  )}
                  <span>{evaluation.summaryMessage}</span>
                </div>
                <span className="font-mono text-xs font-semibold text-neutral-800 dark:text-zinc-200 tabular-nums">
                  {evaluation.passedCount}/{evaluation.totalCount} ({evaluation.scorePercent}%)
                </span>
              </div>

              <ul className="divide-y divide-neutral-200/80 dark:divide-zinc-800 rounded-md bg-white dark:bg-zinc-900 px-3.5 text-xs">
                {evaluation.results.map((res) => (
                  <li key={res.id} className="flex items-start justify-between gap-3 py-2.5">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-medium text-neutral-900 dark:text-zinc-100">
                        {res.description}
                      </div>
                      {!res.passed && (
                        <div className="text-rose-700 dark:text-rose-400 leading-relaxed">
                          <InlineProse text={res.message} />
                        </div>
                      )}
                    </div>
                    <span
                      className={`font-mono font-semibold shrink-0 ${
                        res.passed
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {res.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </li>
                ))}
              </ul>

              {evaluation.passed && (
                <p className="text-xs text-neutral-700 dark:text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-neutral-950 dark:text-zinc-100">
                    Interview rationale:{' '}
                  </span>
                  <InlineProse text={activeDrill.explanation} />
                </p>
              )}
            </div>
          )}

          {bugResult && bugResult.answered && (
            <div
              data-testid="bug-evaluation-panel"
              className={`rounded-md p-4 sm:p-5 space-y-2 ${
                bugResult.isCorrect
                  ? 'bg-emerald-50/85 dark:bg-emerald-950/35'
                  : 'bg-rose-50/85 dark:bg-rose-950/35'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-zinc-50">
                {bugResult.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-700 dark:text-rose-400" />
                )}
                <span>{bugResult.isCorrect ? 'Accurate Root Cause' : 'Not Quite Right'}</span>
              </div>
              <p className="text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed">
                <InlineProse text={bugResult.rationale} />
              </p>
            </div>
          )}
        </section>

        {/* Right Pane: Code Editor or Bug Inspection */}
        <section className="lg:col-span-7 p-5 sm:p-7 space-y-5 min-w-0 border-t lg:border-t-0 border-neutral-200 dark:border-zinc-800">
          {activeDrill.mode === 'write' ? (
            <div className="rounded-md border border-zinc-800 bg-[#111317] overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-800 bg-[#171A21] px-4 py-2.5">
                <span className="font-mono text-xs text-zinc-300">
                  {activeDrill.language} buffer · Tab = 4 spaces
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[38px] sm:min-h-[32px] items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all duration-150"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Editor</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadSolution}
                    className="inline-flex min-h-[38px] sm:min-h-[32px] items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all duration-150"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Load Solution</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleValidate}
                    className="inline-flex min-h-[38px] sm:min-h-[32px] items-center gap-1.5 rounded-md bg-teal-500 px-3.5 py-1 text-xs font-semibold text-zinc-950 hover:bg-teal-400 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all duration-150"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Validate Syntax</span>
                  </button>
                </div>
              </div>

              <div className="flex font-mono text-[13px] leading-6 overflow-x-auto">
                <div
                  aria-hidden="true"
                  className="select-none border-r border-zinc-800 bg-[#111317] px-3 py-4 text-right text-zinc-600 tabular-nums shrink-0"
                >
                  {Array.from({ length: lineCount }, (_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                <label htmlFor="syntax-code-editor" className="sr-only">
                  Code editor for {activeDrill.title}
                </label>
                <textarea
                  id="syntax-code-editor"
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  spellCheck={false}
                  wrap="off"
                  rows={Math.max(14, lineCount)}
                  className="w-full min-w-0 resize-y overflow-x-auto whitespace-pre bg-[#111317] p-4 text-zinc-100 leading-6 font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <CodeBlock
                label="Code Under Review"
                language={activeDrill.language}
                code={activeDrill.starterCode}
              />

              <div className="space-y-3.5">
                <div className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
                  Select the root cause diagnosis
                </div>

                <div className="divide-y divide-neutral-200 dark:divide-zinc-800 rounded-md border border-neutral-200 dark:border-zinc-800 overflow-hidden">
                  {activeDrill.bugOptions?.map((opt, idx) => {
                    const chosen = selectedBugOption === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedBugOption(opt.id);
                          setBugEvaluated(false);
                        }}
                        className={`w-full min-h-[52px] px-4 py-3 text-left text-sm transition-colors flex items-start gap-3 ${
                          chosen
                            ? 'bg-teal-50/75 text-neutral-950 font-medium dark:bg-teal-950/35 dark:text-zinc-50'
                            : 'bg-white text-neutral-700 hover:bg-neutral-50 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/60'
                        }`}
                      >
                        <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 shrink-0">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="min-w-0 leading-relaxed">
                          {opt.label.includes('`') ? <InlineProse text={opt.label} /> : opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleValidate}
                    className="inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-950 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Check Diagnosis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSolution((s) => !s)}
                    className="inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{showSolution ? 'Hide Fixed Code' : 'Show Fixed Code'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {showSolution && (
            <CodeBlock
              label="Reference Production Solution"
              language={activeDrill.language}
              code={activeDrill.solutionCode}
              caption={activeDrill.explanation}
            />
          )}
        </section>
      </div>
    </div>
  );
}
