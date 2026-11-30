import { useState } from 'react';
import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import {
  INITIAL_CIRCUIT_SNAPSHOT,
  stepCircuitBreaker,
  type CircuitBreakerSnapshot,
} from '../../utils/simulatorEngine';

export function ResilienceOutboxSimulator() {
  const [cb, setCb] = useState<CircuitBreakerSnapshot>(INITIAL_CIRCUIT_SNAPSHOT);

  const stateBadgeStyle =
    cb.state === 'CLOSED'
      ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50/85 dark:bg-emerald-950/35'
      : cb.state === 'OPEN'
        ? 'text-rose-800 dark:text-rose-300 bg-rose-50/85 dark:bg-rose-950/35'
        : 'text-amber-800 dark:text-amber-300 bg-amber-50/85 dark:bg-amber-950/35';

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600 dark:text-zinc-300">
        This model uses four calls as its minimum and two successful probes to recover.
        In Resilience4j, probe limits and thresholds are configurable. By default a call triggers the transition after cooldown.
      </p>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCb((s) => stepCircuitBreaker(s, 'success'))}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Record Success</span>
          </button>
          <button
            type="button"
            onClick={() => setCb((s) => stepCircuitBreaker(s, 'failure'))}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 active:scale-[0.98] whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Inject Failure</span>
          </button>
          <button
            type="button"
            onClick={() => setCb((s) => stepCircuitBreaker(s, 'wait_cooldown'))}
            disabled={cb.state !== 'OPEN'}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-100 px-3.5 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-40 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Advance Cooldown</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCb(stepCircuitBreaker(cb, 'reset'))}
          aria-label="Reset circuit breaker"
          className="inline-flex min-h-[44px] sm:min-h-[38px] w-fit items-center gap-1.5 rounded-md bg-neutral-100 px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 transition-all cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Breaker</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className={`rounded-md p-4 ${stateBadgeStyle}`}>
          <div className="text-xs font-mono opacity-80">Circuit State</div>
          <div className="mt-1 text-xl font-bold font-mono">{cb.state}</div>
          <div className="mt-2 text-xs">Threshold: 50% over 6-call sliding window</div>
        </div>

        <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60">
          <div className="text-xs font-mono text-neutral-500 dark:text-zinc-400">
            Sliding Window (Last 6 Calls)
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {cb.windowResults.map((ok, i) => (
              <span
                key={i}
                className={`inline-flex h-7 w-9 items-center justify-center rounded-sm font-mono text-xs font-semibold ${
                  ok
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                {ok ? 'OK' : 'ERR'}
              </span>
            ))}
          </div>
          <div className="mt-2.5 text-xs font-mono text-neutral-600 dark:text-zinc-300 tabular-nums">
            Failure Rate: {cb.failureRatePercent}%
          </div>
        </div>

        <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60">
          <div className="text-xs font-mono text-neutral-500 dark:text-zinc-400">
            Protection Summary
          </div>
          <div className="mt-2.5 space-y-2 text-xs">
            <div className="flex justify-between gap-2">
              <span className="text-neutral-600 dark:text-zinc-400">Short-circuited calls</span>
              <span className="font-mono font-semibold text-neutral-950 dark:text-zinc-100 tabular-nums">
                {cb.blockedCalls}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-neutral-600 dark:text-zinc-400">Fallbacks executed</span>
              <span className="font-mono font-semibold text-neutral-950 dark:text-zinc-100 tabular-nums">
                {cb.fallbackCalls}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-md bg-neutral-50 px-4 py-3 text-xs sm:text-[13px] text-neutral-700 dark:bg-zinc-950/60 dark:text-zinc-300">
        <span className="font-semibold text-neutral-950 dark:text-zinc-100">Latest Transition: </span>
        {cb.lastEvent}
      </div>
    </div>
  );
}
