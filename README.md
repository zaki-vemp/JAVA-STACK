# StackAtlas

StackAtlas is a full-stack interview prep dashboard with study guides, runtime simulations, code drills, and a searchable question bank.

## Run locally

Use **Node.js 24 LTS**. Node.js 22.12 or newer in the 22.x line also works. If you use nvm, run `nvm install` and `nvm use` from this directory.

```sh
npm install
npm run dev
```

Use `npm run build` and `npm run preview` to preview the production build. Use `npm ci` to install the exact versions in the committed lockfile. The app runs locally without API keys.

## Add questions

Select **Import questions** to download the JSON template, upload a file or paste JSON, and preview the batch. Fix any validation errors before importing. Imports and study progress are saved in the browser on the current site. Select **Download imported questions** to back up your imported records as JSON or move them to another browser.

For questions that should ship with the app, use the `InterviewQuestion` type in `src/types/curriculum.ts`. The collections in `src/data/interview/` show how to keep each track in its own source file. When several contributors or agents author batches in parallel, give each a separate file and ID prefix, then register the exports in `BUILT_IN_QUESTIONS` in `src/data/questionBank.ts`.

```sh
npm run lint
npm test
```

## Interview collections

The following tracks have original scenarios, model answers, and follow-ups informed by public interview collections. The source files list the research and technical references.

