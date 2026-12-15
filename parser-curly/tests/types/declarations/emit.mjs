// Compiles two programs as apps laid out as pnpm lays them out, so a
// declaration that names a type through a package the app does not depend on
// fails to emit (TS2742, TS2883 from TypeScript 6) or names that package:
// `index.ts`, in an app whose `node_modules` holds a link to this package and
// nothing else, and `wrapper/index.ts`, in an app that depends only on
// `wrap`, a package re-exporting this package's types, whose own
// `node_modules` holds the link.
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');

const emit = (program, dependency) => {
  const app = mkdtempSync(join(tmpdir(), 'parser-curly-declarations-'));
  const holder = dependency === 'wrap' ? join(app, 'node_modules', 'wrap') : app;
  const link = join(holder, 'node_modules', '@sveltekit-i18n', 'parser-curly');

  try {
    if (dependency === 'wrap') cpSync(join(program, 'wrap'), holder, { recursive: true });
    mkdirSync(dirname(link), { recursive: true });
    symlinkSync(root, link, 'junction');
    // An app's own module format, so nothing above the temporary directory
    // decides it.
    writeFileSync(join(app, 'package.json'), '{ "type": "module" }\n');
    copyFileSync(join(program, 'index.ts'), join(app, 'index.ts'));
    copyFileSync(join(program, 'tsconfig.json'), join(app, 'tsconfig.json'));

    execFileSync(process.execPath, [join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', app], { encoding: 'utf8' });

    const emitted = readFileSync(join(app, 'out', 'index.d.ts'), 'utf8');
    const named = new Set([...emitted.matchAll(/import\("([^"]+)"/g)].map(([, specifier]) => specifier));

    return [
      !emitted.includes('PayloadDefault') && 'the payload default is not named',
      ...[...named].filter((specifier) => specifier !== dependency).map((specifier) => `a type is named through ${specifier}`),
    ].filter(Boolean);
  } catch (error) {
    return [error.stdout || error.message];
  } finally {
    // The link goes first, so removing the app never reaches this package.
    if (lstatSync(link, { throwIfNoEntry: false })) unlinkSync(link);
    rmSync(app, { recursive: true, force: true });
  }
};

const failures = [
  ...emit(here, '@sveltekit-i18n/parser-curly'),
  ...emit(join(here, 'wrapper'), 'wrap').map((failure) => `through a re-exporting package: ${failure}`),
];

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
}
