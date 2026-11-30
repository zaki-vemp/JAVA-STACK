import { useEffect, useMemo, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { DocumentationView } from './components/DocumentationView';
import { FullStackMapView } from './components/FullStackMapView';
import { HeaderNav } from './components/HeaderNav';
import { InterviewBankView } from './components/InterviewBankView';
import { MockInterviewModal } from './components/MockInterviewModal';
import { SpringBootGuideView } from './components/SpringBootGuideView';
import { SyntaxStudioView } from './components/SyntaxStudioView';
import { FULL_STACK_LAYERS } from './data/fullStackMap';
import { INTERVIEW_QUESTIONS } from './data/interviewQuestions';
import { SYNTAX_DRILLS } from './data/syntaxDrills';
import { DOC_TOPICS } from './data/topics';
import {
  AppSection,
  MasteryStatus,
  TechTrack,
  type StudyProgressState,
} from './types/curriculum';
import { computeOverallReadiness } from './utils/studyProgress';

const STORAGE_KEY = 'stackatlas-study-progress-v1';
const THEME_STORAGE_KEY = 'stackatlas-theme-v1';

const DEFAULT_PROGRESS: StudyProgressState = {
  completedTopics: [],
  solvedDrills: [],
  questionStatus: {},
};

function loadSavedProgress(): StudyProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StudyProgressState>;
    return {
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      solvedDrills: Array.isArray(parsed.solvedDrills) ? parsed.solvedDrills : [],
      questionStatus:
        parsed.questionStatus && typeof parsed.questionStatus === 'object'
          ? parsed.questionStatus
          : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function loadInitialTheme(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.Architecture);
  const [activeTopicId, setActiveTopicId] = useState<string>(DOC_TOPICS[0].id);
  const [activeDrillId, setActiveDrillId] = useState<string>(SYNTAX_DRILLS[0].id);
  const [interviewTrackFilter, setInterviewTrackFilter] = useState<TechTrack | 'all'>('all');
  const [mockOpen, setMockOpen] = useState<boolean>(false);
  const [progress, setProgress] = useState<StudyProgressState>(() => loadSavedProgress());
  const [isDark, setIsDark] = useState<boolean>(() => loadInitialTheme());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in restricted iframe sandboxes
    }
  }, [progress]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const readiness = useMemo(
    () =>
      computeOverallReadiness(
        DOC_TOPICS,
        SYNTAX_DRILLS,
        INTERVIEW_QUESTIONS,
        progress
      ),
    [progress]
  );

  const handleToggleTopicComplete = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.completedTopics.includes(topicId);
      return {
        ...prev,
        completedTopics: exists
          ? prev.completedTopics.filter((id) => id !== topicId)
          : [...prev.completedTopics, topicId],
      };
    });
  };

  const handleMarkDrillSolved = (drillId: string) => {
    setProgress((prev) => {
      if (prev.solvedDrills.includes(drillId)) return prev;
      return {
        ...prev,
        solvedDrills: [...prev.solvedDrills, drillId],
      };
    });
  };

  const handleUpdateQuestionStatus = (questionId: string, status: MasteryStatus) => {
    setProgress((prev) => ({
      ...prev,
      questionStatus: {
        ...prev.questionStatus,
        [questionId]: status,
      },
    }));
  };

  const handleOpenDrill = (drillId: string) => {
    setActiveDrillId(drillId);
    setActiveSection(AppSection.SyntaxStudio);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuestionsForTrack = (track: TechTrack) => {
    setInterviewTrackFilter(track);
    setActiveSection(AppSection.InterviewBank);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToDocs = (topicId: string) => {
    setActiveTopicId(topicId);
    setActiveSection(AppSection.Architecture);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-neutral-50 text-neutral-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-neutral-950 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-2 focus:outline-teal-500 dark:focus:bg-white dark:focus:text-neutral-950"
      >
        Skip to main content
      </a>

      <HeaderNav
        activeSection={activeSection}
        onSelectSection={(section) => {
          if (section === AppSection.InterviewBank) {
            setInterviewTrackFilter('all');
          }
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'auto' });
        }}
        onOpenMockInterview={() => setMockOpen(true)}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-7"
      >
        {/* Unified App-Frame Shell: Equal Left & Right Edges across all views */}
        <div className="rounded-lg border border-neutral-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
          {/* Flush Top Workspace Utility Strip */}
          <div
            role="region"
            aria-label="Study progress bar"
            className="flex items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/80 px-4 sm:px-6 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
              <span className="text-xs font-medium text-neutral-600 dark:text-zinc-400 whitespace-nowrap shrink-0">
                <span className="hidden sm:inline">Curriculum </span>Progress
              </span>
              <div className="h-1.5 flex-1 rounded-sm bg-neutral-200 dark:bg-zinc-800 overflow-hidden min-w-[44px] sm:min-w-[96px]">
                <div
                  className="h-full bg-teal-700 dark:bg-teal-400 transition-all duration-300"
                  style={{
                    width: `${Math.max(readiness.percent, readiness.completedCount > 0 ? 4 : 0)}%`,
                  }}
                />
              </div>
              <div className="text-xs font-mono text-neutral-700 dark:text-zinc-300 tabular-nums whitespace-nowrap shrink-0">
                <span
                  className="font-semibold text-neutral-950 dark:text-zinc-50"
                  data-testid="overall-readiness-percent"
                >
                  {readiness.percent}%
                </span>{' '}
                <span className="text-neutral-500 dark:text-zinc-400">
                  ({readiness.completedCount}/{readiness.totalCount})
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex min-h-[38px] sm:min-h-[32px] items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 whitespace-nowrap shrink-0 transition-all duration-150"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-neutral-600" />
              )}
              <span>
                {isDark ? 'Light' : 'Dark'}
                <span className="hidden sm:inline"> Theme</span>
              </span>
            </button>
          </div>

          {/* Active Study Workspace Inside Unified Shell */}
          {activeSection === AppSection.Architecture && (
            <DocumentationView
              topics={DOC_TOPICS}
              activeTopicId={activeTopicId}
              onSelectTopic={setActiveTopicId}
              completedTopics={progress.completedTopics}
              onToggleTopicComplete={handleToggleTopicComplete}
              onOpenDrill={handleOpenDrill}
              onOpenQuestionsForTrack={handleOpenQuestionsForTrack}
            />
          )}

          {activeSection === AppSection.SpringBoot && (
            <SpringBootGuideView
              onOpenDrill={handleOpenDrill}
              onOpenSpringQuestions={handleOpenQuestionsForTrack}
            />
          )}

          {activeSection === AppSection.InterviewBank && (
            <InterviewBankView
              questions={INTERVIEW_QUESTIONS}
              progress={progress}
              initialTrackFilter={interviewTrackFilter}
              onUpdateQuestionStatus={handleUpdateQuestionStatus}
            />
          )}

          {activeSection === AppSection.SyntaxStudio && (
            <SyntaxStudioView
              drills={SYNTAX_DRILLS}
              activeDrillId={activeDrillId}
              onSelectDrill={setActiveDrillId}
              solvedDrills={progress.solvedDrills}
              onMarkDrillSolved={handleMarkDrillSolved}
            />
          )}

          {activeSection === AppSection.FullStackMap && (
            <FullStackMapView
              layers={FULL_STACK_LAYERS}
              onJumpToDocs={handleJumpToDocs}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-neutral-200 bg-white py-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-[1360px] flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-neutral-500 dark:text-zinc-400">
          <span>StackAtlas — Java 21, Kotlin, Spring Boot 3 & PostgreSQL Engineering Reference</span>
          <span>Study progress stored locally in your browser</span>
        </div>
      </footer>

      <MockInterviewModal
        isOpen={mockOpen}
        onClose={() => setMockOpen(false)}
        questions={INTERVIEW_QUESTIONS}
        onRecordStatus={handleUpdateQuestionStatus}
      />
    </div>
  );
}
