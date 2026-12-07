// Runs the benchmark of the package it is started from: `npm run bench`
// measures that package, and `npm run bench -- --compare <dir>` measures it
// against the same package checked out at `<dir>` (master, in CI), printing a
// table of both. Node runs this file as it is, so it is plain JavaScript and
// imports nothing but Node's own modules: the repository root has no install.
// From the repository root, `node bench/run.mjs --all` measures every parser
// beside the others instead and writes the root BENCH.md, a table of them.
//
//   --compare <dir>   the package root to measure against, installed
//   --samples <n>     processes per side for time and heap rows (default 11)
//   --report <file>   also writes the table, as Markdown, to <file>
//   --write           writes BENCH.md from this tree's rows
//   --all             measures every package, each from its own directory, on
//                     its own subject, and writes the root BENCH.md; takes
//                     `--samples` alone
//
// Each tree is built and measured on its own install: most of what a parser
// costs is its dependency, so a change of the lockfile is a change measured.
//
// It exits with 1 when a project of this tree failed, and with 2 when only the
// comparison failed: a row of the base is missing from this tree, or a project
// of the base failed short of its rows (a base over a heap bound is only
// reported). The `bench-accepted:<package>` label lets the second pass in CI.
// With `--all` it exits with 1, and writes nothing, when a project of any
// package failed.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { arch, constants, cpus, platform, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

/**
 * @typedef {'size' | 'time' | 'heap'} Kind
 * @typedef {{ id: string; kind: Kind; unit: string; value: number; most?: number; across?: string }} Row
 *
 * A side of the run: the base and this tree, or with `--all` a package.
 * @typedef {string} Subject
 * @typedef {'build' | 'sizes' | 'times' | 'heap'} Project
 * @typedef {{ kind: Kind; unit: string; values: number[]; most?: number; across?: string }} Measured
 */

const MEASURE = join(dirname(fileURLToPath(import.meta.url)), 'measure.mjs');
/** @type {Kind[]} */
const KINDS = ['size', 'time', 'heap'];

// A time counts as changed only beyond the spread of both sides and by more
// than this share of master's median.
const THRESHOLD = 0.05;
// Heap counts as changed beyond the spread of both sides by this many bytes,
// whatever the share: what a parser holds is the same on every run, to a
// fraction of a byte.
const HEAP_FLOOR = 2;
// The heap project reads the heap after collecting it, leaves every tier of
// V8's above its interpreter out, which would compile code between two reads,
// and keeps the bytecode V8 would drop at a collection.
/** @type {Record<Exclude<Project, 'build'>, string[]>} */
const FLAGS = { sizes: [], times: [], heap: ['--expose-gc', '--max-opt=0', '--no-flush-bytecode'] };

const { values: args } = parseArgs({
  options: {
    compare: { type: 'string' },
    samples: { type: 'string', default: '11' },
    report: { type: 'string' },
    write: { type: 'boolean', default: false },
    all: { type: 'boolean', default: false },
  },
});

const ROOT = process.cwd();
// With `--all`, every directory of the root that holds a subject.
const packages = args.all ? readdirSync(ROOT).filter((entry) => existsSync(join(ROOT, entry, 'bench/subject.mjs'))).sort() : [];

if (args.all) {
  if (args.compare || args.report || args.write) throw new Error('--all takes --samples alone: it compares the packages with each other and writes the root BENCH.md.');

  if (!packages.length) throw new Error(`${ROOT} holds no package with a bench/subject.mjs: run --all from the repository root.`);

  const bare = packages.filter((entry) => !existsSync(join(ROOT, entry, 'node_modules')));

  if (bare.length) throw new Error(`${bare.join(', ')} ${bare.length === 1 ? 'has' : 'have'} no install: run \`npm ci\` there first.`);
} else if (!existsSync(join(ROOT, 'bench/subject.mjs'))) throw new Error(`${ROOT} has no bench/subject.mjs: run the benchmark from a package directory.`);

const samples = Number(args.samples);

