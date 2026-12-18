import { describe, expect, it, vi } from 'vitest';
import parser, { Modifier, Parser, Report } from '../../src';
import { TRANSLATIONS } from '../data';

const initLocale = 'en';
const altLocale = 'cs';

const message = (locale: string, key: string) => {
  const [namespace, ...path] = key.split('.');

  return TRANSLATIONS[locale]?.[namespace]?.[path.join('.')];
};

const defaultParser = parser({ onReport: null });

const localize = <P = Parser.PayloadDefault, M = Modifier.DefaultProps>(locale: string, { parse }: Parser.T = defaultParser) => (key: string, ...params: Parser.Params<P, M>): string => parse(message(locale, key), params, locale, key);

// The format itself is pinned by the conformance set (conformance.spec.ts);
// these tests cover what the adapter adds: base's calling convention unpacked
// into the neutral parser's, and a report channel the host has to state.
describe('parser', () => {
  it('resolves a message that does not exist to the empty string', () => {
    const $t = localize(initLocale);

    // Nothing to resolve, and the id is not read: what a missing translation
    // renders as is base's `fallbackValue`, not this parser's business.
    expect($t('common.undefined')).toBe('');
  });
  it('resolves placeholders from the payload slot', () => {
    const $t = localize<{ name?: string }>(initLocale);

    expect($t('common.greeting', { name: 'Alice' })).toBe('Hello, Alice!');
    expect($t('common.greeting')).toBe('Hello, Guest!');
  });
  it('hands the props slot to a formatting modifier, layered over `modifierDefaults`', () => {
    const value = 1234.56789;
    const $t = localize<{ value?: number }>(initLocale);
    const $tDefaults = localize<{ value?: number }>(initLocale, parser({ onReport: null, modifierDefaults: { number: { maximumFractionDigits: 4, useGrouping: false } } }));

    expect($t('common.number', { value })).toBe(new Intl.NumberFormat(initLocale, { maximumFractionDigits: 2 }).format(value));
    expect($t('common.number', { value }, { number: { maximumFractionDigits: 1 } })).toBe(new Intl.NumberFormat(initLocale, { maximumFractionDigits: 1 }).format(value));
    expect($tDefaults('common.number', { value })).toBe(new Intl.NumberFormat(initLocale, { maximumFractionDigits: 4, useGrouping: false }).format(value));
    expect($tDefaults('common.number', { value }, { number: { useGrouping: true } })).toBe(new Intl.NumberFormat(initLocale, { maximumFractionDigits: 4, useGrouping: true }).format(value));
  });
  it('forwards the locale', () => {
    const value = 1234567.891;
    const stamp = Date.UTC(2024, 2, 5, 10);
    const $t = localize<{ value?: number }>(initLocale);
    const $tAlt = localize<{ value?: number }>(altLocale);
    const number = (locale: string) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
    const date = (locale: string) => new Intl.DateTimeFormat(locale).format(stamp);

    expect($t('common.number', { value })).toBe(number(initLocale));
    expect($tAlt('common.number', { value })).toBe(number(altLocale));
    expect(number(initLocale)).not.toBe(number(altLocale));

    expect($t('common.date', { value: stamp })).toBe(date(initLocale));
    expect($tAlt('common.date', { value: stamp })).toBe(date(altLocale));
    expect(date(initLocale)).not.toBe(date(altLocale));
  });
  it('forwards the id into reports', () => {
    const reports: Report[] = [];
    const $t = localize<{ value?: string }>(initLocale, parser({ onReport: (report) => { reports.push(report); } }));

    expect($t('common.unknown_modifier', { value: 'V' })).toBe('FALLBACK');
    expect(reports.map(({ id }) => id)).toEqual(['common.unknown_modifier']);
  });
  it('hands `customModifiers` the value, the locale and their own props', () => {
    const seen: unknown[] = [];
    const $t = localize<{ value?: string }, { test?: { unit?: string } }>(initLocale, parser<{ value?: string }, { test?: { unit?: string } }>({
      onReport: null,
      customModifiers: {
        test: ({ value, locale, props }) => { seen.push({ value, locale, props }); return `${value.toUpperCase()}!`; },
      },
    }));

    expect($t('common.custom', { value: 'hit' }, { test: { unit: 'kg' }, number: { useGrouping: false } })).toBe('HIT!');
    expect($t('common.custom', { value: 'hit' })).toBe('HIT!');
    expect(seen).toEqual([
      { value: 'hit', locale: initLocale, props: { unit: 'kg' } },
      { value: 'hit', locale: initLocale, props: {} },
    ]);
  });
  it('resolves with the options `parser()` read, whatever changes in them afterwards', () => {
    const value = 1234.56789;
    const numberDefaults: Record<string, unknown> = { maximumFractionDigits: 4, useGrouping: false };
    const customModifiers: Record<string, Modifier.T> = { test: ({ value }) => `${value}!` };
    const options: Parser.Options = { onReport: null, modifierDefaults: { number: numberDefaults }, customModifiers };
    const $t = localize<{ value?: number | string }>(initLocale, parser(options));
    const before = [$t('common.number', { value }), $t('common.custom', { value: 'hit' })];

    numberDefaults.maximumFractionDigits = 0;
    customModifiers.test = () => 'replaced';
    options.modifierDefaults = { number: { maximumFractionDigits: 1 } };

    expect(before).toEqual([new Intl.NumberFormat(initLocale, { maximumFractionDigits: 4, useGrouping: false }).format(value), 'hit!']);
    expect([$t('common.number', { value }), $t('common.custom', { value: 'hit' })]).toEqual(before);
  });
  it('reads a wrapper entry through the tuple', () => {
    const $t = localize<{ value?: number | string }>(initLocale);

    expect($t('common.number', { value: { value: 1234.56, props: { number: { maximumFractionDigits: 1 } } } })).toBe(new Intl.NumberFormat(initLocale, { maximumFractionDigits: 1 }).format(1234.56));
    expect($t('common.placeholder', { value: { default: 'WRAPPED' } })).toBe('WRAPPED');
  });
  it('hands `recognizeWrappers` and `onSuspectValue` on', () => {
    const suspects: Parser.Suspect[] = [];
    const $tData = localize<{ value?: unknown }>(initLocale, parser({ onReport: null, recognizeWrappers: false }));
    const $tMigrating = localize<{ value?: string }>(initLocale, parser({ onReport: null, onSuspectValue: (suspect) => { suspects.push(suspect); } }));

    // Off, a wrapper-shaped entry is a value like any other and converts as one.
    expect($tData('common.placeholder', { value: { default: 'WRAPPED' } })).toBe('{"default":"WRAPPED"}');
    expect($tMigrating('common.placeholder', { value: '{{value}}' })).toBe('{{value}}');
    expect(suspects).toEqual([{ found: ['placeholder'], placeholder: '{{value}}', id: 'common.placeholder', text: '{{value}}' }]);
  });
  it('writes nowhere under `onReport: null`', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    try {
      const $t = localize<{ value?: string }>(initLocale);

      expect($t('common.unknown_modifier', { value: 'V' })).toBe('FALLBACK');
      expect($t('common.placeholder', { value: '{{value}}' })).toBe('{{value}}');
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
      error.mockRestore();
    }
  });
  it('hands reports to the host `onReport`', () => {
    const reports: Report[] = [];
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    try {
      const $t = localize<{ value?: string }>(initLocale, parser({ onReport: (report) => { reports.push(report); } }));

      expect($t('common.unknown_modifier', { value: 'V' })).toBe('FALLBACK');
      expect(reports).toEqual([{
        code: 'unknown-modifier',
        origin: 'message',
        message: expect.any(String),
        id: 'common.unknown_modifier',
        text: '{{value:nosuch; default:FALLBACK;}}',
      }]);
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
  it('works with `onReport` alone, and without it at runtime', () => {
    const { parse } = parser({ onReport: null });
    // @ts-expect-error `onReport` is required; a caller past the types is silent
    const { parse: untyped } = parser();

    expect(parse('Hello, {{name}}!', [{ name: 'Alice' }], initLocale, 'greeting')).toBe('Hello, Alice!');
    expect(parse(undefined, [], initLocale, 'greeting')).toBe('');
    expect(untyped('Hello, {{name:nosuch; default:D}}!', [{ name: 'Alice' }], initLocale, 'greeting')).toBe('Hello, D!');
  });
  it('resolves nothing from a payload\'s prototype', () => {
    const $t = localize<{ [key: string]: any }>(initLocale);

    expect($t('common.inherited', {})).toBe('VALUES: , , ');
    expect($t('common.inherited', { constructor: 'OWN' })).toBe('VALUES: OWN, , ');
    expect($t('common.placeholder', Object.create({ value: 'INHERITED', default: 'INHERITED' }))).toBe('');
    expect($t('common.undefined', Object.create({ default: 'INHERITED' }))).toBe('');
  });
});

// Welsh holds all six CLDR cardinal categories. The forms are CLDR's own
// example (https://cldr.unicode.org/index/cldr-spec/plural-rules): `ci`, a
// masculine noun, and `cath`, a feminine one, each mutated after the numeral
// by the category of the count.
const WELSH = [
  { count: 0, category: 'zero', dogs: '0 cŵn', cats: '0 cathod' },
  { count: 1, category: 'one', dogs: '1 ci', cats: '1 gath' },
  { count: 2, category: 'two', dogs: '2 gi', cats: '2 gath' },
  { count: 3, category: 'few', dogs: '3 chi', cats: '3 cath' },
  { count: 4, category: 'other', dogs: '4 ci', cats: '4 cath' },
  { count: 5, category: 'other', dogs: '5 ci', cats: '5 cath' },
  { count: 6, category: 'many', dogs: '6 chi', cats: '6 chath' },
  { count: 7, category: 'other', dogs: '7 ci', cats: '7 cath' },
  { count: 10, category: 'other', dogs: '10 ci', cats: '10 cath' },
];

describe('Welsh plurals', () => {
  const welsh = () => {
    const reports: Report[] = [];
    const $t = localize<{ d?: number; c?: number }>('cy', parser({ onReport: (report) => { reports.push(report); } }));

    return { $t, reports };
  };

  it('runs on the six categories of the CLDR data the runtime holds', () => {
    const rules = new Intl.PluralRules('cy');

    expect(WELSH.map(({ count }) => rules.select(count))).toEqual(WELSH.map(({ category }) => category));
    expect(new Set(WELSH.map(({ category }) => category)).size).toBe(6);
  });
  // `ci` and `cath` each repeat a form across categories, but the pair of
  // both is one no two categories share.
  it('selects the mutated form of each category', () => {
    const { $t, reports } = welsh();

    for (const { count, dogs, cats } of WELSH) {
      expect([$t('common.dogs', { d: count }), $t('common.cats', { c: count })]).toEqual([dogs, cats]);
    }
    expect(reports).toEqual([]);
  });
  it('lets an exact number win over its category', () => {
    const { $t, reports } = welsh();

    for (const { count, dogs, cats } of WELSH) {
      expect([$t('common.dogs_exact', { d: count }), $t('common.cats_exact', { c: count })])
        .toEqual(count === 0 ? ['Dim cŵn', 'Dim cathod'] : [dogs, cats]);
    }
    expect(reports).toEqual([]);
  });
  it('selects two plurals of one message independently', () => {
    const { $t, reports } = welsh();

    for (const d of WELSH) {
      for (const c of WELSH) expect($t('common.pets', { d: d.count, c: c.count })).toBe(`${d.dogs}, ${c.cats}`);
    }
    expect(reports).toEqual([]);
  });
  // The outer selection writes `0` and no category, so `default` takes every
  // other count.
  it('selects a plural nested in the option of another', () => {
    const { $t, reports } = welsh();

    for (const d of WELSH) {
      expect($t('common.pets_nested', { d: d.count, c: 0 })).toBe(d.dogs);
      for (const c of WELSH.slice(1)) expect($t('common.pets_nested', { d: d.count, c: c.count })).toBe(`${d.dogs}, ${c.cats}`);
    }
    expect(reports).toEqual([]);
  });
});
