import { DifficultyLevel, TechTrack, type InterviewQuestion } from '../types/curriculum';

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'q-spring-self-invocation',
    track: TechTrack.SpringBoot,
    level: DifficultyLevel.Senior,
    topicTag: 'Spring AOP & Proxies',
    prompt: 'Why does calling a @Transactional or @Async method from another method inside the same @Service class fail to start a new transaction or background thread?',
    whatTheyTest: 'Whether you actually understand Spring runtime proxy wrapping (CGLIB / JDK Dynamic Proxy) versus believing annotations magically rewrite method bodies.',
    theoreticalAnswer: 'Spring wraps target beans in a runtime proxy object (usually a CGLIB subclass when proxyTargetClass=true). External callers hold a reference to the proxy, so their calls pass through TransactionInterceptor or AsyncExecutionInterceptor. Inside the class, `this.innerMethod()` invokes the method directly on the raw target instance, completely bypassing the proxy wrapper.',
    practicalAnswer: 'Extract the inner method into a separate collaborator `@Service` bean and inject it via constructor injection, or use `TransactionTemplate` for explicit programmatic transaction boundaries. In self-contained async/tx flows, collaborator extraction keeps unit testing clean and preserves proxy interception.',
    codeSnippet: {
      label: 'Fix: Extract Collaborator Bean',
      language: 'java',
      code: `@Service
public class InvoiceFacade {
    private final AuditWorker auditWorker; // Injected Spring proxy
    public InvoiceFacade(AuditWorker auditWorker) { this.auditWorker = auditWorker; }

    public void process() {
        auditWorker.saveAuditIndependent(); // Traverses CGLIB proxy!
    }
}`,
    },
    followUps: [
      'Why does @Transactional also fail silently on `private` or `final` methods?',
      'What happens if an outer @Transactional catches a RuntimeException thrown by an inner Propagation.REQUIRED method?',
    ],
  },
  {
    id: 'q-spring-tx-propagation',
    track: TechTrack.SpringBoot,
    level: DifficultyLevel.Senior,
    topicTag: 'Transactions',
    prompt: 'Compare Propagation.REQUIRED, Propagation.REQUIRES_NEW, and Propagation.NESTED. When can REQUIRES_NEW deadlock your HikariCP pool?',
    whatTheyTest: 'Deep operational knowledge of JDBC connection binding in ThreadLocal and connection pool starvation under concurrency.',
    theoreticalAnswer: '`REQUIRED` (default) joins an existing ThreadLocal transaction or starts one if none exists. `REQUIRES_NEW` suspends an existing outer transaction and starts an independent physical transaction, typically borrowing another connection from the same pool. It commits or rolls back independently. `NESTED` reuses the SAME physical connection via JDBC Savepoints (`SAVEPOINT`), rolling back only to the savepoint without needing a second pool connection (JDBC managers can support savepoints. JpaTransactionManager leaves nested transactions disabled by default, and JDBC savepoints do not roll back JPA persistence-context state).',
    practicalAnswer: 'If HikariCP has `maximumPoolSize = 10` and 10 concurrent requests each enter an outer `@Transactional` method (acquiring all 10 connections) and then call an inner `REQUIRES_NEW` method, all 10 threads block waiting for an 11th connection that can never be freed—causing pool starvation until the configured connection acquisition timeout or until a connection becomes available.',
    followUps: [
      'Why does Spring commit checked exceptions by default, and how do you change it?',
      'Why should you never call an external REST API inside @Transactional?',
    ],
  },
  {
    id: 'q-pg-mvcc',
    track: TechTrack.PostgreSQL,
    level: DifficultyLevel.Senior,
    topicTag: 'MVCC & Vacuum',
    prompt: 'How does PostgreSQL implement MVCC internally, and why can a single long-running "idle in transaction" session bloat an entire high-churn table?',
    whatTheyTest: 'Understanding of PostgreSQL heap storage (`xmin`/`xmax` vs MySQL undo logs) and operational Autovacuum mechanics.',
    theoreticalAnswer: 'PostgreSQL stores multiple row versions directly inside heap pages using hidden `xmin` (creating XID) and `xmax` (deleting/updating XID) headers. An UPDATE writes a new tuple version and stamps `xmax` on the old version. Ordinary SELECT uses snapshot visibility without taking row locks. An old version can remain visible to an older snapshot. PostgreSQL reclaims versions once they are no longer needed, through pruning and vacuum.',
    practicalAnswer: 'VACUUM must preserve row versions that could still be visible to relevant transactions. An old transaction or retained snapshot can delay cleanup and contribute to bloat. Check backend_xmin and transaction age before blaming an idle session. Set idle_in_transaction_session_timeout where appropriate for application roles.',
    codeSnippet: {
      label: 'Operational Guardrail in postgresql.conf',
      language: 'sql',
      code: `ALTER SYSTEM SET idle_in_transaction_session_timeout = '30s';
ALTER SYSTEM SET statement_timeout = '15s';`,
    },
    followUps: [
      'What is a HOT (Heap-Only Tuple) update and how does table `fillfactor` enable it?',
      'What is the difference between VACUUM and VACUUM FULL?',
    ],
  },
  {
    id: 'q-pg-isolation',
    track: TechTrack.PostgreSQL,
    level: DifficultyLevel.Staff,
    topicTag: 'Isolation Levels',
    prompt: 'How does PostgreSQL REPEATABLE READ differ from the SQL standard, and what anomaly can still happen under REPEATABLE READ?',
    whatTheyTest: 'Whether you know PostgreSQL uses Snapshot Isolation (preventing Phantom Reads) and understand the Write Skew anomaly.',
    theoreticalAnswer: 'Per the SQL-92 standard, REPEATABLE READ allows Phantom Reads. In PostgreSQL, REPEATABLE READ is backed by Snapshot Isolation (SI): the transaction sees a snapshot taken at its first non-transaction-control statement, so neither Non-Repeatable Reads nor Phantom Reads occur. However, SI does NOT prevent Write Skew, where two concurrent transactions read an overlapping set of rows and update disjoint rows based on that stale read.',
    practicalAnswer: 'Use SERIALIZABLE to prevent write skew and retry the complete transaction on SQLSTATE 40001. A suitable database constraint or a locking protocol that makes competing writers coordinate on the same invariant can also work.',
    followUps: [
      'Does PostgreSQL allow Dirty Reads at READ UNCOMMITTED?',
      'How do you handle SQLSTATE 40001 serialization failures in Spring Boot?',
    ],
  },
  {
    id: 'q-pg-index-types',
    track: TechTrack.PostgreSQL,
    level: DifficultyLevel.Senior,
    topicTag: 'Indexing',
    prompt: 'When would you choose a GIN, BRIN, Partial, or Covering (`INCLUDE`) index over a standard B-Tree index in PostgreSQL?',
    whatTheyTest: 'Practical schema design trade-offs beyond "just add a B-Tree index".',
    theoreticalAnswer: 'B-tree supports equality, ranges, ordering, and suitable prefix searches. GIN indexes parts of JSONB, arrays, or tsvector according to the operator class. BRIN summarizes physical block ranges (128 pages by default), for example by min and max. It can be much smaller than B-tree and works best when values correlate with physical order.',
    practicalAnswer: 'Use Partial Indexes (`WHERE status = \'PENDING\'`) when queries target a small active slice of a huge table. Use Covering Indexes (`INCLUDE (total_cents)`) so a suitable query can use an index-only scan. Heap visits can still occur for pages that are not marked all-visible.',
    followUps: [
      'Why does `CREATE INDEX` without `CONCURRENTLY` cause outages in production?',
      'How does column order `(tenant_id, created_at)` vs `(created_at, tenant_id)` affect range queries?',
    ],
  },
  {
    id: 'q-pg-explain-analyze',
    track: TechTrack.PostgreSQL,
    level: DifficultyLevel.Senior,
    topicTag: 'Query Tuning',
    prompt: 'What is the difference between EXPLAIN and EXPLAIN (ANALYZE, BUFFERS), and what red flags do you look for first?',
    whatTheyTest: 'Real debugging workflow when diagnosing slow production SQL queries.',
    theoreticalAnswer: '`EXPLAIN` only displays the planner’s estimated cost and row counts without executing the query. `EXPLAIN (ANALYZE, BUFFERS)` actually executes the statement (wrap DML in `BEGIN; ... ROLLBACK;`!), reporting real wall-clock timings per node, actual row counts, and shared buffer hits versus reads. A PostgreSQL buffer read may still be served by the OS page cache. ROLLBACK does not undo sequence advancement or external side effects.',
    practicalAnswer: 'Look for: (1) Large discrepancy between `estimated rows` and `actual rows` (fix with `ANALYZE table` or extended `CREATE STATISTICS`); (2) High `Rows Removed by Filter` inside an Index Scan (missing composite index column); (3) `Sort Method: external merge Disk` (`work_mem` too low); (4) `Heap Fetches` on an Index-Only Scan (pages may not be marked all-visible, for example after recent writes).',
    followUps: [
      'Why might PostgreSQL pick a Sequential Scan even though an index exists on the column?',
      'What does `Bitmap Heap Scan` mean and when is it optimal?',
    ],
  },
  {
    id: 'q-java-virtual-threads',
    track: TechTrack.Java,
    level: DifficultyLevel.Senior,
    topicTag: 'Java 21 Concurrency',
    prompt: 'How do Java 21 Virtual Threads scale beyond platform threads, and what causes Carrier Thread Pinning?',
    whatTheyTest: 'Understanding M:N continuation scheduling, I/O vs CPU workloads, and the Java 21 `synchronized` pinning hazard.',
    theoreticalAnswer: 'HotSpot platform threads map to OS threads. Virtual threads are scheduled by the JDK onto platform threads called carriers. When a virtual thread parks in a supported blocking operation, such as supported JDK socket I/O, it can unmount and let the carrier run other work. Whether a database call does that depends on the driver and what it invokes.',
    practicalAnswer: 'Virtual threads can raise throughput when many tasks wait on I/O. CPU-bound work is still limited by available cores. On JDK 21–23, blocking while holding a monitor can retain the carrier. Move slow I/O outside the lock where possible, or use ReentrantLock when the lock is needed. JDK 24 removes monitor-related pinning. Native or foreign calls can still pin. Create one virtual thread per task and limit scarce downstream resources separately.',
    followUps: [
      'How do you enable virtual threads in Spring Boot 3.2+?',
      'How do you limit concurrency against a downstream database when using unbounded virtual threads?',
    ],
  },
  {
    id: 'q-java-jmm-volatile',
    track: TechTrack.Java,
    level: DifficultyLevel.Mid,
    topicTag: 'Java Memory Model',
    prompt: 'What does `volatile` actually guarantee in the Java Memory Model, and why is `volatile int count; count++` still not thread-safe?',
    whatTheyTest: 'Distinction between memory visibility/ordering (Happens-Before) and atomicity.',
    theoreticalAnswer: 'A write to a volatile field happens-before each subsequent read of that same field in synchronization order. By transitivity, writes ordered before that volatile write are visible to code ordered after the corresponding read. The Java Memory Model specifies observable behavior and leaves the hardware mechanism to the implementation.',
    practicalAnswer: '`count++` is a read, an addition, and a write. Two threads can both read 5 and write 6. Use AtomicInteger.incrementAndGet() for an atomic increment and return, or a lock for a larger invariant. Use LongAdder for a heavily contended metrics counter when its sum need not be an atomic snapshot.',
    followUps: [
      'Under what workload can `ConcurrentHashMap` scale better than `Collections.synchronizedMap`?',
      'When would you prefer `LongAdder` over `AtomicLong`?',
    ],
  },
  {
    id: 'q-kotlin-structured-concurrency',
    track: TechTrack.Kotlin,
    level: DifficultyLevel.Senior,
    topicTag: 'Kotlin Coroutines',
    prompt: 'What is Structured Concurrency in Kotlin, and how do `coroutineScope` and `supervisorScope` behave differently when a child throws an exception?',
    whatTheyTest: 'Mastery of Kotlin Job hierarchies, cancellation propagation, and avoiding leaked background work.',
    theoreticalAnswer: 'Structured concurrency ties coroutine lifetimes to a lexical scope via a parent-child `Job` tree: a parent waits for all children, cancelling a parent cancels all children, and an uncaught child failure propagates upward.',
    practicalAnswer: 'In `coroutineScope`, if one child fails with an exception (other than `CancellationException`), the parent immediately cancels all sibling children and rethrows the exception. In supervisorScope, one child failure does not automatically cancel the scope or siblings. If an async failure is rethrown by await() and escapes the scope body, the scope fails and cancels its children. Handle optional failures deliberately. Never swallow `CancellationException` inside generic `catch (e: Exception)` blocks.',
    codeSnippet: {
      label: 'Safe Cancellation Rethrow',
      language: 'kotlin',
      code: `try {
    recommendationsClient.fetch(userId)
} catch (e: CancellationException) {
    throw e // Preserve structured cancellation!
} catch (e: Exception) {
    emptyList()
}`,
    },
    followUps: [
      'Why is `GlobalScope.launch` considered an anti-pattern in backend services?',
      'Which Dispatcher should wrap blocking JDBC calls in a Spring WebFlux Kotlin app?',
    ],
  },
  {
    id: 'q-kotlin-flow',
    track: TechTrack.Kotlin,
    level: DifficultyLevel.Mid,
    topicTag: 'Kotlin Flow',
    prompt: 'Explain the difference between Cold `Flow`, Hot `StateFlow`, and Hot `SharedFlow`.',
    whatTheyTest: 'Ability to pick the right reactive primitive for streaming data vs shared state vs one-shot events.',
    theoreticalAnswer: 'A Cold `Flow` is lazy—its producer block runs from scratch for each collector and stops when the collector cancels. `StateFlow` and `SharedFlow` are Hot streams that remain active independently of collectors and multicast emissions.',
    practicalAnswer: 'Use Cold `Flow` for database cursor streams or paginated API fetching. Use `StateFlow` (requires initial value, replays latest 1 value, conflates equal consecutive values) for live state caches or UI state. Use SharedFlow for in-memory broadcast when its replay, buffer, and overflow policy fit. Values can be missed, for example with zero replay and no subscriber. Use durable messaging when delivery must survive restarts.',
    followUps: [
      'How do `flowOn(Dispatchers.IO)` and `buffer()` affect upstream execution?',
    ],
  },
  {
    id: 'q-arch-outbox',
    track: TechTrack.SpringBoot,
    level: DifficultyLevel.Staff,
    topicTag: 'Distributed Systems',
    prompt: 'How do you reliably update PostgreSQL and publish an event to Kafka without distributed 2-Phase Commit (XA)?',
    whatTheyTest: 'Solving the Dual-Write problem in microservices using the Transactional Outbox Pattern and CDC.',
    theoreticalAnswer: 'Calling `repository.save()` and `kafkaTemplate.send()` sequentially is non-atomic: a crash or network blip between the two leaves PostgreSQL and Kafka permanently inconsistent. 2PC/XA introduces severe latency and availability coupling.',
    practicalAnswer: 'Use the Transactional Outbox Pattern: persist your domain row AND an `outbox_events` row inside the exact same local PostgreSQL ACID transaction. Then asynchronously relay rows from `outbox_events` to Kafka via either (a) Debezium tailing the PostgreSQL WAL (Change Data Capture) or (b) a polling worker using `SELECT ... FOR UPDATE SKIP LOCKED`. A reliably retried relay can provide at-least-once delivery and may publish duplicates. For database side effects, process the event and record its ID in the same local transaction.',
    followUps: [
      'How do you prevent outbox table bloat over months of traffic?',
      'Compare Saga Choreography vs Saga Orchestration for multi-service rollbacks.',
    ],
  },
  {
    id: 'q-arch-circuit-breaker',
    track: TechTrack.SpringBoot,
    level: DifficultyLevel.Senior,
    topicTag: 'Resilience4j',
    prompt: 'Walk through the three states of a Circuit Breaker and why combining `@Retry` without jitter can worsen an outage.',
    whatTheyTest: 'Resilience engineering fundamentals and cascading failure prevention.',
    theoreticalAnswer: 'A Circuit Breaker monitors a sliding window (count-based or time-based) of calls. In `CLOSED`, traffic flows normally. When failure or slow-call rate exceeds a threshold, it trips to `OPEN` and short-circuits calls immediately to a fallback for `waitDurationInOpenState`. After the configured wait, the next call can trigger HALF_OPEN unless automatic transition is enabled. A limited number of probe calls determine whether it closes or reopens.',
    practicalAnswer: 'Naive retries against a degraded dependency multiply incoming load (3x traffic), creating a thundering herd that prevents recovery. Always configure exponential backoff with randomized jitter, strict timeouts, and put `@Retry` and `@CircuitBreaker` in the intentional AOP order with a meaningful fallback.',
    followUps: [
      'What is the Bulkhead pattern and how does it protect Tomcat/Jetty thread pools?',
    ],
  },
  {
    id: 'q-spring-security-flow',
    track: TechTrack.SpringBoot,
    level: DifficultyLevel.Mid,
    topicTag: 'Spring Security 6',
    prompt: 'Trace how an HTTP request with a JWT Bearer token passes through Spring Security 6 before reaching your `@RestController`.',
    whatTheyTest: 'Knowledge of Servlet Filter architecture, `SecurityFilterChain`, and `SecurityContextHolder`.',
    theoreticalAnswer: 'Requests hit the servlet container’s `DelegatingFilterProxy`, which delegates to Spring’s `FilterChainProxy` and the configured `SecurityFilterChain`—all before `DispatcherServlet`. Filters execute in strict order: CORS preflight, CSRF (disabled for stateless Bearer APIs), custom `OncePerRequestFilter` JWT validator (which parses/verifies signature and sets `SecurityContextHolder`), and `AuthorizationFilter` checking route/method rules.',
    practicalAnswer: 'Always ensure your JWT filter is NOT accidentally double-registered as both a `@Component` servlet filter and via `addFilterBefore`, and return clean HTTP 401 on invalid/expired tokens vs HTTP 403 on insufficient roles (`@PreAuthorize`).',
    followUps: [
      'When would you keep CSRF enabled even with JWT authentication?',
    ],
  },
  {
    id: 'q-java-records-sealed',
    track: TechTrack.Java,
    level: DifficultyLevel.Mid,
    topicTag: 'Java 21 Language',
    prompt: 'Why should you use Java `record` classes for API DTOs and Spring Data projections, but NOT for JPA `@Entity` classes?',
    whatTheyTest: 'Understanding of Java record immutability vs Hibernate proxy bytecode instrumentation.',
    theoreticalAnswer: 'Records are implicitly final, extend java.lang.Record, and have final component fields. Jakarta Persistence 3.1 requires a portable entity class to be non-final, with a public or protected no-arg constructor and non-final persistent members. A record fails those requirements even if it declares an additional no-arg constructor.',
    practicalAnswer: 'Use records for REST DTOs, constructor-bound configuration, and Spring Data JPA constructor projections. Record components are only shallowly immutable, so copy mutable input where the contract calls for an immutable value. Use ordinary classes for portable entities.',
    followUps: [
      'How do `sealed` interfaces enable exhaustive `switch` expressions without a `default` branch?',
    ],
  },
  {
    id: 'q-kotlin-jpa-dataclass',
    track: TechTrack.Kotlin,
    level: DifficultyLevel.Senior,
    topicTag: 'Kotlin + JPA',
    prompt: 'What breaks when you annotate a Kotlin `data class` as a JPA `@Entity`?',
    whatTheyTest: 'Subtle Kotlin + Hibernate pitfalls that cause production bugs and N+1 queries.',
    theoreticalAnswer: 'A `data class` auto-generates `equals()`, `hashCode()`, `toString()`, and `copy()` using every property in the primary constructor, and compiles as a `final` class.',
    practicalAnswer: 'A generated ID can change the hash if the ID participates in equality. Generated methods can also traverse lazy associations declared in the primary constructor. Final types restrict subclass-based proxies. Kotlin 2.3.20+ applies all-open with the JPA preset; earlier versions can need separate configuration. Prefer a regular class and define equality deliberately, using a stable business key when available.',
    followUps: [
      'What do the `kotlin-spring` and `kotlin-jpa` compiler plugins actually generate?',
    ],
  },
  {
    id: 'q-fullstack-n-plus-one',
    track: TechTrack.FullStack,
    level: DifficultyLevel.Senior,
    topicTag: 'JPA & API Performance',
    prompt: 'How do you detect and fix the JPA N+1 query problem when paginating parent entities that have child collections?',
    whatTheyTest: 'Fixing N+1 without falling into the Hibernate `HHH90003004` in-memory pagination trap.',
    theoreticalAnswer: 'N+1 happens when fetching N parent rows triggers N extra lazy `SELECT` queries while serializing child relationships. Setting `spring.jpa.open-in-view=false` forces lazy access outside the service transaction to fail fast during testing instead of silently leaking queries in production.',
    practicalAnswer: 'If you blindly add `JOIN FETCH` to a paginated `Pageable` query, Hibernate cannot apply SQL `LIMIT` across joined duplicate parent rows, so some Hibernate versions and query shapes fetch all matching joined rows and paginate in memory. Instead, use a two-step fetch: (1) fetch `Page<UUID>` of parent IDs with SQL `LIMIT/OFFSET`; (2) load the selected parents and children, using LEFT JOIN FETCH if empty collections must be included. Restore the page order explicitly because IN does not preserve it. Batch fetching is another option.',
    followUps: [
      'Why should `spring.jpa.open-in-view` be set to `false` in production APIs?',
    ],
  },
  {
    id: 'q-fullstack-hikaricp',
    track: TechTrack.FullStack,
    level: DifficultyLevel.Senior,
    topicTag: 'Pool Sizing & Pagination',
    prompt: 'When can a larger JDBC pool hurt a PostgreSQL-backed API, and why does keyset pagination help at deep offsets?',
    whatTheyTest: 'Systems-level database concurrency intuition and full-stack pagination scalability.',
    theoreticalAnswer: 'PostgreSQL spawns a dedicated OS backend process per connection. Having 200 active queries on an 8-core DB causes severe CPU context-switching, L1/L2 cache thrashing, and LWLock contention. HikariCP’s core-and-spindle formula is a starting heuristic. Load-test realistic workloads and budget database connections across all application replicas.',
    practicalAnswer: 'Similarly, `OFFSET 100000 LIMIT 20` forces Postgres to read and discard 100,000 tuples on every page turn—O(N) cost. Keyset (Cursor) Pagination (`WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT 20`) can use a matching B-tree to seek to the cursor and fetch the next page. The cost depends on the plan, filters, and page size. Use a unique, stable ordering and include both cursor fields.',
    followUps: [
      'How do you handle sorting by a non-unique column like `price` in keyset pagination?',
      'Why are Testcontainers with PostgreSQL preferable to H2 in CI pipelines?',
    ],
  },
];
