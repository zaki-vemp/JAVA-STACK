import { SimulatorKind } from '../../types/curriculum';
import { JvmVirtualThreadsSimulator } from './JvmVirtualThreadsSimulator';
import { KotlinCoroutinesSimulator } from './KotlinCoroutinesSimulator';
import { PostgresIndexSimulator } from './PostgresIndexSimulator';
import { PostgresMvccSimulator } from './PostgresMvccSimulator';
import { ResilienceOutboxSimulator } from './ResilienceOutboxSimulator';
import { SpringProxySimulator } from './SpringProxySimulator';

interface SimulatorHostProps {
  kind: SimulatorKind;
  title: string;
  summary: string;
}

export function SimulatorHost({ kind, title, summary }: SimulatorHostProps) {
  return (
    <section aria-label={title} className="space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-mono font-medium uppercase tracking-wider text-teal-700 dark:text-teal-400">
          Interactive Runtime Model
        </div>
        <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-neutral-950 dark:text-zinc-50">
          {title}
        </h2>
        <p className="text-sm text-neutral-600 dark:text-zinc-400 leading-relaxed max-w-3xl">
          {summary}
        </p>
      </div>

      <div>
        {kind === SimulatorKind.SpringProxy && <SpringProxySimulator />}
        {kind === SimulatorKind.PostgresMvcc && <PostgresMvccSimulator />}
        {kind === SimulatorKind.JvmVirtualThreads && <JvmVirtualThreadsSimulator />}
        {kind === SimulatorKind.PostgresIndexes && <PostgresIndexSimulator />}
        {kind === SimulatorKind.KotlinCoroutines && <KotlinCoroutinesSimulator />}
        {kind === SimulatorKind.ResilienceOutbox && <ResilienceOutboxSimulator />}
      </div>
    </section>
  );
}
