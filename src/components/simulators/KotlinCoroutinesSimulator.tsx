import { useState } from 'react';
import { Pause, Play, RotateCcw, Zap } from 'lucide-react';

type ScopeMode = 'coroutineScope' | 'supervisorScope';

export function KotlinCoroutinesSimulator() {
  const [scopeMode, setScopeMode] = useState<ScopeMode>('coroutineScope');
  const [childBFailed, setChildBFailed] = useState<boolean>(false);
  const [signalPaused, setSignalPaused] = useState<boolean>(false);

  const propagatedFailure = childBFailed && scopeMode === 'coroutineScope';
  const parentState = propagatedFailure ? 'Failed (Propagated)' : 'Active / Awaiting';
  const childAState = propagatedFailure
    ? 'Cancelled (Sibling Aborted)'
    : 'Completed (Profile Loaded)';
  const childBState = childBFailed ? 'Failed (HttpTimeoutException)' : 'Active (Fetching Orders)';
  const childCState = propagatedFailure
    ? 'Cancelled (Sibling Aborted)'
    : 'Completed (Badges Loaded)';

  const dashClass = signalPaused ? 'signal-dash-paused' : 'signal-dash';

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div
          className="inline-flex w-fit rounded-md bg-neutral-100 p-1 dark:bg-zinc-950"
          role="group"
          aria-label="Kotlin coroutine scope type"
        >
          {(['coroutineScope', 'supervisorScope'] as ScopeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setScopeMode(mode)}
              className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-mono font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                scopeMode === mode
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setChildBFailed(true)}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Fail Child B (Orders API)</span>
          </button>
          <button
            type="button"
            onClick={() => setSignalPaused((p) => !p)}
            aria-pressed={signalPaused}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            {signalPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{signalPaused ? 'Resume Signal' : 'Pause Signal'}</span>
          </button>
          <button
            type="button"
            onClick={() => setChildBFailed(false)}
            aria-label="Reset coroutine tree"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Tree</span>
          </button>
        </div>
      </div>

      {/* Job Hierarchy Tree */}
      <div className="space-y-0">
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-md px-4 py-3.5 transition-colors ${
            propagatedFailure
              ? 'bg-rose-50/80 dark:bg-rose-950/30'
              : 'bg-neutral-50 dark:bg-zinc-950/60'
          }`}
        >
          <div>
            <div className="text-xs font-mono text-neutral-500 dark:text-zinc-400">Parent Scope</div>
            <div className="text-sm font-semibold font-mono text-neutral-950 dark:text-zinc-100">
              {scopeMode} ({scopeMode === 'coroutineScope' ? 'Job' : 'SupervisorJob'})
            </div>
          </div>
          <span
            className={`text-xs font-mono font-semibold ${
              propagatedFailure
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {parentState}
          </span>
        </div>

        {/* SVG Hub-and-Branches Cancellation Signal Diagram (Desktop) */}
        <div className="hidden md:block px-2" aria-hidden="true">
          <svg viewBox="0 0 900 44" className="w-full h-11 overflow-visible">
            {/* Branch to Child A */}
            <path
              d="M 450 0 L 450 20 L 150 20 L 150 44"
              fill="none"
              strokeWidth="2"
              strokeDasharray="5 5"
              className={`${
                propagatedFailure
                  ? 'stroke-amber-600 dark:stroke-amber-400'
                  : 'stroke-teal-700 dark:stroke-teal-400'
              } ${dashClass}`}
            />
            {/* Branch to Child B */}
            <line
              x1="450"
              y1="0"
              x2="450"
              y2="44"
              strokeWidth="2.2"
              strokeDasharray="5 5"
              className={`${
                childBFailed
                  ? 'stroke-rose-600 dark:stroke-rose-400'
                  : 'stroke-teal-700 dark:stroke-teal-400'
              } ${dashClass}`}
            />
            {/* Branch to Child C */}
            <path
              d="M 450 0 L 450 20 L 750 20 L 750 44"
              fill="none"
              strokeWidth="2"
              strokeDasharray="5 5"
              className={`${
                propagatedFailure
                  ? 'stroke-amber-600 dark:stroke-amber-400'
                  : 'stroke-teal-700 dark:stroke-teal-400'
              } ${dashClass}`}
            />
            <circle
              cx="450"
              cy="20"
              r="4"
              className={
                propagatedFailure
                  ? 'fill-rose-600 dark:fill-rose-400'
                  : 'fill-teal-700 dark:fill-teal-400'
              }
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3 md:mt-0">
          {[
            { name: 'Child A: async { fetchProfile() }', state: childAState },
            { name: 'Child B: async { fetchOrders() }', state: childBState },
            { name: 'Child C: async { fetchBadges() }', state: childCState },
          ].map((child) => {
            const isFailed = child.state.startsWith('Failed');
            const isCancelled = child.state.startsWith('Cancelled');
            return (
              <div
                key={child.name}
                className={`rounded-md p-4 text-xs space-y-1.5 min-w-0 transition-colors ${
                  isFailed
                    ? 'bg-rose-50/85 dark:bg-rose-950/35'
                    : isCancelled
                      ? 'bg-amber-50/85 dark:bg-amber-950/35'
                      : 'bg-neutral-50 dark:bg-zinc-950/60'
                }`}
              >
                <div className="font-mono font-medium text-neutral-900 dark:text-zinc-200 break-words">
                  {child.name}
                </div>
                <div
                  className={`font-mono font-semibold ${
                    isFailed
                      ? 'text-rose-700 dark:text-rose-400'
                      : isCancelled
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {child.state}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 rounded-md bg-neutral-50 px-4 py-3 text-xs sm:text-[13px] text-neutral-700 dark:bg-zinc-950/60 dark:text-zinc-300 leading-relaxed">
          {!childBFailed
            ? 'All three child coroutines run concurrently on Dispatchers.IO. Click "Fail Child B (Orders API)" to compare cancellation propagation.'
            : scopeMode === 'coroutineScope'
              ? 'With standard Job (coroutineScope), Child B failing immediately cancels the parent and aborts Child A & Child C—preventing wasted downstream calls when the whole response cannot succeed.'
              : 'With SupervisorJob (supervisorScope), Child B failure is isolated. Child A and Child C finish normally, allowing graceful partial fallback.'}
        </p>
      </div>
    </div>
  );
}
