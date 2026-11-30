# StackAtlas

StackAtlas is a Java interview prep dashboard with study guides, runtime simulations, code drills, and a searchable question bank.

## Run locally

Use **Node.js 24 LTS**. Node.js 22.12 or newer in the 22.x line also works. If you use nvm, run `nvm install` and `nvm use` from this directory.

```sh
npm install
npm run dev
```

Use `npm run build` and `npm run preview` to preview the production build. Use `npm ci` to install the exact versions in the committed lockfile. The app runs locally without API keys.

## Add questions

Select **Import questions** to download the JSON template, upload a file or paste JSON, and preview the batch. Fix any validation errors before importing. Imports and study progress are saved in the browser on the current site. Select **Download imported questions** to back up your imported records as JSON or move them to another browser.

For questions that should ship with the app, use the `InterviewQuestion` type in `src/types/curriculum.ts`. The Java and Spring batches in `src/data/interview/` show how to keep each track in its own source file. When several contributors or agents author batches in parallel, give each a separate file and ID prefix, then register the exports in `BUILT_IN_QUESTIONS` in `src/App.tsx`.

```sh
npm run lint
npm test
```
