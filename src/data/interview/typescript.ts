// Topic research: Gajendrasinh/typescript-interview-handbook and ivankupach/fullstack-interview-questions.
// https://github.com/Gajendrasinh/typescript-interview-handbook/blob/main/docs/interview/03-typescript.md
// https://github.com/ivankupach/fullstack-interview-questions/blob/main/typescript/README.md
// Technical references: TypeScript Handbook, TSConfig reference, and versioned release notes.
// https://www.typescriptlang.org/docs/handbook/2/narrowing.html
// https://www.typescriptlang.org/docs/handbook/2/types-from-types.html
// https://www.typescriptlang.org/docs/handbook/modules/theory.html
// https://www.typescriptlang.org/tsconfig/
// https://www.typescriptlang.org/tsconfig/verbatimModuleSyntax.html
// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-4.html
// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html
// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html
// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html
// https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html

import { DifficultyLevel, TechTrack, type InterviewQuestion } from '../../types/curriculum';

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
  codeSnippet?: InterviewQuestion['codeSnippet'],
): InterviewQuestion {
  return {
    id: 'typescript-library-' + slug,
    track: TechTrack.TypeScript,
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

export const TYPESCRIPT_INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  question('unknown-at-boundary', Mid, 'Type System',
    'A third-party SDK returns any. How would you stop that type from spreading through an application?',
    'Choosing a safe static type at an untrusted boundary.',
    'Both any and unknown can hold a value of any type. An any value largely bypasses checking when used or assigned. An unknown value must be narrowed or explicitly asserted before it can be used as a more specific type.',
    'Assign the SDK result to unknown at the boundary. Validate it against the expected schema and return the verified type or a validation error. Keep the SDK-specific code in a small adapter.',
    'Why would replacing unknown with a type assertion undo the benefit?'),
  question('assertion-at-runtime', Mid, 'Type System',
    'An API response is assigned with as Customer. Why can it still crash when a required field is missing?',
    'Compile-time assertions versus runtime checks.',
    'A type assertion tells the checker how to treat a value. It adds no runtime check and emits no conversion. JSON parsing checks JSON syntax. It does not establish whether the parsed value satisfies Customer.',
    'Read the parsed value into unknown, then check its shape before application code uses it. Add a test where a syntactically valid payload is missing a required field.',
    'What evidence would make an assertion reasonable in a different case?'),
  question('object-literal-freshness', Mid, 'Type System',
    'Why can an inline options literal fail for an extra property while a variable containing the same fields passes?',
    'Structural assignability and excess-property checks.',
    'TypeScript generally compares object types by their members. It also checks fresh object literals for excess properties in contexts such as a typed assignment or function call. Assigning through an inferred variable can avoid that extra check while structural compatibility still applies.',
    'Validate configuration where you construct it, using an annotation or satisfies on the literal. If unexpected keys must also be rejected at runtime, enforce that policy in the parser.',
    'How would a string index signature change which extra keys are accepted?'),
  question('augmentable-contract', Mid, 'Type System',
    'A plugin system wants consumers to add fields to its public registry type. When would you expose an interface for that registry?',
    'Declaration merging and the shape of an extension point.',
    'Compatible interface declarations with the same name and scope can merge. A package can permit consumers to augment an exported interface through module augmentation. A type alias cannot be reopened in that way, and it can directly describe a union or conditional type.',
    'Expose an interface when augmentation is intentional. Document the module specifier to augment and test it from a consuming project. Use a type alias for a closed union of protocol messages.',
    'Why would augmenting a registry interface still require separate runtime registration?'),
  question('optional-payload', Senior, 'Type System',
    'A patch API distinguishes an omitted nickname from a nickname explicitly cleared by the client. How can the type preserve that distinction?',
    'Optional properties, exactOptionalPropertyTypes, and serialization.',
    'With exactOptionalPropertyTypes enabled, nickname?: string permits omission or a string and rejects writing undefined unless it is explicitly included. The flag requires strictNullChecks and must be enabled separately from strict. Reading the property can still yield undefined because it may be absent.',
    'Use nickname?: string | null if your protocol defines omitted as unchanged and null as clear. JSON.stringify omits object fields set to undefined but includes fields set to null. Test the serialized request for both cases.',
    'How would Object.hasOwn help when you receive an ordinary JavaScript object before serialization?'),
  question('index-signature-lookup', Mid, 'Type System',
    'A dictionary lookup is typed as a string, yet crashes on toLowerCase for a missing key. Which compiler setting would reveal the risk?',
    'Index signatures and possibly absent values.',
    'With strictNullChecks and noUncheckedIndexedAccess enabled, reading an undeclared key through an index signature can yield undefined in the type. Many array reads likewise include undefined. These flags change type checking and do not add a runtime bounds check.',
    'Check for absence or supply a fallback before using a dictionary entry. Use a tuple or a finite Record key union when your data guarantees particular keys.',
    'Why does a Record<string, string> annotation alone fail to guarantee that every string key has a value at runtime?'),
  question('request-state-union', Mid, 'Narrowing',
    'How would you type request state so only the success case guarantees a readable payload?',
    'Modeling valid states with a discriminated union.',
    'Give each variant a shared property such as status with a distinct literal value. The checker can narrow the union after a comparison on status, and each variant can require only the fields appropriate to that state.',
    'Put the loading, success, and failure cases in one state value. Switch on status and read payload only in the success branch. Validate any external data before turning it into this internal state.',
    'What invalid combination could still be represented if status, payload, and error were three independent fields?'),
  question('exhaustive-switch', Mid, 'Narrowing',
    'How can adding a new notification variant make the compiler flag a renderer that has not handled it yet?',
    'Exhaustiveness checks with never.',
    'After all members of a discriminated union have been handled, the remaining value narrows to never. Passing that value to a function accepting never makes an unhandled variant a type error when the union expands.',
    'Keep a never check in a fallback path and make that path report unexpected runtime values. Test the input parser separately if new variants can arrive from outside the current build.',
    'Why does a default branch that returns an empty string fail to detect newly added variants?',
    {
      label: 'Exhaustive delivery result',
      language: 'typescript',
      code: `type Delivery = { kind: "sent"; id: string } | { kind: "failed"; reason: string };

function unreachable(value: never): never {
  throw new Error("Unexpected delivery result: " + JSON.stringify(value));
}

function summarize(delivery: Delivery): string {
  switch (delivery.kind) {
    case "sent": return delivery.id;
    case "failed": return delivery.reason;
    default: return unreachable(delivery);
  }
}`,
    }),
  question('truthiness-zero', Mid, 'Narrowing',
    'A report filters optional counts with if (count). Which valid result can vanish, and what check keeps it?',
    'Choosing a narrow runtime test that matches the domain.',
    'Truthiness rejects all falsy values, including 0. If the only invalid value is undefined, count !== undefined preserves 0. A nullish check can handle both null and undefined when both represent absence.',
    'Name the exceptional values explicitly, particularly for quantities, empty user input, and feature-flag booleans. Include the domain’s valid falsy values in tests.',
    'What happens if a value is NaN and the check excludes only undefined?'),
  question('filter-predicate-inference', Senior, 'Narrowing',
    'Why can filtering by value !== undefined narrow an array in newer TypeScript without a manually written type predicate?',
    'Inferred type predicates and their limits.',
    'TypeScript 5.5 can infer a type predicate for a function with one return statement, no implicit returns, no explicit return type, and no parameter mutation when the returned boolean expression refines the parameter in both outcomes. For number | undefined, a truthiness check can also reject zero, so it does not justify an inferred predicate claiming that all excluded values are undefined.',
    'Use value => value !== undefined when absence is the only case you want to remove. Use an explicit predicate for older compilers if needed, and test it because TypeScript does not prove that an explicitly written predicate is correct.',
    'Why does annotating the filter callback return type as boolean prevent predicate inference?'),
  question('catch-as-unknown', Mid, 'Narrowing',
    'A catch block reads error.message. What must it establish first when useUnknownInCatchVariables is enabled?',
    'Safe handling of arbitrary thrown values.',
    'JavaScript can throw values other than Error objects. With useUnknownInCatchVariables, an unannotated catch variable has type unknown, which prevents reading its properties without a narrowing check.',
    'Use an Error check for ordinary in-process exceptions and handle strings or foreign error shapes explicitly when your boundary has such a contract. Preserve the original error when reporting failures.',
    'What might happen to an instanceof Error check when the error originated in another JavaScript realm?'),
  question('callback-last-assignment', Senior, 'Narrowing',
    'A let variable narrows before a callback is created. Why might TypeScript retain that narrowing in one callback and lose it in another?',
    'Control-flow analysis across closure creation and mutations.',
    'TypeScript 5.4 can retain narrowing for a parameter or let variable used in a non-hoisted function when the checker can identify a final assignment before that function is created. An assignment inside a nested function prevents this analysis.',
    'Capture the already-validated value in a const and use that value in callbacks. If the callback must observe later changes, narrow inside it instead.',
    'Why is narrowing a mutable property of an object a different situation from capturing a const value?'),
  question('keyed-accessor', Mid, 'Generics',
    'How can a helper accept a property key and return the exact type of the chosen property?',
    'Relating input and output types with keyof and indexed access.',
    'A type parameter K extends keyof T restricts the key to the keys known on T. The indexed access type T[K] describes the value at that key. The same K appears in both positions and connects the types.',
    'Use the relationship when the caller needs the precision to continue working with the returned value. Keep runtime absence handling for dictionaries and optional properties.',
    'What is the return type if the key argument is a union of two valid keys?',
    {
      label: 'Generic property reader',
      language: 'typescript',
      code: `function read<T, K extends keyof T>(record: T, key: K): T[K] {
  return record[key];
}

const score = read({ player: "Ira", points: 18 }, "points"); // number
// read({ player: "Ira", points: 18 }, "rank"); // Compile-time error`,
    }),
  question('generic-mapping', Mid, 'Generics',
    'Why does a mapping utility need separate type parameters for the element it receives and the value its callback returns?',
    'Preserving relationships across a generic higher-order function.',
    'Separate parameters such as Input and Output allow the callback to transform values across different types. The input collection supplies candidates for Input, and the callback return supplies candidates for Output. The declared return type Output[] preserves that relationship.',
    'Use readonly Input[] if the helper will not change the input. Verify callers that map to a different type and callers that pass a readonly tuple.',
    'What would go wrong if the transform parameter instead forced both input and output to have the same type?'),
  question('default-no-infer', Senior, 'Generics',
    'A picker infers its permitted values from an options array, but an invalid default value expands the inferred union. How can the default be checked without influencing inference?',
    'Controlling inference sites with NoInfer.',
    'NoInfer<T>, added in TypeScript 5.4, makes the annotated position unavailable as a source of inference candidates for T. The argument still has to be compatible with the type inferred from other positions.',
    'Infer the value union from the option list and type the default parameter as NoInfer<T>. This catches a mistyped default when the input preserves literal options. It cannot recover literals already widened to string.',
    'What would change if the API accepted a previously widened string[] as its options?',
    {
      label: 'Default value constrained by available options',
      language: 'typescript',
      code: `function choose<T extends string>(options: readonly [T, ...T[]], preferred: NoInfer<T>): T {
  return options.includes(preferred) ? preferred : options[0];
}

choose(["compact", "wide"], "compact");
// choose(["compact", "wide"], "full"); // Compile-time error`,
    }),
  question('const-generic-tuples', Senior, 'Generics',
    'A route-builder API needs literal paths without requiring every caller to write as const. What can the API do?',
    'Literal-preserving inference with const type parameters.',
    'A const type parameter, introduced in TypeScript 5.0, requests const-like inference for eligible inline literals. For an inline array such as ["home", "topics"], a readonly array constraint can infer a readonly literal tuple. A mutable array constraint widened this example in TypeScript 5.0 but can infer a mutable literal tuple in newer releases.',
    'Declare a const type parameter constrained by readonly string[] when the function only reads the paths. Ask callers to preserve literal types earlier if their array was already assigned to a widened variable.',
    'How does as const at the data source differ from a const type parameter at the call site?'),
  question('satisfies-configuration', Senior, 'Generics',
    'How can a feature registry be checked against a shared contract while retaining specific information for each entry?',
    'Compatibility checking without replacing the expression type.',
    'The satisfies operator checks compatibility while keeping the expression’s inferred type rather than assigning it the target type. The target can still supply contextual typing. The operator performs no runtime validation.',
    'Use satisfies with a finite Record type for a registry you author locally. Read each entry with its inferred members. Still validate any registry loaded from external data.',
    'How do an annotation, as const, and satisfies serve different roles here?'),
  question('overload-implementation', Senior, 'Generics',
    'Why does a call fail when it passes a union argument to two overloads, even though the implementation accepts both members?',
    'Public overload resolution versus the implementation signature.',
    'Callers must match a declared overload signature. The implementation signature must be compatible with the overloads, but it is not independently callable. A union argument can fail both overloads unless an overload accepts that union.',
    'Use one union-parameter signature when the return type is the same across cases. When an input-output relationship matters, keep meaningful overloads and explicitly expose a union case if it is supported.',
    'Why does a wider implementation signature still help when implementing a narrow public API?'),
  question('distribute-conditionals', Senior, 'Type Transformations',
    'Why can a conditional type select members of a union individually when you expected it to test the union as a whole?',
    'Distributive conditionals and tuple wrapping.',
    'A conditional whose checked side is a bare type parameter distributes over the members of a union argument. Wrapping the checked type and its comparison target in single-element tuples prevents that distribution and checks their compatibility as a whole.',
    'Choose distribution for selecting or mapping members. Use a non-distributive conditional when every member must satisfy the same contract. Test the behavior with a mixed union.',
    'How do the two forms behave differently when T is never?',
    {
      label: 'Filter members or check the whole union',
      language: 'typescript',
      code: `type KeepStrings<T> = T extends string ? T : never;
type AllStrings<T> = [T] extends [string] ? true : false;

type Kept = KeepStrings<"ready" | 42>; // "ready"
type EntirelyStrings = AllStrings<"ready" | 42>; // false`,
    }),
  question('infer-result-shape', Senior, 'Type Transformations',
    'How can a conditional type extract the payload from a generic response without requiring the caller to pass the payload type separately?',
    'Capturing types from structural patterns with infer.',
    'In a conditional type, infer can bind the type found at a matching position. For T extends { payload: infer P } ? P : never, matching objects contribute their payload type. Nonmatching members become never.',
    'Derive a payload type where the response shape already has one source of truth. Pick a deliberate fallback for nonmatches, especially when real schemas permit optional payloads.',
    'What would make an optional payload property fail a conditional that expects a required payload?'),
  question('remap-event-keys', Staff, 'Type Transformations',
    'How would you derive an event handler table from a union of event objects so each callback sees the payload for its own event?',
    'Mapped types with key remapping and discriminated unions.',
    'A mapped type can iterate over the event union and use an as clause to remap each member to its discriminant. The original union member can then become the corresponding callback parameter type.',
    'Generate the public registration table from the event union so adding a required event updates the type in one place. Keep parsing and dispatch at the runtime boundary and test that dispatch delivers the correct event to each handler.',
    'What would you change if multiple event variants share a discriminant?',
    {
      label: 'Derive a handler table',
      language: 'typescript',
      code: `type AuditEvent =
  | { kind: "published"; articleId: string }
  | { kind: "archived"; year: number };

type AuditHandlers = {
  [Event in AuditEvent as Event["kind"]]: (event: Event) => string;
};

const handlers: AuditHandlers = {
  published: event => event.articleId,
  archived: event => String(event.year),
};`,
    }),
  question('shallow-partial', Senior, 'Type Transformations',
    'Why does Partial<Account> still require all the fields of a nested address when an address is supplied?',
    'Utility type depth and explicit update semantics.',
    'Partial<T> makes T’s properties optional one level deep. It leaves each property value type unchanged. If address originally requires city and postalCode, providing address still requires both.',
    'Design patch types around the server’s actual behavior. Use a separate address patch when the server merges address fields. Keep the full address type when an update replaces the whole object.',
    'Why is a recursive DeepPartial especially risky for array fields in a patch request?'),
  question('awaited-vs-returntype', Senior, 'Type Transformations',
    'How do you derive the type delivered after awaiting an async function without duplicating its declared return type?',
    'Composing ReturnType and Awaited.',
    'An async function returns a Promise. ReturnType<typeof load> gives the function’s static return type. Awaited<ReturnType<typeof load>> describes the type of its awaited result by recursively unwrapping Promise-like values.',
    'Use the derived type when another abstraction consumes the same function and should stay in sync. Declare a separate public type when you need a deliberately stable contract.',
    'What does Awaited do to a union containing one Promise branch and one plain value?'),
  question('callback-variance', Staff, 'Type Transformations',
    'Why is a callback that handles only card payments unsafe where the caller may pass any payment?',
    'Parameter variance and strictFunctionTypes.',
    'The caller is free to supply any payment in the documented parameter type. A function value that accepts only one subtype cannot safely honor that contract. Under strictFunctionTypes, function-type parameter assignment is checked contravariantly. Method and constructor declarations are exceptions to this stricter check.',
    'Expose a function-typed callback property where you want the stricter check. If a handler is subtype-specific, narrow the value before invoking it or represent the relationship using an event key map.',
    'Why is returning a more specific payment usually safe under a contract that returns a general payment?'),
  question('readonly-aliases', Senior, 'Type Transformations',
    'A caller receives Readonly<Settings>, then sees a nested field change. Why did the annotation not prevent that?',
    'Readonly views, shallow mapping, and runtime aliasing.',
    'Readonly<T> prevents reassignment of the properties it marks readonly through that typed reference. It does not recursively make nested objects readonly or freeze a value at runtime. Another mutable alias can still change the same underlying object.',
    'Use nested readonly types if the checker should reject nested writes through that view. To isolate the value across an ownership boundary, copy or freeze the relevant structure and check whether that operation needs to be deep.',
    'What does Object.freeze guarantee by default about nested objects?'),
  question('resolution-paths', Senior, 'Build and Modules',
    'An import alias passes tsc, but starting the emitted JavaScript fails to find the module. What did the paths setting actually do?',
    'Separating compiler lookup from runtime resolution.',
    'paths maps import specifiers for the checker’s module resolution. It does not rewrite the specifier in emitted JavaScript. The runtime or bundler needs a compatible mapping, or the import needs a specifier it already understands.',
    'Check the emitted import and compare the application’s bundler, test runner, and production runtime. For a published library, verify the packaged entry points from a clean consumer project.',
    'Why might an alias that works against local source fail after publishing declaration files?'),
  question('verbatim-type-imports', Mid, 'Build and Modules',
    'What changes when you write import type instead of a plain import in a build that uses verbatimModuleSyntax?',
    'Explicit type imports and preservation of value syntax.',
    'A top-level import type declaration is erased. With verbatimModuleSyntax, value imports stay and inline type specifiers are erased. An import written as import { type Entry } can therefore leave import {} in the emitted JavaScript, which still evaluates the module.',
    'Mark imports used only for types explicitly. If you rely on initialization in a module, use an intentional side-effect import and test the built output.',
    'Why does importing a class used with instanceof require a runtime value?'),
  question('match-module-host', Staff, 'Build and Modules',
    'Why can a project type-check with moduleResolution set to bundler and then fail when its JavaScript is run directly in Node ESM?',
    'Matching compiler resolution to the host that actually executes the code.',
    'TypeScript models import resolution according to the selected mode. Bundler resolution can accept extensionless relative ESM imports that a bundler resolves. Native Node ESM normally requires file extensions for relative imports. Other differences can include package export conditions.',
    'Use settings that match the real execution environment. For directly executed Node code, test startup using the emitted files and the package format you intend to deploy. For bundled code, test the actual bundler output.',
    'How can an exports map provide different entry points to an importer and a CommonJS require call?'),
  question('gradual-js-migration', Senior, 'Build and Modules',
    'How can a team start type-checking a JavaScript codebase without renaming every file at once?',
    'Incremental adoption through allowJs, checkJs, and JSDoc.',
    'allowJs lets JavaScript files be part of a TypeScript project. checkJs reports type errors in the included JavaScript files. A per-file // @ts-check directive can enable checking for selected files, and JSDoc can add type information without changing the JavaScript runtime.',
    'Start with a stable module boundary, add JSDoc where inference is insufficient, and run tsc --noEmit in CI. Expand coverage based on useful errors rather than renaming files as a proxy for safety.',
    'When would you use a local @ts-expect-error while migrating an intentional incompatibility?'),
  question('declaration-runtime-contract', Staff, 'Build and Modules',
    'A library ships declarations that promise an exported function, but the built package has no such export. How do you catch the mismatch?',
    'Distinguishing the static public contract from the package runtime surface.',
    'Declaration files describe types and exports for the checker, but they do not create JavaScript bindings. A hand-written declaration can promise functionality that the runtime package or a selected exports condition does not provide.',
    'Test the packed package from a separate consumer. Run a compile check for typed imports and a runtime smoke test for actual exported values in the module formats you support.',
    'How could a declaration mismatch appear only on the CommonJS path of a package with both ESM and CommonJS exports?'),
];
