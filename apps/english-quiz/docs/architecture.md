# English quiz: architecture

How the remote is organised internally. For how it is built, served and loaded
by the host, see [`docs/micro-frontends.md`](../../../docs/micro-frontends.md).

## Hub and modes

The remote opens on a **hub** that lists every practice **mode** as a card,
grouped by category. Each card shows the mode's levels, rough duration and
last score (kept in localStorage on this device).
Opening a mode shows it full width under an `All exercises / <mode>`
breadcrumb.

The host owns the URL (see "Routing" in `docs/micro-frontends.md`): the
remote renders the `mode` prop (undefined = hub) and asks for another one
with a `mode-changed` event. It never switches mode by itself.

| Mode | Folder | What it does |
| --- | --- | --- |
| Level quiz | `modes/level-quiz/` | Original multiple-choice quiz (A2/B1/B2). Reports results to the host. |
| Sentence builder | `modes/sentence-builder/` | Pick a grammar topic, translate Ukrainian sentences by assembling English words from tiles. |

### Adding a mode

1. Add its id to `ENGLISH_QUIZ_MODES` in `packages/micro-frontends` (this is
   also its URL value, so the host accepts it with no other change).
2. Create `src/modes/<id>/` with its root component, and an `index.ts` that
   exports a `PracticeModeDefinition` (title, description, category, levels,
   minutes, `lazyModeComponent(() => import('./<id>.vue'), <Id>Skeleton)`,
   optional `props`).
3. Register it in `DEFINITIONS` in `src/catalog/practice-catalog.ts`. The
   map is typed against the contract, so forgetting this step fails the
   typecheck.
4. Register its CSS in `src/styles.ts`. Use a new category only by adding it
   to `PRACTICE_CATEGORIES` (`src/shared/practice/practice-categories.ts`).

A mode's `index.ts` exports only its definition. The component behind it is
lazy, so each mode is its own chunk, downloaded the first time it is opened.
Modes never import from each other or from the catalog; shared code goes to
`src/shared/`.

## Folder layout

```
src/
├── mount.ts              Public MF surface (the only thing the host loads)
├── styles.ts             Collects every stylesheet into the shadow root
├── app/                  Shell: hub ↔ mode screen, turns clicks into mode-changed
│   └── components/       mode-screen (breadcrumb + lazy mode), mode-breadcrumb
├── hub/                  Hub screen: category sections, mode cards
│   └── model/            Pure formatting of a card's details (+ tests)
├── catalog/              Contract mode id → definition; grouping by category (+ tests)
├── progress/             Last score per mode (pure model, storage adapter,
│                         composable; + tests)
├── shared/               Used by several modes; depends on nothing above it
│   ├── composables/      use-async-data (loading/error/stale-response guard)
│   ├── lib/              random, format-level-range
│   ├── practice/         PracticeModeDefinition, categories, lazyModeComponent
│   ├── styles/base.css   Tokens + primitives (.btn, .card, .stack…)
│   └── ui/               quiz-icon, skeleton-block, skeleton-status (+ skeleton.css)
└── modes/
    ├── level-quiz/
    └── sentence-builder/
        ├── index.ts              Mode definition (the only public surface)
        ├── sentence-builder.vue  Screen switch: topic list ↔ practice
        ├── data/                 Topic source over the host's apiFetch, word pool
        ├── model/                Pure TS: types, state machines, tile logic (+ tests)
        ├── composables/          Vue state wrapping the model
        └── components/           Rendering only, grouped by screen (+ one CSS file each)
```

Imports between the top-level folders only point down:
`app → hub → catalog → modes → shared`, and `progress` is used by `app` and
`hub` and depends only on the contract.

### Layers inside a mode

Imports only point **down**:

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#14161c",
    "lineColor": "#9aa5b1",
    "edgeLabelBackground": "#1c1f26",
    "textColor": "#e2e8f0",
    "fontSize": "14px"
  },
  "flowchart": { "curve": "basis", "nodeSpacing": 40, "rankSpacing": 55 }
} }%%
flowchart LR
    components("components/<br/><i>props down, events up</i>")
    composables("composables/<br/><i>reactive state + actions</i>")
    model("model/<br/><i>pure TS rules, unit-tested</i>")
    data("data/<br/><i>TopicSource over apiFetch</i>")

    components --> composables
    composables --> model
    composables --> data
    data -->|"types"| model

    classDef person fill:#1a365d,stroke:#63b3ed,color:#ffffff,stroke-width:1px
    classDef localComp fill:#2b6cb0,stroke:#90cdf4,color:#ffffff,stroke-width:1px
    classDef coolComp fill:#276749,stroke:#68d391,color:#ffffff,stroke-width:1px
    classDef store fill:#553c9a,stroke:#b794f4,color:#ffffff,stroke-width:1px
    classDef secret fill:#9c4221,stroke:#f6ad55,color:#ffffff,stroke-width:1px
    classDef external fill:#4a5568,stroke:#a0aec0,color:#ffffff,stroke-width:1px

    class components,composables localComp
    class model store
    class data coolComp
