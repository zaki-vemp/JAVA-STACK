import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { HeaderNav } from './components/HeaderNav';
import { MockInterviewModal } from './components/MockInterviewModal';
import { FULL_STACK_LAYERS } from './data/fullStackMap';
import { INTERVIEW_QUESTIONS } from './data/interviewQuestions';
import { JAVA_INTERVIEW_QUESTIONS } from './data/interview/java';
import { SPRING_INTERVIEW_QUESTIONS } from './data/interview/spring';
import { SYNTAX_DRILLS } from './data/syntaxDrills';
import { DOC_TOPICS } from './data/topics';
import {
  AppSection,
  MasteryStatus,
  type InterviewQuestion,
  TechTrack,
  type StudyProgressState,
} from './types/curriculum';
import { computeOverallReadiness, computeTrackMetrics } from './utils/studyProgress';
import { IMPORT_DATABASE, readImportedQuestions, saveImportedQuestions } from './utils/importedQuestionStore';

const DocumentationView = lazy(() => import('./components/DocumentationView').then((module) => ({ default: module.DocumentationView })));
const FullStackMapView = lazy(() => import('./components/FullStackMapView').then((module) => ({ default: module.FullStackMapView })));
const SpringBootGuideView = lazy(() => import('./components/SpringBootGuideView').then((module) => ({ default: module.SpringBootGuideView })));
const SyntaxStudioView = lazy(() => import('./components/SyntaxStudioView').then((module) => ({ default: module.SyntaxStudioView })));

const InterviewBankView = lazy(() => import('./components/InterviewBankView').then((module) => ({ default: module.InterviewBankView })));

const QuestionImportDialog = lazy(() => import('./components/QuestionImportDialog').then((module) => ({ default: module.QuestionImportDialog })));