if (!Number.isInteger(samples) || samples < 1) throw new Error(`--samples takes a positive integer, not ${args.samples}.`);

/** @type {(dir: string) => { name: string; version: string; dependencies?: Record<string, string> }} */
const manifest = (dir) => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
/** @type {Record<Subject, string>} */
const trees = args.all ? Object.fromEntries(packages.map((entry) => [entry, join(ROOT, entry)])) : { head: ROOT };
// The package a side is measured from: its subject, and its bundler.
/** @type {(subject: Subject) => string} */
const home = (subject) => (args.all ? trees[subject] : ROOT);

// A package the base does not have yet is measured alone.
if (args.compare && existsSync(join(resolve(args.compare), 'package.json'))) {
  const master = resolve(args.compare);

  if (!existsSync(join(master, 'node_modules'))) throw new Error(`${master} has no install: run \`npm ci\` there first.`);

  trees.master = master;
}

const subjects = Object.keys(trees);
/** @type {Record<Subject, Set<Project>>} */
const failed = { master: new Set(), head: new Set(), ...Object.fromEntries(packages.map((entry) => [entry, new Set()])) };
// Under the package's install, where a run stopped short leaves nothing in
// the tree, one directory per run; the root has no install.
const CACHE = args.all ? tmpdir() : join(ROOT, 'node_modules/.cache');

mkdirSync(CACHE, { recursive: true });

const OUT = mkdtempSync(join(CACHE, 'bench-'));

process.on('exit', () => rmSync(OUT, { recursive: true, force: true }));

// A signal stops the run between two processes, so the directory goes too. A
// child the terminal stopped as well ends first, and one it did not finishes.
for (const signal of /** @type {const} */ (['SIGINT', 'SIGTERM'])) process.on(signal, () => process.exit(128 + constants.signals[signal]));

/**
 * Hands the event loop a turn, which every signal received while a child ran
 * waits for.
 *
 * @type {() => Promise<void>}
 */
const settle = () => new Promise((done) => { setImmediate(done); });

// The build each tree ships, from its own toolchain. Under `npm run`, npm is
// the one that started this; otherwise the one on the path.
for (const subject of subjects) {
  const npm = process.env.npm_execpath;
  const { status } = npm
    ? spawnSync(process.execPath, [npm, 'run', 'build'], { cwd: trees[subject], stdio: ['ignore', 'inherit', 'inherit'] })
    : spawnSync('npm', ['run', 'build'], { cwd: trees[subject], stdio: ['ignore', 'inherit', 'inherit'], shell: platform() === 'win32' });

  if (status !== 0) failed[subject].add('build');
  await settle();
}

/**
 * Runs one project against one tree in a process of its own and reads back
 * its rows.
 *
 * @type {(subject: Subject, project: Exclude<Project, 'build'>, sample: number) => Promise<Row[]>}
 */
const run = async (subject, project, sample) => {
  if (failed[subject].has('build')) return [];

  const out = join(OUT, `${subject}-${project}-${sample}.json`);
  const { status } = spawnSync(process.execPath, [...FLAGS[project], MEASURE, '--project', project, '--tree', trees[subject], '--out', out], {
    cwd: home(subject),
    stdio: ['ignore', 'inherit', 'inherit'],
    // Dates render alike on every machine, and a dependency runs as an app
    // ships it.
    env: { ...process.env, NODE_ENV: 'production', TZ: 'UTC' },
  });

  // A project that wrote its rows and failed went over a bound, which the
  // rows name: that fails this tree, and the base only reports it.
  if (status !== 0 && (subject !== 'master' || !existsSync(out))) failed[subject].add(project);
  await settle();

  return existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : [];
};

/** @type {Record<Subject, Map<string, Measured>>} */
const measured = { master: new Map(), head: new Map(), ...Object.fromEntries(packages.map((entry) => [entry, new Map()])) };