```

- **model/** — plain functions over immutable state, no Vue. Every rule of
  the exercise (what a wrong pick does, how tiles are chosen, scoring) lives
  here and is unit-tested with `bun:test`.
- **composables/** — hold reactive state (`shallowRef` of a model state),
  expose read-only `computed` values and named actions. One per stateful
  responsibility: `use-topic-catalog`, `use-topic`, `use-round`,
  `use-topic-practice`, `use-sentence-attempt`.
- **components/** — props down, events up. Each owns at most one composable;
  the rest only render what they receive.
- **data/** — `TopicSource` is async and maps one method to one endpoint of
  the API's `english-quiz` feature: `listTopics` (`GET /topics`), `getTopic`
  (`GET /topics/:id`, the rule without sentences) and `getRound`
  (`GET /topics/:id/round?size=10`, picked by the server so the bank never
  reaches the browser). `useTopicSource()` builds it on the host's `apiFetch`
  prop, which `mount.ts` provides (`shared/api/api-fetch.ts`); responses are
  parsed with the `@my-time/contracts/english-quiz` schemas. Standalone dev
  (`main.ts`) passes a tiny fake API from `src/dev/`.

### Sentence content

- Content lives in the API, not here: one file per topic in
  `apps/api/src/features/english-quiz/content/topics/<level>/<topic-id>.ts`,
  written with `defineTopic`. The level's `index.ts` sets the display order.
  On every start the API validates the files and syncs them into Postgres
  (`content/sync-content.ts`): the files in git are the source of truth.
- A topic holds a **bank** of sentences (aim for 100+); each attempt gets a
  **round** of `ROUND_SIZE` (10) picked by the API's `pickRound`: random, taking
  affirmative / question / negative in turn so a round is never one kind.
- Every sentence has a permanent `id` (`<topic-id>-<n>`; never renumber or
  reuse one — progress history will be keyed by it) and a `form`.
- Other correct translations go in `accept` as patterns: `{a|b}` is a
  choice and an empty option makes words optional, e.g.
  `accept: ["I {really|} like {films|movies}."]`. The canonical `answer` is
  always accepted and is what the rule examples show. Keep patterns small (at
  most `MAX_VARIANTS` expansions) and add only translations a teacher would
  accept: anything accepted is taught as correct English.
- **No accepted answer may be the start of another** ("I know" and "I know
  it"): there is no "check" button, a sentence is done as soon as it equals an
  accepted answer, so the longer one could never be built. The content test
  enforces this with `findPrefixConflict`, and the API refuses to seed it.
- The answer rules are shared with the API, in
  `packages/contracts/src/features/english-quiz/answers/`.
- Contractions are accepted automatically (`answers/contractions.ts`), so
  content writes them and never lists them in `accept`. The rules only ever
  accept correct English, so they accept less when in doubt:
  - negatives swap both ways (`don't` ↔ `do not`, `can't` ↔ `cannot`), but
    never in questions ("Why don't you…?" ≠ "Why do not you…?") or across
    punctuation;
  - pronoun forms are only expanded (`I'm` → `I am`): contracting them is
    wrong at a clause end ("Yes, I am.", "who you are and…") and for a
    main-verb have ("I have a car");
  - swaps chain ("They're not" → "They are not" → "They aren't"), breadth
    first, capped at `MAX_CONTRACTION_VARIANTS` dropping the most rewritten;
  - ambiguous `'s` (is/has) and `'d` (had/would) are left to `accept`.
- A one-line `rule` becomes a "usage" section illustrated by the first three
  sentences; write full sections for anything bigger.
- `content/validate-content.ts` in the API checks the content (unique ids,
  known forms, accept patterns, prefix conflicts, traps that belong to the
  answer and differ from it); `__tests__/content.test.ts` runs it.

