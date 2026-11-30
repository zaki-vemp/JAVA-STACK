import { useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { InlineProse } from '../InlineProse';

type CallMode = 'external' | 'self-invocation';
type PropagationMode = 'REQUIRED' | 'REQUIRES_NEW';

export function SpringProxySimulator() {
  const [callMode, setCallMode] = useState<CallMode>('external');
  const [propagation, setPropagation] = useState<PropagationMode>('REQUIRES_NEW');
  const [step, setStep] = useState<number>(2);
  const [signalPaused, setSignalPaused] = useState<boolean>(false);

  const steps =
    callMode === 'external'
      ? [
          {
            label: '1. Outer Transaction Active',
            detail:
              '`OrderPlacementService.placeOrder()` entered through the CGLIB Proxy. Connection #1 is checked out from HikariCP and bound to `ThreadLocal`.',
            proxyActive: true,
            connectionsHeld: 1,
          },
          {
            label: '2. Collaborator Proxy Intercepted',
            detail:
              propagation === 'REQUIRES_NEW'
                ? '`auditLogService.recordAttempt()` hits `AuditLogService$$SpringCGLIB`. `TransactionInterceptor` suspends Tx #1 and checks out Connection #2.'
                : '`auditLogService.recordAttempt()` hits `AuditLogService$$SpringCGLIB` and joins the existing `ThreadLocal` Tx #1.',
            proxyActive: true,
            connectionsHeld: propagation === 'REQUIRES_NEW' ? 2 : 1,
          },
          {
            label: '3. Transaction Outcome',
            detail:
              propagation === 'REQUIRES_NEW'
                ? 'Connection #2 commits the audit row independently even if the outer Order transaction throws a `RuntimeException` and rolls back Connection #1.'
                : 'Audit and Order share Connection #1. If Order throws a `RuntimeException`, both roll back atomically.',
            proxyActive: true,
            connectionsHeld: propagation === 'REQUIRES_NEW' ? 2 : 1,
          },
        ]
      : [
          {
            label: '1. Outer Transaction Active',
            detail:
              '`OrderPlacementService.placeOrder()` entered through the CGLIB Proxy. Connection #1 is bound to `ThreadLocal`.',
            proxyActive: true,
            connectionsHeld: 1,
          },
          {
            label: '2. Direct this.recordAttempt() Call',
            detail:
              'Bytecode bypass: `this.recordAttempt()` invokes the raw target method directly—completely skipping the Spring CGLIB proxy.',
            proxyActive: false,
            connectionsHeld: 1,
          },
          {
            label: '3. Silent Annotation Failure',
            detail:
              `\`@Transactional(propagation = ${propagation})\` is silently ignored. Audit runs inside Tx #1—if \`placeOrder()\` rolls back, the audit log disappears too.`,
            proxyActive: false,
            connectionsHeld: 1,
          },
        ];

  const activeStep = steps[Math.min(step, steps.length - 1)];
  const dashClass = signalPaused ? 'signal-dash-paused' : 'signal-dash';

  return (
    <div className="space-y-5">
      {/* Control Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-md bg-neutral-100 p-1 dark:bg-zinc-950"
            role="group"
            aria-label="Invocation path"
          >
            <button
              type="button"
              onClick={() => {
                setCallMode('external');
                setStep(2);
              }}
              className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                callMode === 'external'
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              External Bean Call
            </button>
            <button
              type="button"
              onClick={() => {
                setCallMode('self-invocation');
                setStep(2);
              }}
              className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                callMode === 'self-invocation'
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              Self-Invocation (this.)
            </button>
          </div>

          <div
            className="inline-flex rounded-md bg-neutral-100 p-1 dark:bg-zinc-950"
            role="group"
            aria-label="Transaction propagation"
          >
            {(['REQUIRED', 'REQUIRES_NEW'] as PropagationMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPropagation(mode)}
                className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-mono font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  propagation === mode
                    ? 'bg-white text-neutral-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) % steps.length)}
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-md bg-neutral-950 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 whitespace-nowrap shrink-0 transition-all cursor-pointer"
          >
            <StepForward className="h-3.5 w-3.5" />
            <span>Advance Step ({step + 1}/3)</span>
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
            onClick={() => setStep(0)}
            aria-label="Reset proxy trace"
            className="inline-flex min-h-[44px] sm:min-h-[38px] min-w-[44px] sm:min-w-[38px] items-center justify-center rounded-md bg-neutral-100 px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200 active:scale-[0.98] dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-all cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated SVG Execution Signal Bus (Desktop) */}
      <div className="hidden md:block px-2" aria-hidden="true">
        <svg viewBox="0 0 900 54" className="w-full h-12 overflow-visible">
          {/* Baseline rail */}
          <line
            x1="150"
            y1="20"
            x2="750"
            y2="20"
            strokeWidth="1.5"
            className="stroke-neutral-200 dark:stroke-zinc-800"
          />

          {activeStep.proxyActive ? (
            <>
              <line
                x1="150"
                y1="20"
                x2="450"
                y2="20"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                className={`stroke-teal-700 dark:stroke-teal-400 ${dashClass}`}
              />
              <line
                x1="450"
                y1="20"
                x2="750"
                y2="20"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                className={`stroke-teal-700 dark:stroke-teal-400 ${dashClass}`}
              />
              <circle cx="150" cy="20" r="5" className="fill-teal-700 dark:fill-teal-400" />
              <circle cx="450" cy="20" r="6" className="fill-emerald-600 dark:fill-emerald-400" />
              <circle cx="750" cy="20" r="5" className="fill-teal-700 dark:fill-teal-400" />
            </>
          ) : (
            <>
              {/* Bypass curve skipping the CGLIB Proxy node */}
              <path
                d="M 150 20 Q 450 56 750 20"
                fill="none"
                strokeWidth="2.5"
                strokeDasharray="6 6"
                className={`stroke-rose-600 dark:stroke-rose-400 ${dashClass}`}
              />
              <circle cx="150" cy="20" r="5" className="fill-rose-600 dark:fill-rose-400" />
              <circle
                cx="450"
                cy="20"
                r="5"
                strokeWidth="2"
                className="fill-white stroke-neutral-400 dark:fill-zinc-900 dark:stroke-zinc-600"
              />
              <circle cx="750" cy="20" r="5" className="fill-rose-600 dark:fill-rose-400" />
            </>
          )}
        </svg>
      </div>

      {/* Visual Call Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
        <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60 min-w-0">
          <div className="text-xs font-mono text-neutral-500 dark:text-zinc-400">01 · Caller</div>
          <div className="mt-1 font-display text-sm font-semibold text-neutral-950 dark:text-zinc-100">
            OrderPlacementService
          </div>
          <div className="mt-2 text-xs font-mono text-teal-800 dark:text-teal-300 break-all">
            {callMode === 'external'
              ? 'auditLogService.recordAttempt()'
              : 'this.recordAttempt()'}
          </div>
          <div className="mt-3 text-xs text-neutral-500 dark:text-zinc-400">
            ThreadLocal: Conn #1 active
          </div>
        </div>

        <div
          className={`rounded-md p-4 transition-colors min-w-0 ${
            activeStep.proxyActive
              ? 'bg-emerald-50/80 dark:bg-emerald-950/30'
              : 'bg-rose-50/80 dark:bg-rose-950/30'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <span className="text-neutral-600 dark:text-zinc-300">02 · CGLIB Proxy</span>
            <span
              className={`font-semibold ${
                activeStep.proxyActive
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {activeStep.proxyActive ? 'Intercepted' : 'Bypassed'}
            </span>
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-neutral-950 dark:text-zinc-100 flex items-center gap-1.5">
            <ArrowRight className="h-4 w-4 shrink-0" />
            <span className="truncate">TransactionInterceptor</span>
          </div>
          <div className="mt-2 text-xs text-neutral-700 dark:text-zinc-300 leading-relaxed">
            {activeStep.proxyActive
              ? `Applies @Transactional(${propagation})`
              : 'Direct INVOKEVIRTUAL on raw target instance'}
          </div>
        </div>

        <div className="rounded-md bg-neutral-50 p-4 dark:bg-zinc-950/60 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <span className="text-neutral-500 dark:text-zinc-400">03 · HikariCP Pool</span>
            <span className="font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
              {activeStep.connectionsHeld} Conn Held
            </span>
          </div>
          <div className="mt-1 font-display text-sm font-semibold text-neutral-950 dark:text-zinc-100">
            PostgreSQL Session
          </div>
          <div className="mt-2 text-xs text-neutral-600 dark:text-zinc-300 leading-relaxed">
            {activeStep.connectionsHeld === 2
              ? 'Conn #1 suspended; Conn #2 executing independent INSERT.'
              : 'Single Conn #1 executing both Order and Audit SQL.'}
          </div>
        </div>
      </div>

      {/* Step Readout */}
      <div className="rounded-md bg-neutral-50 px-4 py-3.5 dark:bg-zinc-950/60">
        <div className="font-display text-xs font-semibold text-neutral-950 dark:text-zinc-100">
          {activeStep.label}
        </div>
        <p className="mt-1 text-sm text-neutral-700 dark:text-zinc-300 leading-relaxed">
          <InlineProse text={activeStep.detail} />
        </p>
      </div>
    </div>
  );
}
