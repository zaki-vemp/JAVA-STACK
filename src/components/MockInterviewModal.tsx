import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import {
  MasteryStatus,
  TechTrack,
  type InterviewQuestion,
} from '../types/curriculum';
import { generateMockInterviewSet, TRACK_LABELS } from '../utils/studyProgress';
import { InlineProse } from './InlineProse';

interface MockInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: InterviewQuestion[];
  onRecordStatus: (questionId: string, status: MasteryStatus) => void;
}

export function MockInterviewModal({
  isOpen,
  onClose,
  questions,
  onRecordStatus,
}: MockInterviewModalProps) {
  const [selectedTrack, setSelectedTrack] = useState<TechTrack | 'all'>('all');
  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [grades, setGrades] = useState<Record<string, 'strong' | 'review'>>({});

  const sessionQuestions = useMemo(
    () => generateMockInterviewSet(questions, selectedTrack, 5),
    [questions, selectedTrack]
  );

  if (!isOpen) return null;

  const isFinished = started && currentIdx >= sessionQuestions.length;
  const activeQuestion = sessionQuestions[currentIdx];

  const handleGrade = (result: 'strong' | 'review') => {
    if (!activeQuestion) return;
    setGrades((prev) => ({ ...prev, [activeQuestion.id]: result }));
    onRecordStatus(
      activeQuestion.id,
      result === 'strong' ? MasteryStatus.Mastered : MasteryStatus.Review
    );
    setAnswerRevealed(false);
    setCurrentIdx((i) => i + 1);
  };

  const handleRestart = () => {
    setStarted(false);
    setCurrentIdx(0);
    setAnswerRevealed(false);
    setGrades({});
  };

  const strongCount = Object.values(grades).filter((g) => g === 'strong').length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mock-interview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-lg border border-neutral-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-zinc-800">
          <div>
            <h2
              id="mock-interview-title"
              className="font-display text-lg font-bold text-neutral-950 dark:text-zinc-50"
            >
              Mock Technical Interview
            </h2>
            <p className="text-xs text-neutral-500 dark:text-zinc-400">
              5-question timed drill updating your curriculum progress
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mock interview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {!started ? (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
                  Select Interview Track
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTrack('all')}
                    className={`min-h-[44px] rounded-md border px-3.5 py-2.5 text-xs font-medium text-left transition-colors ${
                      selectedTrack === 'all'
                        ? 'border-teal-600 bg-teal-50/75 text-neutral-950 font-semibold dark:border-teal-400 dark:bg-teal-950/35 dark:text-zinc-50'
                        : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 dark:border-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    Full-Stack Mix
                  </button>
                  {Object.values(TechTrack).map((track) => (
                    <button
                      key={track}
                      type="button"
                      onClick={() => setSelectedTrack(track)}
                      className={`min-h-[44px] rounded-md border px-3.5 py-2.5 text-xs font-medium text-left transition-colors ${
                        selectedTrack === track
                          ? 'border-teal-600 bg-teal-50/75 text-neutral-950 font-semibold dark:border-teal-400 dark:bg-teal-950/35 dark:text-zinc-50'
                          : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 dark:border-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {TRACK_LABELS[track]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-md bg-neutral-50 p-4 text-xs sm:text-sm text-neutral-600 dark:bg-zinc-950/60 dark:text-zinc-300 leading-relaxed">
                Speak your answer out loud covering both the runtime mechanism (theory) and what you would ship in production (practical), then reveal the rubric to grade yourself.
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setStarted(true);
                    setCurrentIdx(0);
                    setAnswerRevealed(false);
                    setGrades({});
                  }}
                  className="min-h-[44px] rounded-md bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                >
                  Begin {sessionQuestions.length}-Question Drill
                </button>
              </div>
            </div>
          ) : isFinished ? (
            <div className="space-y-5 text-center py-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-bold text-neutral-950 dark:text-zinc-50">
                  Session Complete
                </h3>
                <p className="text-sm text-neutral-600 dark:text-zinc-300 tabular-nums">
                  You rated <span className="font-semibold text-neutral-950 dark:text-zinc-50">{strongCount}</span> of{' '}
                  {sessionQuestions.length} answers as Strong. Your Question Bank statuses have been updated.
                </p>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Start New Session</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-md bg-neutral-950 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                >
                  Close Session
                </button>
              </div>
            </div>
          ) : (
            activeQuestion && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-zinc-400">
                    <span className="font-mono font-medium tabular-nums">
                      Question {currentIdx + 1} of {sessionQuestions.length}
                    </span>
                    <span>
                      {TRACK_LABELS[activeQuestion.track]} · {activeQuestion.level}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-sm bg-neutral-200 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-teal-700 dark:bg-teal-400 transition-all duration-300"
                      style={{ width: `${Math.round(((currentIdx + 1) / sessionQuestions.length) * 100)}%` }}
                    />
                  </div>
                </div>

                <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-zinc-50 leading-snug">
                  <InlineProse text={activeQuestion.prompt} />
                </h3>

                <div className="rounded-md bg-neutral-50 px-4 py-3 text-xs sm:text-sm text-neutral-600 dark:bg-zinc-950/60 dark:text-zinc-300 leading-relaxed">
                  <span className="font-semibold text-neutral-950 dark:text-zinc-100">
                    Interviewer Signal:{' '}
                  </span>
                  <InlineProse text={activeQuestion.whatTheyTest} />
                </div>

                {!answerRevealed ? (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setAnswerRevealed(true)}
                      className="min-h-[44px] rounded-md bg-neutral-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
                    >
                      Reveal Answer Rubric
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 border-t border-neutral-200 pt-5 dark:border-zinc-800">
                    <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60 space-y-1.5">
                      <div className="font-display text-xs font-bold text-neutral-950 dark:text-zinc-100">
                        Theoretical Foundation
                      </div>
                      <p className="text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed">
                        <InlineProse text={activeQuestion.theoreticalAnswer} />
                      </p>
                    </div>
                    <div className="rounded-md bg-teal-50/60 p-4 dark:bg-teal-950/25 space-y-1.5">
                      <div className="font-display text-xs font-bold text-teal-950 dark:text-teal-200">
                        Practical Production Answer
                      </div>
                      <p className="text-sm text-neutral-800 dark:text-zinc-200 leading-relaxed">
                        <InlineProse text={activeQuestion.practicalAnswer} />
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <span className="text-xs font-medium text-neutral-600 dark:text-zinc-400">
                        Grade your recall:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleGrade('review')}
                          className="min-h-[42px] rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 active:scale-[0.98] dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 transition-all duration-150"
                        >
                          Mark Needs Review
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGrade('strong')}
                          className="min-h-[42px] rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 active:scale-[0.98] transition-all duration-150"
                        >
                          Mark Strong Answer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