/** @type {(subject: Subject, rows: Row[]) => void} */
const add = (subject, rows) => rows.forEach(({ id, kind, unit, value, most, across }) => {
  const entry = measured[subject].get(id) ?? { kind, unit, values: [], most, across };

  entry.values.push(value);
  measured[subject].set(id, entry);
});

// Sizes are the same on every run, so one run of each side does.
for (const subject of subjects) add(subject, await run(subject, 'sizes', 0));

// Times and heap alternate between the sides, each sample in a fresh process
// and starting a side further on, so a drift of the machine lands on each.
for (let sample = 0; sample < samples; sample++) {
  const first = sample % subjects.length;
  const order = [...subjects.slice(first), ...subjects.slice(0, first)];

  for (const project of /** @type {const} */ (['times', 'heap'])) {
    for (const subject of order) add(subject, await run(subject, project, sample));
  }
}

/** @type {(values: number[]) => number} */
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;

  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/**
 * The spread of a row's samples: their range once a quarter of them, rounded
 * down, is dropped at each end. A process that shared the machine with a busy
 * neighbour lands at an end, so it cannot widen the spread and hide a change.
 *
 * @type {(values: number[]) => [number, number]}
 */
const spreadOf = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const dropped = sorted.length >> 2;

  return [sorted[dropped], sorted[sorted.length - 1 - dropped]];
};

/** @type {(value: number, unit: string) => string} */
const format = (value, unit) => {
  if (unit === 'ms' || unit === 'µs') return `${value.toLocaleString('en-US', { maximumSignificantDigits: 3 })} ${unit}`;

  // A tenth of a byte, the noise of a heap row; a value that rounds to zero
  // reads without a sign.
  if (unit.startsWith('B/')) return `${value.toLocaleString('en-US', { maximumFractionDigits: 1, signDisplay: 'negative' })} ${unit}`;

  return `${Math.round(value).toLocaleString('en-US')} ${unit}`;
};

/** @type {(entry: Measured) => string} */
const spread = ({ values, unit }) => {
  const [low, high] = spreadOf(values).map((bound) => format(bound, unit));

  return values.length < 2 ? '' : low === high ? low : `${low} to ${high}`;
};

/** @type {(text: string) => string} */
const cell = (text) => text.replaceAll('|', '\\|');
/** @type {(entry?: Measured) => string} */
const value = (entry) => (entry ? format(median(entry.values), entry.unit) : 'n/a');

/**
 * The runtime dependencies a tree measured, at the versions its install holds.
 *
 * @type {(dir: string) => string}
 */
const dependencies = (dir) => Object.keys(manifest(dir).dependencies ?? {}).map((dependency) => {
  const installed = join(dir, 'node_modules', dependency, 'package.json');

  return `${dependency} ${existsSync(installed) ? manifest(dirname(installed)).version : 'not installed'}`;
}).join(', ') || 'none';

/**
 * Where and how the figures were measured; `per` names what a count of
 * processes is of, when the run has more than one side.
 *
 * @type {(per: string) => string}
 */
const method = (per) => `Node ${process.version}, ${platform()} ${arch()}; times are medians of ${samples} process${samples === 1 ? '' : 'es'}${per}, each the median of its rounds, and heap held is the median of as many processes again, each giving one reading per row. A spread leaves out a quarter of a row's samples, rounded down, at each end. Sizes include the parser's dependencies. Heap held is the JavaScript heap: what ICU allocates for an \`Intl\` object is outside it.`;

// The title of each kind's section of a BENCH.md, and what its figures are.
/** @type {Record<Kind, [string, string]>} */
const SECTIONS = {
  size: ['Sizes', 'Bytes of a browser bundle, the dependencies included: the same on every machine.'],
  time: ['Times', 'Microseconds and milliseconds, of one machine at one time: compare them only with figures measured beside them.'],
  heap: ['Heap', 'Bytes of the JavaScript heap a parser holds, the same on every run of one Node version, to a fraction of a byte.'],
};

