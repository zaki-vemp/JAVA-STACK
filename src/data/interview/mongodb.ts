// Interview topic research
// https://github.com/sandeepinigithub/mongodb-interview-questions
// https://github.com/azadrajsingh/mongodb-interview-questions-answers
// MongoDB 8.0 technical references
// https://www.mongodb.com/docs/v8.0/data-modeling/best-practices/
// https://www.mongodb.com/docs/v8.0/data-modeling/design-antipatterns/unbounded-arrays/
// https://www.mongodb.com/docs/v8.0/core/schema-validation/
// https://www.mongodb.com/docs/v8.0/reference/mongodb-extended-json/
// https://www.mongodb.com/docs/v8.0/tutorial/query-for-null-fields/
// https://www.mongodb.com/docs/v8.0/reference/operator/query/elemmatch/
// https://www.mongodb.com/docs/v8.0/tutorial/project-fields-from-query-results/
// https://www.mongodb.com/docs/v8.0/core/write-operations-atomicity/
// https://www.mongodb.com/docs/v8.0/reference/method/db.collection.updateone/
// https://www.mongodb.com/docs/v8.0/reference/method/db.collection.bulkwrite/
// https://www.mongodb.com/docs/v8.0/tutorial/equality-sort-range-guideline/
// https://www.mongodb.com/docs/v8.0/core/query-optimization/
// https://www.mongodb.com/docs/v8.0/core/indexes/index-types/index-multikey/
// https://www.mongodb.com/docs/v8.0/core/index-partial/
// https://www.mongodb.com/docs/v8.0/core/index-ttl/
// https://www.mongodb.com/docs/v8.0/reference/explain-results/
// https://www.mongodb.com/docs/v8.0/reference/method/cursor.skip/
// https://www.mongodb.com/docs/v8.0/core/index-unique/#sharded-clusters-and-unique-indexes
// https://www.mongodb.com/docs/v8.0/core/aggregation-pipeline-optimization/
// https://www.mongodb.com/docs/v8.0/reference/operator/aggregation/lookup/
// https://www.mongodb.com/docs/v8.0/reference/operator/aggregation/unwind/
// https://www.mongodb.com/docs/v8.0/core/aggregation-pipeline-limits/
// https://www.mongodb.com/docs/v8.0/core/transactions-in-applications/
// https://www.mongodb.com/docs/v8.0/core/read-preference/
// https://www.mongodb.com/docs/v8.0/reference/write-concern/
// https://www.mongodb.com/docs/v8.0/reference/replica-configuration/#mongodb-rsconf-rsconf.writeConcernMajorityJournalDefault
// https://www.mongodb.com/docs/v8.0/release-notes/8.0/#majority-write-concern
// https://www.mongodb.com/docs/v8.0/core/causal-consistency-read-write-concerns/
// https://www.mongodb.com/docs/v8.0/core/replica-set-elections/
// https://www.mongodb.com/docs/v8.0/core/sharded-cluster-query-router/
// https://www.mongodb.com/docs/v8.0/core/sharding-choose-a-shard-key/
// https://www.mongodb.com/docs/v8.0/changestreams/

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
    id: 'mongodb-library-' + slug,
    track: TechTrack.MongoDB,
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

