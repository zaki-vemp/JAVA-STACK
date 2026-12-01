// Interview topic research
// https://github.com/Gauthamjm007/Backend-NodeJS-Golang-Interview_QA
// https://github.com/MiguelCovarrubiasdaiz/devbymike-node-express-interview-lab/blob/main/08-mock-interviews/backend-api.md
// https://github.com/aquibzahidi/Advance-NodeJs
// Technical references for Express 5
// https://expressjs.com/en/5x/api/ · https://expressjs.com/en/guide/migrating-5/
// https://expressjs.com/en/guide/routing/ · https://expressjs.com/en/guide/using-middleware/
// https://expressjs.com/en/guide/error-handling/ · https://expressjs.com/en/starter/faq/
// https://expressjs.com/en/guide/behind-proxies/ · https://expressjs.com/en/advanced/best-practice-security/
// https://expressjs.com/en/resources/middleware/body-parser/ · https://expressjs.com/en/resources/middleware/cors/
// https://expressjs.com/en/resources/middleware/session/ · https://expressjs.com/en/resources/middleware/multer/
// https://expressjs.com/en/advanced/healthcheck-graceful-shutdown/
// https://nodejs.org/api/http.html · https://www.rfc-editor.org/rfc/rfc9110.html · https://www.rfc-editor.org/rfc/rfc9111.html
// https://fetch.spec.whatwg.org/#cors-protocol-and-credentials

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
    id: 'express-library-' + slug,
    track: TechTrack.Express,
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

