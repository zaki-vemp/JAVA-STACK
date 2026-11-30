import { DifficultyLevel, SimulatorKind, TechTrack, type DocTopic } from '../types/curriculum';

export const DOC_TOPICS: DocTopic[] = [
  {
    id: 'spring-transactional-proxies',
    order: '01',
    track: TechTrack.SpringBoot,
    title: 'Spring AOP Proxies, @Transactional & Self-Invocation',
    subtitle: 'How Spring creates CGLIB/JDK proxies at startup, manages ThreadLocal database connections, and why calling this.method() silently breaks transactions.',
    level: DifficultyLevel.Senior,
    readMinutes: 9,
    interviewWeight: 'Core Signal',
    simulator: SimulatorKind.SpringProxy,
    simulatorTitle: 'Interactive Proxy & Self-Invocation Lab',
    simulatorSummary: 'Switch between External Controller invocation and Internal Self-Invocation, and toggle Propagation levels to watch how the CGLIB proxy intercepts or bypasses transaction boundaries.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Proxy Wrapping & ThreadLocal Binding',
      paragraphs: [
        'Spring manages cross-cutting concerns (@Transactional, @Async, @Cacheable, @Retryable) through runtime proxies created by the applicable bean post-processors when the corresponding advice is enabled. Async and transaction support do not necessarily use the same post-processor. When another bean injects your @Service, Spring injects the proxy reference—not the raw target instance.',
        'When an eligible method is invoked through the proxy, TransactionInterceptor applies propagation rules using the configured transaction manager. An imperative manager binds relevant resources to the current thread, such as a JDBC connection or JPA EntityManager. Participating operations must use the same transaction manager and resource to share the transaction. Reactive transactions use Reactor context.',
        'By default in Spring Boot 2.x/3.x, proxyTargetClass = true is enabled, meaning Spring generates subclass proxies via CGLIB (byte-code subclassing). Consequently, final classes and final/private methods cannot be overridden or intercepted. Furthermore, Spring defaults to rolling back on RuntimeException and Error by default. Configure an appropriate rollback rule for checked exceptions that should trigger rollback.',
      ],
      keyInvariants: [
        'Self-invocation (this.innerMethod()) calls the raw target directly, bypassing the CGLIB proxy and ignoring @Transactional, @Async, and @Cacheable.',
        'By default, RuntimeException and Error trigger rollback. A checked exception alone does not mark the transaction for rollback under the default rules.',
        'ThreadLocal transaction context does NOT automatically propagate across @Async threads or parallel streams.',
        'Keep @Transactional boundaries tight around database work—never hold a DB transaction open across external HTTP calls.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Extract sub-transactions into a collaborator bean or TransactionTemplate, and explicitly configure rollbackFor on business operations.',
      examples: [
        {
          label: 'Java — Safe Collaborator & REQUIRES_NEW Audit',
          language: 'java',
          code: `@Service
public class OrderPlacementService {
    private final OrderRepository orderRepo;
    private final AuditLogService auditLogService; // Injected CGLIB proxy

    public OrderPlacementService(OrderRepository orderRepo, AuditLogService auditLogService) {
        this.orderRepo = orderRepo;
        this.auditLogService = auditLogService;
    }

    @Transactional(rollbackFor = Exception.class, timeout = 5)
    public OrderReceipt placeOrder(PlaceOrderCommand cmd) throws PaymentDeclinedException {
        Order saved = orderRepo.save(Order.create(cmd));
        // Invokes collaborator proxy -> suspends outer tx, starts independent tx
        auditLogService.recordAttempt(cmd.requestId(), "INITIATED");
        return new OrderReceipt(saved.getId(), saved.getStatus());
    }
}

@Service
public class AuditLogService {
    private final AuditRepository auditRepo;

    public AuditLogService(AuditRepository auditRepo) {
        this.auditRepo = auditRepo;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordAttempt(UUID requestId, String event) {
        auditRepo.save(new AuditLog(requestId, event, Instant.now()));
    }
}`,
          caption: 'The proxied collaborator starts an independent transaction. The attempt uses a request ID because the inner transaction cannot rely on seeing an uncommitted outer order. Budget the extra connection.',
        },
        {
          label: 'Kotlin — Programmatic TransactionTemplate',
          language: 'kotlin',
          code: `@Service
class LedgerTransferService(
    private val txTemplate: TransactionTemplate,
    private val ledgerRepo: LedgerRepository,
    private val paymentGateway: PaymentGatewayClient
) {
    fun executeTransfer(cmd: TransferCmd): TransferResult {
        // 1. Call external HTTP API OUTSIDE any DB transaction
        val authCode = paymentGateway.authorize(cmd.amount, cmd.cardToken)

        // 2. Open short-lived transaction purely for PostgreSQL writes
        return txTemplate.execute { status ->
            val debit = ledgerRepo.debit(cmd.fromAccountId, cmd.amount)
            if (debit == 0) {
                status.setRollbackOnly()
                throw InsufficientFundsException(cmd.fromAccountId)
            }
            ledgerRepo.credit(cmd.toAccountId, cmd.amount, authCode)
            TransferResult.completed(authCode)
        } ?: error("Transaction returned null")
    }
}`,
          caption: 'Using TransactionTemplate in Kotlin/Java prevents holding HikariCP connections idle during slow external HTTP calls.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Two-Connection Rule in REQUIRES_NEW',
        explanation: 'Propagation.REQUIRES_NEW holds the outer DB connection idle while acquiring a second connection from HikariCP. Under high concurrency with a small pool (e.g. pool size 10), nested REQUIRES_NEW can cause connection pool deadlock.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'CGLIB Subclass Override',
        explanation: 'Think of the proxy as `class OrderService$$SpringCGLIB extends OrderService`. Spring proxy advice runs when the call enters the proxy. A self-call on the target skips that boundary. AspectJ weaving is a separate configuration with different behavior.',
      },
    ],
    pitfalls: [
      {
        title: 'Catching RuntimeException Inside @Transactional',
        symptom: 'UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only.',
        rootCause: 'An inner REQUIRED method threw a RuntimeException, marking the shared ThreadLocal transaction rollback-only. The outer method caught and swallowed the exception, then tried to commit.',
        fix: 'Either let the exception propagate, use REQUIRES_NEW for isolated failure domains, or declare noRollbackFor for expected domain exceptions.',
      },
      {
        title: 'External HTTP Calls Inside @Transactional',
        symptom: 'HikariPool-1 - Connection is not available, request timed out after 30000ms during downstream payment slowdown.',
        rootCause: 'Each request pins a PostgreSQL JDBC connection for the entire 2-second HTTP call instead of 5ms of SQL execution.',
        fix: 'Use TransactionTemplate or split orchestration from persistence so DB transactions only wrap SQL reads/writes.',
      },
    ],
    linkedDrillId: 'drill-spring-transactional',
    linkedQuestionIds: ['q-spring-self-invocation', 'q-spring-tx-propagation'],
  },
  {
    id: 'postgres-mvcc-isolation',
    order: '02',
    track: TechTrack.PostgreSQL,
    title: 'PostgreSQL MVCC, Tuple Visibility & Isolation Levels',
    subtitle: 'How Postgres achieves non-blocking reads via xmin/xmax tuple headers, why vacuuming prevents XID wraparound, and how Read Committed differs from Repeatable Read.',
    level: DifficultyLevel.Senior,
    readMinutes: 10,
    interviewWeight: 'Core Signal',
    simulator: SimulatorKind.PostgresMvcc,
    simulatorTitle: 'MVCC Heap Tuple & Snapshot Lab',
    simulatorSummary: 'Step through a concurrent Update (Tx B) and Read (Tx A) across READ COMMITTED, REPEATABLE READ, and SERIALIZABLE to inspect live heap ctid versions and xmin/xmax visibility.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Append-Only Row Versioning & Snapshots',
      paragraphs: [
        'Unlike engines that rely on a separate undo log (like MySQL InnoDB), PostgreSQL implements Multi-Version Concurrency Control (MVCC) directly inside table heap pages. Every row version (tuple) carries hidden system columns: xmin (the Transaction ID that inserted this tuple) and xmax (information about a delete, update, or lock). A visible row can have a nonzero xmax.',
        'An UPDATE creates a new tuple version whose xmin identifies the updating transaction. Old versions can still be visible to older snapshots. Ordinary SELECT and row updates generally proceed concurrently under MVCC. Explicit row locks and conflicting table locks are separate cases.',
        'PostgreSQL does not permit Dirty Reads at any isolation level (even READ UNCOMMITTED behaves like READ COMMITTED). In READ COMMITTED (the default), every SQL statement takes a fresh snapshot, allowing Non-Repeatable Reads. In REPEATABLE READ, the snapshot is taken at the first non-transaction-control statement. PostgreSQL prevents phantom reads at this level and can reject an update to a row changed by a transaction that committed after the snapshot.',
      ],
      keyInvariants: [
        'Ordinary readers and row writers usually do not block one another on tuple locks. Locking reads and DDL can block.',
        'Dead tuples accumulate from UPDATE/DELETE operations; Autovacuum freezes old XIDs and marks space reusable.',
        'An old snapshot or transaction horizon can stop VACUUM removing versions it still needs to preserve. Inspect transaction age and backend_xmin before attributing table bloat to an idle session.',
        'Postgres REPEATABLE READ uses Snapshot Isolation and blocks phantom reads, but can still exhibit write skew. Use SERIALIZABLE with retry, a suitable constraint, or a locking protocol that forces all competing writers to coordinate on the same invariant.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Inspect tuple metadata directly in psql and enforce safe locking or optimistic concurrency in Spring/PostgreSQL.',
      examples: [
        {
          label: 'SQL — Inspecting MVCC Tuple Headers & Bloat',
          language: 'sql',
          code: `-- View hidden MVCC columns for physical row tracking
SELECT ctid, xmin, xmax, id, balance
FROM accounts
WHERE id = 42;

-- Check dead tuples & last autovacuum run
SELECT relname,
       n_live_tup,
       n_dead_tup,
       round(n_dead_tup * 100.0 / nullif(n_live_tup + n_dead_tup, 0), 2) AS dead_pct,
       last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC;`,
          caption: 'An UPDATE creates a new tuple version even when HOT applies. Use n_tup_hot_upd in pg_stat_user_tables to observe HOT updates. The tuple headers by themselves do not identify a HOT update.',
        },
        {
          label: 'Java/Spring — Pessimistic vs Optimistic Locking',
          language: 'java',
          code: `// Option A: Optimistic Locking with @Version (best for low contention)
@Entity
public class WalletAccount {
    @Id
    private UUID id;

    private long balanceCents;

    @Version
    private long version; // Generates: UPDATE ... SET balance_cents = ?, version = version + 1 WHERE id = ? AND version = ?
}

// Option B: Explicit Pessimistic Write Lock (best for hot inventory/balances)
public interface WalletRepository extends JpaRepository<WalletAccount, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT w FROM WalletAccount w WHERE w.id = :id")
    Optional<WalletAccount> findByIdForUpdate(@Param("id") UUID id);
}`,
          caption: 'Handle an optimistic conflict explicitly. Retry a complete transaction only if the operation can safely be retried. The SQL for PESSIMISTIC_WRITE depends on the provider and dialect, and the query needs an active transaction.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'HOT Updates (Heap-Only Tuples)',
        explanation: 'In PostgreSQL 16, HOT is possible if the new version fits on the same heap page and the update changes no columns referenced by non-summarizing indexes. BRIN is a summarizing index and can still need an update. Lower fillfactor can leave more room on each page.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'Write Skew Anomaly',
        explanation: 'Two doctors check `COUNT(*) WHERE on_call = true` (sees 2) under REPEATABLE READ, and each updates their own row to `false`. Because they touched disjoint rows, Snapshot Isolation commits both, leaving 0 doctors on call!',
      },
    ],
    pitfalls: [
      {
        title: 'Idle in Transaction Bloat',
        symptom: 'Table size grows 5x over a weekend despite constant row count; queries degrade from 2ms to 400ms.',
        rootCause: 'A forgotten manual transaction or long-running analytics query held an old snapshot open, preventing Autovacuum from reclaiming dead tuples created after that snapshot.',
        fix: 'Set `idle_in_transaction_session_timeout = \'30s\'` and `statement_timeout = \'10s\'` in PostgreSQL configuration.',
      },
      {
        title: 'Missing Retry Loop on SERIALIZABLE',
        symptom: 'Intermittent HTTP 500 errors with SQLSTATE 40001 (could not serialize access).',
        rootCause: 'PostgreSQL Serializable Snapshot Isolation (SSI) detects dependency cycles and aborts one transaction instead of blocking.',
        fix: 'For PostgreSQL SQLSTATE 40001, retry the complete transaction from the beginning with a fresh snapshot. Bound retries and handle external effects so replay is safe.',
      },
    ],
    linkedDrillId: 'drill-pg-skip-locked',
    linkedQuestionIds: ['q-pg-mvcc', 'q-pg-isolation'],
  },
  {
    id: 'postgres-indexing-query-plans',
    order: '03',
    track: TechTrack.PostgreSQL,
    title: 'PostgreSQL Indexes, EXPLAIN ANALYZE & SKIP LOCKED Queues',
    subtitle: 'Choosing between B-Tree, GIN, BRIN, and Covering Indexes; reading buffer hits in query plans; and using row locks to coordinate workers.',
    level: DifficultyLevel.Senior,
    readMinutes: 11,
    interviewWeight: 'High Frequency',
    simulator: SimulatorKind.PostgresIndexes,
    simulatorTitle: 'Index Strategy & Query Plan Explorer',
    simulatorSummary: 'Select real-world query workloads (Exact lookup, Composite range, JSONB containment, Time-series append, Covering index) to compare scan types, page reads, and index sizes.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Index Access Methods & Cost-Based Planning',
      paragraphs: [
        'PostgreSQL’s query planner chooses between Sequential Scan, Index Scan, Index-Only Scan, and Bitmap Index/Heap Scan based on table statistics (pg_stats histograms, correlation, and MCV lists) and I/O cost constants (random_page_cost vs seq_page_cost). There is no universal selectivity cutoff. Table size, locality, statistics, visibility, and cost settings all affect the plan.',
        'Different data shapes require different index structures: B-Tree handles equality (=), ranges (<, >, BETWEEN), sorting (ORDER BY), and can support a left-anchored LIKE pattern with appropriate collation or operator class. GIN indexes components of values such as JSONB, arrays, and tsvector. BRIN summarizes block ranges using an operator class, such as min/max. It can be compact and effective when values correlate with physical order.',
        'Covering indexes (`CREATE INDEX ... INCLUDE (col)`) store non-key payload columns inside B-Tree leaf pages so queries can satisfy SELECT lists via an Index-Only Scan—provided the index can supply all required values. For pages whose visibility map bit is clear, the scan still visits the heap to check visibility.',
      ],
      keyInvariants: [
        'For PostgreSQL 16 B-tree indexes, leading equality conditions and an inequality on the first column without equality can narrow the scanned range. Choose the order to fit the query’s predicates and ordering, then verify the plan.',
        'Use CREATE INDEX CONCURRENTLY when writes must continue. It takes longer, cannot run inside a transaction block, and a failed build can leave an invalid index.',
        'Functions on indexed columns (`WHERE LOWER(email) = ...`) disable standard B-Tree indexes unless an expression index exists.',
        'Use `EXPLAIN (ANALYZE, BUFFERS)`—never guess performance from `EXPLAIN` alone, because actual row estimates vs planner estimates expose stale statistics.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Design high-leverage partial/covering indexes and implement safe concurrent job polling with FOR UPDATE SKIP LOCKED.',
      examples: [
        {
          label: 'SQL — Covering, Partial & GIN Indexes',
          language: 'sql',
          code: `-- 1. Partial covering index for the pending-order query below
CREATE INDEX CONCURRENTLY idx_orders_active_tenant
ON orders (tenant_id, created_at DESC)
INCLUDE (total_cents, currency)
WHERE status = 'PENDING';

-- 2. GIN Index for fast JSONB containment queries (@>)
CREATE INDEX CONCURRENTLY idx_events_payload_gin
ON domain_events USING GIN (payload jsonb_path_ops);

-- 3. Inspect actual execution time and shared buffer reads
EXPLAIN (ANALYZE, BUFFERS)
SELECT total_cents, currency
FROM orders
WHERE tenant_id = '9a2f0000-0000-4000-8000-000000000001' AND status = 'PENDING'
ORDER BY created_at DESC
LIMIT 20;`,
          caption: 'The query implies the partial index predicate. Index-only execution still depends on the planner choosing it and on heap visibility.',
        },
        {
          label: 'SQL — Concurrent Job Queue with SKIP LOCKED',
          language: 'sql',
          code: `-- Multiple Spring Boot worker pods safely claim disjoint batches without blocking
WITH claimed AS (
    SELECT id
    FROM outbox_events
    WHERE status = 'READY'
      AND next_attempt_at <= now()
    ORDER BY created_at ASC
    LIMIT 50
    FOR UPDATE SKIP LOCKED
)
UPDATE outbox_events o
SET status = 'IN_PROGRESS',
    locked_at = now()
FROM claimed c
WHERE o.id = c.id
RETURNING o.*;`,
          caption: 'SKIP LOCKED lets workers claim disjoint currently unlocked rows. Recover stale claims after a crash. Publishing and committing the acknowledgement can still result in duplicate delivery.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Rows Removed by Filter',
        explanation: 'In EXPLAIN ANALYZE, seeing `Index Cond: (tenant_id = ...)` followed by `Filter: (status = ...)` with `Rows Removed by Filter: 98400` suggests you should check whether the predicate could be evaluated in the index. The best plan depends on selectivity, operator class, and ordering.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'Heap Fetches Counter',
        explanation: 'An Index-Only Scan still hits the heap if `Heap Fetches: 4500` is high—because the touched heap pages may not be marked all-visible. Recent writes can clear those bits.',
      },
    ],
    pitfalls: [
      {
        title: 'Blindly Indexing Every Column',
        symptom: 'INSERT and UPDATE throughput drops by 60% and HOT updates stop occurring.',
        rootCause: 'Every additional B-Tree/GIN index requires synchronous maintenance on writes and prevents Heap-Only Tuple (HOT) optimizations if indexed columns change.',
        fix: 'Audit unused indexes with `pg_stat_user_indexes WHERE idx_scan = 0` and consolidate into composite/partial indexes.',
      },
      {
        title: 'Non-Concurrent DDL in Migrations',
        symptom: 'Production API freezes for 45 seconds during Flyway/Liquibase deployment.',
        rootCause: 'Standard `CREATE INDEX` acquires a SHARE lock, blocking all concurrent INSERT/UPDATE/DELETE statements on the table.',
        fix: 'Configure Flyway/Liquibase non-transactional migrations for `CREATE INDEX CONCURRENTLY` and set `lock_timeout = \'2s\'`.',
      },
    ],
    linkedDrillId: 'drill-pg-gin-covering',
    linkedQuestionIds: ['q-pg-index-types', 'q-pg-explain-analyze'],
  },
  {
    id: 'java-jvm-virtual-threads',
    order: '04',
    track: TechTrack.Java,
    title: 'Java Memory Model, JVM Memory & Virtual Threads',
    subtitle: 'Heap, Metaspace, thread stacks, happens-before, and how Java 21 schedules virtual threads onto carriers.',
    level: DifficultyLevel.Senior,
    readMinutes: 10,
    interviewWeight: 'Core Signal',
    simulator: SimulatorKind.JvmVirtualThreads,
    simulatorTitle: 'Platform vs Virtual Thread Scheduler Lab',
    simulatorSummary: 'Compare a bounded worker pool with Java 21 virtual threads using a simplified blocking I/O model.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: JVM Memory Regions & Continuation Unmounting',
      paragraphs: [
        'The JVM specification defines a shared object heap and per-thread stacks holding frames, which contain locals and an operand stack. HotSpot stores class metadata in native Metaspace and compiled machine code in the Code Cache. Heap layout depends on the collector. For example, G1 assigns regions to roles such as Eden, Survivor, and Old. Java thread stacks for virtual threads are stored in heap chunks.',
        'The Java Memory Model defines which writes a read may observe. A write to a volatile field happens-before subsequent reads of that same field in synchronization order. This gives visibility and ordering. Compound operations such as count++ still need an atomic read-modify-write operation or a lock.',
        'Java 21 virtual threads are scheduled onto platform threads called carriers by a dedicated JDK scheduler. Its default target parallelism is the number of available processors. A virtual thread can unmount when a supported blocking operation parks it, freeing the carrier. Some operations, such as certain filesystem calls and native code, can instead block a carrier. JDBC behavior depends on the driver and its call path.',
      ],
      keyInvariants: [
        'Virtual threads can improve throughput for workloads with many waiting tasks. They do not make CPU-bound code execute faster.',
        'Never pool virtual threads—create a fresh virtual thread per task (`Executors.newVirtualThreadPerTaskExecutor()`).',
        'In JDK 21–23, blocking while holding a monitor can pin the carrier. JDK 24 removes monitor-related pinning (JEP 491). Native or foreign calls can still pin.',
        'Avoid large per-thread caches with one virtual thread per task. Pass context explicitly or consider ScopedValue, which is a preview API in Java 21.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Enable virtual threads in Spring Boot 3.2+ if the workload benefits. On JDK 21, use ReentrantLock when a lock must span supported blocking I/O. The lock still serializes the protected work.',
      examples: [
        {
          label: 'YAML + Java — Spring Boot 3.2+ Virtual Threads & Lock',
          language: 'java',
          code: `// In Spring Boot 3.2+, set spring.threads.virtual.enabled=true
// to use virtual threads in supported auto-configured components.

import java.time.Clock;
import java.time.Instant;
import java.util.Objects;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Supplier;

public final class TokenRefreshService {
    public record CachedToken(String value, Instant expiresAt) {}

    private final ReentrantLock refreshLock = new ReentrantLock();
    private final Supplier<CachedToken> fetchToken;
    private final Clock clock;
    private volatile CachedToken cachedToken;

    public TokenRefreshService(Supplier<CachedToken> fetchToken, Clock clock) {
        this.fetchToken = Objects.requireNonNull(fetchToken);
        this.clock = Objects.requireNonNull(clock);
    }

    public String getValidToken() {
        CachedToken current = cachedToken;
        if (usable(current)) return current.value();

        refreshLock.lock();
        try {
            current = cachedToken;
            if (!usable(current)) {
                // The HTTP client supplied here should enforce its own deadline.
                current = Objects.requireNonNull(fetchToken.get());
                if (!usable(current)) throw new IllegalStateException("Token expires too soon");
                cachedToken = current;
            }
            return current.value();
        } finally {
            refreshLock.unlock();
        }
    }

    private boolean usable(CachedToken token) {
        return token != null && token.expiresAt().isAfter(clock.instant().plusSeconds(30));
    }
}`,
          caption: 'Spring Boot can configure embedded Tomcat and its auto-configured task executor to use virtual threads. A custom executor can change the behavior of @Async. The supplier represents the HTTP boundary. The lock allows only one refresh at a time.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Stack Storage',
        explanation: 'HotSpot virtual-thread stacks use heap chunks that grow and shrink with use. Platform-thread stack reservation depends on the JVM, operating system, and settings such as -Xss. Actual memory also depends on stack depth and application state.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'Carrier Thread Pinning Alert',
        explanation: 'Use the jdk.VirtualThreadPinned JFR event to find significant pinning. On JDK 21, -Djdk.tracePinnedThreads=full can also print stacks for blocking operations while pinned.',
      },
    ],
    pitfalls: [
      {
        title: 'Pooling Virtual Threads',
        symptom: 'Memory retention climbs or throughput stalls at pool size limit.',
        rootCause: 'Developers wrap virtual threads in `Executors.newFixedThreadPool(50, Thread.ofVirtual().factory())`, defeating their ephemeral task-per-request design.',
        fix: 'Use `Executors.newVirtualThreadPerTaskExecutor()` and bound downstream concurrency with a `Semaphore` instead.',
      },
      {
        title: 'Volatile Misconception on Compound State',
        symptom: 'Lost counter increments or stale invariants under concurrent load.',
        rootCause: '`volatile` guarantees visibility and ordering, not atomicity of read-modify-write sequences.',
        fix: 'Use an atomic increment for a single counter or a lock for a larger invariant. LongAdder suits a metrics counter when a concurrent sum may be approximate.',
      },
    ],
    linkedDrillId: 'drill-java-virtual-threads',
    linkedQuestionIds: ['q-java-virtual-threads', 'q-java-jmm-volatile'],
  },
  {
    id: 'kotlin-coroutines-structured',
    order: '05',
    track: TechTrack.Kotlin,
    title: 'Kotlin Coroutines, Structured Concurrency & Flow',
    subtitle: 'How suspend functions compile to CPS state machines, Job vs SupervisorJob failure propagation, and Cold Flow vs Hot StateFlow/SharedFlow.',
    level: DifficultyLevel.Senior,
    readMinutes: 9,
    interviewWeight: 'Core Signal',
    simulator: SimulatorKind.KotlinCoroutines,
    simulatorTitle: 'Structured Concurrency & Job Tree Lab',
    simulatorSummary: 'Compare standard coroutineScope (Job) vs supervisorScope (SupervisorJob) when a child coroutine throws an exception, and inspect cancellation propagation across sibling tasks.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: CPS State Machines & Structured Scopes',
      paragraphs: [
        'Under the hood, the Kotlin compiler transforms every `suspend fun` via Continuation-Passing Style (CPS): it adds a hidden `Continuation<T>` parameter and compiles suspension points into a switch-based state machine object. Suspending does not block any OS thread—it simply saves local variables into the Continuation and returns `COROUTINE_SUSPENDED`.',
        'Structured Concurrency enforces a strict parent-child hierarchy via `Job` trees: a parent coroutine cannot complete until all of its children finish, cancelling a parent cancels every descendant, and an uncaught child failure cancels the parent and all sibling coroutines—unless wrapped in `supervisorScope` or `SupervisorJob`, where child failures are isolated.',
        'Dispatchers control thread pool execution: `Dispatchers.Default` (bounded to CPU cores) for CPU-intensive parsing/sorting, `Dispatchers.IO` (elastic up to 64+ threads, sharing underlying pool with Default) for blocking JDBC/file calls, and `Dispatchers.Main` for UI threads.',
      ],
      keyInvariants: [
        'Never catch `CancellationException` and swallow it—rethrow it so structured cancellation propagates cleanly.',
        'Avoid `GlobalScope.launch`; always bind coroutines to a managed `CoroutineScope` or `coroutineScope { ... }`.',
        'Cold `Flow` creates a fresh producer per collector; Hot `StateFlow` replays the latest state with equality conflation (`distinctUntilChanged`).',
        'Spring WebFlux adapts suspend controllers to Reactor. A suspend declaration does not make blocking JDBC or HTTP code nonblocking. Use nonblocking clients or explicitly offload blocking work.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Aggregate parallel backend calls safely with supervisorScope and expose reactive streams via Flow.',
      examples: [
        {
          label: 'Kotlin — Parallel Aggregation with Partial Fallback',
          language: 'kotlin',
          code: `@Service
class DashboardAggregatorService(
    private val profileClient: ProfileClient,
    private val recommendationsClient: RecommendationsClient
) {
    suspend fun loadUserDashboard(userId: UUID): DashboardDto = supervisorScope {
        val profileDeferred = async { profileClient.fetchProfile(userId) }
        val recsDeferred = async {
            runCatching { recommendationsClient.fetchForUser(userId) }
                .onFailure { if (it is CancellationException) throw it }
                .getOrElse { emptyList() }
        }

        // Critical dependency awaits directly; non-critical falls back safely
        DashboardDto(
            profile = profileDeferred.await(),
            recommendations = recsDeferred.await()
        )
    }
}`,
          caption: 'Using supervisorScope prevents a non-critical recommendation failure from cancelling the critical profile fetch, while rethrowing CancellationException respects parent cancellation.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'withContext(Dispatchers.IO) Bridge',
        explanation: 'Because JDBC (Postgres driver) is blocking I/O, calling it inside a Netty coroutine without `withContext(Dispatchers.IO)` starves the small event-loop thread pool.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'StateFlow vs SharedFlow',
        explanation: 'Use `StateFlow` for UI/cache state (always has an initial value, drops duplicate consecutive values). SharedFlow broadcasts in memory. Replay and buffer settings determine what subscribers can miss.',
      },
    ],
    pitfalls: [
      {
        title: 'Swallowing CancellationException inside catch(Exception)',
        symptom: 'Cancelled HTTP requests continue running database queries in the background.',
        rootCause: '`CancellationException` extends `IllegalStateException` (which extends `Exception`). Broad `catch (e: Exception)` blocks suppress coroutine cancellation.',
        fix: 'Explicitly check `if (e is CancellationException) throw e` inside generic catch blocks.',
      },
      {
        title: 'Blocking Calls on Dispatchers.Default',
        symptom: 'Latency spikes across unrelated CPU tasks during database slowdowns.',
        rootCause: 'Calling `Thread.sleep()` or synchronous JDBC on `Dispatchers.Default` occupies one of the CPU-core-sized threads.',
        fix: 'Offload blocking I/O to `withContext(Dispatchers.IO)` or use reactive R2DBC.',
      },
    ],
    linkedDrillId: 'drill-kotlin-supervisor',
    linkedQuestionIds: ['q-kotlin-structured-concurrency', 'q-kotlin-flow'],
  },
  {
    id: 'spring-resilience-outbox',
    order: '06',
    track: TechTrack.SpringBoot,
    title: 'Distributed Patterns: Transactional Outbox & Circuit Breaker',
    subtitle: 'Eliminating dual-write inconsistency between PostgreSQL and Kafka/RabbitMQ, plus protecting services with Resilience4j state machines.',
    level: DifficultyLevel.Staff,
    readMinutes: 10,
    interviewWeight: 'Staff Differentiator',
    simulator: SimulatorKind.ResilienceOutbox,
    simulatorTitle: 'Circuit Breaker & Outbox Relay Simulator',
    simulatorSummary: 'Inject successes or failures into a downstream dependency to drive the Resilience4j sliding-window state machine (CLOSED -> OPEN -> HALF_OPEN) and observe fallback short-circuiting.',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Dual-Write Impossibility & Failure Isolation',
      paragraphs: [
        'A classic distributed-systems bug is the Dual-Write Problem: committing a row to PostgreSQL and then calling `kafkaTemplate.send()`. If the broker is unreachable or the pod crashes between DB commit and Kafka ack, the state diverges permanently. Wrapping both in a distributed 2-Phase Commit (XA) destroys throughput and couples availability.',
        'The Transactional Outbox Pattern solves this atomically: inside the same local ACID PostgreSQL transaction, the service writes both the domain entity (e.g., `orders`) and an event row (`outbox_events`). A separate relay—either Debezium reading PostgreSQL’s WAL (Write-Ahead Log) via logical replication or a polling publisher using `SKIP LOCKED`—publishes to Kafka with at-least-once delivery. Consumers deduplicate using an `idempotency_key` table.',
        'To prevent cascading thread exhaustion when a downstream service stalls, a Circuit Breaker (Resilience4j) wraps calls in a sliding-window state machine: CLOSED (monitoring failure rate) -> OPEN (failing fast to a fallback for waitDuration) -> HALF_OPEN (admitting a limited number of probe calls to test recovery).',
      ],
      keyInvariants: [
        'Never publish an external message inside an uncommitted DB transaction; write to an Outbox table in the same ACID transaction.',
        'A reliably retried outbox relay can provide at-least-once delivery. Deduplicate consumer effects when an event can be repeated.',
        'Always pair Circuit Breakers with explicit Timeouts and Bulkheads—retries without jitter amplify outages (thundering herd).',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Combine atomic Outbox persistence in PostgreSQL with declarative Resilience4j CircuitBreaker and Retry.',
      examples: [
        {
          label: 'Java — Atomic Outbox + Resilience4j Fallback',
          language: 'java',
          code: `@Service
public class PaymentOrchestrator {
    private final PaymentRepository paymentRepo;
    private final OutboxRepository outboxRepo;
    private final FraudGatewayClient fraudClient;

    public PaymentOrchestrator(PaymentRepository paymentRepo, OutboxRepository outboxRepo, FraudGatewayClient fraudClient) {
        this.paymentRepo = paymentRepo;
        this.outboxRepo = outboxRepo;
        this.fraudClient = fraudClient;
    }

    @CircuitBreaker(name = "fraudCheck", fallbackMethod = "fallbackRiskScore")
    @Retry(name = "fraudCheck")
    public RiskAssessment evaluateRisk(UUID orderId, long amountCents) {
        return fraudClient.scoreOrder(orderId, amountCents);
    }

    private RiskAssessment fallbackRiskScore(UUID orderId, long amountCents, Throwable ex) {
        // Degrade gracefully: queue for async manual review above threshold
        return amountCents > 50_000 ? RiskAssessment.manualReview() : RiskAssessment.provisionalPass();
    }

    @Transactional
    public void capturePayment(Payment payment, String eventPayloadJson) {
        paymentRepo.save(payment);
        outboxRepo.save(OutboxEvent.pending("PaymentCaptured", payment.getId(), eventPayloadJson));
    }
}`,
          caption: 'The payment write and outbox insert must participate in the same local database transaction. The relay publishes separately after commit.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Spring AOP Ordering Trap: Retry vs CircuitBreaker',
        explanation: 'Resilience4j’s documented default places Retry outside CircuitBreaker. In that order the breaker sees each attempt that it admits, and may reject later attempts while open. With the opposite order, the breaker sees the outcome of the whole retry operation. Check the configured aspect order and fallback behavior.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'WAL CDC vs Polling Outbox',
        explanation: 'Polling with SKIP LOCKED needs an indexed claim query and recovery for abandoned claims. Debezium uses logical replication and adds connector and replication-slot operations. Measure lag and throughput in your own deployment.',
      },
    ],
    pitfalls: [
      {
        title: 'Retrying Non-Idempotent POST Requests',
        symptom: 'Customer charged twice during a transient gateway 504 timeout.',
        rootCause: 'Timeout occurred after the server processed the charge, and `@Retry` re-sent the POST without an Idempotency-Key.',
        fix: 'Generate a deterministic `Idempotency-Key` UUID per logical operation and store processed keys in PostgreSQL.',
      },
    ],
    linkedDrillId: 'drill-outbox-idempotency',
    linkedQuestionIds: ['q-arch-outbox', 'q-arch-circuit-breaker'],
  },
  {
    id: 'spring-security-jwt',
    order: '07',
    track: TechTrack.SpringBoot,
    title: 'Spring Security 6 Filter Chain & Stateless JWT Auth',
    subtitle: 'Mastering SecurityFilterChain, DelegatingFilterProxy, OncePerRequestFilter, CORS ordering, and method-level RBAC.',
    level: DifficultyLevel.Mid,
    readMinutes: 8,
    interviewWeight: 'High Frequency',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Servlet Filters Before DispatcherServlet',
      paragraphs: [
        'Spring Security intercepts HTTP requests at the Servlet Filter layer—BEFORE they ever reach Spring MVC’s DispatcherServlet or your @RestController. Servlet containers delegate to `DelegatingFilterProxy`, which invokes Spring’s `FilterChainProxy`, routing the request through an ordered chain of security filters (CORS, CsrfFilter, BearerToken/JwtAuthFilter, ExceptionTranslationFilter, AuthorizationFilter).',
        'In Spring Security 6 (Spring Boot 3.x), `WebSecurityConfigurerAdapter` is removed in favor of a component-based `SecurityFilterChain` bean using lambda DSL (`http.csrf(...).authorizeHttpRequests(...)`). For stateless REST APIs using Authorization Bearer tokens (not cookies), CSRF can be safely disabled and `SessionCreationPolicy.STATELESS` prevents JSESSIONID creation.',
        'Custom JWT filters must extend `OncePerRequestFilter` so servlet forward/error dispatches do not re-execute token parsing multiple times on a single request, and MUST populate `SecurityContextHolder.getContext().setAuthentication(...)` with a clean principal and authorities.',
      ],
      keyInvariants: [
        'CORS filter must execute BEFORE authentication filters so preflight `OPTIONS` requests succeed without a JWT.',
        'Use `OncePerRequestFilter` for custom token validation and clear SecurityContext if verification fails.',
        'Prefer `401 Unauthorized` (unauthenticated/expired token) vs `403 Forbidden` (authenticated but lacks role/permission).',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Modern Spring Boot 3 SecurityFilterChain with stateless session management and method security.',
      examples: [
        {
          label: 'Java — Spring Security 6 Configuration',
          language: 'java',
          code: `@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain apiFilterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        return http
            .cors(Customizer.withDefaults())
            .csrf(AbstractHttpConfigurer::disable) // Safe ONLY when auth uses Bearer headers, not cookies
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**", "/actuator/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/catalog/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) -> res.sendError(HttpServletResponse.SC_UNAUTHORIZED))
            )
            .build();
    }
}`,
          caption: '@EnableMethodSecurity enables @PreAuthorize("hasRole(\'ADMIN\') or #userId == authentication.principal.id").',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Cookie Auth Still Needs CSRF',
        explanation: 'If your full-stack app stores JWTs in `HttpOnly` cookies instead of `Authorization: Bearer` headers, disabling CSRF opens a vulnerability—enable `CookieCsrfTokenRepository`.',
      },
    ],
    pitfalls: [
      {
        title: 'Registering OncePerRequestFilter as Both @Component and addFilterBefore',
        symptom: 'Filter runs twice: once inside Spring Security and once in the outer Tomcat servlet chain, bypassing `permitAll()` exclusions.',
        rootCause: 'Spring Boot auto-registers any `@Component` extending `Filter` directly into the global servlet filter chain.',
        fix: 'Instantiate the filter directly with `new` inside `securityFilterChain(...)` (never expose it as `@Component` or `@Bean`), or keep the bean and register `FilterRegistrationBean.setEnabled(false)`.',
      },
    ],
    linkedDrillId: 'drill-spring-security-chain',
    linkedQuestionIds: ['q-spring-security-flow'],
  },
  {
    id: 'java-modern-idioms',
    order: '08',
    track: TechTrack.Java,
    title: 'Modern Java 21 Idioms: Records, Sealed Types & Streams',
    subtitle: 'Sealed interfaces, exhaustive pattern switches, shallowly immutable records, and stream collector contracts.',
    level: DifficultyLevel.Mid,
    readMinutes: 7,
    interviewWeight: 'High Frequency',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Data-Oriented Programming in Java',
      paragraphs: [
        'Records became permanent in Java 16 and provide a canonical constructor, accessors, and standard object methods. Component fields are final, but referenced objects can still be mutable. Sealed types became permanent in Java 17 and constrain direct subtypes. An allowed non-sealed subtype can have further descendants.',
        'A switch expression must be exhaustive. The compiler can use the permitted sealed subtypes to prove coverage without a default branch. Recompiling after adding a new variant can reveal a missed case. Old binaries may throw MatchException if they receive such a value. A null selector throws NullPointerException unless case null handles it.',
        'Stream intermediate operations are lazy, and a terminal operation can skip stages that cannot affect its result. For example, count() can skip peek() in a sized pipeline. Parallel streams can contend for the shared common pool in the usual JDK execution context. Avoid blocking calls there unless you control and have measured the execution strategy.',
      ],
      keyInvariants: [
        'Compact constructors inside `record` validate invariants before fields are assigned (`if (amount <= 0) throw ...`).',
        'Jakarta Persistence 3.1 requires portable entities to be non-final, have a public or protected no-arg constructor, and avoid final persistent fields. Use records for DTOs or constructor projections.',
        'Prefer `.toList()` (Java 16+, unmodifiable) or `Collectors.groupingBy` over manual mutable accumulator loops.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Model domain outcomes with sealed interfaces and records, and aggregate safely with Collectors.',
      examples: [
        {
          label: 'Java 21 — Sealed Result & Exhaustive Switch',
          language: 'java',
          code: `import java.util.UUID;

public final class ChargeExample {
    sealed interface ChargeOutcome permits Captured, Declined, PendingReview {}
    record Captured(UUID transactionId, long netCents) implements ChargeOutcome {}
    record Declined(String reasonCode, boolean retryable) implements ChargeOutcome {}
    record PendingReview(UUID ticketId) implements ChargeOutcome {}

    public static String describe(ChargeOutcome outcome) {
        return switch (outcome) {
            case Captured(var id, var net) -> "Captured " + id + ": " + net + " cents";
            case Declined(var code, var retryable) when retryable -> "Retry: " + code;
            case Declined(var code, var retryable) -> "Rejected: " + code;
            case PendingReview(var ticketId) -> "Pending review: " + ticketId;
        };
    }
}`,
          caption: 'Compiles with javac --release 21 and no preview flags. A when guard tests the boolean component. The unguarded Declined case covers the remaining values.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Record Defensive Copy',
        explanation: 'A `record` provides shallow immutability. If a field is a `List<Item>`, wrap it with `List.copyOf(items)` in the compact constructor so callers cannot mutate the backing list.',
      },
    ],
    pitfalls: [
      {
        title: 'Using parallelStream() for Database or HTTP Calls',
        symptom: 'Application-wide latency spike across unrelated endpoints.',
        rootCause: '`parallelStream()` blocks threads in `ForkJoinPool.commonPool()`, starving CPU-bound tasks JVM-wide.',
        fix: 'Use Executors.newVirtualThreadPerTaskExecutor() for independent blocking I/O and cap downstream calls. StructuredTaskScope requires preview features on Java 21.',
      },
    ],
    linkedDrillId: 'drill-java-sealed-switch',
    linkedQuestionIds: ['q-java-records-sealed'],
  },
  {
    id: 'kotlin-spring-interop',
    order: '09',
    track: TechTrack.Kotlin,
    title: 'Idiomatic Kotlin for Spring Boot & Full-Stack Backends',
    subtitle: 'Null-safety across JPA/Jackson boundaries, all-open compiler plugin, inline/reified generics, and extension DSLs.',
    level: DifficultyLevel.Mid,
    readMinutes: 8,
    interviewWeight: 'High Frequency',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: Kotlin Bytecode & Spring Framework Integration',
      paragraphs: [
        'Kotlin classes are `final` by default, which clashes with Spring’s CGLIB proxy generation (`@Configuration`, `@Service`, `@Transactional`) and Hibernate lazy-loading proxies. The kotlin-spring preset opens Spring-managed types. Kotlin 2.3.20 and later configure both all-open and no-arg through the JPA preset. Earlier JPA presets provided no-arg support, so configure all-open for JPA entities separately when needed.',
        'At the boundary with Java libraries (platform types like `String!`), Kotlin cannot prove non-nullability statically. Accepting Java return values without explicit `?` nullable declarations can trigger unexpected `NullPointerException` at runtime assertions inserted by kotlinc.',
        'Reified type parameters of inline functions let the inlined code use a concrete type at the call site. T::class.java supplies a raw Class and does not describe nested type arguments. Capture a ParameterizedTypeReference when decoding a type such as List<OrderDto>.',
      ],
      keyInvariants: [
        'Prefer ordinary entity classes. Generated data-class equality can change if a primary-constructor property changes. Generated methods can also touch lazy associations if those associations are in the primary constructor.',
        'Use `val` immutable constructor injection and `jackson-module-kotlin` for zero-boilerplate DTO serialization.',
        'Leverage `reified` generic functions to eliminate verbose `Class<T>` arguments in Spring RestClient / WebClient wrappers.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Write idiomatic Kotlin Spring services with safe JPA entities and reified RestClient extensions.',
      examples: [
        {
          label: 'Kotlin — Reified RestClient Extension & Safe JPA Entity',
          language: 'kotlin',
          code: `// Reified inline extension removes Class<T> boilerplate at call sites
inline fun <reified T : Any> RestClient.getJson(uri: String): T =
    this.get()
        .uri(uri)
        .retrieve()
        .body(object : ParameterizedTypeReference<T>() {})
        ?: throw IllegalStateException("Empty body from $uri")

// Configure the JPA compiler plugins for this regular entity class.
@Entity
@Table(name = "invoices")
class InvoiceEntity(
    @Id
    var id: UUID = UUID.randomUUID(),

    @Column(nullable = false)
    var amountCents: Long,

    @Enumerated(EnumType.STRING)
    var status: InvoiceStatus = InvoiceStatus.DRAFT
)`,
          caption: 'The reified HTTP helper preserves parameterized types through the type reference. If you implement entity equality, check the same entity both with and without a Hibernate proxy.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'Why JPA Entities Hate data class',
        explanation: 'Generated data-class equals, hashCode, and toString use properties declared in the primary constructor. They can trigger lazy SQL if those properties include an unloaded association.',
      },
    ],
    pitfalls: [
      {
        title: 'Platform Type NPE from Java Interop',
        symptom: 'NullPointerException: Parameter specified as non-null is null inside Kotlin method.',
        rootCause: 'Java method returned `null` (platform type `String!`) and was assigned directly to a non-null `String` in Kotlin.',
        fix: 'Annotate Java APIs with `@Nullable`/`@NonNull` (JSpecify) or explicitly type uncertain Java returns as `String?` in Kotlin.',
      },
    ],
    linkedDrillId: 'drill-kotlin-reified-extension',
    linkedQuestionIds: ['q-kotlin-jpa-dataclass'],
  },
  {
    id: 'fullstack-integration-performance',
    order: '10',
    track: TechTrack.FullStack,
    title: 'Full-Stack Performance: N+1 Queries, HikariCP, Keyset Pagination & Testcontainers',
    subtitle: 'Connecting React/TypeScript clients to Spring Boot & PostgreSQL cleanly: eliminating N+1 queries, sizing connection pools, and cursor pagination.',
    level: DifficultyLevel.Senior,
    readMinutes: 11,
    interviewWeight: 'Core Signal',
    theoreticalDeepDive: {
      heading: 'Theoretical Foundation: End-to-End Bottlenecks Across the Stack',
      paragraphs: [
        'In full-stack interviews, candidates often scale React state well while unknowingly crippling PostgreSQL with JPA N+1 queries: fetching 50 orders (`1 query`) and accessing `order.getItems()` inside a loop or Jackson DTO serializer (`50 extra queries`). Fix this using `JOIN FETCH`, `@EntityGraph`, or Spring Data DTO projections (`SELECT new com.app.OrderSummaryDto(...)`), and set `spring.jpa.open-in-view=false` so lazy-loading during JSON serialization fails loudly in dev rather than silently firing queries in production.',
        'A larger HikariCP pool can make the database slower when it increases contention. The core-count formula is a starting heuristic, not an optimum. Measure database CPU, lock waits, throughput, and pool wait time. Budget connections across all replicas.',
        'For infinite-scroll or high-page-depth feeds in React/TypeScript, `OFFSET 100000 LIMIT 20` forces PostgreSQL to scan and discard 100,000 rows. Keyset (Cursor) Pagination (`WHERE (created_at, id) < (:cursorTs, :cursorId) ORDER BY created_at DESC, id DESC LIMIT 20`) can seek to the cursor with a matching B-tree index and read the next page without discarding a large offset. Runtime still depends on filters, the plan, visibility, and requested page size.',
      ],
      keyInvariants: [
        'Always disable Open Session In View (`spring.jpa.open-in-view=false`) in production Spring Boot APIs.',
        'Never combine `JOIN FETCH` on a collection with SQL `LIMIT`/`Pageable`—Hibernate warns `HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory!` and can materialize all matching joined rows before applying pagination, depending on the Hibernate version and configuration.',
        'Use RFC 9457 `ProblemDetail` for standardized Spring Boot 3 API error payloads consumed by TypeScript frontends.',
        'Test real PostgreSQL behavior (JSONB, `SKIP LOCKED`, constraints) with Testcontainers rather than H2 in-memory approximations.',
      ],
    },
    practicalImplementation: {
      heading: 'Practical Production Implementation',
      summary: 'Keyset pagination query in PostgreSQL + Spring Boot RFC 9457 error handling + Testcontainers integration test.',
      examples: [
        {
          label: 'SQL + Java — Keyset Pagination & Two-Step Collection Fetch',
          language: 'sql',
          code: `-- Fetch the next page using the final key from the preceding page.
SELECT id, title, created_at
FROM articles
WHERE (created_at, id) < ('2026-03-01T10:15:00Z', 'c3a1f000-0000-4000-8000-000000000001')
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
          caption: 'A matching B-tree on (created_at DESC, id DESC) can be scanned forward. An ascending index on both columns can also support descending order via a backward scan.',
        },
        {
          label: 'Java — Testcontainers Real PostgreSQL Integration Test',
          language: 'java',
          code: `@SpringBootTest
@Testcontainers
class OrderRepositoryIT {

    @Container
    @ServiceConnection // Spring Boot 3.1+ auto-wires datasource URL, username & password!
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private OrderRepository orderRepository;

    @Test
    void claimsNextPendingBatchWithoutBlocking() {
        List<Order> claimed = orderRepository.claimBatchForProcessing(10);
        assertThat(claimed).hasSizeLessThanOrEqualTo(10);
    }
}`,
          caption: '@ServiceConnection in Spring Boot 3.1+ replaces verbose @DynamicPropertySource boilerplate.',
        },
      ],
    },
    visualCues: [
      {
        cueLabel: 'Cue 01',
        title: 'OSIV Memory & Latency Trap',
        explanation: 'With open-in-view enabled, the EntityManager stays open through request processing. This permits lazy SQL during serialization. How long a JDBC connection stays checked out depends on transaction and connection handling.',
      },
      {
        cueLabel: 'Cue 02',
        title: 'Two-Query Pagination Fix',
        explanation: 'To paginate orders WITH line items: Step 1 fetches `Page<UUID>` of order IDs with SQL `LIMIT/OFFSET`; Step 2 fetches the selected parents with LEFT JOIN FETCH when parents without items must be kept. Restore the ID-page order explicitly, since IN does not preserve it. A Page can also cause a count query.',
      },
    ],
    pitfalls: [
      {
        title: 'H2 In-Memory Database Masking Postgres Bugs',
        symptom: 'All JUnit tests pass locally, then Flyway migration and queries crash in staging PostgreSQL.',
        rootCause: 'H2 compatibility modes and SQL features do not guarantee PostgreSQL behavior. Validate PostgreSQL operators, indexes, plans, and concurrency using PostgreSQL itself.',
        fix: 'Standardize integration tests on Testcontainers `postgres:16-alpine` with `@ServiceConnection`.',
      },
    ],
    linkedDrillId: 'drill-fullstack-keyset-pagination',
    linkedQuestionIds: ['q-fullstack-n-plus-one', 'q-fullstack-hikaricp'],
  },
];