// The packages beside each other: the run ends here.
if (args.all) {
  const broken = subjects.flatMap((subject) => [...failed[subject]].map((project) => `the ${project} project of ${subject}`));

  if (broken.length) {
    console.error(`\nFailed: ${broken.join(', ')}. BENCH.md is left as it is.`);
    process.exit(1);
  }

  /** @type {Record<Subject, { cached?: number; absent?: string }>} */
  const subjectOf = Object.fromEntries(await Promise.all(subjects.map(async (subject) => [subject, (await import(pathToFileURL(join(trees[subject], 'bench/subject.mjs')).href)).default])));
  // A row is the same one in two packages by the name it has across them, or
  // by its id when that names nothing of the package.
  /** @type {Record<Subject, Map<string, Measured>>} */
  const across = Object.fromEntries(subjects.map((subject) => [subject, new Map([...measured[subject]].map(([id, entry]) => [entry.across ?? id, entry]))]));
  /** @type {Map<string, Kind>} */
  const kinds = new Map(subjects.flatMap((subject) => [...across[subject]].map(([row, { kind }]) => [row, kind])));

  // The median and, where the samples differ, their spread, which leaves the
  // unit to the median.
  /** @type {(entry?: Measured) => string} */
  const figure = (entry) => {
    const range = entry ? spread(entry) : '';

    return range && range !== value(entry) ? `${value(entry)} (${range.replaceAll(` ${entry?.unit}`, '')})` : value(entry);
  };

  const cells = ' A cell is the median and, in brackets, the spread; one without brackets has none to show, as the samples its spread keeps all read that figure.';
  // What a row means once it stands beside another parser's.
  /** @type {Record<Kind, string>} */
  const NOTES = {
    size: '',
    time: `${cells} The lowest median of a row is in bold italics, beside any that reads the same, and the last row counts each parser's. A message parsed for the first time also evicts one from a parser that keeps compiled messages, and the catalogue takes a parser's own labels in turn, so one with fewer labels reads fewer kinds of message.`,
    heap: `${cells} The limit of a row is the count of compiled messages a parser keeps, in the table above, and 10,000 for one that keeps none.`,
  };

  // Whether each package's cell of a row holds the lowest median, as it reads.
  /** @type {(row: string) => boolean[]} */
  const fastest = (row) => {
    const entries = subjects.map((subject) => across[subject].get(row));
    const medians = entries.map((entry) => (entry ? median(entry.values) : Infinity));
    const best = entries[medians.indexOf(Math.min(...medians))];

    return entries.map((entry) => Boolean(entry) && value(entry) === value(best));
  };

  /** @type {(kind: Kind) => string[]} */
  const section = (kind) => {
    const rows = [...kinds].filter(([, rowKind]) => rowKind === kind).map(([row]) => row);
    const lacking = subjects.filter((subject) => rows.some((row) => !across[subject].has(row)));
    const [title, blurb] = SECTIONS[kind];

    return [
      `## ${title}`,
      '',
      `${blurb}${NOTES[kind]}`,
      '',
      `| Row | ${subjects.join(' | ')} |`,
      `| --- | ${subjects.map(() => '---:').join(' | ')} |`,
      ...rows.map((row) => {
        const wins = kind === 'time' ? fastest(row) : [];

        return `| ${cell(row)} | ${subjects.map((subject, index) => (wins[index] ? `***${figure(across[subject].get(row))}***` : figure(across[subject].get(row)))).join(' | ')} |`;
      }),
      ...(kind === 'time' ? [`| fastest, of the rows measured | ${subjects.map((subject, index) => `${rows.filter((row) => fastest(row)[index]).length} of ${rows.filter((row) => across[subject].has(row)).length}`).join(' | ')} |`] : []),
      '',
      ...lacking.flatMap((subject) => [`n/a under \`${subject}\`: ${subjectOf[subject].absent ?? 'its subject has no message of that kind.'}`, '']),
    ];
  };

  const document = [
    '# Benchmark',
    '',
    'What `node bench/run.mjs --all` measured on the parsers of this repository, beside each other in one run on one machine; `bench-all.yml` writes it again after every release of one. It measures the tree as the run starts, not a release, so a package may hold changes its version has not released; each package\'s own `BENCH.md` keeps the figures of its last release.',
    '',
    'Each parser is measured on a message of the same kind written in its own format, so a figure is the cost of a format and of its implementation together, the dependency included, never of the adapter in this repository alone. Times compare only within this file: every parser ran on the same machine, its processes taking turns with the others\'.',
    '',
    method(' per parser'),
    `CPU: ${cpus()[0]?.model.trim() || 'unknown'}, ${cpus().length} logical.`,
    '',
    '| Parser | Version in the tree | Dependencies | Compiled messages kept |',
    '| --- | --- | --- | ---: |',
    ...subjects.map((subject) => `| \`${manifest(trees[subject]).name}\` | ${manifest(trees[subject]).version} | ${cell(dependencies(trees[subject]))} | ${subjectOf[subject].cached?.toLocaleString('en-US') ?? 'none'} |`),
    '',
    ...KINDS.flatMap(section),
  ].join('\n');

  console.log(`\n${document}`);
  writeFileSync(join(ROOT, 'BENCH.md'), document);
  process.exit(0);
}