## Sentence builder flow

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "background": "#14161c",
    "lineColor": "#9aa5b1",
    "edgeLabelBackground": "#1c1f26",
    "textColor": "#e2e8f0",
    "fontSize": "14px"
  },
  "flowchart": { "curve": "basis", "nodeSpacing": 40, "rankSpacing": 55 }
} }%%
flowchart TB
    list("TopicList")
    practice("PracticeScreen<br/><i>loads the topic + a round</i>")
    topic("TopicPractice<br/><i>sentence index, progress dots, rule toggle</i>")
    exercise("SentenceExercise<br/><i>one sentence; keyed → fresh state per sentence</i>")
    building("building<br/><i>AnswerLine + WordTileGrid</i>")
    wrong("wrong<br/><i>WrongAnswer: wrong words struck + fix above, Try again</i>")
    correct("correct<br/><i>CorrectAnswer: Next</i>")
    complete("TopicComplete<br/><i>score, Practice again = new round / Back to topics</i>")
    rule("RulePage<br/><i>sidebar sections + examples</i>")

    list -->|"select"| practice
    practice --> topic
    topic --> exercise
    topic --> complete
    topic --> rule
    exercise --> building
    exercise --> wrong
    exercise --> correct

    classDef person fill:#1a365d,stroke:#63b3ed,color:#ffffff,stroke-width:1px
    classDef localComp fill:#2b6cb0,stroke:#90cdf4,color:#ffffff,stroke-width:1px
    classDef coolComp fill:#276749,stroke:#68d391,color:#ffffff,stroke-width:1px
    classDef store fill:#553c9a,stroke:#b794f4,color:#ffffff,stroke-width:1px
    classDef secret fill:#9c4221,stroke:#f6ad55,color:#ffffff,stroke-width:1px
    classDef external fill:#4a5568,stroke:#a0aec0,color:#ffffff,stroke-width:1px

    class list,practice,topic localComp
    class exercise,complete,rule coolComp
    class building,wrong,correct store
```

- Picks are not checked one by one: the learner fills every slot (undo is
  available while building) and the sentence is checked, position by
  position, when the last word is placed. A wrong sentence shows every picked
  word, striking the wrong ones with the right word above; **Try again**
  restarts the same sentence. One wrong sentence counts as one mistake, and a
  sentence counts toward the score only if solved without mistakes.
- The rule page is shown with `v-if` while the exercise is hidden with
  `v-show`, so the picked words survive opening the rule.
- Punctuation is never a tile and never checked: `parseAnswer` splits
  "Yes, I do." into the words `Yes` `I` `do`, each with the punctuation
  printed `before`/`after` it. Apostrophes and hyphens stay inside words
  (`doesn't`, `twenty-one`), and known abbreviations keep their dots (`Mr.`).
- With alternatives, the learner follows whichever accepted answer matches
  their picks so far (`closestAnswer`): the sentence is correct as soon as it
  equals any accepted answer, and a mistake is shown against the closest one.
  Every word that continues a matching answer (`nextWords`) is always among
  the tiles, so each alternative can actually be built.
- Tiles per step: the expected word + hand-picked `traps` for that word +
  other words of the sentence + the shared `WORD_POOL`, deduplicated
  case-insensitively, shuffled. The first step capitalises every tile.

## Skeletons

Every screen that loads something has its own skeleton component next to
it, shaped like the real screen (`level-quiz-skeleton`, `topic-list-skeleton`,
`practice-skeleton`). Build them from `SkeletonBlock` inside one
`SkeletonStatus`, and reuse layout constants (`QUIZ_LEVELS`,
`TILES_PER_STEP`, `TOPIC_LEVELS`) instead of guessing counts. A mode's
skeleton is also shown while its lazy code downloads. The host shows its own
`HubSkeleton` while the remote itself loads.

## Test ids

Every `data-testid` the remote renders comes from
`ENGLISH_QUIZ_REMOTE_TEST_IDS` in `packages/micro-frontends`. The host's
Playwright tests (`apps/web/e2e/dashboard/english-quiz/`) find elements
only by these ids, never by role, text or CSS. When a test needs a new
element, add its id to the contract and render it here.

## Content

See "Sentence content" above and `content-brief.md` for how topics are
written and checked.

## Not built yet

Premium/locked topics, saving progress inside a mode (only the last level
quiz score is kept, on this device), reporting
sentence-builder results to the host (would be an additive contract event;
the hub would then show its last score too), search/filter on the hub
(worth adding past ~12 modes),
audio, and more than two sentences per topic.
