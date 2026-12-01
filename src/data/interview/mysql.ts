// Interview topic research
// https://github.com/DevWizardHQ/software-engineering-interview-preparation/blob/main/databases/mysql-interview-questions.md
// https://github.com/ektadubey3/backend-system-design/blob/main/databases/sql/mysql.md
// https://www.sql-easy.com/learn/mysql-interview-questions/
// Technical references for MySQL 8.4 LTS
// https://dev.mysql.com/doc/refman/8.4/en/precision-math-decimal-characteristics.html
// https://dev.mysql.com/doc/refman/8.4/en/datetime.html · https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html
// https://dev.mysql.com/doc/refman/8.4/en/create-index.html · https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html
// https://dev.mysql.com/doc/refman/8.4/en/charset-unicode-utf8mb4.html · https://dev.mysql.com/doc/refman/8.4/en/charset-collation-implementations.html
// https://dev.mysql.com/doc/refman/8.4/en/group-by-handling.html · https://dev.mysql.com/doc/refman/8.4/en/window-function-descriptions.html
// https://dev.mysql.com/doc/refman/8.4/en/insert-on-duplicate.html · https://dev.mysql.com/doc/refman/8.4/en/json.html
// https://dev.mysql.com/doc/refman/8.4/en/create-table-generated-columns.html · https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html
// https://dev.mysql.com/doc/refman/8.4/en/multiple-column-indexes.html · https://dev.mysql.com/doc/refman/8.4/en/order-by-optimization.html
// https://dev.mysql.com/doc/refman/8.4/en/invisible-indexes.html · https://dev.mysql.com/doc/refman/8.4/en/explain.html
// https://dev.mysql.com/doc/refman/8.4/en/limit-optimization.html · https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-consistent-read.html · https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-locking.html · https://dev.mysql.com/doc/refman/8.4/en/innodb-locks-set.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-deadlocks-handling.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-error-handling.html · https://dev.mysql.com/doc/refman/8.4/en/savepoint.html
// https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html · https://dev.mysql.com/doc/refman/8.4/en/atomic-ddl.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-online-ddl-operations.html · https://dev.mysql.com/doc/refman/8.4/en/metadata-locking.html
// https://dev.mysql.com/doc/refman/8.4/en/innodb-multi-versioning.html · https://dev.mysql.com/doc/refman/8.4/en/innodb-redo-log.html
// https://dev.mysql.com/doc/refman/8.4/en/binary-log.html · https://dev.mysql.com/doc/refman/8.4/en/point-in-time-recovery.html
// https://dev.mysql.com/doc/refman/8.4/en/gtid-functions.html · https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html
// https://dev.mysql.com/doc/refman/8.4/en/native-pluggable-authentication.html · https://dev.mysql.com/doc/refman/8.4/en/caching-sha2-pluggable-authentication.html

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
    id: 'mysql-library-' + slug,
    track: TechTrack.MySQL,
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

