// Interview topic research
// https://github.com/apoorv2009/interview-vault/blob/main/SQL%26Postgres/comprehensive_interview_prep.md
// https://github.com/ardakocadoru/sql-cheatsheet
// https://github.com/Strangedip/PREP/blob/main/01_TechGuide/26_PostgreSQL_Relational_DB_Deep_Dive.md
// https://learnandcode.in/interview/postgresql
// https://www.startupjoblist.com/interview-questions/postgresql
// Technical references for PostgreSQL 16
// https://www.postgresql.org/docs/16/queries-table-expressions.html
// https://www.postgresql.org/docs/16/functions-comparison.html
// https://www.postgresql.org/docs/16/functions-subquery.html
// https://www.postgresql.org/docs/16/sql-select.html
// https://www.postgresql.org/docs/16/tutorial-window.html
// https://www.postgresql.org/docs/16/sql-expressions.html
// https://www.postgresql.org/docs/16/queries-with.html
// https://www.postgresql.org/docs/16/sql-insert.html
// https://www.postgresql.org/docs/16/dml-returning.html
// https://www.postgresql.org/docs/16/ddl-constraints.html
// https://www.postgresql.org/docs/16/sql-set-constraints.html
// https://www.postgresql.org/docs/16/sql-altertable.html
// https://www.postgresql.org/docs/16/datatype-json.html
// https://www.postgresql.org/docs/16/functions-json.html
// https://www.postgresql.org/docs/16/indexes-expressional.html
// https://www.postgresql.org/docs/16/planner-stats.html
// https://www.postgresql.org/docs/16/sql-prepare.html
// https://www.postgresql.org/docs/16/sql-refreshmaterializedview.html
// https://www.postgresql.org/docs/16/ddl-partitioning.html
// https://www.postgresql.org/docs/16/logical-replication-restrictions.html
// https://www.postgresql.org/docs/16/warm-standby.html
// https://www.postgresql.org/docs/16/runtime-config-wal.html
// https://www.postgresql.org/docs/16/runtime-config-replication.html
// https://www.postgresql.org/docs/16/view-pg-replication-slots.html
// https://www.postgresql.org/docs/16/continuous-archiving.html
// https://www.postgresql.org/docs/16/explicit-locking.html
// https://www.postgresql.org/docs/16/errcodes-appendix.html
// https://www.postgresql.org/docs/16/datatype-datetime.html

import { DifficultyLevel, TechTrack, type CodeBlockExample, type InterviewQuestion } from '../../types/curriculum';

const { Mid, Senior, Staff } = DifficultyLevel;

function question(
  slug: string,
  level: DifficultyLevel,
  topicTag: string,
  prompt: string,
  whatTheyTest: string,
  theoreticalAnswer: string,
  practicalAnswer: string,
  followUp: string,
  codeSnippet?: CodeBlockExample,
): InterviewQuestion {
  return {
    id: 'postgresql-library-' + slug,
    track: TechTrack.PostgreSQL,
    level,
    topicTag,
    prompt,
    whatTheyTest,
    theoreticalAnswer,
    practicalAnswer,
    followUps: [followUp],
    ...(codeSnippet ? { codeSnippet } : {}),
  };
}

