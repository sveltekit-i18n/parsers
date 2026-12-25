import { extractParamsFactory, extractSelectorsFactory, type Parser } from '@sveltekit-i18n/parser-curly';

// The options `parser()` takes reach the extractor factories unchanged, including
// an explicitly undefined `onReport`, as `exactOptionalPropertyTypes` reads them.
declare const options: Parser.Options;
const extractOptions: Parser.ExtractOptions = options;

extractParamsFactory(options);
extractSelectorsFactory(options);

void extractOptions;