// Interview topic research
// https://github.com/ivan-koltsov/nodejs-interview
// https://github.com/freakynit/nodejs-beyond-leetcode
// https://github.com/surajvsk/nodejs-interview-prep
// Technical references for supported Node.js lines
// https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick
// https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop
// https://docs.libuv.org/en/v1.x/threadpool.html
// https://nodejs.org/docs/latest-v22.x/api/events.html
// https://nodejs.org/docs/latest-v22.x/api/async_context.html
// https://nodejs.org/docs/latest-v22.x/api/stream.html
// https://nodejs.org/docs/latest-v22.x/api/modules.html#loading-ecmascript-modules-using-require
// https://nodejs.org/docs/latest-v22.x/api/worker_threads.html
// https://nodejs.org/docs/latest-v24.x/api/http.html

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
    id: 'nodejs-library-' + slug,
    track: TechTrack.NodeJs,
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

export const NODEJS_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('runtime-io-ownership', Mid, 'Runtime',
    'A teammate says accepting thousands of sockets requires a JavaScript thread for each client. How does a Node.js process actually make progress?',
    'V8 execution, libuv, and operating system I/O.',
    'V8 executes JavaScript. In a typical Node.js server, the main event loop runs request callbacks and handles notifications for network I/O. The operating system tracks socket readiness or completion. Some other work, such as asynchronous filesystem operations, runs through the libuv thread pool.',
    'Keep each callback small and bound the amount of work per request. Measure whether the slow path spends time in JavaScript, waiting for I/O, or waiting for a pool before deciding how to scale it.',
    'How does adding a worker thread change where JavaScript executes?'),
  question('partition-or-offload', Senior, 'Runtime',
    'A custom in-memory ranking job keeps the readiness endpoint from responding. What can you change if the ranking algorithm must still run in JavaScript?',
    'Cooperative yielding versus parallel JavaScript execution.',
    'An async function still executes CPU work on its current thread until it reaches a point where it actually yields. Splitting the job into bounded chunks and scheduling the next chunk via setImmediate gives other event loop phases a chance to run. A worker thread can execute the job on a separate JavaScript thread.',
    'Chunk short jobs when keeping the server responsive is enough. Use a bounded worker pool for sustained CPU work, and measure queue time, transfer overhead, and request latency.',
    'Why would repeatedly awaiting an already-resolved promise provide a weaker yield to I/O?'),
  question('scheduling-inside-io', Senior, 'Runtime',
    'A file-read callback schedules both setTimeout with a zero delay and setImmediate. Which executes first, and what changes if they are scheduled at program startup?',
    'Poll and check phase ordering and timer thresholds.',
    'When both are scheduled inside the same I/O callback, setImmediate runs in the check phase after poll and before the newly scheduled timer. At the top level the relative order is not guaranteed. A timer delay is a threshold before execution can occur, so callbacks can run later than that delay.',
    'Express dependent work explicitly through awaits or callbacks. Verify timer ordering in the actual scheduling context if an integration test depends on it.',
    'Where do Node.js 20 and newer run timers relative to poll during regular loop iterations?'),
  question('threadpool-contention', Staff, 'Runtime',
    'Filesystem latency spikes while a batch of asynchronous password derivations runs. How could these workloads interfere even if the main thread is mostly idle?',
    'Shared libuv thread pool and admission control.',
    'Asynchronous filesystem operations and APIs such as crypto.pbkdf2 use the libuv thread pool. It is shared within the process and defaults to four threads. Work can queue behind long jobs even while the event loop continues to respond.',
    'Bound simultaneous expensive jobs, then measure latency under mixed load. Consider process isolation or setting UV_THREADPOOL_SIZE before Node starts when measurements justify it.',
    'How would you distinguish worker pool contention from blocked JavaScript?'),
  question('sync-file-on-request', Mid, 'Filesystem',
    'Reading a tiny configuration file with readFileSync seems harmless in a route. Why can it increase latency for unrelated requests?',
    'Synchronous I/O and where the work runs.',
    'Synchronous filesystem calls block JavaScript execution on the calling thread until they complete or throw. On the main thread, unrelated callbacks wait too. The promise-based filesystem APIs perform the operation off the event loop thread.',
    'Load immutable settings once during startup or refresh them outside the request path. Use an asynchronous filesystem API for per-request reads and handle parsing errors separately.',
    'When might a synchronous file read still be an acceptable choice?'),
  question('promisify-method-receiver', Mid, 'Asynchronous APIs',
    'A legacy object method works with a callback but fails after being passed to util.promisify. What two assumptions should you test?',
    'Error-first callback shape and binding an instance method.',
    'util.promisify expects the final argument to be a callback shaped as (error, value) unless the function supplies a custom promisification. The returned function still needs an appropriate receiver if the original implementation reads this.',
    'Prefer a native promise API when available. Otherwise bind the promisified function to the original instance and test success and error results. Adapt nonstandard callback signatures explicitly.',
    'When would util.promisify.custom be appropriate?'),
  question('emitter-order', Mid, 'Events',
    'A developer reads an audit counter immediately after calling emitter.emit. Under what conditions has the listener already updated it?',
    'Synchronous EventEmitter dispatch and async listener timing.',
    'EventEmitter calls listeners synchronously in their registered order, keeping any work they do before their first asynchronous suspension in that call stack. emit does not await promises returned by listeners.',
    'Use events for notifications. If the caller must wait for completion or observe async failures, put the operation behind an explicitly awaited API or define a separate completion signal.',
    'How could prependListener affect the order of synchronous listeners?'),
  question('events-once-registration', Senior, 'Events',
    'A coordinator awaits an emitter’s ready event and then awaits its complete event. Both are emitted from one synchronous callback and the second await never settles. How should it subscribe?',
    'When an events.once waiter installs its listener.',
    'events.once only sees an event that happens after the listener has been installed. Once the ready promise resolves, the code after await runs later. The same synchronous producer can emit complete before the second listener is installed.',
    'Create both once promises before the producer can emit either event, and await them together. Use cancellation when a missing event must not leave the caller waiting indefinitely.',
    'What changes if the producer can emit the same event repeatedly and every occurrence matters?',
    {
      label: 'Register both event waiters before emission',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';

const job = new EventEmitter();
const result = Promise.all([once(job, 'ready'), once(job, 'complete')]);

job.emit('ready', 'job-42');
job.emit('complete', 3);

assert.deepEqual(await result, [['job-42'], [3]]);`,
    }),
  question('emitter-errors', Senior, 'Events',
    'A background consumer emits an error during reconnect and the process exits. Why is error different from other event names?',
    'EventEmitter error handling and rejection capture.',
    'An EventEmitter error event with no error listener throws. If that exception remains uncaught the process exits. With captureRejections enabled, a rejection from an async listener is routed to the configured rejection hook or the error event.',
    'Attach an ordinary error listener before starting the consumer and define whether its errors call for retry, escalation, or shutdown. Give async work an explicit rejection path and avoid making captureRejections error handlers async.',
    'Does subscribing with events.errorMonitor by itself prevent an unhandled error event from throwing?'),
  question('request-async-context', Senior, 'Observability',
    'Log lines from overlapping requests sometimes display the same request ID after an await. How can AsyncLocalStorage keep those IDs separate?',
    'Request-scoped propagation across asynchronous work.',
    'AsyncLocalStorage.run establishes a store for its callback and asynchronous operations created within that context. Different calls can associate different stores even when their callbacks alternate on a single thread. getStore returns undefined outside an active context.',
    'Wrap the request entry point in run with a fresh store and have logging read it there. Investigate context breaks at callback or custom-thenable boundaries and bridge them explicitly when necessary.',
    'Why should the service avoid reusing the same mutable store object across requests?',
    {
      label: 'Two concurrent operations keep separate request IDs',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { AsyncLocalStorage } from 'node:async_hooks';
import { setImmediate } from 'node:timers/promises';

const context = new AsyncLocalStorage();
const readId = (id) => context.run({ id }, async () => {
  await setImmediate();
  return context.getStore().id;
});

assert.deepEqual(await Promise.all([readId('a'), readId('b')]), ['a', 'b']);
assert.equal(context.getStore(), undefined);`,
    }),
  question('node-io-cancellation', Senior, 'Asynchronous APIs',
    'A large fs.promises.readFile operation is aborted after a caller leaves. What has Node actually promised to stop?',
    'Scope of AbortSignal support and cancellation boundaries.',
    'readFile accepts an AbortSignal and aborting an in-progress read rejects its promise with AbortError. Node documents that the signal aborts the internal buffering for readFile. Individual operating system requests already in flight may still complete.',
    'Pass the signal down through APIs that accept it and handle cancellation as a distinct outcome. Check the exact API contract before assuming an abort can reverse side effects or stop native work.',
    'What would you need from a file-writing operation before promising that an aborted write left the destination unchanged?'),
  question('timer-process-lifetime', Mid, 'Asynchronous APIs',
    'A CLI finishes its work but stays alive for a housekeeping timer. What can unref change?',
    'Referenced handles and process liveness.',
    'A regular Node.js timer keeps the event loop active by default. Calling unref on the Timeout lets the process exit if nothing else keeps it alive. The timer can still fire if other referenced work keeps the loop running.',
    'Clear timers that are no longer needed. Use unref only for work that can be skipped on exit, such as best-effort periodic housekeeping.',
    'Why would an unref timer be a poor way to guarantee a final checkpoint?'),
  question('writable-backpressure', Senior, 'Streams',
    'A producer writing reports to a slow destination keeps accumulating queued chunks. How should it use the return value of writable.write?',
    'The high-water mark and the drain event.',
    'A false return from write on a healthy writable means the chunk was accepted and the buffered amount reached or exceeded its high-water mark. The producer should pause until drain signals that writing can resume. The high-water mark is a threshold, so it does not cap the size of an accepted chunk.',
    'Use pipeline when the producer is already a stream or iterable that fits its API. With manual writes, pause on false, handle errors and cancellation, and wait for completion once you end the stream.',
    'What does the writable high-water mark count in object mode?',
    {
      label: 'Wait for drain after an accepted write returns false',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Writable } from 'node:stream';

const chunks = [];
const sink = new Writable({
  highWaterMark: 1,
  write(chunk, encoding, done) {
    setImmediate(() => {
      chunks.push(chunk.toString());
      done();
    });
  },
});

assert.equal(sink.write('a'), false);
await once(sink, 'drain');
const finished = once(sink, 'finish');
sink.end('b');
await finished;
assert.deepEqual(chunks, ['a', 'b']);`,
    }),
  question('pipeline-failure-cleanup', Senior, 'Streams',
    'A file copy built from readable.pipe(writable) leaves processing open after a transform fails. What changes with the promise version of pipeline?',
    'Stream-chain error propagation and teardown.',
    'The promise returned by stream/promises.pipeline settles for the entire chain. On failure, pipeline destroys unfinished participating streams subject to their completion state. A plain pipe connection by itself does not provide equivalent cleanup for arbitrary errors across a chain.',
    'Await pipeline and handle failure around the whole operation. Remove partial output if the application cannot publish it, or write to a temporary file and publish the completed file in a separate step.',
    'Why can piping directly into an HTTP response make it impossible to send a JSON error after a stream failure?'),
  question('decoder-across-chunks', Mid, 'Buffers',
    'A valid UTF-8 file decodes with replacement characters when each Buffer chunk is converted to a string separately. What disappeared at the chunk boundary?',
    'Byte boundaries and incremental decoding.',
    'Stream chunk boundaries need not align with UTF-8 character boundaries. Buffer.toString decodes each buffer by itself. StringDecoder retains an incomplete sequence across writes and handles any remainder when end is called.',
    'Set the readable’s encoding or use a stateful decoder where byte chunks become text. Test a character that is intentionally split across two chunks.',
    'What should the application do if its input contract requires rejecting malformed UTF-8?',
    {
      label: 'Decode a UTF-8 character split across Buffer chunks',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { StringDecoder } from 'node:string_decoder';

const bytes = Buffer.from('a€b');
const first = bytes.subarray(0, 2);
const second = bytes.subarray(2);
const decoder = new StringDecoder('utf8');

assert.notEqual(first.toString() + second.toString(), 'a€b');
assert.equal(decoder.write(first) + decoder.end(second), 'a€b');`,
    }),
  question('buffer-view-versus-copy', Senior, 'Buffers',
    'A retained packet fragment changes after the next packet is read into the same Buffer. Why did subarray fail to preserve the first packet?',
    'Shared backing memory and Buffer copy semantics.',
    'Buffer.subarray shares the original backing memory. Buffer.slice also creates a view, unlike TypedArray.prototype.slice. Buffer.from(buffer) copies the bytes when the argument is a Buffer. Buffer.from(arrayBuffer) instead shares its backing memory.',
    'Keep views for short-lived processing where the source stays stable. Make a copy of the exact bytes when a fragment must outlive mutation or when retaining a small view would retain a much larger backing allocation.',
    'Which byteOffset and byteLength matter when recreating a view from its backing ArrayBuffer?'),
  question('module-file-formats', Mid, 'Modules',
    'Two Node.js tools in the same repository interpret similarly named files differently. How would you make each file’s module format explicit?',
    'File extensions and package module type.',
    '.mjs is treated as ESM and .cjs as CommonJS. Inside a package, a .js file follows the nearest package.json type field when it is set. Supported Node 22 and 24 versions can inspect ambiguous input for ESM syntax when there is no explicit marker.',
    'Declare type in each package and use .cjs or .mjs for intentional exceptions. Run migrations with the same Node versions and package boundaries used in deployment.',
    'Why do relative ESM specifiers normally include the file extension?'),
  question('require-esm-sync-graph', Senior, 'Modules',
    'A CommonJS script uses require on an ES module successfully until a transitive dependency adds top-level await. Why does it start failing?',
    'Synchronous ESM loading and version-sensitive interop.',
    'Node 22.12 and Node 24 enable require of eligible ES modules by default. Node 22.12 can emit an experimental warning, which Node 22.13 stopped emitting by default. Top-level await anywhere in the required module graph causes ERR_REQUIRE_ASYNC_MODULE.',
    'Use dynamic import from CommonJS when the module graph may require asynchronous evaluation. Check what the module exports and test the behavior on the lowest supported Node version.',
    'What kind of object does require normally return when the loaded ES module has named and default exports?'),
  question('package-exports-boundaries', Senior, 'Modules',
    'A consumer can still import a library by package name but can no longer import one of its internal files by package subpath. What may have changed?',
    'Package exports, entry points, and compatibility.',
    'A package exports field specifies public entry points for package-name resolution and takes precedence over main in supporting Node versions. A package subpath excluded from exports produces ERR_PACKAGE_PATH_NOT_EXPORTED. This feature defines the package interface and does not make files inaccessible through every absolute path.',
    'Export subpaths the package intends to support. Review existing consumer imports before adding or narrowing exports, and test require and import separately if the package uses conditional entry points.',
    'How can a package map visibly different entry files for require and import?'),
  question('commonjs-module-cache', Mid, 'Modules',
    'A CommonJS module initializes a counter at the top level. Why do two callers normally see the same counter, and when might they see separate ones?',
    'Require caching by resolved filename and process boundaries.',
    'CommonJS caches a module by resolved filename. With the cache left intact, callers whose require resolves to the same file receive the same module.exports value. Callers can resolve different files because of dependency layout, and separate processes maintain separate caches.',
    'Keep top-level side effects intentional. Expose a factory when tests or callers need isolated instances and avoid treating module-level state as shared across replicas.',
    'Why is precisely the same require string insufficient to prove both callers used the same module?'),
  question('worker-pool-for-cpu', Senior, 'Concurrency',
    'A request computes a costly image score in JavaScript. What should you consider before creating a Worker for every input image?',
    'Parallel JavaScript, worker startup cost, and queue ownership.',
    'worker_threads can run JavaScript independently on another thread in the same process. Worker construction and cross-thread data exchange have costs, and workers rarely improve ordinary I/O-heavy work that Node already performs asynchronously.',
    'Keep a bounded Worker pool for repeat CPU-heavy jobs. Limit queued work, associate results with requests, and handle startup failure, worker errors, and exit. Measure whether parallelism improves latency at actual load.',
    'When would a separate process give a more appropriate fault boundary?'),
  question('worker-transfer-ownership', Senior, 'Concurrency',
    'A worker receives a large binary payload while the sender will never use those bytes again. When can the sender avoid a structured-clone copy?',
    'Transfer lists, detached buffers, and shared memory.',
    'A transferable ArrayBuffer in the postMessage transfer list moves ownership and detaches the sender’s buffer, invalidating its views. A SharedArrayBuffer is shared and is not placed in a transfer list. Some buffers, such as backing storage from the internal Buffer pool, cannot be transferred as ordinary owned buffers.',
    'Use an explicitly created ArrayBuffer when sending ownership. Keep copying where the sender still needs the bytes, and handle synchronization explicitly when choosing shared memory.',
    'Why should you inspect whether other views still depend on the same ArrayBuffer before transferring it?',
    {
      label: 'A transfer gives the receiving port ownership',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import { MessageChannel } from 'node:worker_threads';

const { port1, port2 } = new MessageChannel();
try {
  const bytes = Uint8Array.of(3, 5, 8);
  const message = once(port2, 'message');

  port1.postMessage(bytes, [bytes.buffer]);

  assert.equal(bytes.byteLength, 0);
  const [received] = await message;
  assert.deepEqual([...received], [3, 5, 8]);
} finally {
  port1.close();
  port2.close();
}`,
    }),
  question('child-process-output', Senior, 'Concurrency',
    'A Node.js job launches an encoder and must report progress from its output as it runs. Which child-process API fits?',
    'Streaming versus buffered command output and argument handling.',
    'child_process.spawn starts a process and normally exposes its standard streams. exec runs a shell command and buffers output subject to maxBuffer. execFile runs the executable directly by default and also collects its output for the callback.',
    'Use spawn with the executable and an argument array, and keep the shell option disabled if shell features are unnecessary. Consume the piped output and handle spawn failure and nonzero exit.',
    'Why might waiting for close be preferable to exit when the final output matters?'),
  question('cluster-state-boundary', Senior, 'Concurrency',
    'A clustered Node.js server loses cart state when a follow-up request reaches a different worker. Why did sharing a listening port fail to share that state?',
    'Process-local memory and clustered request distribution.',
    'Node.js cluster workers are separate child processes. They can share a server port through cluster’s coordination, but each has its own heap and module state. Request routing can reach any eligible worker.',
    'Keep shared session state in a suitable external store or use a design whose request state can travel with the client. Consider the same boundary when scaling across containers.',
    'Which kind of Node worker can share a SharedArrayBuffer with another execution thread?'),
  question('http-graceful-stop', Staff, 'HTTP & Lifecycle',
    'A server receives SIGTERM during rollout while requests are still running. How do you stop accepting work and give current requests time to finish?',
    'Graceful shutdown, process signals, and socket lifetimes.',
    'On supported Node 22 and 24, http.Server.close stops accepting new connections and closes idle HTTP connections. Active requests can finish. closeAllConnections can force ordinary HTTP connections closed and does not destroy sockets upgraded to another protocol.',
    'Mark the instance as draining, call close, and set a shutdown deadline. Drain dependent work before closing shared resources, and handle upgraded sockets explicitly if the server has any.',
    'Why should force-closing ordinary HTTP connections follow the call to server.close?'),
  question('http-response-completion', Senior, 'HTTP & Lifecycle',
    'The service observes the ServerResponse finish event, but the client reports its connection ended early. What does finish actually prove?',
    'Response write completion versus client acknowledgement.',
    'finish means Node handed the last segments of the response headers and body to the operating system for transmission. It does not prove the client received or processed the response. The response close event can mean completion or a premature connection termination.',
    'Record application processing and local response completion separately from any acknowledgement required by the application protocol. Treat uncertain delivery as a possibility when designing retries for writes.',
    'What app-level contract would make a client retry of a write safe after an uncertain disconnect?'),
  question('http-timeout-scope', Senior, 'HTTP & Lifecycle',
    'A team sets http.Server.requestTimeout and expects it to cancel route logic that spends too long in a database. Which deadlines need to be distinguished?',
    'HTTP request receipt versus application work deadlines.',
    'requestTimeout governs the time allowed to receive the entire request from the client. headersTimeout governs receipt of complete headers. Neither provides a general deadline for executing application code after the incoming request has been read.',
    'Configure transport limits and an application processing deadline separately. Pass the processing deadline or cancellation signal to downstream libraries that can honor it.',
    'What kind of socket inactivity does keepAliveTimeout address?'),
  question('loop-delay-versus-utilization', Staff, 'Observability',
    'Event loop utilization rises during a slow period. Can that metric alone tell you whether JavaScript CPU work caused user-facing latency?',
    'Event loop utilization, event loop delay, and corroborating metrics.',
    'performance.eventLoopUtilization measures the fraction of elapsed time the loop is active rather than idle at the event provider. It is not a direct measure of CPU usage. monitorEventLoopDelay samples timer delay and provides a histogram measured in nanoseconds.',
    'Collect interval utilization, delay percentiles, CPU profiles, and request timings together. Compare against a baseline and examine downstream latency when the process metrics do not explain the requests.',
    'How could a synchronous wait raise utilization without consuming much CPU?'),
  question('uncaught-exception-policy', Senior, 'HTTP & Lifecycle',
    'An uncaughtException handler logs an error and then keeps the server up. Why is a normal request error handler a better place to recover expected failures?',
    'Recoverable request failures and process-level fatal errors.',
    'An uncaught exception reaches the process after escaping ordinary error handling. Node warns that the application may be in an undefined state. Installing an uncaughtException listener overrides the default termination behavior, so recovery by continuing to serve traffic is unsafe.',
    'Handle expected failures at their owning call or request boundary. For an uncaught failure, use process-level hooks for reporting or synchronous cleanup and let a supervisor replace the process.',
    'When might uncaughtExceptionMonitor be useful compared with uncaughtException?'),
  question('node-test-return-contract', Mid, 'Testing',
    'A node:test test passes before the async assertion runs. How should the test communicate when its work is complete?',
    'Test lifetime ownership and async completion.',
    'The built-in runner waits for a promise returned by the test function, including the promise from an async function. Callback-style tests can instead signal completion through the callback supplied by the runner. A test should choose one completion mechanism.',
    'Await operations and assertions that start promises, or return the promise chain. Register cleanup with the test context or use finally so temporary resources are released when assertions fail.',
    'Why should a test await a subtest that must finish before the surrounding test completes?'),
];
