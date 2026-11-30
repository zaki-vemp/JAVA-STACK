import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { computeMvccTimeline, type IsolationMode } from '../../utils/simulatorEngine';

const ISOLATION_OPTIONS: { id: IsolationMode; label: string }[] = [
  { id: 'READ_COMMITTED', label: 'READ COMMITTED' },
  { id: 'REPEATABLE_READ', label: 'REPEATABLE READ' },
  { id: 'SERIALIZABLE', label: 'SERIALIZABLE' },
];

export function PostgresMvccSimulator() {
  const [isolation, setIsolation] = useState<IsolationMode>('READ_COMMITTED');
  const [stepIndex, setStepIndex] = useState<number>(4);

  const timeline = useMemo(() => computeMvccTimeline(isolation), [isolation]);
  const current = timeline[stepIndex];

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div
          className="inline-flex flex-wrap gap-1 rounded-md bg-neutral-100 p-1 dark:bg-zinc-950"
          role="group"
          aria-label="PostgreSQL isolation level"
        >
          {ISOLATION_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setIsolation(opt.id)}
              className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-mono font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isolation === opt.id
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
            disabled={stepIndex === 0}
            aria-label="Previous MVCC step"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous Step</span>
          </button>
          <button
            type="button"
            onClick={() => setStepIndex((s) => Math.min(timeline.length - 1, s + 1))}
            disabled={stepIndex === timeline.length - 1}
            aria-label="Next MVCC step"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1 rounded-md bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all cursor-pointer"
          >
            <span>Next Step</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIndex(0)}
            aria-label="Reset MVCC timeline"
            className="inline-flex min-h-[44px] sm:min-h-[38px] min-w-[44px] sm:min-w-[38px] items-center justify-center rounded-md bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Timeline Step Selector Strip */}
      <div className="grid grid-cols-5 gap-2">
        {timeline.map((item) => (
          <button
            key={item.stepIndex}
            type="button"
            onClick={() => setStepIndex(item.stepIndex)}
            className={`min-h-[44px] sm:min-h-[40px] rounded-md px-2 py-2 text-center text-xs transition-colors cursor-pointer ${
              item.stepIndex === stepIndex
                ? 'bg-neutral-950 text-white font-semibold dark:bg-zinc-100 dark:text-zinc-950'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-zinc-950/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            <div className="font-mono tabular-nums">T{item.stepIndex}</div>
          </button>
        ))}
      </div>

      {/* Heap Page + Transaction Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs mb-3">
            <span className="font-display font-semibold text-neutral-950 dark:text-zinc-100">
              Heap Page 0 (accounts table)
            </span>
            <span className="font-mono text-neutral-500 dark:text-zinc-400 shrink-0 tabular-nums">
              {current.tuples.length} physical tuple(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[400px] text-left text-xs font-mono border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="py-2 pr-3">ctid</th>
                  <th className="py-2 pr-3">xmin</th>
                  <th className="py-2 pr-3">xmax</th>
                  <th className="py-2 pr-3">balance</th>
                  <th className="py-2">Visibility</th>
                </tr>
              </thead>
              <tbody>
                {current.tuples.map((tuple) => (
                  <tr
                    key={tuple.ctid}
                    className="border-b border-neutral-200/70 last:border-0 dark:border-zinc-800/70"
                  >
                    <td className="py-2.5 pr-3 text-neutral-700 dark:text-zinc-300 tabular-nums">
                      {tuple.ctid}
                    </td>
                    <td className="py-2.5 pr-3 text-neutral-700 dark:text-zinc-300 tabular-nums">
                      {tuple.xmin}
                    </td>
                    <td className="py-2.5 pr-3 text-neutral-700 dark:text-zinc-300 tabular-nums">
                      {tuple.xmax ?? '0'}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-neutral-950 dark:text-zinc-100 tabular-nums">
                      ${tuple.balance}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`font-sans font-semibold ${
                          tuple.status === 'live'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : tuple.status === 'uncommitted'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-neutral-500 dark:text-zinc-400'
                        }`}
                      >
                        {tuple.status === 'live'
                          ? 'Live Tuple'
                          : tuple.status === 'uncommitted'
                            ? 'Uncommitted (xid 202)'
                            : 'Old (may remain visible)'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-display font-semibold text-neutral-950 dark:text-zinc-100">
              Concurrent Sessions
            </span>
            <span className="font-mono font-medium text-teal-700 dark:text-teal-400">
              {isolation}
            </span>
          </div>

          <div className="divide-y divide-neutral-200 dark:divide-zinc-800 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="font-mono text-neutral-600 dark:text-zinc-300">
                Tx A (xid 201) Read
              </span>
              <span
                className="font-mono font-semibold text-neutral-950 dark:text-zinc-50 tabular-nums"
                data-testid="mvcc-txa-read"
              >
                {current.txAReadValue !== null ? `$${current.txAReadValue}` : 'Not read yet'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="font-mono text-neutral-600 dark:text-zinc-300">
                Tx B (xid 202) Writer
              </span>
              <span className="font-mono font-semibold text-neutral-950 dark:text-zinc-50 capitalize">
                {current.txBStatus}
              </span>
            </div>
          </div>

          <div className="pt-1 text-xs leading-relaxed">
            <span className="text-neutral-500 dark:text-zinc-400">Observed Behavior: </span>
            <span className="font-semibold text-neutral-950 dark:text-zinc-100">
              {current.anomalyTag}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-md bg-neutral-50 px-4 py-3.5 dark:bg-zinc-950/60">
        <div className="font-display text-xs font-semibold text-neutral-950 dark:text-zinc-100">
          Step {current.stepIndex}: {current.title}
        </div>
        <p className="mt-1 text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed">
          {current.description}
        </p>
      </div>
    </div>
  );
}
