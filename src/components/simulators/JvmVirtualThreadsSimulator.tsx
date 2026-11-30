import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export function JvmVirtualThreadsSimulator() {
  const [concurrentRequests, setConcurrentRequests] = useState<number>(1200);
  const [usesSynchronizedPinning, setUsesSynchronizedPinning] = useState<boolean>(false);

  const platformPoolLimit = 200; // Typical Tomcat max-threads
  const carrierCores = 8;

  const platformQueued = Math.max(0, concurrentRequests - platformPoolLimit);
  const platformStackMb = Math.min(concurrentRequests, platformPoolLimit) * 1; // ~1MB per OS thread
  const virtualHeapMb = Math.round((concurrentRequests * 3) / 1024); // ~3KB per parked continuation
  const effectiveThroughput = usesSynchronizedPinning
    ? `${carrierCores} concurrent I/O calls (Carrier Pinned)`
    : `${concurrentRequests} concurrent I/O calls (Unmounted cleanly)`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <label
              htmlFor="vt-concurrency-slider"
              className="font-medium text-neutral-700 dark:text-zinc-300"
            >
              Concurrent Blocking I/O Requests (200ms JDBC / HTTP wait)
            </label>
            <span className="font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums shrink-0">
              {concurrentRequests} reqs
            </span>
          </div>
          <input
            id="vt-concurrency-slider"
            type="range"
            min={50}
            max={4000}
            step={50}
            value={concurrentRequests}
            onChange={(e) => setConcurrentRequests(Number(e.target.value))}
            className="w-full accent-teal-700 dark:accent-teal-400 cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={() => setUsesSynchronizedPinning((v) => !v)}
          className={`min-h-[44px] sm:min-h-[40px] rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all active:scale-[0.98] cursor-pointer ${
            usesSynchronizedPinning
              ? 'bg-amber-100 text-amber-950 hover:bg-amber-200/80 dark:bg-amber-950/50 dark:text-amber-200'
              : 'bg-neutral-950 text-white hover:bg-neutral-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'
          }`}
        >
          Lock Mode: {usesSynchronizedPinning ? 'synchronized (Pinned)' : 'ReentrantLock (Unmounted)'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Platform Threads Panel */}
        <div className="rounded-md bg-neutral-50 p-4 sm:p-5 dark:bg-zinc-950/60 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-semibold text-neutral-950 dark:text-zinc-100">
              Platform Thread Pool (1:1 OS Threads)
            </span>
            <span
              className={`text-xs font-mono font-semibold shrink-0 ${
                platformQueued > 0
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {platformQueued > 0 ? 'Pool Saturated' : 'Within Pool'}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>Active Tomcat Worker Threads</span>
              <span className="font-mono font-medium text-neutral-950 dark:text-zinc-100 tabular-nums shrink-0">
                {Math.min(concurrentRequests, platformPoolLimit)} / {platformPoolLimit}
              </span>
            </div>
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>Requests Stalled in Accept Queue</span>
              <span className="font-mono font-semibold text-rose-700 dark:text-rose-400 tabular-nums shrink-0">
                {platformQueued} queued
              </span>
            </div>
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>Native OS Stack Memory (~1 MB/thread)</span>
              <span className="font-mono text-neutral-950 dark:text-zinc-100 tabular-nums shrink-0">
                ~{platformStackMb} MB native
              </span>
            </div>
          </div>

          <div className="h-2 w-full rounded-xs bg-neutral-200 overflow-hidden dark:bg-zinc-800">
            <div
              className={`h-full transition-all ${
                platformQueued > 0 ? 'bg-rose-600' : 'bg-teal-700 dark:bg-teal-400'
              }`}
              style={{
                width: `${Math.min(100, Math.round((concurrentRequests / platformPoolLimit) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* Virtual Threads Panel */}
        <div className="rounded-md bg-neutral-50 p-4 sm:p-5 dark:bg-zinc-950/60 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-semibold text-neutral-950 dark:text-zinc-100">
              Java 21 Virtual Threads (M:N Loom)
            </span>
            <span
              className={`inline-flex items-center gap-1 text-xs font-mono font-semibold shrink-0 ${
                usesSynchronizedPinning
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }`}
            >
              {usesSynchronizedPinning ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Pinned</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Non-Blocking</span>
                </>
              )}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>OS Carrier Threads (ForkJoinPool)</span>
              <span className="font-mono font-medium text-neutral-950 dark:text-zinc-100 tabular-nums shrink-0">
                {carrierCores} CPU cores
              </span>
            </div>
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>Heap Continuation Memory (~3 KB/parked)</span>
              <span className="font-mono text-neutral-950 dark:text-zinc-100 tabular-nums shrink-0">
                ~{Math.max(1, virtualHeapMb)} MB heap
              </span>
            </div>
            <div className="flex justify-between gap-2 text-neutral-600 dark:text-zinc-400">
              <span>Effective Concurrency</span>
              <span className="font-mono font-medium text-neutral-950 dark:text-zinc-100 text-right">
                {effectiveThroughput}
              </span>
            </div>
          </div>

          <div className="h-2 w-full rounded-xs bg-neutral-200 overflow-hidden dark:bg-zinc-800">
            <div
              className={`h-full transition-all ${
                usesSynchronizedPinning ? 'bg-amber-500 w-1/12' : 'bg-emerald-600 w-full'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