const pkg = manifest(ROOT);
const name = pkg.name.split('/').pop() ?? pkg.name;
const label = `bench-accepted:${name}`;

/** @typedef {{ id: string; kind: Kind; master?: Measured; head?: Measured; flag: string; delta: string }} Line */

/** @type {(id: string) => Line} */
const compare = (id) => {
  const master = measured.master.get(id);
  const head = measured.head.get(id);
  const kind = /** @type {Measured} */ (head ?? master).kind;

  if (!head) return { id, kind, master, flag: 'missing', delta: '' };

  if (!master) return { id, kind, head, flag: args.compare ? 'new' : '', delta: '' };

  const [from, to] = [median(master.values), median(head.values)];
  const change = from === 0 ? (to === 0 ? 0 : Infinity) : (to - from) / Math.abs(from);
  // A difference no figure shows, a heap row's tenths of a byte, is none.
  const delta = format(to - from, head.unit) === format(0, head.unit) ? '0' : `${to > from ? '+' : ''}${format(to - from, head.unit)}${Number.isFinite(change) && format(from, head.unit) !== format(0, head.unit) ? ` (${to > from ? '+' : ''}${(100 * change).toFixed(1)}%)` : ''}`;

  const [[masterLow, masterHigh], [headLow, headHigh]] = [spreadOf(master.values), spreadOf(head.values)];

  if (kind === 'time') {
    const slower = headLow > masterHigh && change >= THRESHOLD;
    const faster = headHigh < masterLow && change <= -THRESHOLD;

    return { id, kind, master, head, delta, flag: slower ? 'slower, review' : faster ? 'faster' : '' };
  }

  if (kind === 'heap') {
    const grew = headLow - masterHigh >= HEAP_FLOOR;
    const shrank = masterLow - headHigh >= HEAP_FLOOR;

    return { id, kind, master, head, delta, flag: grew ? 'grew, review' : shrank ? 'shrank' : '' };
  }

  if (to > from) return { id, kind, master, head, delta, flag: 'grew, review' };

  return { id, kind, master, head, delta, flag: to < from ? 'shrank' : '' };
};

const ids = [...new Set([...measured.head.keys(), ...measured.master.keys()])];
const lines = KINDS.flatMap((kind) => ids.map(compare).filter((line) => line.kind === kind));

const missing = lines.filter(({ flag }) => flag === 'missing');
/** @type {(subject: Subject) => string[]} */
const over = (subject) => lines.flatMap(({ id, [subject]: entry }) => {
  if (entry?.most === undefined || entry.values.every((sample) => sample < /** @type {number} */ (entry.most))) return [];

  return [`${id} reads ${format(Math.max(...entry.values), entry.unit)}, at or past its bound of ${format(entry.most, entry.unit)}`];
});
const review = lines.filter(({ flag }) => flag.endsWith('review'));

