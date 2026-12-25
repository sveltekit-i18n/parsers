import parser, { extractParamsFactory, extractSelectorsFactory } from '@sveltekit-i18n/parser-curly';
import type { Parser } from '@sveltekit-i18n/parser-curly';

declare const options: Parser.Options;

parser(options);
extractParamsFactory(options);
extractSelectorsFactory(options);

declare const custom: Parser.Options<'shout', { shout?: { mark?: string } }>;

parser(custom);
extractParamsFactory(custom);
extractSelectorsFactory(custom);

declare const onReport: Parser.OnReport | undefined;

parser({ onReport });
extractParamsFactory({ onReport });
extractSelectorsFactory({ onReport });

declare const onSuspectValue: Parser.OnSuspectValue | undefined;

parser({ onReport: null, onSuspectValue });
extractParamsFactory({ onSuspectValue });
extractSelectorsFactory({ onSuspectValue });
