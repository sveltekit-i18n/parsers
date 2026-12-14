// Run after `tsc -p tests/types/declarations`: what the emitted declarations
// name has to resolve from an app that depends on this package alone, as
// under pnpm, so the payload default is named through this package.
import { readFileSync, rmSync } from 'node:fs';

const out = new URL('./out/', import.meta.url);
const emitted = readFileSync(new URL('index.d.ts', out), 'utf8');

rmSync(out, { recursive: true, force: true });

const failures = [
  !emitted.includes('import("@sveltekit-i18n/parser-curly").Parser.PayloadDefault') && 'the payload default is not named through @sveltekit-i18n/parser-curly',
  emitted.includes('import("@curly-message/parser").Parser.PayloadDefault') && 'the payload default is named through @curly-message/parser',
].filter(Boolean);

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}
