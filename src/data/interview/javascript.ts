// Interview topic research
// https://github.com/lydiahallie/javascript-questions
// https://github.com/sudheerj/javascript-interview-questions
// https://github.com/sumitsingh4411/frontend-interview-questions/tree/main/03-javascript
// https://github.com/tshemsedinov/Async-Interview-Questions
// Technical references
// https://tc39.es/ecma262/ · https://tc39.es/ecma402/#segmenter-objects
// https://html.spec.whatwg.org/multipage/webappapis.html#event-loops
// https://html.spec.whatwg.org/multipage/structured-data.html#structured-cloning
// https://dom.spec.whatwg.org/ · https://fetch.spec.whatwg.org/ · https://streams.spec.whatwg.org/
// https://nodejs.org/docs/latest-v22.x/api/process.html#when-to-use-queuemicrotask-vs-processnexttick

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
    id: 'javascript-library-' + slug,
    track: TechTrack.JavaScript,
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

export const JAVASCRIPT_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('nullish-settings', Mid, 'Types & Coercion',
    'A configuration value of 0 means disable retries, but the client retries three times. How would you diagnose the defaulting logic?',
    'Truthiness, nullish coalescing, and explicit configuration semantics.',
    '`retryCount || 3` substitutes 3 for any falsy value, including 0. `retryCount ?? 3` substitutes 3 only for null or undefined. Neither operator validates the value.',
    'Use nullish coalescing if 0 is valid and null and undefined both mean unset. Validate the resulting value as a nonnegative integer and test 0, missing values, and malformed input separately.',
    'How would you preserve an explicit null if the API uses it to mean inherit from a different configuration layer?'),
  question('number-coercion-boundary', Mid, 'Types & Coercion',
    'A form sends both prices as strings. Why does a total display 1025 after adding inputs containing 10 and 25?',
    'Addition versus concatenation and validation before coercion.',
    'After converting operands to primitives, binary + concatenates if either primitive is a string. Two string inputs therefore concatenate. Converting both strings to numbers permits numeric addition, but Number on an empty or whitespace-only string yields 0.',
    'Reject blank and malformed inputs, then validate the converted value. For money, agree on a representation such as decimal arithmetic or integer minor units within the safe integer range.',
    'Why can parseInt accept inputs that your form should reject?'),
  question('numeric-equality-modes', Senior, 'Types & Coercion',
    'Why can an array find NaN with includes even though a strict equality check against NaN fails?',
    'Strict equality, SameValueZero, Object.is, and the signed-zero distinction.',
    'Strict equality treats NaN as unequal to itself. Array.includes uses SameValueZero, which treats NaN values as equal and treats positive and negative zero as equal. Object.is also treats NaN values as equal, but distinguishes signed zero.',
    'Use Number.isNaN when testing for the NaN value and includes when membership should follow SameValueZero. Add a signed-zero test when equality choices can affect an observable result.',
    'How are positive and negative zero treated when inserted into the same Set?'),
  question('closure-late-read', Mid, 'Scope & Functions',
    'A deferred report reads a counter after a second update has already happened. Why did a callback created earlier see the newer value?',
    'Lexical closure bindings and deliberate value snapshots.',
    'A closure retains access to the surrounding lexical environment. When the callback runs, an identifier reads the current value of its captured binding. Creating the function does not copy the binding value.',
    'Capture an immutable scalar in a fresh binding when the report should represent a particular moment. If the value is an object, copying its reference still allows later changes to the object to show up.',
    'Why do callbacks created with a let loop variable usually see separate loop values?'),
  question('uninitialized-shadow', Mid, 'Scope & Functions',
    'A logging statement inside a block throws ReferenceError even though a variable with the same name exists outside it. What should you look for?',
    'Block shadowing and the temporal dead zone.',
    'A let or const declaration creates a block binding before its declaration is evaluated. It shadows any outer binding of that name throughout the block. Reading it before initialization throws ReferenceError, even with typeof.',
    'Find a declaration of the same name later in the block. Initialize it before use or rename it so the code clearly refers to the outer value. Avoid relying on var behavior to hide an initialization bug.',
    'How does typeof behave for a name that has no resolvable binding at all?'),
  question('extracted-receiver', Mid, 'Scope & Functions',
    'A class method works when called on its instance but fails after being passed as a callback. What changed?',
    'Invocation receivers and lexical this in arrow functions.',
    'Extracting a class method gives you a function with no instance bound to it. A plain call to that strict-mode method has undefined as this. Some callback APIs provide their own receiver, such as the current event target for an ordinary DOM event listener. An arrow uses the enclosing this.',
    'Wrap the call in a closure or bind the method once when a stable callback identity matters. Register and remove event listeners with the same callback reference.',
    'Why does applying bind to an arrow function leave its this unchanged?'),
  question('inherited-defaults', Mid, 'Objects & Collections',
    'A preference object built with Object.create reads a default successfully, but its own-key listing omits that preference. Where is the value?',
    'Prototype lookup, inherited values, and own property checks.',
    'Reading a property can find it on the prototype chain. Object.keys lists the object’s own enumerable string keys only. For an ordinary inherited writable data property, assigning to the child usually creates an own property that shadows the inherited one.',
    'Use Object.hasOwn to distinguish explicit overrides from inherited defaults. If you serialize a complete preference object, resolve the supported keys explicitly rather than assuming Object.keys reports every readable key.',
    'How would the assignment behave if the prototype provided an accessor setter instead?'),
  question('spread-aliasing', Mid, 'Objects & Collections',
    'A settings history entry changes when a later edit updates a nested field. Why did spreading the original object fail to preserve the earlier entry?',
    'Shallow copy semantics and nested object identity.',
    'Object spread reads the source’s own enumerable string and symbol properties and creates data properties on the target. A nested object is copied as a reference. Spread does not reproduce property descriptors or the source prototype.',
    'Copy the changed branches for an immutable update. Use an intentional snapshot strategy for history, and test that editing a nested field in a later entry leaves earlier entries unchanged.',
    'How would a getter on the source object affect the value placed in the spread result?'),
  question('sparse-array', Senior, 'Objects & Collections',
    'Mapping an array of length three runs the callback only twice. How can you tell whether the missing item is a hole or an explicit undefined?',
    'Sparse arrays, indexed properties, and method-specific iteration.',
    'A hole means the corresponding indexed property is absent. Array.map checks whether a property exists, including on the prototype chain, before calling the mapper. On an ordinary sparse array without inherited indexes it skips holes and leaves them missing in the result. An explicit undefined value still reaches the callback.',
    'Use Object.hasOwn(array, index) to test whether the slot is actually stored. Normalize to a dense array if every position should be processed, and avoid delete when you intend to remove an item and shift the remaining indexes.',
    'How does spreading an ordinary sparse array into a new array treat its holes?'),
  question('sort-copy-and-order', Mid, 'Objects & Collections',
    'A table displays 100 before 20, and sorting the displayed table also changes the original list. Which two JavaScript defaults explain this?',
    'Array sorting order, mutation, and copying variants.',
    'Array.sort sorts a normal array in place. For ordinary defined elements with no comparator, it compares their string forms in UTF-16 code-unit order. To sort finite numbers numerically, use a comparator such as `(a, b) => a - b`.',
    'Use toSorted with a comparator where supported, or copy the array before calling sort. Decide how to order invalid or missing numeric values before giving them to a comparator.',
    'What does a stable sort guarantee when your comparator returns 0 for two records?'),
  question('object-identity-key', Mid, 'Objects & Collections',
    'A Map entry written with one object cannot be retrieved using a newly constructed object containing the same fields. How would you design the key?',
    'Reference identity and stable lookup keys.',
    'Map supports keys of any type. Object keys match by identity, so two separately constructed objects are different keys even when they contain equal values. The Map retains references to its keys while it has those entries.',
    'Use stable primitive IDs when lookups should follow business identity. Use object keys when the cache is deliberately associated with that exact instance.',
    'Why might Map.has be needed even after calling Map.get?'),
  question('structured-clone-contract', Senior, 'Objects & Collections',
    'A saved draft contains a Set, a Date, and a self-reference. Which copy operation would you consider, and what would you leave out of the draft model?',
    'Structured cloning, JSON limitations, and serialization boundaries.',
    'In supported hosts, structuredClone preserves cycles and built-ins such as Date and Set. Functions cannot be cloned, and custom class prototypes and property descriptors are generally not preserved. A cloned SharedArrayBuffer can still refer to the same underlying memory.',
    'Keep drafts in a documented data format and store behavior separately. Use structuredClone on ordinary data, and explicitly copy any shared bytes when the draft requires an isolated snapshot.',
    'What happens to an ArrayBuffer in the original object if that buffer is listed for transfer?',
    {
      label: 'Run in Node.js 22 or later',
      language: 'javascript',
      code: `const draft = { tags: new Set(['design']), shared: new SharedArrayBuffer(1) };
draft.self = draft;
const copy = structuredClone(draft);

copy.tags.add('review');
new Uint8Array(copy.shared)[0] = 7;
console.log(copy.self === copy); // true
console.log(draft.tags.has('review')); // false
console.log(new Uint8Array(draft.shared)[0]); // 7`,
    }),
  question('weakmap-lifetime', Senior, 'Objects & Collections',
    'An annotation cache should disappear as its document objects become unreachable. Why could a long-lived Map keep those documents alive?',
    'Reachability, weak keys, and observable cache design.',
    'A reachable Map strongly retains its keys. A WeakMap entry does not by itself keep its key alive. Modern JavaScript accepts objects and non-registered symbols as weak keys. WeakMap exposes neither enumeration nor size, so a key’s collection is not directly observable through the map.',
    'Use a WeakMap when metadata belongs to an object’s lifetime. Use an explicitly bounded cache when you need predictable eviction, metrics, or keys such as string IDs or registered symbols.',
    'Would WeakMap help if another collection still retained each document object?'),
  question('unicode-graphemes', Senior, 'Types & Coercion',
    'An editor limit counts two units for some emoji and splits a family emoji in the middle. Which three notions of length should you distinguish?',
    'UTF-16 code units, Unicode code points, and grapheme segmentation.',
    'String.length counts UTF-16 code units. String iteration processes Unicode code points, so a valid surrogate pair is one iteration. Human-perceived characters can span several code points. Intl.Segmenter supports grapheme segmentation in hosts that implement it.',
    'Count grapheme segments when the requirement is a user-facing character limit. Use the encoding’s byte length when the requirement is a storage or transport limit, and test combining marks and multi-code-point emoji.',
    'How would you compare canonically equivalent text entered with different Unicode sequences?'),
  question('json-information-loss', Senior, 'Data Boundaries',
    'A round trip through JSON drops a field and changes some array values to null. How would you document what survived and what changed?',
    'JSON.stringify behavior and explicit wire schemas.',
    'By default, JSON.stringify omits object properties whose values are undefined, functions, or symbols, and emits null for those values in arrays. It serializes non-finite numbers as null and throws for unhandled BigInt values or cyclic references. A Date normally serializes through its toJSON method.',
    'Define an explicit wire format for values with special meaning. Preserve exact integers as agreed strings when necessary, and test that decoding restores the intended data rather than inferring types from appearance.',
    'How would you keep a missing field distinguishable from a deliberately cleared nullable field?'),
  question('iterator-early-close', Senior, 'Iteration',
    'A consumer stops reading a generator after the first acceptable record. Where should the generator release its resource?',
    'Iterator cleanup on early loop exit and generator finally blocks.',
    'A break in for-of calls the iterator’s return method if it has one. A suspended generator resumes with a return completion, entering any pending finally block. If finally yields, the generator can suspend again. The loop does not call next to finish that cleanup.',
    'Acquire the resource in the generator and release it in finally before any yield there. Test exhaustion and early exit. If you call next manually, arrange an explicit close when the consumer stops.',
    'What obligation does a custom iterator have if it owns a resource and its consumer may stop early?',
    {
      label: 'Cleanup when the consumer stops',
      language: 'javascript',
      code: `let closed = false;
function* records() {
  try {
    yield 'first';
    yield 'second';
  } finally {
    closed = true;
  }
}
for (const record of records()) {
  if (record === 'first') break;
}
console.log(closed); // true`,
    }),
  question('module-live-bindings', Senior, 'Modules',
    'Two ECMAScript modules import each other. An import works inside a later callback but throws when read at module top level. What explains the difference?',
    'ES module linking, live bindings, and evaluation order in cycles.',
    'An imported name refers to the exporter’s live binding, which is read-only from the importing module. In a cycle, reading an exported lexical binding before its initializer has run throws ReferenceError. The binding may be initialized by the time a later callback reads it.',
    'Move shared values or contracts into a separate dependency module so the originals need not import each other. Keep module initialization simple and verify behavior using the same module loading format as production.',
    'How does a deferred read differ from copying an imported value into another variable during module evaluation?'),
  question('thenable-adoption', Staff, 'Promises & Async',
    'A promise was resolved with a third-party thenable, yet its fulfillment handler has not run. Can a resolved promise still be pending?',
    'Promise resolution versus settlement and thenable adoption.',
    'A promise is settled when fulfilled or rejected. Resolving it with a pending promise or a thenable can lock in its eventual outcome while it remains pending. For a thenable, the resolution algorithm retrieves its then property during resolution and schedules a promise job to invoke it if callable.',
    'Normalize trusted promise-like values at the integration boundary, await their result, and account for failure or a thenable that never settles when deciding timeouts.',
    'What happens if reading the then property itself throws?'),
  question('promise-handler-error', Senior, 'Promises & Async',
    'A request failure handler reports network errors, but an exception thrown while transforming a successful response bypasses it. Why?',
    'The difference between handling the input promise and handling the returned promise.',
    'In `request.then(transform, handleFailure)`, both handlers respond to the state of request. If transform throws, the promise returned by then rejects. That same then call’s rejection handler is not called for the transform error. A subsequent catch can see that rejection.',
    'Place error handling after the transformation if both request and transformation errors must go through it. Otherwise keep errors distinct so invalid response data does not look like a retryable transport error.',
    'What happens to the next promise if a catch handler returns an ordinary value rather than rethrowing?'),
  question('bundle-promise-policy', Senior, 'Promises & Async',
    'A page needs a user record and permissions, but dashboard tips are optional. How would you combine those requests, and what happens to the others if one required request fails?',
    'Promise aggregation, failure policy, and cancellation ownership.',
    'Promise.all fulfills with results in input order when all inputs fulfill, and rejects when an input rejects. This rejection does not cancel work already started. Promise.allSettled collects each input’s fulfillment or rejection as a separate outcome.',
    'Use Promise.all for required results. Attach a rejection handler to the optional request when starting it. If required work fails, abort remaining operations that support cancellation when their results are no longer needed.',
    'How does Promise.any differ from Promise.race if the first operation to settle rejects?'),
  question('async-map-results', Mid, 'Promises & Async',
    'A report saves an array of promises to its model after awaiting a call to map. Why did await not produce an array of saved records?',
    'Async callback return values and the limits of awaiting a container.',
    'An async callback returns a promise, so map returns an array containing promises. Await acts on its operand and does not recursively await array entries. Promise.all can await those promises as a group.',
    'Use Promise.all around the map result when work can overlap and the batch size is safe. Await each operation in sequence if completion order matters. Use a concurrency limit when work may overlap and the service can handle only a limited number of active calls.',
    'Why does replacing map with forEach not give you a promise representing the whole batch?'),
  question('browser-render-starvation', Senior, 'Browser Scheduling',
    'A browser progress indicator changes in memory but never repaints during a loop that repeatedly awaits an already-fulfilled promise. How can that happen?',
    'Browser event-loop tasks, microtasks, and rendering opportunities.',
    'Awaiting an already-fulfilled promise can resume the continuation in a microtask. The HTML event loop drains queued microtasks during a checkpoint, including new ones they enqueue. A chain that keeps filling the queue can postpone later tasks and rendering opportunities.',
    'Split CPU-heavy work into chunks that return control to the event loop between batches, or use a Worker for suitable computation. Avoid treating microtask yields as guaranteed opportunities to paint.',
    'What is requestAnimationFrame intended to schedule, and why must its own callback still remain short?'),
  question('node-next-tick-order', Staff, 'Node.js Scheduling',
    'A scheduling test passed when the entry file used CommonJS and changed when it became an ES module. Why is nextTick versus a promise reaction a plausible difference?',
    'Host-specific queues and the module evaluation context in Node.js.',
    'Node.js has separate next-tick and microtask queues. At the top level of a CommonJS entry file, nextTick normally runs before promise reactions queued there. ES module evaluation is already running in the microtask queue, so those reactions can run before nextTick.',
    'Avoid using this relative order as an application synchronization contract. Express dependencies with promises or explicit callbacks and test the real entry format when investigating scheduling differences.',
    'Why can recursively scheduling nextTick callbacks delay other work?'),
  question('fetch-failure-boundaries', Mid, 'Web APIs',
    'A browser client receives an HTTP 503 yet its fetch catch handler never runs. What checks belong in the client?',
    'HTTP response status, transport errors, and body parsing.',
    'Fetch can fulfill with a Response for an HTTP 503. Its promise rejects for failures such as a network error or an abort before the response is available. A successful fetch promise does not guarantee that reading or parsing the response body will succeed.',
    'Check response.ok or the exact expected status before accepting the result. Handle network errors, cancellation, and parsing failures separately so retry and user messaging follow the failure mode.',
    'Why does response.json() reject when a 204 response has no body?',
    {
      label: 'HTTP status and JSON parsing',
      language: 'javascript',
      code: `const unavailable = new Response('Try later', { status: 503 });
console.log(unavailable.ok); // false

const empty = new Response(null, { status: 204 });
console.log(empty.ok); // true
try {
  await empty.json();
} catch (error) {
  console.log(error.name); // SyntaxError
}`,
    }),
  question('abort-and-stale-results', Senior, 'Web APIs',
    'A browser search for a short query finishes after a later search and overwrites the newer results. How would you handle both canceled work and stale writes?',
    'Cooperative cancellation and request identity.',
    'AbortController can signal cancellation to Fetch and to other operations that observe the signal. It does not invalidate every continuation that has already started or make arbitrary promises cancelable. A request identifier or equivalent guard lets you discard any result that no longer belongs to the current query.',
    'Abort the superseded request, pass its signal through supporting operations, then check the current request identity before committing either results or errors. Clear any loading state only for the current request.',
    'Why does canceling a request from the browser not prove the server stopped processing it?'),
  question('delegated-nested-click', Mid, 'DOM Events',
    'A delegated menu click works on the button label but fails when the user clicks its nested icon. Why?',
    'Event targets, listener placement, and resolving a delegated action.',
    'For a bubbling click, event.currentTarget refers to the element whose listener is running. event.target can be the nested element that was clicked, and may be retargeted across a shadow boundary. Matching the target directly against a button selector misses nested elements.',
    'In a regular menu, check that the target is an element, resolve the nearest matching action with closest, and ensure the result belongs to the menu. For shadow DOM, design for event composition and retargeting instead of relying on ordinary ancestry.',
    'Why does stopPropagation differ from preventDefault?'),
  question('listener-disposal', Senior, 'DOM Events',
    'Opening and closing a panel repeatedly leaves duplicate key handlers attached. Which listener registration details must its cleanup match?',
    'Event listener identity, capture options, and lifetime.',
    'To remove a DOM event listener, the type, callback identity, and capture flag must match. A newly created function with identical source is a different callback. Registration can also associate the listener with an AbortSignal so signal abortion removes it.',
    'Keep the callback reference or attach the listener with an AbortController owned by the panel. Abort or remove listeners at teardown, including listeners attached to document or window.',
    'What trade-off does once make compared with removing a listener only when the panel closes?'),
  question('worker-transfer-ownership', Staff, 'Browser Scheduling',
    'An image editor offloads analysis to a browser Worker. The editor still needs to display the original pixels. When is transfer a bad choice?',
    'Worker message serialization, ownership transfer, and buffer detachment.',
    'Worker messages normally use structured cloning. Transferring a transferable ArrayBuffer moves access to the receiving side and detaches the sender’s buffer. Existing typed-array views over that buffer cannot keep using the old contents.',
    'Keep the original buffer and send a clone when both sides need it. Transfer when the sender can give up access, and measure startup and messaging costs before offloading small jobs.',
    'What coordination would shared memory require that cloning or transfer avoids?'),
  question('bounded-in-flight-work', Staff, 'Promises & Async',
    'A migration tool starts 10,000 async writes and saturates the service. How would you keep pending work bounded while still collecting outcomes?',
    'The distinction between promise aggregation and work admission.',
    'Calling an async function runs its body up to its first suspension. Promise.all eagerly consumes its synchronous iterable. Even if the iterator starts work as it yields each promise, Promise.all keeps pulling inputs and imposes no concurrency limit. A limiter starts the next operation only after a slot is available.',
    'Start up to the configured number of writes, start replacements as slots finish, and release the slot on both success and failure. Make the failure policy explicit and, if needed, store each outcome with its input index.',
    'How does a concurrency limit differ from a per-second request rate limit?',
    {
      label: 'When Promise.all reads a generator',
      language: 'javascript',
      code: `const started = [];
async function write(id) {
  started.push(id);
  return id;
}
function* pendingWrites() {
  for (const id of ['a', 'b', 'c']) yield write(id);
}
const result = Promise.all(pendingWrites());
console.log(started.join(',')); // a,b,c
console.log((await result).join(',')); // a,b,c`,
    }),
  question('stream-backpressure', Staff, 'Web APIs',
    'A large browser download is processed incrementally, but memory still grows when parsing is slower than incoming bytes. Where would you look?',
    'Web Streams backpressure, queue size, and bounded consumption.',
    'A stream pipeline can propagate pressure from a slow consumer to a readable source. A custom producer that keeps enqueuing despite its queue signal, or application code that starts unlimited work after reading each chunk, can still accumulate data.',
    'Use pipeTo or pipeThrough where suitable, or await downstream processing before reading more when using a manual reader. Check desiredSize or the pull contract for custom sources, and test with large inputs and a deliberately slow consumer.',
    'Why might parsing the entire body with response.json require more memory than a format designed for incremental parsing?'),
];