const STORAGE_KEY = 'stackatlas-study-progress-v1';
const THEME_STORAGE_KEY = 'stackatlas-theme-v1';
const BUILT_IN_QUESTIONS = [
  ...INTERVIEW_QUESTIONS, ...JAVA_INTERVIEW_QUESTIONS, ...SPRING_INTERVIEW_QUESTIONS,
];
const BUILT_IN_IDS = new Set(BUILT_IN_QUESTIONS.map(({ id }) => id.toLowerCase()));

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
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.Overview);
  const [activeTopicId, setActiveTopicId] = useState<string>(DOC_TOPICS[0].id);
  const [activeDrillId, setActiveDrillId] = useState<string>(SYNTAX_DRILLS[0].id);
  const [interviewTrackFilter, setInterviewTrackFilter] = useState<TechTrack | 'all'>('all');
  const [importOpen, setImportOpen] = useState(false);
  const [imported, setImported] = useState<InterviewQuestion[]>([]);
  const importChannel = useRef<BroadcastChannel | null>(null);
  const [importNotice, setImportNotice] = useState('');
  const [importedOnly, setImportedOnly] = useState(false);
  const [bankSession, setBankSession] = useState(0);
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

  useEffect(() => {
    let mounted = true;
    function refreshQuestions() {
      void readImportedQuestions().then((questions) => {
        if (mounted) setImported(questions);
      }).catch(() => {
        // Opening or saving a batch reports browser storage failures.
      });
    }

    refreshQuestions();
    const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(IMPORT_DATABASE) : null;
    importChannel.current = channel;
    channel?.addEventListener('message', refreshQuestions);
    return () => {
      mounted = false;
      channel?.close();
      importChannel.current = null;
    };
  }, []);

  const visibleImports = useMemo(
    () => imported.filter(({ id }) => !BUILT_IN_IDS.has(id.toLowerCase())),
    [imported],
  );
  const importedIds = useMemo(() => new Set(visibleImports.map(({ id }) => id)), [visibleImports]);
  const questions = useMemo(() => [...BUILT_IN_QUESTIONS, ...visibleImports], [visibleImports]);
  const tracks = useMemo(
    () => computeTrackMetrics(DOC_TOPICS, SYNTAX_DRILLS, questions, progress),
    [questions, progress],
  );

  const readiness = useMemo(
    () =>
      computeOverallReadiness(
        DOC_TOPICS,
        SYNTAX_DRILLS,
        questions,
        progress
      ),
    [questions, progress]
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
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  function openQuestionBank(track: TechTrack | 'all', importedOnly = false) {
    setInterviewTrackFilter(track);
    setImportedOnly(importedOnly);
    setBankSession((session) => session + 1);
    setActiveSection(AppSection.InterviewBank);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function selectSection(section: AppSection) {
    setImportNotice('');
    if (section === AppSection.InterviewBank) {
      openQuestionBank('all');
      return;
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  async function importQuestions(batch: InterviewQuestion[]) {
    const updated = await saveImportedQuestions(batch, BUILT_IN_QUESTIONS);
    setImported(updated);
    importChannel.current?.postMessage('questions saved');
    openQuestionBank('all', true);
    setImportNotice(`Imported ${batch.length} ${batch.length === 1 ? 'question' : 'questions'} into this browser.`);
  }

  const handleJumpToDocs = (topicId: string) => {
    setActiveTopicId(topicId);
    setActiveSection(AppSection.Architecture);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div id="top" className="workspace-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <HeaderNav
        activeSection={activeSection}
        dark={isDark}
        onSelectSection={selectSection}
        onOpenMockInterview={() => setMockOpen(true)}
        onImport={() => setImportOpen(true)}
        onToggleTheme={() => setIsDark((dark) => !dark)}
      />

      <main id="main-content" className="workspace-main" tabIndex={-1}>
        <div className="workspace-content wrap">
          <div role="status" className={importNotice && activeSection === AppSection.InterviewBank ? 'import-notice' : 'sr-only'}>
            {activeSection === AppSection.InterviewBank && importNotice}
          </div>
          {activeSection === AppSection.Overview ? (
            <DashboardView
              nextTopic={DOC_TOPICS.find((topic) => !progress.completedTopics.includes(topic.id))}
              tracks={tracks}
              readiness={readiness}
              onNavigate={selectSection}
              onOpenTopic={handleJumpToDocs}
              onOpenTrack={openQuestionBank}
              onStartMock={() => setMockOpen(true)}
            />
          ) : (
            <div className="app-frame study-frame">
              <Suspense fallback={<p className="p-6 text-sm" role="status">Loading study material…</p>}>
                {activeSection === AppSection.Architecture && (
                  <DocumentationView
                    topics={DOC_TOPICS}
                    activeTopicId={activeTopicId}
                    onSelectTopic={setActiveTopicId}
                    completedTopics={progress.completedTopics}
                    onToggleTopicComplete={handleToggleTopicComplete}
                    onOpenDrill={handleOpenDrill}
                    onOpenQuestionsForTrack={openQuestionBank}
                  />
                )}
                {activeSection === AppSection.SpringBoot && (
                  <SpringBootGuideView onOpenDrill={handleOpenDrill} onOpenSpringQuestions={openQuestionBank} />
                )}
                {activeSection === AppSection.InterviewBank && (
                  <InterviewBankView
                    key={bankSession}
                    questions={questions}
                    importedIds={importedIds}
                    startWithImported={importedOnly}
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
                  <FullStackMapView layers={FULL_STACK_LAYERS} onJumpToDocs={handleJumpToDocs} />
                )}
              </Suspense>
            </div>
          )}
          <footer className="workspace-footer">Study progress and imported questions are saved in this browser.</footer>
        </div>
      </main>

      <MockInterviewModal
        isOpen={mockOpen}
        onClose={() => setMockOpen(false)}
        questions={questions}
        onRecordStatus={handleUpdateQuestionStatus}
      />
      {importOpen && (
        <Suspense fallback={null}>
          <QuestionImportDialog
            existingQuestions={questions}
            savedQuestions={visibleImports}
            onImport={importQuestions}
            onClose={() => setImportOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