export const MYSQL_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('decimal-invoice-amounts', Mid, 'Data Types',
    'A billing export sums thousands of line items and disagrees with the accounting total by a fraction of a cent. Which MySQL data type helps?',
    'Exact decimal storage and rounding boundaries.',
    'DECIMAL stores exact fixed-point values. Its precision is the total number of digits and its scale is the number of fractional digits. FLOAT and DOUBLE use approximate values and can introduce representation error in sums. DECIMAL still has a declared range and scale, so values can be rounded on assignment.',
    'Choose precision and scale for the largest business amount and required fractional unit. Bind exact decimals or decimal strings from the application and define when business rounding occurs.',
    'How would you test a value with more fractional digits than the column permits?'),
  question('timestamp-session-zone', Mid, 'Data Types',
    'Two clients read the same stored time and display different hours. How could the MySQL session time zone explain it?',
    'TIMESTAMP conversion and DATETIME wall-clock storage.',
    'MySQL converts TIMESTAMP values between the session time zone and UTC for storage and retrieval. DATETIME does not use that session-zone conversion on retrieval. The two types also support different ranges, including the 2038 upper boundary for TIMESTAMP.',
    'Set and test the session time zone on every pooled connection. Define whether the field represents an instant or a local schedule, then store the named time zone separately when the business must preserve it.',
    'Why might an appointment in a named zone need more than a fixed numeric offset?'),
  question('check-unknown-result', Mid, 'Constraints',
    'A CHECK constraint prevents negative quantities but a row with a NULL quantity still gets inserted. How can that happen?',
    'Three-valued logic in enforced CHECK constraints.',
    'In MySQL 8.4, an enforced CHECK rejects FALSE and permits TRUE or UNKNOWN. A comparison such as quantity >= 0 evaluates to UNKNOWN for NULL.',
    'Declare the column NOT NULL if the quantity is required and keep CHECK for its allowed range. Test null, zero, valid positive values, and negative values as separate cases.',
    'How would you permit unknown quantities while still rejecting negative known quantities?'),
  question('unique-null-columns', Mid, 'Constraints',
    'A unique constraint on an optional external reference permits several accounts with no reference. Why does it allow them?',
    'MySQL UNIQUE index semantics for nullable columns.',
    'A MySQL UNIQUE index permits multiple NULL values in a nullable column. In a composite unique key, a NULL in a key part can likewise allow multiple rows with otherwise matching key parts.',
    'Keep the nullable unique index if the rule is uniqueness only for supplied references. Use NOT NULL when every row must have a distinct supplied reference.',
    'What would change if references must be unique only within each tenant?'),
  question('foreign-key-order', Mid, 'Constraints',
    'A loader inserts children before parents in one transaction and expects the foreign-key check to wait until commit. How will InnoDB handle it?',
    'Immediate InnoDB referential checks and load order.',
    'InnoDB checks foreign keys immediately. For InnoDB, NO ACTION is equivalent to RESTRICT because checks are not deferred. Setting foreign_key_checks back to 1 does not revalidate rows inserted while checks were disabled.',
    'Load parents before children in the same transaction, or stage new inputs and validate references before publishing. Keep referential checks enabled for ordinary application writes.',
    'How would an intentional ON DELETE CASCADE change a parent deletion?'),
  question('collation-and-identity', Mid, 'Data Types',
    'A unique handle index rejects a new value even though its letters differ in case and accents. Which schema settings should you inspect?',
    'Character sets versus comparison rules.',
    'A character set defines what can be represented. A collation defines how strings compare and sort. An accent-insensitive, case-insensitive collation can treat two spellings as equal for a unique index. utf8mb4 supports supplementary Unicode characters.',
    'Choose the column collation to match the product identity rule. Test representative Unicode inputs before changing the collation, and check for values that would collide under the new comparison.',
    'Why should tests include exact values, case variants, accents, and supplementary characters?'),
  question('group-by-functional-dependence', Mid, 'SQL Queries',
    'A report groups orders by account but also selects one raw delivery city. MySQL rejects the query on the new deployment. What does the error protect?',
    'ONLY_FULL_GROUP_BY and deterministic grouping.',
    'With ONLY_FULL_GROUP_BY enabled, MySQL rejects nonaggregate selected columns that are outside GROUP BY and are neither functionally dependent on the grouping columns nor otherwise provably limited to a single value. Grouping by account does not establish one city when an account can ship to several cities.',
    'Decide whether the report wants one row per account and city, an aggregate for each account, or the city from a defined winning order. Keep strict grouping enabled and express that rule in the query.',
    'Why does adding ORDER BY after GROUP BY fail to choose the order whose city is returned?'),
  question('latest-event-tied-clock', Mid, 'SQL Queries',
    'An audit export needs exactly one latest status per account. Several events have the same recorded time. How would you make the result deterministic?',
    'Partitioned row numbering with a stable tie-breaker.',
    'ROW_NUMBER assigns consecutive numbers within each window partition. Ordering by event time alone leaves peer order unspecified. Adding a unique event ID as a tie-breaker gives a deterministic first row within each account. Use an outer query or CTE to filter the computed number.',
    'Agree on what the tie-breaker means before deploying the query. Add a matching index when workload measurements show it helps, and test tied timestamps explicitly.',
    'When would DENSE_RANK be appropriate instead of ROW_NUMBER?',
    {
      label: 'Latest status per account with a tie-breaker',
      language: 'sql',
      caption: 'Expected rows are account 10 with event 3 and account 20 with event 4.',
      code: `CREATE TEMPORARY TABLE mysql_status_events (
  id INT PRIMARY KEY,
  account_id INT NOT NULL,
  happened_at DATETIME NOT NULL
) ENGINE = InnoDB;

INSERT INTO mysql_status_events VALUES
  (1, 10, '2026-05-01 08:00:00'),
  (2, 10, '2026-05-01 09:00:00'),
  (3, 10, '2026-05-01 09:00:00'),
  (4, 20, '2026-05-01 08:00:00');

WITH ranked AS (
  SELECT account_id, id,
    ROW_NUMBER() OVER (
      PARTITION BY account_id ORDER BY happened_at DESC, id DESC
    ) AS position_in_account
  FROM mysql_status_events
)
SELECT account_id, id
FROM ranked
WHERE position_in_account = 1
ORDER BY account_id;`,
    }),
  question('duplicate-key-upsert', Senior, 'SQL Writes',
    'A service reads whether a reservation row exists and then inserts or updates it. Concurrent requests race. Which single MySQL statement can handle the conflict?',
    'Unique keys and atomic insert-or-update behavior.',
    'INSERT ... ON DUPLICATE KEY UPDATE updates a row when the insert would violate a PRIMARY KEY or UNIQUE index. With multiple unique indexes, different constraints can identify different existing rows, so the operation may target an unexpected row or the update may cause a second conflict. MySQL 8.4 supports a row alias for incoming values. The legacy VALUES(column) form is deprecated.',
    'Use a unique key that represents the reservation identity and write the update expression to match the desired business effect. Add a separate idempotency key when retries must never repeat an increment.',
    'Why does a single statement prevent the check-then-write race but still leave an increment vulnerable to a retried request?',
    {
      label: 'Increment a counter when its key already exists',
      language: 'sql',
      caption: 'Expected row is BOOK with a total of 5.',
      code: `CREATE TEMPORARY TABLE mysql_reservations (
  sku VARCHAR(20) PRIMARY KEY,
  reserved INT NOT NULL
) ENGINE = InnoDB;

INSERT INTO mysql_reservations VALUES ('BOOK', 2);
INSERT INTO mysql_reservations (sku, reserved)
VALUES ('BOOK', 3) AS incoming
ON DUPLICATE KEY UPDATE reserved = mysql_reservations.reserved + incoming.reserved;

SELECT sku, reserved FROM mysql_reservations ORDER BY sku;`,
    }),
  question('json-indexed-field', Senior, 'Indexes',
    'A table stores event metadata as JSON. A new workload frequently filters on one short string in the payload. How can MySQL index that lookup?',
    'Typed generated columns and targeted indexing of JSON values.',
    'MySQL stores JSON as a validated document type, but an ordinary index cannot index the full JSON column directly. A generated column can extract and unquote a scalar into a declared SQL type, and InnoDB can index that generated column. MySQL also supports functional indexes when the expression satisfies the index restrictions.',
    'Define extraction and missing-value behavior in the schema. Query the generated column by name, inspect the execution plan, and test documents with missing keys and unexpected values.',
    'When would a value belong in a regular relational column instead of JSON?',
    {
      label: 'Query an indexed field extracted from JSON',
      language: 'sql',
      caption: 'Expected result is event 2 in region eu.',
      code: `CREATE TEMPORARY TABLE mysql_region_events (
  id INT PRIMARY KEY,
  payload JSON NOT NULL,
  region_name VARCHAR(16)
    GENERATED ALWAYS AS (JSON_UNQUOTE(JSON_EXTRACT(payload, '$.region'))) VIRTUAL,
  INDEX region_lookup (region_name)
) ENGINE = InnoDB;

INSERT INTO mysql_region_events (id, payload) VALUES
  (1, JSON_OBJECT('region', 'apac')),
  (2, JSON_OBJECT('region', 'eu')),
  (3, JSON_OBJECT('status', 'queued'));

SELECT id, region_name
FROM mysql_region_events
WHERE region_name = 'eu'
ORDER BY id;`,
    }),
  question('clustered-primary-key-size', Senior, 'Indexes',
    'A team changes an InnoDB primary key from a compact ID to a long text identifier. Several unrelated secondary indexes get larger. Why?',
    'Clustered indexes and primary key storage inside secondary indexes.',
    'InnoDB stores row data in the clustered index, normally ordered by the primary key. Secondary index records include the primary-key columns so InnoDB can look up the clustered row. A wider primary key therefore increases storage in secondary indexes as well.',
    'Evaluate identifier size, insertion order, and lookup patterns together. Consider a compact clustered primary key with a unique secondary index for the external identifier when that trade-off fits the application.',
    'Which clustered key does InnoDB choose when a table has neither a primary key nor a qualifying unique index?'),
  question('composite-leading-columns', Senior, 'Indexes',
    'A tenant-scoped index starts with tenant_id and then created_at. Tenant feeds are fast, but a global time report is slow. What explains that difference?',
    'Leftmost prefixes and plans for suffix-only queries.',
    'A B-tree index on (tenant_id, created_at) orders timestamps within each tenant. Its leftmost prefixes support direct indexed lookup by tenant_id alone or by both parts. A created_at-only predicate generally cannot use that same index as a straightforward leftmost lookup. An index scan or eligible skip scan can still appear in a chosen plan.',
    'Design indexes from actual predicates and sorts. Keep the tenant index for tenant feeds and consider a separate time-leading index only when global scans justify the associated write and storage costs.',
    'How would adding a unique ID to the end of the index help a tenant feed with tied timestamps?'),
  question('mixed-sort-directions', Senior, 'Indexes',
    'A feed orders by score descending and entry ID ascending. Why can an ascending index on both columns still leave a sort in the plan?',
    'Ordered scans and mixed-direction composite indexes.',
    'A backward scan reverses the order of all index parts it traverses. Reversing an index with both columns ascending cannot produce one descending and one ascending. MySQL 8.4 InnoDB supports descending key parts, allowing an index to match a mixed ordering directly or in a full reverse scan.',
    'For a frequent feed, test an index on (score DESC, entry_id ASC) against the real filters and LIMIT. Check whether the plan avoids a sort and measure whether the improvement offsets index maintenance.',
    'When could an index still be rejected even though its order matches the query?'),
  question('invisible-index-trial', Senior, 'Indexes',
    'A secondary index looks unused and the team wants to see what queries do without dropping it. What can an invisible index test?',
    'Optimizer visibility versus index maintenance.',
    'MySQL normally excludes an invisible index from plan selection, while continuing to maintain it and enforce its uniqueness if it is unique. The primary key cannot be made invisible. The optimizer can consider invisible indexes when explicitly configured to do so.',
    'Make the candidate index invisible during a controlled test, observe representative workloads, and restore it if plans regress. Estimate write and storage savings separately because invisibility does not remove those costs.',
    'What workload would you replay before making an index permanently disappear?'),
  question('actual-rows-and-loops', Senior, 'Query Plans',
    'A nested-loop plan estimates one matching child per parent, yet the query runs slowly for a single tenant. How would you check whether the estimate is wrong?',
    'Estimated versus observed rows and repeated iterator work.',
    'EXPLAIN shows the optimizer plan and estimates. EXPLAIN ANALYZE executes the supported statement and reports observed iterator timings, row counts, and loops in TREE format. An inexpensive-looking inner iterator can be expensive in aggregate when it runs many times.',
    'Use a safe read and a representative parameter value. Compare estimates with observations at the first large divergence, then investigate skew, stale statistics, or a missing access path.',
    'Why should you avoid using EXPLAIN ANALYZE as though it were a read-only preview of a write?'),
  question('stable-keyset-cursor', Senior, 'SQL Queries',
    'A large order history is slow on deep pages and occasionally repeats items when new orders arrive. How could you change the pagination contract?',
    'Stable ordering and keyset continuation.',
    'OFFSET tells MySQL to skip a number of rows in the current ordered result. New or removed rows can move that boundary between requests. Keyset pagination resumes after the last ordered key. A unique tie-breaker defines the continuation when several rows share one timestamp.',
    'For descending order on (placed_at, id), continue with placed_at < last_time OR (placed_at = last_time AND id < last_id), keep the same ORDER BY, and look for an appropriate matching index. Decide separately whether the application requires a fixed snapshot across pages.',
    'What can still move between pages if a row’s ordering column is mutable?'),
  question('read-view-per-level', Senior, 'Transactions',
    'Two ordinary SELECT statements run in one InnoDB transaction. Another session commits between them. Why does one isolation level hold the old view while another can see the change?',
    'Consistent-read snapshot timing in InnoDB.',
    'InnoDB defaults to REPEATABLE READ. Its first ordinary consistent read normally establishes the snapshot used by later consistent reads in the transaction. Under READ COMMITTED, each consistent read creates a fresh snapshot. A transaction can also see its own writes. A locking read follows different visibility rules.',
    'Use a repeatable snapshot for related read-only calculations that must agree. Use locking reads or a single conditional update when the decision must depend on current data and coordinate with writers.',
    'How does START TRANSACTION WITH CONSISTENT SNAPSHOT change snapshot timing under REPEATABLE READ?'),
  question('read-check-write-lock', Senior, 'Transactions',
    'Two requests both read the same inventory count and then reserve the last item. How can InnoDB prevent this?',
    'Current-row locking or a guarded atomic update.',
    'An ordinary consistent read does not lock rows against other writers. SELECT ... FOR UPDATE can lock the current inventory row exclusively until the transaction commits or rolls back. The index access path and isolation level determine how much of the scanned range is also locked.',
    'When the reservation is one row, prefer a guarded UPDATE that decrements only when remaining > 0 and check the affected row count. For a decision spanning multiple rows, lock the relevant records in a stable order and keep the transaction short.',
    'How could a missing index make a locking read hold more locks than expected?'),
  question('next-key-range-locks', Staff, 'Transactions',
    'A reservation holds a locking query over an indexed range, and another session cannot insert a new key inside that range. What is InnoDB protecting?',
    'Record locks, gap locks, and indexed range scans.',
    'Under InnoDB REPEATABLE READ, range scans for locking statements often use next-key locks. A next-key lock combines an index record lock and a lock on the preceding gap. A search using all columns of a unique index for an existing row generally only needs a record lock. In READ COMMITTED, gap locking is generally disabled for searches and scans, with exceptions such as foreign-key and duplicate-key checking.',
    'Identify the index and bounds from the execution plan before interpreting blocked inserts. Test the exact predicate and isolation level in two sessions rather than assuming every WHERE clause locks only the returned records.',
    'Can an ordinary consistent SELECT under REPEATABLE READ block the same gap insert by itself?'),
  question('retry-deadlock-transaction', Senior, 'Transactions',
    'An InnoDB transfer receives a deadlock error after its first update. Is it enough to retry the statement that raised the error?',
    'InnoDB deadlock victim handling and safe retries.',
    'InnoDB rolls back the chosen victim transaction on a detected deadlock. A lock wait timeout normally rolls back the current statement only with default settings. These are different recovery boundaries.',
    'Retry the whole deadlocked transaction with a bounded backoff and freshly read data. Make external effects idempotent or emit them after commit. Reduce avoidable cycles with consistent access order and accurate indexes.',
    'How would you inspect the most recent deadlock on a diagnostic instance?'),
  question('queue-claim-skip-locked', Staff, 'Transactions',
    'Several workers claim rows from one jobs table. A worker currently waits behind a row another worker has already locked. How could it claim different work immediately?',
    'SKIP LOCKED semantics and queue leases.',
    'InnoDB SELECT ... FOR UPDATE SKIP LOCKED removes rows it cannot lock immediately from the result set. The option only applies to row-level locks, so it does not prevent waiting for metadata locks. It gives an inconsistent view suitable for some queue workloads and is unsafe for statement-based replication.',
    'Select available jobs in a short transaction, record the claim or lease, then commit before long work begins. Make job processing idempotent and reconcile abandoned leases so a crashed worker does not strand work.',
    'How can an older job starve when workers continually skip locked rows?'),
  question('savepoint-and-locks', Senior, 'Transactions',
    'An importer wants to undo an optional adjustment while keeping the original invoice write. What will a savepoint preserve in InnoDB?',
    'Partial rollback and transaction lifetime.',
    'SAVEPOINT marks a position in the transaction. ROLLBACK TO SAVEPOINT undoes changes after that position without ending the transaction. InnoDB retains in-memory row locks acquired after the savepoint. Locks carried by newly inserted rows are released when undo removes those rows.',
    'Keep the transaction open only as long as needed. Use savepoints for independent steps inside a larger atomic unit, and always choose an explicit final COMMIT or ROLLBACK.',
    'Why should rolling back to a savepoint not be a plan to release all locks before making a slow network call?',
    {
      label: 'Roll back one step and commit the earlier update',
      language: 'sql',
      caption: 'Expected remaining invoice amount is 115.',
      code: `CREATE TEMPORARY TABLE mysql_invoice_draft (
  id INT PRIMARY KEY,
  amount INT NOT NULL
) ENGINE = InnoDB;
INSERT INTO mysql_invoice_draft VALUES (1, 100);

START TRANSACTION;
UPDATE mysql_invoice_draft SET amount = amount + 15 WHERE id = 1;
SAVEPOINT before_adjustment;
UPDATE mysql_invoice_draft SET amount = amount - 40 WHERE id = 1;
ROLLBACK TO SAVEPOINT before_adjustment;
COMMIT;

SELECT amount FROM mysql_invoice_draft WHERE id = 1;`,
    }),
  question('atomic-ddl-implicit-commit', Senior, 'Schema Changes',
    'A migration inserts a marker, creates an InnoDB table, and then rolls back. The marker remains. How can that happen when MySQL supports atomic DDL?',
    'Statement atomicity versus transaction boundaries.',
    'Ordinary CREATE TABLE for InnoDB implicitly commits an active transaction before executing. Atomic DDL means supported DDL changes are committed or recovered together at the statement level. It does not make ordinary CREATE TABLE part of an application transaction that can be rolled back with earlier DML. CREATE TEMPORARY TABLE is an exception to the implicit commit rule and is still not undone by rollback.',
    'Plan schema and data changes as restartable migration steps. Use a disposable schema to confirm the commit boundary and make the migration safe to resume after interruption.',
    'What extra operational risk appears if a migration tool assumes DDL is rollbackable?',
    {
      label: 'Observe the commit boundary of ordinary CREATE TABLE',
      language: 'sql',
      caption: 'Run in an empty test schema. The expected marker count after ROLLBACK is 1.',
      code: `CREATE TEMPORARY TABLE mysql_migration_markers (
  id INT PRIMARY KEY
) ENGINE = InnoDB;

START TRANSACTION;
INSERT INTO mysql_migration_markers VALUES (1);
CREATE TABLE mysql_migration_target (id INT PRIMARY KEY) ENGINE = InnoDB;
ROLLBACK;

SELECT COUNT(*) AS committed_markers FROM mysql_migration_markers;
DROP TABLE mysql_migration_target;`,
    }),
  question('online-alter-algorithm', Staff, 'Schema Changes',
    'A migration adds a column to a large table and the team expects every ALTER on MySQL 8.4 to be instant. What determines the real cost?',
    'InnoDB DDL algorithm selection and concurrent DML.',
    'INSTANT is the default in MySQL 8.4 for eligible InnoDB column additions. It is supported only for qualifying operations and table shapes. INPLACE can still rebuild the table, and COPY uses a table copy. Concurrent DML support depends on the operation and locking mode. Even online operations need metadata locks.',
    'Check the operation matrix for the current release and test the real table shape. Specify ALGORITHM=INSTANT when instant execution is required so unsupported cases fail instead of falling back to a costlier method.',
    'Which algorithm and lock choices would you verify before adding a secondary index to a busy table?'),
  question('metadata-lock-queue', Staff, 'Schema Changes',
    'An ALTER TABLE waits behind an apparently idle connection while new selects begin to queue. How can an idle transaction block a schema change?',
    'Metadata locks versus row locks during DDL.',
    'MySQL holds metadata locks on objects used by a transaction, generally until that transaction ends. DDL can require an incompatible metadata lock. A queued high-priority DDL lock can also delay later requests, subject to metadata-lock scheduling rules.',
    'Look for the waiting and holding sessions using Performance Schema metadata_locks or the sys schema lock-wait view. Resolve the long-lived transaction through the application or operational process, then schedule sensitive DDL with a bounded wait.',
    'Why might changing innodb_lock_wait_timeout leave a metadata-lock wait unaffected?'),
  question('undo-history-purge', Senior, 'Storage',
    'A busy table is updated all day and InnoDB undo history grows even though updates keep committing. What could a long-running reader have to do with it?',
    'Version reconstruction and InnoDB purge horizons.',
    'InnoDB uses update undo records to reconstruct earlier row versions for consistent reads. A transaction holding an older read view can prevent purge from discarding versions it might still need. Commit on the writer alone does not release that reader’s view.',
    'Inspect transaction age and undo history together, then shorten report snapshots and avoid leaving transactions open in a pool. Confirm whether the growing history drains once old read views end.',
    'Would a long-running read transaction that establishes no consistent snapshot necessarily have the same effect?'),
  question('redo-and-binlog-recovery', Staff, 'Storage',
    'A teammate suggests keeping only the InnoDB redo log so the team can restore yesterday’s backup to a point before an incorrect batch update. Is that the right log?',
    'Crash recovery, binary logging, and point-in-time recovery.',
    'InnoDB redo records changes needed for crash recovery against its data files. The server binary log records database-change events used for replication and point-in-time recovery. Point-in-time recovery starts with a backup and replays the relevant retained binary-log events to the chosen boundary.',
    'Verify backup consistency and binary-log retention as one policy. Rehearse restoring to an isolated instance and stopping replay at a known event boundary.',
    'Why does a replica alone fail to protect against a mistaken update that it also applies?'),
  question('replica-read-your-write', Staff, 'Replication',
    'A checkout commits on the source, but the order page immediately reads a replica and sees no order. What options preserve the user’s read-after-write expectation?',
    'Apply lag and GTID-based read coordination.',
    'An asynchronous replica can receive and apply transactions later than the source commits. A successful source commit alone says nothing about whether a given replica has applied its GTID. In a GTID-enabled setup, WAIT_FOR_EXECUTED_GTID_SET can wait for required GTIDs to become executed on the target server, returning 0 for success or 1 for timeout.',
    'Route dependent reads to the source, or carry the committed GTID and wait with a bounded timeout on the chosen replica before opening the read snapshot. Define what happens when the replica times out or is unreachable.',
    'Why can a snapshot established before the wait still return old data after the wait succeeds?'),
  question('semisynchronous-acknowledgement', Staff, 'Replication',
    'An application switches to semisynchronous replication and assumes it can immediately read a committed write from any replica. What does the acknowledgement establish?',
    'Relay-log acknowledgement versus transaction application.',
    'With semisynchronous replication active, the source waits for the configured number of replicas to acknowledge the transaction events. A replica acknowledges after writing and flushing the events to its relay log, before it is necessarily finished applying them. If the source waits past its timeout without enough acknowledgements, it can fall back to asynchronous replication.',
    'Monitor semisynchronous status and replica apply lag separately. Use source reads or explicit replica apply coordination for flows that require read-after-write behavior.',
    'What further evidence would you need before promoting a replica after source failure?'),
  question('native-auth-upgrade-84', Senior, 'Operations',
    'A legacy client can connect to MySQL 8.0 with an old account but fails on a default MySQL 8.4 deployment. Which authentication change is relevant?',
    'Authentication plug-in compatibility on the 8.4 LTS line.',
    'mysql_native_password was deprecated in MySQL 8.0.34 and is disabled by default in MySQL 8.4. A legacy account may still reference it after migration. caching_sha2_password is the default authentication plug-in in MySQL 8.4 and requires a compatible connector.',
    'Inventory account plug-ins and connector versions before upgrading. Move supported accounts to caching_sha2_password, use secure connections, and test app logins and pool creation against staging.',
    'Which clients should you test beyond the primary application before changing account authentication?'),
];