export const EXPRESS_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('middleware-completion', Mid, 'Middleware',
    'A request hangs after a new timing middleware returns. The middleware encountered no exception. What would you inspect?',
    'Middleware registration order and explicit request completion.',
    'Express visits matching layers in registration order. Middleware normally finishes the response or calls next() to continue. Returning a value or fulfilling a promise does not send a response or implicitly call next().',
    'Continue explicitly after recording the start time. Register a response event listener if you need the final status or duration. Keep every branch clear about who ends the response.',
    'Which response event would you observe to distinguish a completed response from an interrupted connection?'),
  question('mount-prefix-vs-method', Mid, 'Routing',
    'A middleware mounted at /reports runs for POST /reports/quarterly, but a GET route registered at /reports does not. What accounts for the difference?',
    'Mount paths, route paths, and HTTP method selection.',
    'app.use() mounts middleware for all methods at a path prefix. A route such as app.get() limits dispatch to matching route paths and requests for its method, with an automatic HEAD fallback for GET.',
    'Mount shared report middleware with app.use() and register handlers for each supported endpoint and method. Use app.all() when the same full route path needs handlers for all methods.',
    'How would you verify that /reports-archive stays outside a plain /reports mount?',
    {
      label: 'A mount matches subpaths across methods',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

const app = express();
app.use('/reports', (req, res, next) => {
  res.set('X-Reports-Mount', req.baseUrl);
  next();
});
app.get('/reports', (req, res) => res.send('report index'));
app.post('/reports/quarterly', (req, res) => res.send('queued'));
app.get('/reports-archive', (req, res) => res.send('archive'));

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = 'http://127.0.0.1:' + server.address().port;
  const quarterly = await fetch(url + '/reports/quarterly', { method: 'POST' });
  assert.equal(quarterly.headers.get('x-reports-mount'), '/reports');
  assert.equal(await quarterly.text(), 'queued');
  const archive = await fetch(url + '/reports-archive');
  assert.equal(archive.headers.get('x-reports-mount'), null);
  assert.equal(await archive.text(), 'archive');
} finally {
  const closed = once(server, 'close');
  server.close();
  await closed;
}`,
    }),
  question('route-order', Mid, 'Routing',
    'The /reports/latest endpoint starts returning a failed ID lookup when /reports/:id is introduced. How would you diagnose it?',
    'Overlapping route patterns and registration order.',
    'Both paths can match /reports/latest for the same method because :id can capture the segment latest. Express processes matching layers in registration order. If the first handler sends a response without calling next(), the later handler is never reached.',
    'Register the fixed path before the parameterized route, or separate the URL patterns. Keep ID validation explicit and exercise both overlapping paths in HTTP tests.',
    'How could router.param() centralize validation while staying local to the correct router?'),
  question('skip-middleware-levels', Senior, 'Middleware',
    'A route should try another handler for the same URL, while a rejected router branch should return control to the parent. Which calls express those intentions?',
    'Ordinary next(), next("route"), and next("router").',
    'next() continues through matching layers. next("route") skips the remaining callbacks on the current route and is intended for callbacks registered with app.METHOD() or router.METHOD(). next("router") leaves the current router so the parent stack can continue.',
    'Use next("route") for a deliberate alternate matching route. Use next("router") when the parent owns the fallback, and register and test that fallback explicitly.',
    'Why would next(new Error(...)) take a different path through the stack?'),
  question('nested-router-params', Mid, 'Routing',
    'A router mounted at /projects/:projectId serves /tasks/:taskId but its handler sees only taskId. How can it reach the parent parameter?',
    'Router mount boundaries and parameter inheritance.',
    'A new Express router does not preserve parent route parameters by default. Create the child with express.Router({ mergeParams: true }) to preserve them. For a conflicting parameter name, the child value takes precedence.',
    'Name parent and child parameters by resource, such as projectId and taskId. Validate each separately and scope the task lookup to its project.',
    'How can req.baseUrl and req.originalUrl help you see what a mounted handler receives?'),
  question('request-location-values', Mid, 'Request Inputs',
    'An update endpoint currently accepts an ID from the URL, query string, or body. A request supplies three different IDs. How should the handler choose?',
    'Path parameters, query parsing, body parsing, and explicit API contracts.',
    'req.params carries captures from the matched route path. req.query is produced by the configured query parser. req.body comes from a body parser. Query strings are excluded from route-path matching and all three inputs come from the client.',
    'Define one authoritative request location for each field. For example, use the path to select the record and the body for editable fields, then reject conflicting or invalid inputs according to the API contract.',
    'Where would you put pagination options and how would you validate repeated parameters?'),
  question('v5-route-grammar', Senior, 'Routing',
    'A migration to Express 5 breaks a catch-all route and an optional extension. How should their string patterns change?',
    'Express 5 named wildcards and optional groups.',
    'Express 5 string paths require a wildcard name, such as /*sections. To include the root path, use /{*sections}. Wildcard values are arrays of segments when present. Use braces for an optional part, such as /:name{.:ext}, in place of the older question-mark syntax.',
    'Exercise the root, nested paths, and present and absent extensions after updating the route strings. Use a final pathless app.use() for an unmatched-request fallback when no wildcard capture is needed.',
    'What does the handler receive at the root if the wildcard is inside braces?',
    {
      label: 'Express 5 wildcards and optional segments',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

const app = express();
app.get('/files/:name{.:ext}', (req, res) => res.json(req.params));
app.get('/{*sections}', (req, res) => res.json(req.params));

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = 'http://127.0.0.1:' + server.address().port;
  const read = async (path) => {
    const response = await fetch(url + path);
    assert.equal(response.status, 200);
    return response.json();
  };
  assert.deepEqual(await read('/'), {});
  assert.deepEqual(await read('/docs/api'), { sections: ['docs', 'api'] });
  assert.deepEqual(await read('/files/report'), { name: 'report' });
  assert.deepEqual(await read('/files/report.csv'), { name: 'report', ext: 'csv' });
} finally {
  const closed = once(server, 'close');
  server.close();
  await closed;
}`,
    }),
  question('query-parser-migration', Senior, 'Request Inputs',
    'After upgrading to Express 5, a route expecting nested filters stops working and a middleware can no longer replace req.query. What changed?',
    'The query parser setting and the Express 5 query getter.',
    'Express 5 exposes req.query through a getter. Its default query parser changed from extended to simple, so bracket notation does not produce the same nested object by default. A parser can be selected using the query parser application setting.',
    'Choose a documented query format and configure its parser deliberately. Put normalized, validated values in a local variable or res.locals rather than assigning to req.query. Test repeated keys and nesting wherever the API supports them.',
    'What should a pagination validator do when the same page parameter appears twice?'),
  question('json-media-type', Mid, 'Request Inputs',
    'An Express 5 route receives bytes that look like JSON, but req.body is undefined. What distinguishes a skipped parser from malformed JSON?',
    'Parser placement, Content-Type, and parse failures.',
    'express.json() parses bodies for matching media types when it runs before the handler. In Express 5 an unparsed body can leave req.body undefined. Malformed JSON with a matching media type enters error middleware, normally with status 400.',
    'Install the parser before or directly on the JSON route. Enforce the endpoint’s accepted media types and validate the parsed fields. Distinguish an unsupported media type from invalid JSON.',
    'Where would you apply a JSON parser if only one feature router accepts JSON?',
    {
      label: 'Matching, skipped, and failed JSON parsing',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

const app = express();
app.post('/draft', express.json(), (req, res) => {
  res.json({ parsed: req.body ?? null });
});
app.use((err, req, res, next) => {
  if (err.type !== 'entity.parse.failed') return next(err);
  res.status(400).json({ error: 'invalid JSON' });
});

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = 'http://127.0.0.1:' + server.address().port + '/draft';
  const post = (type, body) => fetch(url, {
    method: 'POST', headers: { 'Content-Type': type }, body,
  });
  const json = await post('application/json', '{"name":"draft"}');
  assert.deepEqual(await json.json(), { parsed: { name: 'draft' } });
  const plain = await post('text/plain', '{"name":"draft"}');
  assert.deepEqual(await plain.json(), { parsed: null });
  const invalid = await post('application/json', '{');
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), { error: 'invalid JSON' });
} finally {
  const closed = once(server, 'close');
  server.close();
  await closed;
}`,
    }),
  question('parse-then-validate', Mid, 'Request Inputs',
    'A JSON endpoint accepts an object with extra fields and then updates fields the caller should never control. What boundary is missing?',
    'The difference between parsing, validation, and permission checks.',
    'express.json() parses matching request bodies into JavaScript values. It does not enforce an application schema or permission rules. Express treats parsed fields as untrusted input.',
    'Validate the shape, types, and ranges. Build the update from an explicit set of allowed fields, then check permissions against the current resource. Test unusual types and unexpected fields.',
    'Where should an error response distinguish malformed syntax from a syntactically valid but invalid field?'),
  question('webhook-original-body', Senior, 'Request Inputs',
    'A webhook provider signs the request body bytes. Verification starts failing after a global JSON parser is added. How would you restructure the route?',
    'Raw body access, parser order, and verification before use.',
    'The request body is a stream. Once a matching JSON parser consumes it, a later raw parser cannot reread the stream. Re-serializing parsed JSON may also change the bytes. express.raw() can provide a Buffer, and body parsers also offer a verify callback that receives a Buffer.',
    'Place the route-specific raw parser before any matching global parser and follow the provider’s rules for which bytes to verify, including content encoding. Verify before decoding or acting on the payload.',
    'Why would two JSON documents representing the same data still produce different checks for the original bytes?'),
  question('parser-size-limits', Senior, 'Request Inputs',
    'A reporting route returns status 413 before its handler runs. Which layer might be rejecting the request, and what should you verify?',
    'Body parser byte limits and errors before route handlers.',
    'Express body parsers enforce a configurable limit. A recognized payload that exceeds the limit can trigger an entity.too.large error with status 413. A reverse proxy can enforce its own limit before the request reaches the application.',
    'Find which layer generated the response. Set a limit appropriate to the route and keep proxy and application expectations consistent. For intentionally large data, prefer a dedicated streaming or upload flow.',
    'How would you test the boundary without relying on character counts to approximate bytes?'),
  question('async-rejection-forwarding', Senior, 'Error Handling',
    'After an Express 5 upgrade, does an async route that throws after awaiting a database call still need a wrapper just to reach error middleware?',
    'Automatic error forwarding for returned promises in Express 5.',
    'Express 5 forwards rejections from promises returned by middleware or route handlers to the error stack. An exception thrown inside an async handler rejects its returned promise. A fulfilled promise does not advance the middleware stack automatically.',
    'Let the handler’s returned promise cover the work that belongs to the response. Centralize public error mapping in error middleware and keep local catches for recovery or adding meaningful context.',
    'How would the answer change if the handler started a promise and neither awaited nor returned it?',
    {
      label: 'Express 5 forwards a returned rejection',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

const app = express();
app.get('/catalog', async () => {
  await Promise.resolve();
  throw new Error('catalog unavailable');
});
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(503).json({ error: 'service unavailable' });
});

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(url + '/catalog');
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'service unavailable' });
} finally {
  const closed = once(server, 'close');
  server.close();
  await closed;
}`,
    }),
  question('detached-async-failures', Senior, 'Error Handling',
    'A timer callback throws after a route has already returned. Why does the Express error middleware never see it?',
    'Async ownership and error forwarding boundaries.',
    'Express can catch synchronous throws during dispatch and rejected promises returned by handlers in Express 5. A later exception from a detached callback is outside that dispatch and is not part of the handler’s returned promise.',
    'Keep request-critical work in the returned promise chain, or send callback failures to next(err) while the response is still in progress. Give independent background jobs their own failure reporting and retry policy.',
    'Who owns error handling if work continues after the client has already received a 202 response?'),
  question('four-argument-errors', Mid, 'Error Handling',
    'An error handler logs nothing even though the route calls next(err). The handler accepts only err, req, and res. What should change?',
    'The error middleware signature and stack placement.',
    'Write error middleware with four parameters, (err, req, res, next), so Express recognizes it. Place it after the routes and middleware whose errors it should handle. next(err) skips ordinary matching handlers until an error handler is reached.',
    'Keep the fourth parameter and delegate when appropriate. Log request context and send a controlled response with a stable public error shape, without returning stacks and sensitive details.',
    'Why can adding a default value to the fourth parameter change how Express classifies the function?'),
  question('unmatched-vs-method', Senior, 'Error Handling',
    'Your API needs JSON responses for both unknown routes and unsupported methods on known routes. Why is error middleware alone insufficient?',
    'Route fallthrough, 404, 405, and the Allow header.',
    'Express treats stack exhaustion without a response as a routing miss, not an error passed to error middleware. An unsupported method can fall through to 404 unless handled. A deliberate 405 response for a known resource must include an Allow header listing supported methods.',
    'Register supported methods, then a per-path method fallback where the API promises 405. Put a final ordinary 404 middleware after the routes. Test the actual method set, including HEAD where GET provides it.',
    'Where would you return a 404 when a matched GET route cannot find the database record?'),
  question('error-after-headers', Staff, 'Error Handling',
    'A CSV export fails after the client has received its first chunk. Why can a central error handler no longer replace it with a JSON error?',
    'Committed HTTP headers and partial streamed responses.',
    'Once res.headersSent is true, the status and headers have already been sent. Express recommends delegating with next(err) at that point. Its default error handler closes the connection when an error arrives after the response has started.',
    'Validate inputs and acquire resources before streaming. On a late failure, log the outcome and delegate rather than attempting a second response. Have the client treat an interrupted stream as incomplete.',
    'How would you test both a pre-stream failure and a failure after the first bytes?'),
  question('send-json-end', Mid, 'Responses',
    'An API sets status 201 but the client waits indefinitely. Which calls set response metadata and which finish the response?',
    'Status chaining, response formats, and completion.',
    'res.status() sets the response status and returns res for chaining. res.json() serializes and sends JSON. res.send() handles the body according to the value’s type and sets a default Content-Type if none was set. res.end() finishes the underlying Node response.',
    'Use an explicit response method for the endpoint’s contract, such as res.status(201).json(record), or res.status(204).end() for an empty success response. Exit the branch after sending to prevent a second send.',
    'How do res.send("ready") and res.json("ready") differ in a response’s media type and content?'),
  question('head-fallback', Senior, 'Responses',
    'Monitoring sends HEAD to a download endpoint, and expensive work from the GET handler still runs. Why can that happen?',
    'Automatic HEAD dispatch and separate HEAD handling.',
    'Express can dispatch HEAD to a matching GET route when a HEAD handler for that path has not been registered before it. A HEAD response has no body, but the selected GET handler can still execute and compute the representation.',
    'If HEAD must be cheaper, register app.head() before the GET route and return matching status and relevant metadata without constructing the body. Verify both methods and their response headers.',
    'When might a server legitimately omit a header from HEAD that it would generate while making a GET response?',
    {
      label: 'GET fallback versus an explicit HEAD route',
      language: 'javascript',
      code: `import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';

const app = express();
const executions = [];
app.get('/default', (req, res) => {
  executions.push(req.method + ' fallback');
  res.type('text').send('report');
});
app.head('/cheap', (req, res) => res.type('text').end());
app.get('/cheap', (req, res) => {
  executions.push('GET cheap');
  res.type('text').send('report');
});

const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = 'http://127.0.0.1:' + server.address().port;
  const fallback = await fetch(url + '/default', { method: 'HEAD' });
  assert.equal(await fallback.text(), '');
  const cheap = await fetch(url + '/cheap', { method: 'HEAD' });
  assert.equal(cheap.status, 200);
  assert.equal(await cheap.text(), '');
  assert.deepEqual(executions, ['HEAD fallback']);
  const report = await fetch(url + '/cheap');
  assert.equal(await report.text(), 'report');
  assert.deepEqual(executions, ['HEAD fallback', 'GET cheap']);
} finally {
  const closed = once(server, 'close');
  server.close();
  await closed;
}`,
    }),
  question('accept-and-vary', Senior, 'Responses',
    'The same URL can return JSON or CSV, and a shared cache sometimes serves the wrong format. What connects negotiation with caching?',
    'Accept-based negotiation, Vary, and cache selection.',
    'res.format() uses Accept to choose a response format. When no offered representation is acceptable and no default is provided, it forwards a 406 error. It adds Vary: Accept so an HTTP cache can distinguish requests by the negotiation header.',
    'Keep the offered media types explicit. Set Vary when selecting formats manually and check status, Content-Type, and Vary with JSON, CSV, and unsupported Accept values.',
    'How does the request header Accept differ from Content-Type on the same request?'),
  question('conditional-revalidation', Senior, 'Responses',
    'A conditional GET returns 304 and no body, yet your database query still runs. Why does this happen?',
    'ETags validate representations without guaranteeing skipped handler work.',
    'A 304 tells the client to reuse a stored representation after a cache validator matches. Express can perform freshness checks as part of sending a response, after the route has already produced the candidate body. That saves response bytes but does not undo earlier work.',
    'If avoiding work matters, use a reliable resource version to make an early conditional decision or cache the generated representation with an appropriate policy. Set cache directives deliberately for user-specific data.',
    'How would you verify that a changed representation produces a fresh 200 response?'),
  question('static-fallthrough', Mid, 'Static Files',
    'A missing /assets/app.js returns the single-page application’s HTML shell with status 200. What caused the wrong response?',
    'Static middleware fallthrough and route precedence.',
    'express.static() normally falls through on a missing file, letting later layers handle the request. A broad HTML fallback registered afterward can match the asset URL and respond.',
    'Mount assets under a separate prefix and add a targeted 404 after the static middleware for that prefix. Keep the client-side route fallback limited to navigation URLs and distinguish asset cache rules from the shell’s.',
    'Why are long cache lifetimes safer for content-hashed files than for a stable shell filename?'),
  question('bounded-downloads', Senior, 'Static Files',
    'A download route accepts a document ID from the client. How would you keep file delivery scoped to authorized documents?',
    'File response roots, resource identifiers, and access control.',
    'res.sendFile() requires an absolute path or a root option. With a configured root, Express checks that the normalized relative path stays under that root. Access control and a trusted directory layout still belong to the application.',
    'Resolve a validated document ID to a server-controlled filename after authorizing access. Serve from a dedicated root with a controlled file layout. If you supply a completion callback, handle transfer errors and account for headers already sent.',
    'What should a missing or unauthorized document return under your application’s disclosure policy?'),
  question('proxy-trust-boundary', Staff, 'Deployment',
    'The app sees every client as the load balancer and reports HTTP even though browsers connect over HTTPS. What must you know before changing trust proxy?',
    'Forwarded headers and the topology-dependent trust boundary.',
    'By default Express uses the direct socket for the client address and does not trust forwarded values. The trust proxy configuration can change how Express derives req.ip, req.hostname, and req.protocol. Which forwarding data is trustworthy depends on the actual proxy chain.',
    'Configure only the deployed trusted proxies and have the edge overwrite forwarding information as appropriate. Check behavior over every supported path to the app before using the resulting values in redirects, cookie rules, or logging.',
    'Why can a fixed hop count become incorrect when requests take paths of different lengths?'),
  question('cors-and-credentials', Senior, 'HTTP Boundaries',
    'The browser refuses to expose a credentialed response to a separate dashboard origin. Which policy would you inspect before changing authentication?',
    'Browser CORS checks, credentials, and preflight.',
    'CORS response headers tell browsers which cross-origin responses can be exposed to scripts. Credentialed sharing requires an allowed explicit origin and Access-Control-Allow-Credentials: true. Some requests first send an OPTIONS preflight. CORS is separate from whether the service authenticates or authorizes the request.',
    'Configure allowed origins explicitly and ensure preflight receives the expected methods and headers. Independently enforce permissions on the actual endpoint and test the intended browser request.',
    'Why can a command-line request succeed even when a browser does not expose the same response?'),
  question('authentication-and-authorization', Senior, 'HTTP Boundaries',
    'A valid sign-in token reaches an invoice endpoint. What checks still have to happen before the API returns an invoice?',
    'Identity verification, resource authorization, and response status.',
    'Authentication establishes caller identity. Authorization determines whether that identity can perform the requested action on the specific resource. A 401 response indicates missing or invalid authentication and includes a WWW-Authenticate challenge. A 403 can indicate an authenticated caller is forbidden.',
    'Verify identity in shared middleware and validate resource-level permissions when loading or acting on an invoice. Carry verified request-specific context in a controlled property or res.locals and test distinct identities.',
    'When might a service intentionally return 404 for a resource the authenticated caller cannot access?'),
  question('sessions-across-workers', Senior, 'HTTP Boundaries',
    'Users are intermittently signed out after moving from one Express process to several. Session cookies reach every process. What else needs to be shared?',
    'The express-session cookie and the server-side session store.',
    'express-session stores the session ID in the cookie and keeps session data in a server-side store. Its default MemoryStore is local to a process and is intended for development. A valid session ID cannot recover data the current instance cannot access.',
    'Use a shared production session store and consistent signing configuration. Verify expiry, session renewal, and cookie attributes. Confirm the proxy configuration if HTTPS terminates before Express.',
    'Which cookie attributes would you review for a session used only by a same-site HTTPS app?'),
  question('multipart-parser-scope', Senior, 'Request Inputs',
    'A multipart upload reaches a route with no file even though express.json() is installed. How should upload parsing be configured?',
    'Multipart parsing and route-scoped upload limits.',
    'express.json() handles matching JSON bodies. A multipart form upload needs middleware that parses multipart/form-data, such as Multer. That middleware can expose approved file fields and enforce parser-level limits.',
    'Attach multipart handling only to the upload routes. Configure expected field names and limits, validate the uploaded data independently of the supplied media type, and make cleanup part of failure handling.',
    'Why might keeping every uploaded file in memory cause trouble even with a per-file limit?'),
  question('readiness-and-draining', Staff, 'Deployment',
    'During deploys, requests are cut off and database operations fail when an old Express instance receives SIGTERM. What shutdown order would you use?',
    'Readiness, active request draining, and resource cleanup.',
    'app.listen() returns a Node HTTP server. In current supported Node releases, server.close() stops accepting new connections and closes idle HTTP connections as it drains active work. Readiness tells the load balancer whether the instance should receive traffic.',
    'Mark the instance unready as shutdown begins, coordinate traffic removal with the platform, and stop accepting connections. Let in-flight requests finish within a deadline before releasing shared resources. Handle upgraded connections separately if the service uses them.',
    'How would you test the deadline and a slow request already in flight at shutdown?'),
  question('http-integration-tests', Mid, 'Testing',
    'Every controller unit test passes, but a request fails when the app is assembled. What should an Express integration test cover?',
    'Testing the assembled middleware stack over HTTP.',
    'Direct calls to a controller bypass route matching, middleware order, request parsing, and response finalization. An Express app can be created independently of its listening process, then started on an available port for HTTP tests.',
    'Test the exported app with requests and assertions on status, headers, and body. Include inputs that exercise parsing failures, unmatched paths, and access-denied responses. Close the server and any external resources after the test.',
    'Which dependencies could you replace for a deterministic test while keeping the Express stack intact?'),
];
