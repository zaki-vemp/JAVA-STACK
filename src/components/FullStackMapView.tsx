import { useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import type { FullStackLayerNode } from '../types/curriculum';
import { CodeBlock } from './CodeBlock';
import { InlineProse } from './InlineProse';

interface FullStackMapViewProps {
  layers: FullStackLayerNode[];
  onJumpToDocs: (topicId: string) => void;
}

const LAYER_TO_TOPIC: Record<string, string> = {
  'fs-client': 'fullstack-integration-performance',
  'fs-security': 'spring-security-jwt',
  'fs-controller': 'java-modern-idioms',
  'fs-service-tx': 'spring-transactional-proxies',
  'fs-pool': 'java-jvm-virtual-threads',
  'fs-postgres': 'postgres-mvcc-isolation',
};

export function FullStackMapView({ layers, onJumpToDocs }: FullStackMapViewProps) {
  const [selectedId, setSelectedId] = useState<string>(layers[0].id);
  const [flowPaused, setFlowPaused] = useState<boolean>(false);

  const activeIdx = Math.max(
    0,
    layers.findIndex((l) => l.id === selectedId)
  );
  const active = layers[activeIdx] ?? layers[0];

  const prevLayer = activeIdx > 0 ? layers[activeIdx - 1] : null;
  const nextLayer = activeIdx < layers.length - 1 ? layers[activeIdx + 1] : null;

  return (
    <div className="divide-y divide-neutral-200 dark:divide-zinc-800">
      {/* Flush Header */}
      <div
        data-enter
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-5 py-6 sm:px-8"
      >
        <div className="space-y-1.5">
          <h1
            className="font-display text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-zinc-50 tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            End-to-End Request Architecture
          </h1>
          <p className="text-sm text-neutral-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
            Trace a production request from React/TypeScript through Spring Security, CGLIB Proxies, Virtual Threads, HikariCP, and PostgreSQL MVCC storage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFlowPaused((p) => !p)}
          className="inline-flex min-h-[38px] sm:min-h-[34px] w-fit items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 whitespace-nowrap shrink-0 transition-all duration-150"
        >
          {flowPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{flowPaused ? 'Resume Signal' : 'Pause Signal'}</span>
        </button>
      </div>

      {/* Animated Request Signal Bus + Flush 6-Stage Pipeline Grid */}
      <div className="bg-neutral-50/50 dark:bg-zinc-950/40">
        {/* Live SVG Signal Pulse Line across 6 Stages (Desktop) */}
        <div className="hidden lg:block px-8 pt-5 pb-2" aria-hidden="true">
          <svg viewBox="0 0 1200 24" className="w-full h-6 overflow-visible">
            <line
              x1="80"
              y1="12"
              x2="1120"
              y2="12"
              className="stroke-neutral-200 dark:stroke-zinc-800"
              strokeWidth="2"
            />
            <line
              x1="80"
              y1="12"
              x2="1120"
              y2="12"
              className={`stroke-teal-600 dark:stroke-teal-400 ${
                flowPaused ? 'signal-dash-paused' : 'signal-dash'
              }`}
              strokeWidth="2"
            />
            {layers.map((layer, idx) => {
              const cx = 80 + idx * 208;
              const isSelected = layer.id === active.id;
              return (
                <circle
                  key={layer.id}
                  cx={cx}
                  cy="12"
                  r={isSelected ? 6 : 4}
                  className={
                    isSelected
                      ? 'fill-teal-700 dark:fill-teal-400'
                      : 'fill-neutral-300 dark:fill-zinc-700'
                  }
                />
              );
            })}
          </svg>
        </div>

        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200 dark:divide-zinc-800 border-t lg:border-t-0 border-neutral-200 dark:border-zinc-800"
          role="tablist"
          aria-label="Full-stack architectural layers"
        >
          {layers.map((layer) => {
            const isSelected = layer.id === active.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedId(layer.id)}
                className={`min-h-[90px] p-4 text-left transition-colors flex flex-col justify-between gap-2 min-w-0 ${
                  isSelected
                    ? 'bg-white text-neutral-950 dark:bg-zinc-900 dark:text-zinc-50'
                    : 'text-neutral-700 hover:bg-white/70 dark:text-zinc-400 dark:hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-xs font-mono">
                  <span
                    className={`font-semibold tabular-nums ${
                      isSelected
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-neutral-500 dark:text-zinc-500'
                    }`}
                  >
                    {layer.stepNumber}
                  </span>
                  <span className="text-neutral-500 dark:text-zinc-400 tabular-nums truncate">
                    {layer.latencyBudget.split(' ')[0]} ms
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold leading-snug">
                    {layer.layerName}
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-500 dark:text-zinc-400 truncate">
                    {layer.technologies.slice(0, 2).join(' · ')}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Flush 2-Column Active Layer Deep Dive */}
      <div className="lg:grid lg:grid-cols-12 lg:divide-x lg:divide-neutral-200 dark:lg:divide-zinc-800">
        <div className="lg:col-span-7 p-5 sm:p-8 space-y-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4 dark:border-zinc-800">
            <div>
              <div className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400">
                Stage {active.stepNumber} of 0{layers.length} · Budget: {active.latencyBudget}
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-neutral-950 dark:text-zinc-50">
                {active.layerName}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onJumpToDocs(LAYER_TO_TOPIC[active.id] ?? 'spring-transactional-proxies')}
              className="inline-flex min-h-[40px] sm:min-h-[36px] w-fit items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 whitespace-nowrap shrink-0 transition-all duration-150"
            >
              <span>Open Study Lesson</span>
              <ArrowRight className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
            </button>
          </div>

          <div className="text-xs text-neutral-500 dark:text-zinc-400">
            Core Technologies:{' '}
            <span className="font-medium text-neutral-900 dark:text-zinc-200">
              {active.technologies.join(' · ')}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
              Architectural Responsibility
            </h3>
            <p className="text-[15px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
              <InlineProse text={active.theoreticalRole} />
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-neutral-950 dark:text-zinc-50">
              Production Checklist
            </h3>
            <ul className="divide-y divide-neutral-200/80 dark:divide-zinc-800 text-sm text-neutral-700 dark:text-zinc-300">
              {active.practicalResponsibilities.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 mt-0.5 tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed min-w-0">
                    <InlineProse text={item} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div className="rounded-md bg-rose-50/80 p-4 dark:bg-rose-950/30 space-y-1.5">
              <div className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                Common Failure Mode
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
                <InlineProse text={active.failureMode} />
              </p>
            </div>
            <div className="rounded-md bg-teal-50/70 p-4 dark:bg-teal-950/30 space-y-1.5">
              <div className="text-xs font-semibold text-teal-900 dark:text-teal-300">
                Interview Verification Prompt
              </div>
              <p className="text-xs sm:text-[13px] text-neutral-700 dark:text-zinc-300 leading-relaxed">
                <InlineProse text={active.interviewCheck} />
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              disabled={!prevLayer}
              onClick={() => prevLayer && setSelectedId(prevLayer.id)}
              className="inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 transition-all duration-150"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{prevLayer ? `Previous: ${prevLayer.layerName}` : 'Start of Flow'}</span>
            </button>
            <button
              type="button"
              disabled={!nextLayer}
              onClick={() => nextLayer && setSelectedId(nextLayer.id)}
              className="inline-flex min-h-[42px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-950 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-all duration-150"
            >
              <span>{nextLayer ? `Next: ${nextLayer.layerName}` : 'End of Flow'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 p-5 sm:p-8 min-w-0 border-t lg:border-t-0 border-neutral-200 dark:border-zinc-800">
          <CodeBlock
            label={active.codePreview.label}
            language={active.codePreview.language}
            code={active.codePreview.code}
          />
        </div>
      </div>
    </div>
  );
}
