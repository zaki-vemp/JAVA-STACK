import { useState } from 'react';
import { InlineProse } from '../InlineProse';

interface IndexScenario {
  id: string;
  label: string;
  querySql: string;
  recommendedIndex: string;
  indexType: string;
  scanNode: string;
  buffersHit: string;
  latency: string;
  indexSize: string;
  whyItWins: string;
}

const INDEX_SCENARIOS: IndexScenario[] = [
  {
    id: 'composite-partial',
    label: 'Tenant Active Orders',
    querySql: `SELECT total_cents, currency FROM orders\nWHERE tenant_id = $1 AND status = 'OPEN'\nORDER BY created_at DESC LIMIT 20;`,
    recommendedIndex: `CREATE INDEX CONCURRENTLY idx_orders_open_tenant\nON orders (tenant_id, created_at DESC)\nINCLUDE (total_cents, currency)\nWHERE status = 'OPEN';`,
    indexType: 'Partial + Covering B-Tree',
    scanNode: 'Index Only Scan using idx_orders_open_tenant',
    buffersHit: 'shared hit=4 (0 heap fetches)',
    latency: '0.18 ms',
    indexSize: '14 MB (vs 420 MB full B-Tree)',
    whyItWins:
      "The partial predicate keeps only OPEN rows. INCLUDE supplies the selected columns. PostgreSQL may still visit heap pages that are not marked all-visible.",
  },
  {
    id: 'gin-jsonb',
    label: 'JSONB Containment (@>)',
    querySql: `SELECT id, occurred_at FROM domain_events\nWHERE payload @> '{"payment":{"provider":"stripe"}}';`,
    recommendedIndex: `CREATE INDEX CONCURRENTLY idx_events_payload_gin\nON domain_events USING GIN (payload jsonb_path_ops);`,
    indexType: 'GIN (jsonb_path_ops)',
    scanNode: 'Bitmap Heap Scan -> Bitmap Index Scan on idx_events_payload_gin',
    buffersHit: 'shared hit=28',
    latency: '1.15 ms',
    indexSize: '88 MB',
    whyItWins:
      'A regular B-tree does not support JSONB containment. jsonb_path_ops stores hashes combining values with their paths and often produces a smaller index than jsonb_ops. It does not support key-existence operators.',
  },
  {
    id: 'brin-timeseries',
    label: 'Append-Only Audit Logs',
    querySql: `SELECT event_id, actor_id FROM audit_logs\nWHERE created_at >= now() - interval '6 hours';`,
    recommendedIndex: `CREATE INDEX CONCURRENTLY idx_audit_created_brin\nON audit_logs USING BRIN (created_at) WITH (pages_per_range = 64);`,
    indexType: 'BRIN (Block Range Index)',
    scanNode: 'Bitmap Heap Scan -> Bitmap Index Scan on idx_audit_created_brin',
    buffersHit: 'shared hit=190',
    latency: '2.40 ms',
    indexSize: '48 KB (vs 2.1 GB B-Tree)',
    whyItWins:
      'This example assumes created_at follows physical insertion order. A min/max BRIN with 64 pages per range can skip unrelated ranges but still rechecks rows from selected ranges.',
  },
];

export function PostgresIndexSimulator() {
  const [selectedId, setSelectedId] = useState<string>(INDEX_SCENARIOS[0].id);
  const active = INDEX_SCENARIOS.find((s) => s.id === selectedId) ?? INDEX_SCENARIOS[0];

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600 dark:text-zinc-300">
        The plans and numbers below illustrate possible outcomes. PostgreSQL chooses the actual plan from your data and settings.
      </p>
      <div className="border-y border-neutral-200 py-3.5 dark:border-zinc-800">
        <div
          className="flex flex-wrap gap-1 rounded-md bg-neutral-100 p-1 dark:bg-zinc-950 w-fit max-w-full"
          role="group"
          aria-label="PostgreSQL workload selector"
        >
          {INDEX_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              type="button"
              onClick={() => setSelectedId(scenario.id)}
              className={`min-h-[44px] sm:min-h-[38px] rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                scenario.id === active.id
                  ? 'bg-neutral-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-neutral-600 hover:text-neutral-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {scenario.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-md bg-[#111317] p-4 sm:p-5 text-zinc-100 font-mono text-xs space-y-3.5 min-w-0">
          <div className="text-zinc-400 font-sans text-xs font-medium">Target SQL Workload</div>
          <pre className="whitespace-pre-wrap break-words leading-6 text-teal-300">
            {active.querySql}
          </pre>
          <div className="border-t border-zinc-800 pt-3.5 text-zinc-400 font-sans text-xs font-medium">
            Candidate index
          </div>
          <pre className="whitespace-pre-wrap break-words leading-6 text-emerald-300">
            {active.recommendedIndex}
          </pre>
        </div>

        <div className="rounded-md bg-neutral-50 p-4 sm:p-5 dark:bg-zinc-950/60 flex flex-col justify-between space-y-4 min-w-0">
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-2.5 dark:border-zinc-800">
              <span className="text-neutral-500 dark:text-zinc-400 shrink-0">Access Method</span>
              <span className="font-semibold text-neutral-950 dark:text-zinc-100 text-right">
                {active.indexType}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-2.5 dark:border-zinc-800">
              <span className="text-neutral-500 dark:text-zinc-400 shrink-0">Planner Node</span>
              <span className="font-mono text-teal-800 dark:text-teal-300 text-right break-words">
                {active.scanNode}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-2.5 dark:border-zinc-800">
              <span className="text-neutral-500 dark:text-zinc-400 shrink-0">EXPLAIN Buffers</span>
              <span className="font-mono text-neutral-800 dark:text-zinc-200 tabular-nums text-right">
                {active.buffersHit}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-2.5 dark:border-zinc-800">
              <span className="text-neutral-500 dark:text-zinc-400 shrink-0">
                Execution Time (50M rows)
              </span>
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums text-right">
                {active.latency}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-neutral-500 dark:text-zinc-400 shrink-0">Index Disk Footprint</span>
              <span className="font-mono text-neutral-800 dark:text-zinc-200 tabular-nums text-right">
                {active.indexSize}
              </span>
            </div>
          </div>

          <p className="border-t border-neutral-200 pt-3 text-xs sm:text-[13px] text-neutral-700 leading-relaxed dark:border-zinc-800 dark:text-zinc-300">
            <InlineProse text={active.whyItWins} />
          </p>
        </div>
      </div>
    </div>
  );
}
