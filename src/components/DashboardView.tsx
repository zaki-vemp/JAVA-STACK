import { useEffect, useRef } from 'react';
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Atom, BookOpen, Braces, CircleHelp, Code2, Coffee,
  Database, FileCode, GitBranch, Play, SquareCode, Target, Workflow,
} from 'lucide-react';
import { AppSection, TechTrack, type DocTopic } from '../types/curriculum';
import type { TrackSummaryMetric } from '../utils/studyProgress';

interface DashboardViewProps {
  nextTopic: DocTopic | undefined;
  tracks: TrackSummaryMetric[];
  readiness: { completedCount: number; totalCount: number; percent: number };
  onNavigate: (section: AppSection) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenTrack: (track: TechTrack) => void;
  onStartMock: () => void;
}

const TRACK_ICONS = {
  [TechTrack.Java]: Coffee,
  [TechTrack.Kotlin]: Braces,
  [TechTrack.SpringBoot]: Workflow,
  [TechTrack.PostgreSQL]: Database,
  [TechTrack.FullStack]: GitBranch,
  [TechTrack.React]: Atom,
  [TechTrack.JavaScript]: SquareCode,
  [TechTrack.TypeScript]: FileCode,
};

export function DashboardView({
  nextTopic, tracks, readiness, onNavigate, onOpenTopic, onOpenTrack, onStartMock,
}: DashboardViewProps) {
  const spotlight = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = spotlight.current;
    if (!frame) return;
    let disposed = false;
    let stop = () => {};
    const moduleUrl = `${import.meta.env.BASE_URL}assets/moments/moments.js`;
    void import(/* @vite-ignore */ moduleUrl).then(async ({ mount }) => {
      if (disposed) return;
      const moment = await mount(frame);
      if (disposed) moment?.destroy?.();
      else stop = () => moment?.destroy?.();
    }).catch(() => {
      // The static dashboard artwork remains visible if the motion asset fails.
    });
    return () => {
      disposed = true;
      stop();
    };
  }, []);

  const metrics = [
    { label: 'Study topics', count: 'topicsTotal', done: 'topicsCompleted', verb: 'completed', icon: BookOpen, section: AppSection.Architecture },
    { label: 'Interview questions', count: 'questionsTotal', done: 'questionsMastered', verb: 'mastered', icon: CircleHelp, section: AppSection.InterviewBank },
    { label: 'Code drills', count: 'drillsTotal', done: 'drillsSolved', verb: 'solved', icon: Code2, section: AppSection.SyntaxStudio },
  ] as const;

  return (
    <div className="dashboard">
      <section className="dashboard-hero hero" data-enter aria-labelledby="dashboard-heading">
        <div className="dashboard-hero-copy">
          <div className="hero-kicker">Technical interview practice</div>
          <h1 id="dashboard-heading">Full-stack interview prep</h1>
          <p>Study across {tracks.length} tracks, from Java and Spring Boot to React, JavaScript, and TypeScript.</p>
          <div className="hero-actions">
            <button className="workspace-button workspace-button-primary" type="button" onClick={() => onNavigate(AppSection.Architecture)}>
              Open study guide <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="workspace-button hero-secondary" type="button" onClick={onStartMock}>
              <Play size={15} aria-hidden="true" /> Start mock interview
            </button>
          </div>
        </div>
        <div className="dashboard-hero-visual app-frame" aria-hidden="true">
          <div className="map-spotlight" ref={spotlight} data-moment="cursor-spotlight" data-moment-opts='{"rest":[0.51,0.5],"radius":265,"grid":false}' />
          <div className="map-grid" />
          <div className="map-orbit map-orbit-outer" />
          <div className="map-orbit map-orbit-middle" />
          <div className="map-orbit map-orbit-inner" />
          <div className="map-axis map-axis-horizontal" />
          <div className="map-axis map-axis-vertical" />
          <div className="map-core"><Braces size={43} strokeWidth={1.55} /></div>
          <span className="map-node map-node-java"><Coffee size={15} /> Java 21</span>
          <span className="map-node map-node-spring"><Workflow size={15} /> Spring Boot</span>
          <span className="map-node map-node-postgres"><Database size={15} /> PostgreSQL</span>
          <span className="map-point map-point-a" /><span className="map-point map-point-b" />
          <span className="map-index">Application stack <ArrowDownRight size={14} /></span>
        </div>
      </section>

      <section className="dashboard-metrics" aria-label="Study metrics">
        {metrics.map(({ label, count, done, verb, icon: Icon, section }) => (
          <button className="metric-card" key={section} type="button" onClick={() => onNavigate(section)}>
            <span className="metric-top">
              <span className="metric-icon"><Icon size={17} aria-hidden="true" /></span>
              <ArrowUpRight className="metric-arrow" size={16} aria-hidden="true" />
            </span>
            <strong>{tracks.reduce((sum, track) => sum + track[count], 0)}</strong>
            <span className="metric-label">{label}</span>
            <span className="metric-detail">{tracks.reduce((sum, track) => sum + track[done], 0)} {verb}</span>
          </button>
        ))}
        <div className="metric-card progress-metric">
          <div className="metric-top"><span className="metric-icon"><Target size={17} aria-hidden="true" /></span></div>
          <strong data-testid="overall-readiness-percent">{readiness.percent}%</strong>
          <span className="metric-label">Overall progress</span>
          <span className="metric-detail">{readiness.completedCount} of {readiness.totalCount} complete</span>
        </div>
      </section>

      <div className="dashboard-columns">
        <section className="dashboard-panel" aria-labelledby="tracks-heading">
          <div className="panel-heading">
            <h2 id="tracks-heading">Question tracks</h2>
            <button className="dashboard-link" type="button" onClick={() => onNavigate(AppSection.InterviewBank)}>
              Browse bank <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
          {tracks.map((track) => {
            const Icon = TRACK_ICONS[track.track];
            const masteredPercent = track.questionsTotal
              ? Math.round(track.questionsMastered / track.questionsTotal * 100)
              : 0;
            return (
              <button className="track-row" type="button" key={track.track} onClick={() => onOpenTrack(track.track)}>
                <span className="track-icon" data-track={track.track}><Icon size={19} aria-hidden="true" /></span>
                <span className="track-name"><strong>{track.label}</strong><small>{track.questionsTotal} questions</small></span>
                <span className="track-completion" aria-label={`${masteredPercent}% mastered`}>
                  <span className="track-bar" aria-hidden="true"><i style={{ width: `${masteredPercent}%` }} /></span>
                  <span>{masteredPercent}%</span>
                </span>
                <ArrowUpRight className="track-arrow" size={16} aria-hidden="true" />
              </button>
            );
          })}
        </section>
        <section className="dashboard-panel next-panel" aria-labelledby="next-heading">
          <div className="panel-heading"><h2 id="next-heading">Continue studying</h2></div>
          {nextTopic ? (
            <div className="next-content">
              <span className="next-icon"><BookOpen size={26} strokeWidth={1.7} aria-hidden="true" /></span>
              <span className="next-meta">Up next <span aria-hidden="true">·</span> {nextTopic.readMinutes} min read</span>
              <h3>{nextTopic.title}</h3>
              <p>{nextTopic.subtitle}</p>
              <button className="workspace-button" type="button" onClick={() => onOpenTopic(nextTopic.id)}>
                Read topic <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="next-content">
              <p>You’ve completed the study guide. Keep practicing in the question bank.</p>
              <button className="workspace-button" type="button" onClick={() => onNavigate(AppSection.InterviewBank)}>
                Browse questions <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