export const POSTGRESQL_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('null-safe-change-detection', Mid, 'Query Semantics',
    'A profile audit misses the change when a saved nickname is cleared to NULL. How should it compare the before and after values?',
    'Three-valued logic and null-safe comparison.',
    'Ordinary equality and inequality yield unknown when an operand is SQL NULL. IS DISTINCT FROM yields true when exactly one operand is NULL or two present values differ. Two NULLs are treated as equal for this comparison.',
    'Use IS DISTINCT FROM to decide whether to write an audit record. Test NULL to a value, a value to NULL, NULL to NULL, and unequal present values.',
    'How would you express null-safe equality in the same query?'),
  question('left-join-filter-placement', Mid, 'Query Semantics',
    'A support report should include all stores, even stores with no open tickets, but several stores disappear. Where should the open-ticket condition go?',
    'Outer join matching and predicates after the join.',
    'A LEFT JOIN extends an unmatched left row with NULLs for the right columns. A later WHERE condition such as tickets.state = \'open\' rejects that extended row because the comparison is unknown. Putting the condition in ON makes it qualify right-side matches while still preserving unmatched stores.',
    'Join on both store ID and the open state when the report needs every store. Test stores with no tickets, only closed tickets, and open tickets.',
    'What changes if you want a report of only stores with at least one open ticket?'),
  question('nullable-not-in', Mid, 'Query Semantics',
    'An export suddenly returns no recipients after an unassigned row appears in the opt-out table. Why might NOT IN be responsible?',
    'Anti-joins and unknown results from NULL comparisons.',
    'For a present recipient ID with no equal match, a NULL in the NOT IN subquery can make the result unknown. WHERE keeps true rows only. A correlated NOT EXISTS checks whether any row satisfies the matching predicate and avoids that right-side NULL behavior.',
    'Use NOT EXISTS with an explicit ID comparison and decide separately whether recipients with NULL IDs belong in the result. Check nullable cases on both sides in test data.',
    'Would two NULL IDs match if the NOT EXISTS predicate uses ordinary equality?'),
  question('lateral-latest-per-parent', Senior, 'Query Semantics',
    'A status page needs the most recent health check for each service, including services that have never reported. How could one query express that?',
    'Correlated FROM items and per-parent row selection.',
    'A LATERAL subquery can refer to preceding FROM items, so its ordered LIMIT 1 can select a row for each service. LEFT JOIN LATERAL with ON true preserves the service when the subquery finds no check.',
    'Order the child lookup by check time and a stable tie-breaker. Consider a B-tree on service ID followed by the ordered columns, and verify the plan with representative data.',
    'When would you compare this plan against a window-function approach for the same page?'),
  question('distinct-on-determinism', Mid, 'Query Semantics',
    'A status export uses DISTINCT ON to pick one signal per sensor. Two signals arrived at the same timestamp. How should the query choose which one to keep?',
    'DISTINCT ON ordering and stable tie-breakers.',
    'DISTINCT ON keeps the first row for each equal group. Its expressions must match the leftmost ORDER BY expressions. Additional sort keys determine which row comes first, so add a uniquely identifying tie-breaker when timestamps can repeat.',
    'Order by sensor ID first, then the newest capture time and a unique signal ID in the intended direction. Add an outer sort if the report needs a different final presentation order.',
    'How would you return three signals per sensor using the same precedence rule?',
    {
      label: 'Pick the newest signal per sensor with deterministic ties',
      language: 'sql',
      caption: 'Expected rows (sensor, signal_id, reading) are (east, 2, 18) and (west, 4, 21).',
      code: `WITH signals(sensor, signal_id, captured_on, reading) AS (
  VALUES
    ('east', 1, DATE '2026-01-05', 17),
    ('east', 2, DATE '2026-01-05', 18),
    ('west', 3, DATE '2026-01-04', 23),
    ('west', 4, DATE '2026-01-06', 21)
)
SELECT DISTINCT ON (sensor) sensor, signal_id, reading
FROM signals
ORDER BY sensor, captured_on DESC, signal_id DESC;`,
    }),
  question('window-peer-frame', Senior, 'Window Functions',
    'A running revenue total jumps by two entries at once when two entries share a posting date. Why, and how can each row show its own running total?',
    'Peer rows, the default RANGE frame, and explicit ROWS frames.',
    'With ORDER BY, the default window frame runs from the start of the partition through the last peer of the current row. Entries tied by all window sort fields are peers. A ROWS frame ending at CURRENT ROW ends at the current row’s position in the window order.',
    'Use a stable order such as posting date and entry ID with ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for a per-entry total. Keep the peer behavior if the business expects a day-level total.',
    'Why does the top-level ORDER BY not determine which rows are peers in the window?',
    {
      label: 'Compare day-level peers with per-entry totals',
      language: 'sql',
      caption: 'Expected rows (entry_id, by_day, by_entry) are (1, 30, 10), (2, 30, 30), and (3, 35, 35).',
      code: `WITH ledger(entry_id, posted_on, amount) AS (
  VALUES
    (1, DATE '2026-01-05', 10),
    (2, DATE '2026-01-05', 20),
    (3, DATE '2026-01-06', 5)
)
SELECT entry_id,
       sum(amount) OVER (ORDER BY posted_on) AS by_day,
       sum(amount) OVER (
         ORDER BY posted_on, entry_id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS by_entry
FROM ledger
ORDER BY entry_id;`,
    }),
  question('aggregate-per-metric-filter', Mid, 'Aggregations',
    'An operations dashboard needs opened and resolved event counts per team in one result, including teams with zero events. How would you build those counts?',
    'Aggregate FILTER and counting nullable joined rows.',
    'FILTER supplies only matching rows to each aggregate without removing rows from the query for other aggregates. With a LEFT JOIN, count(*) includes the generated row for an unmatched team. count(events.id) ignores the NULL there if event IDs are non-null on real rows.',
    'Group a left join by team and apply state filters inside each count. Add a fixture for a team without events to verify it has zero counts.',
    'What does sum return on an empty aggregate input, and when would you use COALESCE?'),
  question('recursive-cycle-guard', Senior, 'Query Semantics',
    'An ancestry query loops after an incorrect relationship links a node back to an ancestor. Why might replacing UNION ALL with UNION fail to stop it?',
    'Recursive CTE termination and cycle detection by key.',
    'UNION removes duplicate whole result rows. If each visit changes a depth or path column, the same logical node can still produce a distinct row. PostgreSQL’s CYCLE clause can track selected identity columns, mark a cycle, and prevent further expansion from the cycle row.',
    'Choose cycle keys that match the entity’s identity and decide whether to show or filter the marked rows. Add a fixture containing a self-loop and a longer cycle.',
    'How would you retain two valid paths to the same node without treating the second visit as a cycle?'),
  question('cte-materialization-cost', Senior, 'Query Planning',
    'Two report branches join a CTE, but each needs a tiny and different part of its large output. When might NOT MATERIALIZED help?',
    'CTE folding and repeated work in PostgreSQL 16.',
    'A non-recursive SELECT CTE with no volatile functions is usually folded into the parent when referenced once and materialized by default when referenced multiple times. NOT MATERIALIZED lets an eligible CTE be folded so each consumer can apply its restrictions sooner, at the cost of possible repeated computation.',
    'Compare actual plans before and after folding with realistic selectivity. Prefer reusing a materialized result when each consumer needs most of it or the CTE computes expensive values repeatedly.',
    'Why would PostgreSQL ignore NOT MATERIALIZED for an ineligible CTE?'),
  question('version-guarded-upsert', Senior, 'Writes',
    'A metric ingester may receive two updates for the same device out of order. How can it reject an older revision without a separate read?',
    'Unique conflict arbitration, EXCLUDED, and conditional updates.',
    'INSERT ON CONFLICT DO UPDATE uses a non-deferrable unique constraint or a matching unique index as the conflict arbiter. EXCLUDED exposes the proposed row and a DO UPDATE WHERE condition can compare it with the stored row. A conflicting row that fails this condition is locked but left unchanged.',
    'Use one upsert keyed by device ID and update only when the incoming revision is newer. Decide how equal revisions should behave and keep the revisions comparable across producers.',
    'How could the application detect that a stale row never updated the measurement?',
    {
      label: 'Keep the newest metric when a stale revision arrives',
      language: 'sql',
      caption: 'Expected rows after the stale write (device_id, revision, reading) are (7, 4, 84) and (8, 3, 79).',
      code: `BEGIN;
CREATE TEMP TABLE metrics (
  device_id integer PRIMARY KEY,
  revision integer NOT NULL,
  reading integer NOT NULL
);
INSERT INTO metrics VALUES (7, 4, 84);

INSERT INTO metrics AS saved VALUES (7, 2, 67), (8, 3, 79)
ON CONFLICT (device_id) DO UPDATE
SET revision = EXCLUDED.revision,
    reading = EXCLUDED.reading
WHERE saved.revision < EXCLUDED.revision;

SELECT device_id, revision, reading FROM metrics ORDER BY device_id;
ROLLBACK;`,
    }),
  question('returning-normalized-write', Mid, 'Writes',
    'An API creates a device record and immediately queries it again for its generated ID, creation time, and trigger-normalized label. How can it get those values in the original statement?',
    'RETURNING after defaults and triggers.',
    'In PostgreSQL 16, INSERT, UPDATE, and DELETE can return values from the rows they modify. INSERT RETURNING can expose generated defaults and the row as modified by triggers, such as a BEFORE trigger rewriting a label.',
    'Return the exact columns required by the response and test rows affected by defaults and normalization. Check the returned row count when the write is conditional.',
    'Which row version does DELETE RETURNING describe?'),
  question('check-and-missing-input', Mid, 'Constraints',
    'A credits table has CHECK (amount > 0), but a request still stores a missing amount. Which constraint is missing?',
    'CHECK under three-valued logic and column nullability.',
    'A PostgreSQL CHECK constraint passes when its condition is true or unknown. A NULL amount makes amount > 0 unknown, so the positive-value check alone permits it. NOT NULL requires a value before the row can satisfy both constraints.',
    'Declare the column NOT NULL alongside the positive-value check when both rules are required. Clean up existing NULLs before enforcing the new constraint.',
    'Why would a CHECK that queries other rows be unsuitable as a cross-row invariant?'),
  question('unique-null-single-placeholder', Senior, 'Constraints',
    'An external identity table allows one pending mapping per workspace, represented by a NULL external reference. Why does an ordinary composite UNIQUE still permit duplicates?',
    'Default unique NULL treatment versus NULLS NOT DISTINCT.',
    'Unique constraints treat NULLs as distinct by default. PostgreSQL 16 supports UNIQUE NULLS NOT DISTINCT, which treats NULLs as equal for conflict detection. With a composite constraint, the other constrained columns must also compare equal for rows to conflict.',
    'Use the constraint that matches the intended rule and check existing duplicates before deployment. Keep regular UNIQUE behavior when several absent references must coexist for a workspace.',
    'How would the behavior change if external references were required for every row?',
    {
      label: 'Enforce one missing external reference per workspace',
      language: 'sql',
      caption: 'Expected rows (workspace_id, pending_count) are (1, 1) and (2, 1).',
      code: `BEGIN;
CREATE TEMP TABLE identity_maps (
  workspace_id integer NOT NULL,
  external_ref text,
  UNIQUE NULLS NOT DISTINCT (workspace_id, external_ref)
);
INSERT INTO identity_maps VALUES (1, NULL), (1, NULL), (2, NULL)
ON CONFLICT (workspace_id, external_ref) DO NOTHING;

SELECT workspace_id, count(*) AS pending_count
FROM identity_maps
WHERE external_ref IS NULL
GROUP BY workspace_id
ORDER BY workspace_id;
ROLLBACK;`,
    }),
  question('deferrable-foreign-keys', Senior, 'Constraints',
    'A batch import reads child rows before parent rows. All rows are valid by the end of the transaction. How can PostgreSQL accept the temporary ordering?',
    'Deferrable foreign keys and the constraint-check deadline.',
    'A DEFERRABLE foreign key can postpone its checks to commit, either from INITIALLY DEFERRED or after SET CONSTRAINTS changes its mode inside the transaction. A deferred NO ACTION check permits the temporary missing parent only if the violation is resolved by the check. NOT DEFERRABLE constraints cannot switch modes.',
    'Prefer inserting parents first when the import order is controllable. Use a deliberately deferrable foreign key for imports that require temporary inconsistencies and handle the possibility of commit failure.',
    'What happens to outstanding deferred checks if you switch the constraint back to IMMEDIATE before committing?'),
  question('staged-constraint-validation', Staff, 'Migrations',
    'A populated table needs a new CHECK constraint, but scanning every existing row while adding it would disrupt writes. How can you stage the change?',
    'NOT VALID and VALIDATE CONSTRAINT during a live migration.',
    'Adding a supported CHECK or foreign key with NOT VALID skips the initial scan while enforcing the constraint for new or changed rows. VALIDATE CONSTRAINT later checks existing rows with a weaker lock on the altered table than a typical direct add-and-validate. Neither step is lock-free.',
    'Plan the short constraint-creation lock, repair violating rows in bounded batches, and validate afterward. Monitor lock waits and measure the scan impact before scheduling validation.',
    'What would you check before applying this approach to a foreign key on a partitioned table in PostgreSQL 16?'),
  question('child-foreign-key-index', Senior, 'Constraints',
    'Deleting a customer takes much longer after the order table grows. The customer ID is indexed on the customer table. What other index might matter?',
    'Indexes on the referencing side of a foreign key.',
    'Deleting a referenced row or updating its key can require PostgreSQL to find referencing rows. The referenced key has a supporting uniqueness guarantee, but declaring a foreign key does not automatically create an index on its referencing columns.',
    'Consider an index that can look up the matching customer ID in orders, especially for parent deletes or cascades. Check the write cost and whether an existing index can serve the same lookup.',
    'How would a composite foreign key change the index you would consider?'),
  question('partitioned-unique-key', Staff, 'Partitioning',
    'A monthly partitioned billing table accepts a primary key on (id, month), but PostgreSQL rejects a unique key on id alone. Why?',
    'Partition-local indexes and global uniqueness rules in PostgreSQL 16.',
    'A unique or primary-key constraint on a PostgreSQL 16 partitioned table must include all partition-key columns, and those partition keys cannot be expressions for this purpose. The local indexes enforce uniqueness within their partitions, so the partition layout must ensure equal constrained values cannot appear in separate partitions.',
    'Include the month in the public key when that fits the domain. For IDs that must be globally unique regardless of month, consider a separate unpartitioned registry with its own unique constraint and update it in the same transaction.',
    'What changes for references to this table if its primary key includes the month?'),
  question('jsonb-missing-versus-null', Mid, 'JSONB',
    'An event body may omit owner or include owner: null to clear ownership. How can PostgreSQL preserve that distinction after parsing?',
    'The JSONB key-existence operator and SQL NULL versus JSON null.',
    'For a JSONB object, the ? operator tests whether a top-level key exists. Extracting a missing key with -> yields SQL NULL, while extracting a present JSON null gives a JSONB null value. JSONB keeps only the last value for duplicate object keys after parsing.',
    'Check key existence when updating the column so omission leaves the owner unchanged and explicit null follows the API clear rule. Preserve raw input separately if its exact text or duplicate keys matter.',
    'Why would testing only the value returned by ->> miss the distinction?',
    {
      label: 'Distinguish JSON null from a missing object member',
      language: 'sql',
      caption: 'Expected one row with stage shipped, owner present with JSON type null, and region absent with SQL NULL extraction.',
      code: `WITH events(payload) AS (
  VALUES ('{"stage":"queued","stage":"shipped","owner":null}'::jsonb)
)
SELECT payload ->> 'stage' AS stage,
       payload ? 'owner' AS owner_present,
       jsonb_typeof(payload -> 'owner') AS owner_type,
       payload ? 'region' AS region_present,
       (payload -> 'region') IS NULL AS missing_region_value
FROM events;`,
    }),
  question('jsonb-index-operator-class', Senior, 'Indexes',
    'A JSONB search uses containment and key-existence filters. What could break if you replace its default GIN operator class with jsonb_path_ops?',
    'Matching a JSONB index operator class to real predicates.',
    'The default jsonb_ops GIN operator class supports containment and key-existence operators. jsonb_path_ops supports @>, @?, and @@, while it does not support the key-existence operators. It is often smaller and more selective for the operations it supports.',
    'Inventory the actual operators before choosing. Compare index size and representative plans. For an operator applied to an extracted subdocument, consider an expression index on that subdocument if that is the dominant query.',
    'What happens to jsonb_path_ops usefulness for queries matching structures that contain no values, such as an empty nested object?'),
  question('expression-index-matching', Senior, 'Indexes',
    'A directory searches by lower(display_name), but its B-tree on display_name is not a good fit. How would you change the index?',
    'Expression indexes, matching query expressions, and write costs.',
    'An expression index stores the result of an expression such as lower(display_name). PostgreSQL can use it for an indexed search on the matching expression. A unique expression index can enforce uniqueness of those computed values.',
    'Use the same normalization and collation rules in the query and index. Check plans with representative lookups and weigh faster searches against index maintenance on writes.',
    'How would you verify that the normalization behaves as intended for the languages your directory supports?'),
  question('extended-stats-correlated-columns', Staff, 'Query Planning',
    'A planner severely underestimates rows filtered by both city and postal code even after ANALYZE. Why might per-column statistics be insufficient?',
    'Correlated restrictions and multivariate statistics.',
    'Without suitable multivariate statistics, the planner generally combines independent selectivity estimates for individual columns. CREATE STATISTICS can collect multicolumn dependencies or common combinations after ANALYZE. Dependency statistics are only used for supported predicates such as simple column equality to constants.',
    'Create targeted statistics on the correlated columns and compare estimated and actual row counts on representative filter combinations. Investigate whether the corrected estimates change join order or scan choices.',
    'When would a most-common-values statistic be a better fit than a dependency statistic?'),
  question('parameter-skew-prepared-plan', Staff, 'Query Planning',
    'A prepared query is fast for small tenants but sometimes uses the same costly plan for a much larger tenant. How would you test whether plan caching explains it?',
    'Generic and custom plans for parameterized prepared statements.',
    'A custom plan considers actual parameter values and a generic plan can be reused across executions. With plan_cache_mode set to auto, PostgreSQL 16 uses custom plans for the first five executions of a parameterized prepared statement, then uses estimated costs to decide whether a generic plan is worthwhile.',
    'Compare EXPLAIN EXECUTE for representative tenants, checking whether the plan retains parameter placeholders. Compare forced custom and generic plans in a diagnostic session before deciding whether to change query or index design.',
    'Why could forcing custom plans for every workload do more harm than good?'),
  question('concurrent-materialized-refresh', Senior, 'Data Modeling',
    'Refreshing a reporting materialized view blocks readers. What must be true before you can refresh it with CONCURRENTLY?',
    'Materialized-view freshness and concurrent refresh prerequisites.',
    'REFRESH MATERIALIZED VIEW CONCURRENTLY refreshes a populated view without excluding concurrent selects. It requires a unique index using only column names and covering all rows. Only one refresh can run at a time against a particular materialized view.',
    'Pick a stable key for the view, create the qualifying index, and schedule refreshes to meet the accepted staleness window. Measure refresh duration and resource use with concurrent traffic.',
    'Why would a unique partial index on just the newest view rows fail the requirement?'),
  question('partition-pruning-with-parameters', Senior, 'Partitioning',
    'A range-partitioned ledger query uses parameterized date bounds. Can PostgreSQL 16 still skip partitions after planning?',
    'Partition bounds, pruning, and execution-time information.',
    'Partition pruning uses partition bounds and can occur during planning or execution. Execution-time pruning can use values unknown to the planner, such as parameters supplied at executor initialization or values from a parameterized nested loop. Pruning is distinct from deciding whether each remaining partition should use an index.',
    'Express the range against the partition key and use compatible types. Inspect actual plans and check both removed subplans and scans that never ran.',
    'If a plan scans one partition, what additional information determines whether an index inside that partition is useful?'),
  question('logical-replication-schema-rollout', Staff, 'Replication',
    'A publisher starts writing to a new column and the logical subscriber starts raising apply errors. What rollout assumption was wrong?',
    'Logical replication schema limitations across publisher and subscriber.',
    'Built-in logical replication transfers into subscriber tables without replicating the DDL that defines them. A compatible schema is required when new changes arrive. In additive changes, preparing the subscriber first can prevent data from arriving before the matching schema exists.',
    'Plan compatible changes on both sides and monitor apply before enabling writers that depend on the new shape. Verify sequence state separately if a subscriber may later take over writes.',
    'Why might a subscriber’s generated IDs collide after a failover that preserved all the replicated rows?'),
  question('replica-read-after-write', Staff, 'Replication',
    'After an API acknowledges an order update, a follow-up read on a replica sometimes returns the old value. What acknowledgement and routing choices matter?',
    'WAL receipt, durable flush, replay, and standby selection.',
    'An asynchronous standby can replay a change after the primary reports success. If synchronous replication is configured, synchronous_commit set to on waits for the required standby flush, while remote_apply waits for replay on the acknowledging synchronous standbys as well. Reads routed to another standby or using an earlier snapshot can still be stale.',
    'Route reads that need immediate visibility to the primary or enforce replay on the actual replica serving the read. Evaluate write latency and behavior during standby outages before requiring remote_apply.',
    'Which trade-off changes if you send follow-up reads to any replica rather than the one that acknowledged replay?'),
  question('slot-wal-retention', Staff, 'Replication',
    'A replica has disconnected and disk usage on the primary grows under pg_wal. What should you inspect before increasing filesystem capacity?',
    'Replication slot retention and the storage versus recoverability trade-off.',
    'A replication slot can keep WAL required by a lagging consumer, tracked by restart_lsn. If retained WAL grows, an inactive slot can contribute to disk pressure. A configured max_slot_wal_keep_size may let required WAL be removed at checkpoints, after which the consumer can no longer continue from that slot position.',
    'Check slot activity, lag, and retained WAL against the consumer recovery plan. Retire obsolete slots through a coordinated change and alert when a required consumer is nearing its retention budget.',
    'What recovery work might be needed if a subscriber can no longer stream from its old slot position?'),
  question('point-in-time-recovery', Staff, 'Operations',
    'A batch job corrupts data at midday. The team has a base backup from the previous night and continuous WAL archives. How can it recover to before the batch?',
    'Physical base backups, WAL replay, and recovery targets.',
    'Point-in-time recovery restores a physical base backup and replays a continuous sequence of required WAL records up to a recovery target. The chosen base backup must be usable at the target. A logical SQL dump is not a physical base backup for WAL replay.',
    'Restore into an isolated instance, choose a target safely before the damaging transactions, and validate critical data before considering a cutover. Regularly exercise the full restore path and measure recovery time.',
    'Why can a continuous WAL archive be insufficient if even one required segment is missing?'),
  question('deadlock-ordering', Senior, 'Concurrency',
    'Two transfers update the same account pair in opposite directions and occasionally one aborts. What database behavior and application change explain the fix?',
    'Deadlock detection, consistent lock ordering, and transaction retries.',
    'Each transaction can hold a row lock needed by the other. PostgreSQL detects the cycle and aborts one transaction with SQLSTATE 40P01. Applications can reduce such cycles by acquiring the required locks in a consistent order.',
    'Lock account rows in a stable order regardless of transfer direction and keep the transaction short. If the operation can be replayed safely, retry the entire transaction with a bounded policy.',
    'Why must a retry strategy account for any external action already triggered by the aborted attempt?'),
  question('timestamptz-original-zone', Mid, 'Data Types',
    'A timestamp saved with an explicit offset displays a different local time in a session with a different TimeZone. Was the original instant changed?',
    'Time zone rendering and the difference between instants and wall-clock values.',
    'PostgreSQL converts a timestamp with time zone value to UTC internally and renders it using the current session TimeZone. The original zone name or offset is not retained. Timestamp without time zone represents date and time fields without an associated instant.',
    'Use timestamptz for recorded instants. Store a separate named zone when a business rule or schedule needs the original zone, and test daylight-saving transitions explicitly.',
    'Why is a recurring local opening time a different modeling problem from the instant when a venue opened on a particular day?'),
];