export const MONGODB_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('embed-order-snapshot', Mid, 'Data Modeling',
    'An invoice must retain the address used at purchase even after the customer changes their profile. Would you embed the address or keep a reference?',
    'Modeling around access patterns and independent data lifecycles.',
    'Embedding the purchase address stores a historical snapshot with the invoice and lets one document read retrieve both. A reference represents a relationship to another document, which can have its own lifecycle and change independently.',
    'Embed the small purchase-address snapshot and retain a customer reference for the live profile. Decide which fields must remain historical before choosing what to duplicate.',
    'What would change if the invoice always had to display the latest verified address?'),
  question('bounded-document-arrays', Senior, 'Data Modeling',
    'A product stores every customer review in one array and now has millions of reviews. How would you keep the product page fast?',
    'Document size limits and alternatives to unbounded arrays.',
    'An unbounded array can make the document expensive to read or update and can eventually exceed the 16 MiB BSON document limit. A separate collection lets each review be queried and indexed independently.',
    'Store full reviews in a separate collection indexed by product and sort key. Embed only a bounded subset such as the latest three if the product page needs it, and define how the subset stays current.',
    'Why can adding a multikey index make an unbounded array more expensive to maintain?'),
  question('validator-rollout', Senior, 'Data Modeling',
    'A collection contains old documents with inconsistent status types. How would you add database-side validation without assuming old rows are already clean?',
    'Validation rules and migration of existing documents.',
    'MongoDB permits documents in one collection to differ until a validator restricts them. A collection validator such as $jsonSchema can require fields or BSON types. Validation affects applicable inserts and updates and does not rewrite existing documents.',
    'Measure the existing violations, repair or migrate data, then enforce the desired rules. Use validationAction warn as a temporary monitoring step if writes need to continue during migration.',
    'How does validationLevel moderate differ from strict for updates to documents that already fail the validator?'),
  question('bson-export-roundtrip', Mid, 'Data Modeling',
    'A JSON export and import changes some IDs and numeric types. Which format should you use when exact MongoDB types must survive?',
    'BSON types and Extended JSON representation.',
    'MongoDB stores BSON types such as ObjectId, Decimal128, dates and 64-bit integers that plain JSON cannot represent directly. Canonical Extended JSON uses explicit type wrappers to preserve BSON type information. Relaxed Extended JSON favors readability and can lose type distinctions.',
    'Use tools or a driver that understand Canonical Extended JSON when exact type round trips matter. Verify the resulting BSON types after import.',
    'How would you test that a large integer survived export without losing precision?'),
  question('null-vs-missing', Mid, 'Query Semantics',
    'A report treats an explicitly cleared nickname differently from an account that never had one. Why does a filter for null return both?',
    'Null equality and missing-field checks.',
    'For a scalar field, a query of the form { nickname: null } matches both explicit BSON null and a missing field. { nickname: { $type: 10 } } matches BSON null values, and { nickname: { $exists: false } } selects documents where the field is absent.',
    'Decide whether missing and cleared are distinct states in the data model. Use the corresponding query predicate and include both forms in tests.',
    'Does $exists: true also match an explicitly null field?',
    {
      label: 'Run in mongosh with a scratch database',
      language: 'javascript',
      code: `const profiles = db.getCollection("atlas_null_" + ObjectId().toHexString());
try {
  profiles.insertMany([
    { _id: 1, nickname: null },
    { _id: 2 },
    { _id: 3, nickname: "Rina" }
  ]);
  const ids = (filter) => [...profiles.find(filter, { _id: 1 })
    .sort({ _id: 1 }).toArray()].map(doc => doc._id);

  assert.deepStrictEqual(ids({ nickname: null }), [1, 2]);
  assert.deepStrictEqual(ids({ nickname: { $type: 10 } }), [1]);
  assert.deepStrictEqual(ids({ nickname: { $exists: false } }), [2]);
} finally {
  profiles.drop();
}`,
    }),
  question('same-array-element', Mid, 'Query Semantics',
    'A stock filter returns a product that has red stock in size S and blue stock in size L, despite asking for a red size L variant. What should change?',
    'Dotted predicates across arrays and same-element matching.',
    'Two separate dotted conditions on fields inside an array can match different elements of that array. A query using $elemMatch on the array requires at least one element to satisfy all the criteria together.',
    'Apply $elemMatch around the color and size requirements and test a document where each value appears only in a different element.',
    'How does the query use of $elemMatch differ from the projection operator of the same name?',
    {
      label: 'Require both conditions on one array element',
      language: 'javascript',
      code: `const stock = db.getCollection("atlas_stock_" + ObjectId().toHexString());
try {
  stock.insertMany([
    { _id: 1, variants: [{ color: "red", size: "S" }, { color: "blue", size: "L" }] },
    { _id: 2, variants: [{ color: "red", size: "L" }] }
  ]);

  assert.strictEqual(stock.countDocuments({ "variants.color": "red", "variants.size": "L" }), 2);
  const sameVariant = { variants: { $elemMatch: { color: "red", size: "L" } } };
  assert.strictEqual(stock.findOne(sameVariant)._id, 2);
  assert.strictEqual(stock.countDocuments(sameVariant), 1);
} finally {
  stock.drop();
}`,
    }),
  question('projection-inclusion-exclusion', Mid, 'Query Semantics',
    'A list endpoint needs only a public display name and should omit the MongoDB identifier. How would you write the projection?',
    'Inclusion mode and the _id exception.',
    'An inclusion projection returns the requested fields and includes _id by default. MongoDB generally disallows mixing inclusions and exclusions in a standard find projection, except that _id can be explicitly excluded from an inclusion projection.',
    'Use { displayName: 1, _id: 0 } for that response and apply an explicit allowlist at the API boundary. Verify that future schema fields do not appear accidentally.',
    'What index properties would let a projection avoid fetching documents from the collection?'),
  question('atomic-stock-decrement', Senior, 'Writes & Atomicity',
    'Two customers try to buy the last unit at the same time. How would you enforce the stock check and decrement together?',
    'Single-document atomicity and conditional update filters.',
    'A single-document update is atomic. When concurrent updates run, MongoDB checks that the filter still matches before applying each write. A filter requiring sufficient stock and an update using $inc can enforce the rule without a separate read.',
    'Include the product ID and required stock in one update filter, then inspect matchedCount. Treat zero matches as a failed condition and handle a missing product separately only when the API needs that distinction.',
    'Why can a separate read followed by an unconditional $set lose a concurrent update?',
    {
      label: 'Only one conditional decrement can claim the last unit',
      language: 'javascript',
      code: `const items = db.getCollection("atlas_items_" + ObjectId().toHexString());
try {
  items.insertOne({ _id: "sku-7", stock: 1 });
  const buy = () => items.updateOne(
    { _id: "sku-7", stock: { $gte: 1 } },
    { $inc: { stock: -1 } }
  );

  assert.strictEqual(buy().matchedCount, 1);
  assert.strictEqual(buy().matchedCount, 0);
  assert.strictEqual(items.findOne({ _id: "sku-7" }).stock, 0);
} finally {
  items.drop();
}`,
    }),
  question('update-many-atomicity', Senior, 'Writes & Atomicity',
    'A bulk pricing command modifies hundreds of records. Can a reader assume the entire update becomes visible as one atomic change?',
    'Atomicity scope of multi-document writes.',
    'updateMany can affect multiple documents, but each matched document is updated atomically on its own. The command is not atomic across the set, and work from other operations may interleave. Multi-document transactions are available on replica sets and sharded clusters.',
    'Decide whether the operation requires atomicity across documents. If it can make progress in batches, make retries idempotent and track completion. For an invariant that spans documents, consider a transaction or remodel around a single-document boundary.',
    'What is the cost of using a transaction where individual document updates would have been sufficient?'),
  question('upsert-unique-natural-key', Senior, 'Writes & Atomicity',
    'Two requests concurrently upsert the first document for the same external account. How would you guarantee only one account document exists?',
    'Upserts, unique indexes, and contention outcomes.',
    'With upsert enabled, a matching document is updated and an insert is attempted when no match is found. Concurrent operations can create duplicate documents without a unique index on the logical key. The index enforces the invariant, and a racing operation can update the winner or receive a duplicate-key error, depending on the filter and update.',
    'Add a unique index on the logical key and use equality on that key in the upsert filter. Handle the documented duplicate-key race according to the application’s idempotency and retry contract.',
    'How would the index change if the external account ID is unique only within one tenant?'),
  question('bulk-write-error-order', Mid, 'Writes & Atomicity',
    'An import batch contains a duplicate-key write halfway through. Which option controls whether operations later in the batch still have a chance to run?',
    'Collection bulkWrite ordering and partial success.',
    'A collection bulkWrite defaults to ordered execution and stops on a write error. Unordered execution can continue through other operations after a write error, and operation order is not guaranteed. Earlier successful writes are not undone by a later failure.',
    'Use unordered execution for independent import records when partial success is acceptable. Inspect the reported error indices and results, then retry only according to a duplicate-safe plan.',
    'Why would unordered bulk writes be a poor fit when one operation depends on an earlier operation in the same batch?'),
  question('compound-index-esr', Senior, 'Indexes',
    'A query filters by tenant and a price range, then sorts newest first. How would you choose the order of fields in a compound index?',
    'Equality, sort and range trade-offs in compound indexes.',
    'Equality keys form a useful leading prefix. Putting the sort key before the range key can avoid a blocking sort for a compatible query. Putting a very selective range first can reduce scanned keys at the cost of a sort. The best choice depends on the data and query workload.',
    'Compare { tenantId: 1, createdAt: -1, price: 1 } with { tenantId: 1, price: 1, createdAt: -1 } using representative data and explain execution statistics. Measure both scanned keys and sort cost.',
    'Which queries can efficiently reuse the leftmost prefix of those indexes?'),
  question('index-covered-query', Senior, 'Indexes',
    'A find query has an index on its filter and requested field but still reads documents. Why might excluding _id matter?',
    'Index coverage and interpreting execution statistics.',
    'A covered query can match and return its results using index keys without fetching documents. If the automatic _id projection requires a field absent from the index, the query cannot be covered by that index. A suitable covered plan reports zero documents examined.',
    'Keep the projection small and exclude _id when the API does not need it. Check explain executionStats on a query that actually returns results to distinguish a covered query from an empty one.',
    'Which internally needed field can affect coverage on a sharded collection?',
    {
      label: 'Check document fetches with and without _id',
      language: 'javascript',
      code: `const contacts = db.getCollection("atlas_cover_" + ObjectId().toHexString());
try {
  contacts.insertMany([{ team: "red", name: "Ari" }, { team: "blue", name: "Lee" }]);
  const index = { team: 1, name: 1 };
  contacts.createIndex(index);
  const stats = (projection) => contacts.find({ team: "red" }, projection)
    .hint(index).explain("executionStats").executionStats;

  const covered = stats({ name: 1, _id: 0 });
  assert.strictEqual(covered.nReturned, 1);
  assert.strictEqual(covered.totalDocsExamined, 0);
  assert.strictEqual(stats({ name: 1 }).totalDocsExamined, 1);
} finally {
  contacts.drop();
}`,
    }),
  question('compound-multikey-arrays', Senior, 'Indexes',
    'A compound index build fails on a collection where some documents contain both tags and reviewers as arrays. Why?',
    'Automatic multikey indexing and independent array paths.',
    'MongoDB automatically makes an index multikey when it indexes array values. A compound multikey index cannot index two independent array fields from the same document. The restriction also applies to later writes after the index is created.',
    'Choose the array field that supports the access path, use separate indexes where appropriate, or remodel the relationship. Verify how many index entries typical documents create.',
    'What happens to a later insert that introduces both indexed fields as arrays?'),
  question('partial-unique-state', Senior, 'Indexes',
    'A booking system allows archived records to reuse a reference number but requires active bookings to have unique references. What index fits?',
    'Partial indexes, uniqueness scope, and query implication.',
    'A partial index stores documents that satisfy its partialFilterExpression. A unique constraint on that index applies only to indexed documents. For query planning, MongoDB cannot use a partial index if that would leave out documents the query is supposed to return.',
    'Create a unique index on the reference with a partial filter for active status. Include that status in active lookups and test both archived duplicates and activating a conflicting record.',
    'Why might a reference-only lookup not use the partial index?'),
  question('ttl-not-deadline', Mid, 'Indexes',
    'A session still exists in MongoDB a moment after its expiresAt time. Why is it unsafe to authorize access based on the document’s existence?',
    'TTL indexes and delayed background deletion.',
    'A TTL index on a supported date field enables asynchronous cleanup. With expireAfterSeconds set to zero on expiresAt, the stored date is the eligibility time for deletion. Background cleanup can happen later.',
    'Check expiresAt in the authorization decision and let TTL reclaim storage. Use a BSON Date and test both an expired record that still exists and one already deleted.',
    'What happens to ordinary documents missing the indexed date field?'),
  question('explain-scan-vs-return', Senior, 'Performance',
    'An endpoint returns 20 documents, but explain shows thousands of documents examined. Which parts of the plan help you narrow down why?',
    'ExecutionStats counters, residual filtering, and plan inspection.',
    'The executionStats mode executes the winning read plan to report counters such as nReturned, totalKeysExamined, and totalDocsExamined. A large scan compared with results can indicate a broad index range or filtering after fetch. The winning plan shows where scans, fetches, and sorts occur.',
    'Reproduce the query and value distribution, then compare scan counts and index bounds before and after a candidate change. Treat elapsed time from a single explain run as one observation.',
    'Does explain use an existing plan cache entry or populate the plan cache?'),
  question('range-pagination-tie-breaker', Senior, 'Performance',
    'A timeline gets slower at deep page offsets and sometimes repeats records when multiple items share a timestamp. How would you redesign pagination?',
    'Offset scanning and deterministic range pagination.',
    'skip has to advance past preceding results, so large offsets can be expensive. Range pagination resumes after the final sort tuple from the prior page. Use a tie-breaker that is unique across the result set. An unsharded collection enforces unique _id values, but a sharded collection enforces _id uniqueness only per shard when _id is not the shard key.',
    'Index the filter and sort fields together. For a descending sort on createdAt and _id, select createdAt values less than the cursor timestamp, or the same timestamp with _id less than the cursor ID. Keep cursor values in their original BSON types.',
    'How do concurrent inserts, deletes, or sort-key changes affect pages read across separate requests?'),
  question('aggregation-match-placement', Senior, 'Aggregation',
    'A pipeline transforms every row and only later restricts the result to one customer. What should you check before moving the filter?',
    'Aggregation stage semantics and index-friendly filtering.',
    'An early $match on existing fields reduces downstream work and can use an index when it is effectively the first stage. The optimizer can move filters ahead of projections when they do not depend on computed values. A predicate on a computed field must remain after that value is available.',
    'Separate predicates on stored and computed fields, and confirm the resulting pipeline and index access with explain. Compare outputs before and after a rewrite.',
    'When can a $sort followed by a $limit be optimized to keep only the top results in memory?'),
  question('lookup-zero-matches', Mid, 'Aggregation',
    'A shipment export must retain orders even when no carrier record exists. What does $lookup return for an unmatched order?',
    'Left outer joins and array-shaped aggregation results.',
    '$lookup performs a left outer join and adds an array of matching foreign documents to each input document. A source document with no match remains in the pipeline with an empty array. An ensuing default $unwind can drop that document.',
    'Index the foreign field for an equality join and decide whether the exported result should contain an empty array or a flattened row. Preserve empty arrays explicitly if flattening must keep the source row.',
    'How can multiple carrier matches change the number of output rows after unwinding?',
    {
      label: 'Keep an order with no matching shipment',
      language: 'javascript',
      code: `const suffix = ObjectId().toHexString();
const orders = db.getCollection("atlas_orders_" + suffix);
const shipments = db.getCollection("atlas_shipments_" + suffix);
try {
  orders.insertMany([{ _id: 1 }, { _id: 2 }]);
  shipments.insertOne({ _id: "box-1", orderId: 1 });
  shipments.createIndex({ orderId: 1 });

  const rows = orders.aggregate([
    { $lookup: {
      from: shipments.getName(), localField: "_id",
      foreignField: "orderId", as: "shipments"
    } },
    { $sort: { _id: 1 } }
  ]).toArray();

  assert.strictEqual(rows.length, 2);
  assert.strictEqual(rows[0].shipments[0]._id, "box-1");
  assert.deepStrictEqual([...rows[1].shipments], []);
} finally {
  orders.drop();
  shipments.drop();
}`,
    }),
  question('unwind-before-count', Mid, 'Aggregation',
    'After unwinding invoice lines, an aggregation counts more invoices and loses invoices with no lines. What is being counted?',
    'How $unwind changes cardinality.',
    '$unwind produces one output document per array element. By default, documents with a missing, null, or empty field are omitted. preserveNullAndEmptyArrays retains those source documents, although invoices with multiple lines still produce multiple outputs.',
    'Count invoices before unwinding or group the expanded documents back by invoice ID before counting. Test missing, empty, and multi-line arrays.',
    'How does $unwind treat a present scalar field that is not null?'),
  question('aggregation-memory-spill', Senior, 'Aggregation',
    'A high-cardinality report suddenly writes temporary data to disk during a group and sort. What limit or configuration is involved?',
    'Aggregation stage memory and spill behavior.',
    'Certain aggregation stages such as $group and a sort without index support may need to hold substantial state. MongoDB’s aggregation memory rules use a 100 MB threshold for applicable stages. For stages that can spill, allowDiskUseByDefault and the per-command allowDiskUse setting affect whether exceeding it spills or errors.',
    'Reduce input and grouping cardinality where the result permits it, consider an index-backed sort, and monitor spill. Disk use can allow a report to complete while increasing latency and storage I/O.',
    'Why does enabling disk spill not allow an individual result BSON document to exceed 16 MiB?'),
  question('transaction-retry-scope', Staff, 'Transactions',
    'A checkout transaction can fail transiently before commit, or the client can lose the reply from commit. Should both failures rerun the business logic?',
    'Distinguishing transaction retries from commit retries.',
    'A TransientTransactionError can call for retrying the whole transaction. An UnknownTransactionCommitResult means the outcome is uncertain and the commit can be retried. Supported driver callback helpers manage the corresponding retry paths, so the callback may run more than once.',
    'Use the driver’s transaction helper or implement its documented retry behavior. Keep the callback suitable for replay and coordinate external side effects separately with an idempotency key or a transactional outbox.',
    'Why would charging a payment provider inside a retried transaction callback be unsafe?'),
  question('read-preference-secondary-lag', Mid, 'Replication',
    'A successful profile update is followed by an old value on a dashboard that reads from secondaries. Which setting explains the routing?',
    'Read preference versus replication progress.',
    'Read preference controls where the driver can route reads. A secondary can lag behind the primary, so a secondary read can return older data. Read preference by itself does not establish read-your-writes behavior.',
    'Use a read path with the required visibility for confirmation flows. Keep secondary reads for workloads that can tolerate stale data, and monitor replication lag.',
    'How does secondaryPreferred differ from secondary when no eligible secondary is available?'),
  question('majority-write-ack', Staff, 'Replication',
    'After a majority-acknowledged write on MongoDB 8.0, can the application assume a direct read from any secondary immediately sees it?',
    'Write acknowledgement, oplog durability, and secondary application.',
    'With default replica-set journaling, MongoDB 8.0 waits for enough data-bearing voting members to persist the oplog entry and meet the calculated majority. Secondaries can apply the entry later, so a direct read may still be stale. With writeConcernMajorityJournalDefault set to false and no explicit j: true, acknowledgement does not wait for the journal to flush.',
    'Define the read guarantee the endpoint needs. For dependent reads from eligible members, use the driver’s causally consistent session with majority read and write concerns and observe the driver’s session rules.',
    'What risk is introduced by setting writeConcernMajorityJournalDefault to false?'),
  question('causal-session-contract', Staff, 'Replication',
    'A workflow writes a status and later reads through a different replica-set member. How can it preserve causal ordering within one logical workflow?',
    'Causal sessions and majority read and write concerns.',
    'A causally consistent client session can carry operation ordering across members. In that session, majority read and write concerns provide read-your-writes, monotonic reads, monotonic writes, and writes-follow-reads. Durability also depends on the replica set journaling configuration.',
    'Reuse the same explicit session for dependent operations, pass it to each driver call and serialize operations on the session as required by the driver. Budget for a dependent read to wait for a selected member to catch up.',
    'Why can a majority read performed in an unrelated session fail to provide read-your-writes for this workflow?'),
  question('replica-set-election-window', Senior, 'Replication',
    'A primary restarts during a maintenance window and writes fail briefly even though secondary servers are healthy. What does an election require?',
    'Replica-set voting and service behavior during failover.',
    'A replica set needs a voting majority for a member to become primary. During an election with no writable primary, the set cannot process writes. Eligible secondary reads may still be available under a compatible read preference.',
    'Use a replica-set connection configuration, monitor topology changes, and test failover with a bounded retry policy. Make request retries safe for operations whose previous outcome may be uncertain.',
    'Why can a surviving secondary fail to become primary during a network partition?'),
  question('targeted-shard-query', Senior, 'Sharding',
    'A query for a single tenant contacts every shard after the tenant condition is removed. What information was the router using?',
    'Targeted routing and compound shard-key prefixes.',
    'mongos can use predicates on the shard key or a usable prefix of a compound shard key to identify a shard or subset of shards. If it cannot determine which shards contain matching rows, it broadcasts the query and merges the results.',
    'Keep useful shard-key filters on hot query paths where correct. Inspect explain output through mongos to see which shards participated and measure fanout as the cluster expands.',
    'Why can a targeted query on only a shard-key prefix still contact more than one shard?'),
  question('shard-key-hotspot', Staff, 'Sharding',
    'A write-heavy event collection has uneven shard load even though every event has a distinct timestamp. What properties of the shard key would you reconsider?',
    'Shard-key frequency, monotonicity, and targeting trade-offs.',
    'A monotonically increasing range shard key can funnel new inserts into the chunk at the end of the range. A hashed key may spread inserts more evenly, but a range predicate on the original field generally cannot target the corresponding hash range. A key also needs to fit frequently used query filters.',
    'Compare representative read and write shapes and analyze cardinality, frequency, monotonicity, and targeted-query behavior before changing distribution. Test keys using the production workload shape.',
    'Why can hashing a field with very few distinct values still yield poor distribution?'),
  question('change-stream-resume-state', Senior, 'Change Streams',
    'A processor restarts after applying a change stream event but before recording its checkpoint. How should it recover?',
    'Resume tokens, retention, and replay-safe consumers.',
    'Replica sets and sharded clusters can expose change streams. A resume token records a stream position and can reopen a compatible stream when the needed oplog history still exists. Application work completed before the last saved token may be processed again after a restart.',
    'Store opaque resume tokens only after durable processing and make the operation replay-safe. Plan how to rebuild derived state when the stream can no longer resume from the saved position.',
    'How does startAfter differ from resumeAfter after an invalidate event?'),
];