- **React** covers rendering, Hooks, effects, forms, React 19 APIs, and server rendering. [Sudheer Jonna's React questions](https://github.com/sudheerj/reactjs-interview-questions) · [GreatFrontEnd's React questions](https://github.com/greatfrontend/top-reactjs-interview-questions) · [React reference](https://react.dev/reference/react)
- **JavaScript** covers language semantics, async behavior, and browser and Node.js APIs. [Lydia Hallie's JavaScript questions](https://github.com/lydiahallie/javascript-questions) · [Timur Shemsedinov's async interview questions](https://github.com/tshemsedinov/Async-Interview-Questions) · [ECMAScript specification](https://tc39.es/ecma262/) · [HTML event loop](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)
- **TypeScript** covers narrowing, generics, type design, compiler flags, and module resolution. [Gajendrasinh's TypeScript handbook](https://github.com/Gajendrasinh/typescript-interview-handbook) · [Ivan Kupach's TypeScript questions](https://github.com/ivankupach/fullstack-interview-questions/blob/main/typescript/README.md) · [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- **Node.js** covers the event loop, module loading, workers, streams, HTTP, and production diagnostics. [Ivan Koltsov's Node.js questions](https://github.com/ivan-koltsov/nodejs-interview) · [Node.js Beyond LeetCode](https://github.com/freakynit/nodejs-beyond-leetcode) · [Node.js API](https://nodejs.org/docs/latest-v24.x/api/)
- **Express** covers routing, middleware, error handling, request validation, and production behavior in Express 5. [Backend interview questions](https://github.com/Gauthamjm007/Backend-NodeJS-Golang-Interview_QA) · [Node and Express interview lab](https://github.com/MiguelCovarrubiasdaiz/devbymike-node-express-interview-lab/blob/main/08-mock-interviews/backend-api.md) · [Express 5 API](https://expressjs.com/en/5x/api/)
- **MongoDB** covers BSON, data modeling, indexes, aggregation, atomic updates, replication, and sharding. [MongoDB interview collection](https://github.com/sandeepinigithub/mongodb-interview-questions) · [MongoDB interview questions and answers](https://github.com/azadrajsingh/mongodb-interview-questions-answers) · [MongoDB 8.0 manual](https://www.mongodb.com/docs/v8.0/)
- **MySQL** covers query patterns, indexing, InnoDB transactions, and replication. [DevWizardHQ’s MySQL interview collection](https://github.com/DevWizardHQ/software-engineering-interview-preparation/blob/main/databases/mysql-interview-questions.md) · [Ekta Dubey’s MySQL interview prep](https://github.com/ektadubey3/backend-system-design/blob/main/databases/sql/mysql.md) · [MySQL 8.4 reference manual](https://dev.mysql.com/doc/refman/8.4/en/)
- **PostgreSQL** adds questions on SQL, data modeling, concurrency, indexing, and operations. [DevWizardHQ’s PostgreSQL interview collection](https://github.com/DevWizardHQ/software-engineering-interview-preparation/blob/main/databases/postgresql-interview-questions.md) · [SQL and PostgreSQL interview prep](https://github.com/apoorv2009/interview-vault/blob/main/SQL%26Postgres/comprehensive_interview_prep.md) · [PostgreSQL 16 manual](https://www.postgresql.org/docs/16/)

## Curriculum verification

The frontend audit reviewed all 30 React, 30 JavaScript, and 30 TypeScript questions. It checked React behavior against the applicable release and browser probes, JavaScript against the language and host standards, and TypeScript against the handbook and compiler output. The version-sensitive topics include Strict Mode placement, iterator cleanup, and const type-parameter inference. [React Strict Mode](https://react.dev/reference/react/StrictMode) · [ECMAScript iterator closing](https://tc39.es/ecma262/#sec-iteratorclose) · [TypeScript 5.0 const type parameters](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters)

Run `npm run test:frontend` to compile the question bank’s TypeScript snippets with strict checks and execute their output and the JavaScript snippets in Node.js.

The 30 Node.js questions target Node 22.12+ on the 22.x line and Node 24, and the 30 Express questions target Express 5. Run `npm run test:backend` to execute the published snippets, including Express HTTP checks on loopback. The test command uses the Express version pinned in the lockfile. [Node 22 API](https://nodejs.org/docs/latest-v22.x/api/) · [Node 24 API](https://nodejs.org/docs/latest-v24.x/api/) · [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5/)

The database additions contain 30 questions per engine and target MongoDB 8.0, MySQL 8.4, and PostgreSQL 16. Run `npm run test:database` with Docker to check the published examples in disposable containers with no host ports. The command verifies the SQL result rows and `mongosh` assertions.

The Java track targets **Java 21**. The virtual-thread notes distinguish JDK 21–23 from JDK 24. On Java 21, `ScopedValue` and `StructuredTaskScope` require preview flags. Record patterns, pattern matching for switch, and virtual threads are permanent features. [Java 21 language changes](https://docs.oracle.com/en/java/javase/21/language/java-language-changes-summary.html) · [Java 21 virtual threads](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html) · [Java 24 virtual threads](https://docs.oracle.com/en/java/javase/24/core/virtual-threads.html) · [Scoped values](https://docs.oracle.com/en/java/javase/21/core/scoped-values.html) · [Structured concurrency](https://docs.oracle.com/en/java/javase/21/core/structured-concurrency.html)

Using JDK 21, run `npm run test:java` to compile the Java-track examples and drill solutions from the curriculum. The check exercises guarded and exhaustive switches, null selectors, and concurrent token refresh. The browser's drill grader checks code patterns. Compile and run your own answers when validating Java behavior.

- For Java interview answers, use the language and JVM specifications for guarantees. Use the JDK API documentation for library behavior and the HotSpot guide for collector implementation details. [JLS memory model](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.5) · [JVM run-time data areas](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.5) · [Java 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/) · [G1 tuning guide](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-first-g1-garbage-collector1.html)
- The PostgreSQL curriculum targets version 16. Eight SQL examples and drill solutions were executed against test tables. Two-session checks also confirmed the read behavior demonstrated by the isolation simulator. [Transaction isolation](https://www.postgresql.org/docs/16/transaction-iso.html) · [Index-only scans](https://www.postgresql.org/docs/16/indexes-index-only-scans.html) · [Heap-only tuples](https://www.postgresql.org/docs/16/storage-hot.html)
- The Spring and Kotlin material includes excerpts that depend on the application, framework configuration, and library versions. Check those dependencies before treating an excerpt as a runnable example. [Spring proxying](https://docs.spring.io/spring-framework/reference/6.2/core/aop/proxying.html) · [Spring transaction propagation](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html) · [Jakarta Persistence entity requirements](https://jakarta.ee/specifications/persistence/3.1/jakarta-persistence-spec-3.1) · [Kotlin supervisor scope](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/supervisor-scope.html) · [Kotlin 2.3.20 JPA changes](https://kotlinlang.org/docs/whatsnew2320.html#improved-jpa-support-in-the-kotlin-plugin-jpa-plugin)