const table = trees.master
  ? [
    '| Row | Kind | Master | Head | Delta | Spread (master; head) | Flag |',
    '| --- | --- | ---: | ---: | ---: | --- | --- |',
    ...lines.map((line) => `| ${cell(line.id)} | ${line.kind} | ${value(line.master)} | ${value(line.head)} | ${line.delta} | ${line.kind === 'size' ? '' : [line.master, line.head].map((entry) => (entry ? spread(entry) : 'n/a')).join('; ')} | ${line.flag} |`),
  ]
  : [
    '| Row | Kind | Value | Spread |',
    '| --- | --- | ---: | --- |',
    ...lines.map((line) => `| ${cell(line.id)} | ${line.kind} | ${value(line.head)} | ${line.head ? spread(line.head) : ''} |`),
  ];

const compared = failed.master.size + missing.length;

const verdict = [
  ...[...failed.head].map((project) => `- **Failed:** the ${project} project of this branch. The job fails.`),
  ...over('head').map((line) => `- **Over its bound:** ${line}.`),
  ...over('master').map((line) => `- **Over its bound on the base:** ${line}.`),
  ...[...failed.master].map((project) => `- **Failed on the base:** the ${project} project; a row it did not measure reads n/a.`),
  ...missing.map(({ id }) => `- **Missing on head:** ${id}.`),
  compared && !failed.head.size ? `- The job fails on the comparison unless the PR carries the \`${label}\` label.` : '',
  review.length ? `- ${review.length} row${review.length === 1 ? '' : 's'} to review: a size that grew, a time above the base's spread with its median up by ${100 * THRESHOLD}% or more, or heap held ${HEAP_FLOOR} B or more above the base's spread. None fails the job.` : '',
].filter(Boolean);

const environment = [
  method(trees.master ? ' per side' : ''),
  ...subjects.map((subject) => `${trees.master ? `${subject[0].toUpperCase()}${subject.slice(1)} runs on ` : 'Dependencies: '}${dependencies(/** @type {string} */ (trees[subject]))}.`),
].join('\n');

const report = [
  `<!-- bench:${name} -->`,
  `## Benchmark: \`${pkg.name}\``,
  '',
  trees.master ? 'This branch against its base.' : args.compare ? 'This branch; the base has no such package.' : 'This tree.',
  environment,
  '',
  ...(verdict.length ? [...verdict, ''] : trees.master ? [`No size grew, no time rose above the base's spread with its median up by ${100 * THRESHOLD}% or more, and no heap held rose ${HEAP_FLOOR} B or more above the base's spread.`, ''] : []),
  ...table,
  '',
].join('\n');

console.log(`\n${report}`);

if (args.report) writeFileSync(resolve(args.report), report);

if (args.write) {
  /** @type {(kind: Kind, title: string, blurb: string) => string[]} */
  const section = (kind, title, blurb) => {
    const rows = lines.filter((line) => line.kind === kind && line.head);

    return [
      `## ${title}`,
      '',
      blurb,
      '',
      ...(kind === 'size' ? ['| Row | Value |', '| --- | ---: |'] : ['| Row | Median | Spread |', '| --- | ---: | --- |']),
      ...rows.map((line) => `| ${cell(line.id)} | ${value(line.head)} |${kind === 'size' ? '' : ` ${spread(/** @type {Measured} */ (line.head))} |`}`),
      '',
    ];
  };

  writeFileSync(join(ROOT, 'BENCH.md'), [
    '# Benchmark',
    '',
    `What \`npm run bench\` measured on \`${pkg.name}\` ${pkg.version}, written by the release that published it. A pull request compares its branch with its base in a comment; this file keeps the figures of each release beside its code.`,
    '',
    environment,
    '',
    ...KINDS.flatMap((kind) => section(kind, ...SECTIONS[kind])),
  ].join('\n'));
}

if (failed.head.size) process.exitCode = 1;
else if (compared) process.exitCode = 2;
