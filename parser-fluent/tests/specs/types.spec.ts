import { describe, expect, it } from 'vitest';
import i18n from '@sveltekit-i18n/base';
import type { Parser as BaseParser } from '@sveltekit-i18n/base';
import parser, { Config, extractParamsFactory, extractSelectorsFactory, FluentNumber, Parser } from '../../src';

const TRANSLATIONS = { en: { greeting: 'Hi { $applicationName }!' } };

type Payload = { applicationName: string };

// The base core is a runes module compiled by the consumer's bundler, so it
// cannot be constructed under plain Node. These closures are never invoked -
// the typecheck step (tsc --noEmit, run by pretest) compiles them, which is
// the entire point of this suite.
describe('payload typing', () => {
  it('accepts a named payload key when no payload type is declared', () => {
    const check = () => {
      const instance = new i18n({ initLocale: 'en', parser: parser({ onReport: null }), translations: TRANSLATIONS });

      instance.t('greeting', { applicationName: 'App' });
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('accepts a named payload key through an annotated config', () => {
    const check = () => {
      const config: Config = { initLocale: 'en', parser: parser({ onReport: null }), translations: TRANSLATIONS };
      const instance = new i18n(config);

      instance.t('greeting', { applicationName: 'App' });
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('accepts a payload declared apart from the call', () => {
    const check = () => {
      const instance = new i18n({ initLocale: 'en', parser: parser({ onReport: null }), translations: TRANSLATIONS });
      const payload = { applicationName: 'App' };

      instance.t('greeting', payload);
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('rejects a typo against a declared payload type', () => {
    const check = () => {
      const config: Config<Payload> = { initLocale: 'en', parser: parser({ onReport: null }), translations: TRANSLATIONS };
      const instance = new i18n(config);

      // @ts-expect-error `aplicationName` is not a key of the declared payload
      instance.t('greeting', { aplicationName: 'App' });
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('requires `onReport` to be stated, `null` included', () => {
    const check = () => {
      parser({ onReport: null });
      parser({ onReport: undefined });
      parser({ onReport: (report) => { console.warn(report.message); } });
      // @ts-expect-error `onReport` must be stated
      parser({});
      // @ts-expect-error `onReport` must be stated
      parser();
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('types the engine options, `functions` as Fluent functions', () => {
    const check = () => {
      parser({
        onReport: null,
        useIsolating: false,
        transform: (text) => text.toUpperCase(),
        terms: { en: '-brand = Acme' },
        functions: { UPPER: ([value]) => String(value).toUpperCase(), ONE: () => new FluentNumber(1) },
      });
      // @ts-expect-error a function returns a Fluent value, never a boolean
      parser({ onReport: null, functions: { BAD: () => true } });
      // @ts-expect-error a source of terms is Fluent text
      parser({ onReport: null, terms: { en: { brand: 'Acme' } } });
      // @ts-expect-error Fluent names no such option
      parser({ onReport: null, bidiIsolation: 'none' });
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('types `cacheLimit` as a count', () => {
    const check = () => {
      parser({ onReport: null, cacheLimit: 20000 });
      // @ts-expect-error `cacheLimit` is a number
      parser({ onReport: null, cacheLimit: '5' });
    };

    expect(check).toBeInstanceOf(Function);
  });

  it('rejects arguments beyond the payload', () => {
    const check = () => {
      const instance = new i18n({ initLocale: 'en', parser: parser({ onReport: null }), translations: TRANSLATIONS });

      // @ts-expect-error `t` takes a payload only
      instance.t('greeting', { applicationName: 'App' }, {});
    };

    expect(check).toBeInstanceOf(Function);
  });
});

// The extractor needs no base instance, so unlike the suite above these run
// for real: the contract it satisfies is a type, and a value that satisfies it
// is the assertion.
describe('extractor typing', () => {
  it('satisfies the build-time half of the base parser contract', () => {
    const contract: BaseParser.ExtractParamsFactory<Parser.ExtractOptions> = extractParamsFactory;
    const specs: readonly BaseParser.ParamSpec[] = contract()(TRANSLATIONS.en.greeting);

    expect(specs).toEqual([{ name: 'applicationName', kind: 'unknown', optional: false }]);
  });

  it('satisfies the optional selector half of the base parser contract', () => {
    const contract: BaseParser.ExtractSelectorsFactory<Parser.ExtractOptions> = extractSelectorsFactory;
    const extractSelectors: Parser.ExtractSelectors = contract();
    const selectors: readonly BaseParser.Selector[] = extractSelectors('{ $n ->\n    [few] a\n   *[one] b\n}');

    expect(selectors).toEqual([{ param: 'n', kind: 'plural', branches: ['few', 'one'], fallback: 'one' }]);
  });

  it('takes the options `parser()` takes, without `onReport`', () => {
    const options: Parser.Options = { onReport: null, useIsolating: false, functions: {} };
    const { onReport, ...extractOptions } = options;

    expect(extractParamsFactory(extractOptions)(TRANSLATIONS.en.greeting)).toHaveLength(1);
    expect(extractParamsFactory()(TRANSLATIONS.en.greeting)).toHaveLength(1);
    // @ts-expect-error extraction reports nothing, so `onReport` is not among its options
    expect(extractParamsFactory({ onReport: null, useIsolating: false })(TRANSLATIONS.en.greeting)).toHaveLength(1);
    // @ts-expect-error extraction caches nothing, so `cacheLimit` is not among its options
    expect(extractParamsFactory({ cacheLimit: 5 })(TRANSLATIONS.en.greeting)).toHaveLength(1);
  });

  it('rejects an option bag the parser does not read', () => {
    // @ts-expect-error the extractor is built from the parser's options, which name no `messages`
    expect(extractParamsFactory({ messages: {} })(TRANSLATIONS.en.greeting)).toHaveLength(1);
  });
});
