# AGENTS.md

Behavioral guidelines for LLM coding assistants working on the
**sveltekit-i18n parsers** monorepo. Applies to anything that drives commits,
PRs, or file edits on this repo.

**Precedence:** These repo rules override individual LLM memory or personal
preference. If your own memory conflicts with this file, follow this file.

This repo follows the same working rules as
[`base`'s AGENTS.md](https://github.com/sveltekit-i18n/base/blob/master/AGENTS.md)
(sections 1-14: think before coding, simplicity first, surgical changes,
verify and review cycle with release planning, commit on approval, fixup
hygiene, branch & push discipline, PRs, docs track code, coding conventions,
security posture, English-only artifacts, test rules, terse output, no
emojis). What follows is only what differs here.

Those rules are not in this file, and nothing loads them for you: before any
change, read base's AGENTS.md in full — `../base/AGENTS.md` when `base` is
checked out beside this repository on an up-to-date `master`, otherwise
[the raw file](https://raw.githubusercontent.com/sveltekit-i18n/base/master/AGENTS.md)
— and follow it as fully as the rules below.

---

## The repository

Official message parsers for the
[sveltekit-i18n](https://github.com/sveltekit-i18n/lib) ecosystem
(`base` / `lib` / `parsers` / `extensions`).

- **Monorepo without workspaces** — no root `package.json`; each `parser-*/`
  directory is a fully standalone npm package with its own `package.json`,
  lockfile, configs, tests, README, LICENSE, and CHANGELOG.
- The root holds only `README.md`, this file, `CLAUDE.md`, `.gitignore`,
  `BENCH.md`, `.github/workflows/`, `contract/` and `bench/`.
- **`contract/` is shared source.** It holds base's parser
  contract as a set of checks each package runs from its own
  `tests/specs/contract.spec.ts`. It resolves nothing — no types, no test
  runner, no package of its own — because each package carries its own
  `node_modules` and the root has none; a package's `tsc` pulls it in through
  that spec. ESLint does not reach it — a flat config's base path is its own
  directory, and a root config would mean a root package — so match the
  formatting conventions by hand there. Every test workflow watches
  `contract/**`.
- **`bench/` is the shared benchmark** (base's §4, step 3), run from a package
  directory as `npm run bench`, or `npm run bench -- --compare <dir>` against
  the same package checked out and installed at `<dir>`. It is plain
  JavaScript that imports nothing but Node's own modules, but for
  `compare.ts`, which reads a row against the base: a copy of base's, byte for
  byte, changed there and tested there. Node runs both as they are, from 22.18
  on, which strips the types, and nothing here type-checks or lints them —
  match the conventions by hand, as in `contract/`. `run.mjs`
  builds each tree and starts `measure.mjs` once per project and sample;
  `measure.mjs` takes the bundler from the package it runs from and the
  parser from the tree it measures. Each tree runs on its own install: most
  of what a parser costs is its dependency, so a change of the lockfile is a
  change measured, and the report names the versions on each side. A
  package's `bench/subject.mjs` holds one message per kind in its own format
  and what each must render and report as parameters and, where the package
  ships `extractSelectorsFactory`, as selections; a label that renders
  anything else fails the project before it is timed, since a parser that
  fails soft is fastest on a message it cannot read. The sizes are browser
  bundles of `dist/`, the dependencies included, and a bundle of `parser()`
  alone must come out byte for byte as it does with `src/extract.ts` emptied,
  the source modules kept as side effects since the build flattens them into
  one, which keeps `extractParamsFactory` and `extractSelectorsFactory` out
  of an app that never imports them.
  `bench-parser-<package>.yml` runs it on every pull request that changes the
  package's source, build config, manifest, lockfile or `bench/`, or the
  shared `bench/`, through the reusable `bench.yml`, and posts the table
  as a comment per package. A project of the branch that fails fails the
  job; so does the comparison — a time slower by more than 10% with its whole
  99.9% interval above zero, a row gone missing, a project of the base
  that failed, though a base over a heap bound is only reported — unless the pull request carries that package's
  `bench-accepted:<package>` label (`bench-label.yml` re-runs the job when
  the label changes). The heap project runs beside the times, under
  `--expose-gc --max-opt=0 --no-flush-bytecode`, and reads the JavaScript
  heap a parser holds as the difference between two points of one curve, so
  what is constant cancels:
  per parser built and dropped, per distinct message under and past the
  parser's cache limit (the subject's `cached`, else 10,000, and 1,000 at
  least, from which a one-off allocation stays under the bounds), and per parse of
  a message parsed before. Each of its messages is parsed the subject's
  `parses` times in a row, 1 by default, as is each message that fills a
  parser past its limit before its first parses are timed (the subject's
  `filled`, else `cached`): a parser that keeps a message only once it has
  met it again would otherwise keep none. Its messages take every label in turn, flat as a
  catalogue delivers them and of one width, since a message that gains a digit
  holds more than the one it evicts, and each point ends a whole turn of the
  labels, so a parser keeps the same labels at each; what ICU allocates for an
  `Intl` object is outside the heap. A row with a bound — every one but the message under the
  limit — fails the project once it reaches it, after the rows are written: a
  pointer kept per message, per parse or per parser reads nearly 8 B. A size
  that grew, any other time slower by 5% or more with its whole 99% interval above zero and
  heap held whose interval starts 2 B or more above zero are flagged for
  review; a row whose interval holds zero, or a time whose median moved by less
  than 3%, reads `within noise`. `publish.yml` writes the package's
  `BENCH.md` into the release commit.
- **The root `BENCH.md` compares the parsers.** `node bench/run.mjs --all`,
  from the repository root, measures every directory holding a
  `bench/subject.mjs` in one run — the same projects and rows, each package
  from its own directory, on its own install and subject, each sample starting
  a package further on — and writes a table of parser by row, never a
  verdict beyond the lowest median of each time row, in bold italics, beside
  any that reads the same, and a last row counting each parser's, of the rows
  it measured: a project of any package that fails fails the run,
  which then writes nothing. A row is the same one in two packages by its id, or by the
  name `measure.mjs` gives it across them (`across`) where the id carries a
  count that follows the package's cache limit. A label a subject lacks reads
  n/a, with the subject's `absent` as its note. Each parser measures a message
  in its own format, so the file compares a format and its implementation
  together, and its times only with each other. `bench-all.yml` runs it on
  `master` after every `publish.yml` run that succeeded there, and by hand: one
  job measures, without the app token, as it installs and runs every
  package's dependencies, and a second one, which runs nothing of them,
  commits the file to `master` with it, unless a `publish.yml` run is under
  way there: a release pushes without rebasing, and its own success starts
  the next comparison. That commit touches `BENCH.md` alone, which no
  workflow's `paths` name, so it starts no other run.

## Current state: v3 released from `master`

- **`master` is the v3 line** — v3 work lands here. `parser-curly` is a thin
  adapter over `@curly-message/parser` (the Curly Message Format's reference
  implementation; the format lives in https://curlymessage.dev)
  and runs the format's conformance set in its tests; `parser-icu` wraps
  `intl-messageformat`, and extracts through it too
  (`IntlMessageFormat.__parse`, the parser its constructor compiles with),
  never through a message parser of its own, so extraction reads the AST the
  runtime compiles however many copies of the parser an install holds;
  `parser-mf2` wraps `messageformat` (the Unicode
  MessageFormat 2 reference implementation); `parser-i18next` wraps
  `i18next`; `parser-fluent` wraps `@fluent/bundle` (Fluent's JavaScript
  runtime), formatting each message as a pattern of its own, and extracts
  through the syntax tree that runtime compiles, never through
  `@fluent/syntax`, so extraction reads what the runtime formats. All build
  with tsup and test with vitest. `tests.yml` runs each package through the
  family's matrix, base's reusable `matrix.yml`: the suite on Node 22, 24 and
  26 on Linux and on Bun and on Deno — no package reaches for a runtime API,
  and the extra legs exist to keep that true —; a smoke test on macOS and on
  Windows, on Node 24: the build and `tests/specs/index.spec.ts` (on a push to
  `master`, from `platforms-<package>.yml`, so a macOS job GitHub finds no
  runner for leaves the badge of `tests-<package>.yml` alone, and on a
  release, never on a pull request); and
  on TypeScript 5.9 and 7 beside the lockfile's 6, on Linux; 7, without a compiler
  API, only typechecks, on a build made with the lockfile's. `npm test` and that leg also compile the build's
  declarations as a consumer's program does (`npm run typecheck:shipped`:
  `tests/types/shipped/`, importing the package by its name through
  `exports`, at `skipLibCheck: false`, a program of its own outside
  `typecheck` and ESLint), since the type tests compile `src`; `parser-curly`
  compiles its declarations a second time under `exactOptionalPropertyTypes`
  (`tests/types/exact/`).
- **`1.x` is a frozen snapshot** of the published v1 line. It receives nothing
  unless a critical v1 fix is explicitly requested. `parser-curly` carries none
  of that history: it starts at 3.0.0, and `@sveltekit-i18n/parser-default` on
  `1.x` is a different package.
- **The family released aligned at 3.0.0** — the parsers alongside `base`,
  `extension-stores` and `sveltekit-i18n` — as
  [lib#214](https://github.com/sveltekit-i18n/lib/issues/214) set out. Each
  package moves on its own from there, so read a version off npm rather than
  off this file. The peer range on the core is `^3.7.0` in every parser but
  `parser-i18next`: their declarations name the types of the selector contract
  that core adds. `parser-i18next` reads nothing of it and keeps
  `^3.0.0 || ^3.1.0-next.0`, which admits the `3.1.0-next` line; a prerelease
  of another version it does not, and it is not narrowed for the bump alone.
- **A `parser-curly` release means a `sveltekit-i18n` release**, which pins
  it exactly: plan them as one release (base's §4, *Releases*), this package
  first. A parser is published after `base` and before the extensions, whose
  tests install it: once `base` is released, the parser's `devDependencies`
  and lockfile move to it before the parser's publish, even when the
  parser needs nothing that version brings. Each package's `README.md` is its npm page, so it describes the
  version being published, leaves out nothing it or the family brings, and
  each of its links resolves.
- **`publish.yml` releases one package per run**, by trusted publishing,
  which npm configures only for a package that exists: a new package's first
  version is published by hand (`npm publish --tag next` from its directory),
  its trusted publisher is then set to `publish.yml`, and every later release
  runs the workflow.
- Issues for this repo live in the `lib` tracker.

## Comments

If you need a paragraph-long comment to justify why the workaround is OK,
the code is wrong — fix the code.
