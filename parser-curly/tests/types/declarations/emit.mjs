// Compiles this program as an app that depends on this package alone, as
// under pnpm: the app's `node_modules` holds a link to this package and
// nothing else, so a declaration that names a type through the format's own
// package, or through the core, fails to emit (TS2742, TS2883 from
// TypeScript 6).
import { execFileSync } from 'node:child_process';
import { copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const app = mkdtempSync(join(tmpdir(), 'parser-curly-declarations-'));
const link = join(app, 'node_modules', '@sveltekit-i18n', 'parser-curly');

try {
  mkdirSync(join(app, 'node_modules', '@sveltekit-i18n'), { recursive: true });
  symlinkSync(root, link, 'junction');
  // An app's own module format, so nothing above the temporary directory
  // decides it.
  writeFileSync(join(app, 'package.json'), '{ "type": "module" }\n');
  copyFileSync(join(here, 'index.ts'), join(app, 'index.ts'));
  copyFileSync(join(here, 'tsconfig.json'), join(app, 'tsconfig.json'));

  execFileSync(process.execPath, [join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', app], { encoding: 'utf8' });

  const emitted = readFileSync(join(app, 'out', 'index.d.ts'), 'utf8');
  const named = new Set([...emitted.matchAll(/import\("([^"]+)"/g)].map(([, specifier]) => specifier));
  const failures = [
    !emitted.includes('import("@sveltekit-i18n/parser-curly").FormatParser.PayloadDefault') && 'the payload default is not named through @sveltekit-i18n/parser-curly',
    /(?<!Format)Parser\.PayloadDefault/.test(emitted) && 'the payload default is named as a type of this package, not as the format\'s',
    ...[...named].filter((specifier) => specifier !== '@sveltekit-i18n/parser-curly').map((specifier) => `a type is named through ${specifier}`),
  ].filter(Boolean);

  if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error.stdout || error.message);
  process.exitCode = 1;
} finally {
  // The link goes first, so removing the app never reaches this package.
  if (lstatSync(link, { throwIfNoEntry: false })) unlinkSync(link);
  rmSync(app, { recursive: true, force: true });
}
