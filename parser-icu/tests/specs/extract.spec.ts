import { IntlMessageFormat } from 'intl-messageformat';
import { describe, expect, it } from 'vitest';
import parser, { extractParamsFactory, extractSelectorsFactory } from '../../src';
import { TRANSLATIONS } from '../data';

const initLocale = 'en';

const message = (locale: string, key: string) => {
  const [namespace, ...path] = key.split('.');

  return TRANSLATIONS[locale]?.[namespace]?.[path.join('.')];
};

const extractParams = extractParamsFactory();
const extractSelectors = extractSelectorsFactory();

// The build-time half of the base parser contract, reached through the same
// entry point as the parser and built from the same options.
describe('extractParamsFactory', () => {
  it('names what a message expects of its payload', () => {
    expect(extractParams(message(initLocale, 'common.missing'))).toEqual([{ name: 'name', kind: 'unknown', optional: false }]);
    expect(extractParams(message(initLocale, 'common.number'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams(message(initLocale, 'common.date'))).toEqual([{ name: 'value', kind: 'date', optional: false }]);
    expect(extractParams(message(initLocale, 'common.selectordinal'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams('At {value, time, short}')).toEqual([{ name: 'value', kind: 'date', optional: false }]);
  });

  it('names the values a selector lists, and only where they are values', () => {
    // A plural's exact matches are values; `one`/`few`/`other` are categories
    // the locale decides for a number the caller does not choose.
    expect(extractParams(message(initLocale, 'common.plural'))).toEqual([
      { name: 'value', kind: 'number', values: ['0', '1'], optional: false },
    ]);
    expect(extractParams(message(initLocale, 'common.select'))).toEqual([
      { name: 'value', kind: 'string', values: ['male', 'female'], optional: false },
    ]);
  });

  it('reads a tag as the callback the payload carries', () => {
    expect(extractParams('Hi <b>{name}</b>')).toEqual([
      { name: 'b', kind: 'function', optional: false },
      { name: 'name', kind: 'unknown', optional: false },
    ]);
  });

  it('is built from the options the parser beside it is built from', () => {
    const options = { ignoreTag: true };
    const tagged = 'Hi <b>{name}</b>';

    expect(parser({ ...options, onReport: null }).parse(tagged, [{ name: 'Jarda' }], initLocale, 'k')).toBe('Hi <b>Jarda</b>');
    expect(extractParamsFactory(options)(tagged)).toEqual([{ name: 'name', kind: 'unknown', optional: false }]);
  });

  it("takes the options object the parser beside it takes, its formatters typed with the host's Intl options", () => {
    const options = {
      onReport: null,
      ignoreTag: true,
      formatters: {
        getNumberFormat: (locales?: string | string[], format?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locales, format),
        getDateTimeFormat: (locales?: string | string[], format?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locales, format),
        getPluralRules: (locales?: string | string[], format?: Intl.PluralRulesOptions) => new Intl.PluralRules(locales, format),
      },
    };

    expect(parser(options).parse('<b>{n, number}</b>', [{ n: 1234.5 }], initLocale, 'key')).toBe('<b>1,234.5</b>');
    expect(extractParamsFactory(options)('<b>{n, number}</b>').map(({ name }) => name)).toEqual(['n']);
    expect(extractSelectorsFactory(options)('<b>{n, plural, other {#}}</b>').map(({ param }) => param)).toEqual(['n']);
  });

  it('reports a parameter only some branches use as optional, under the branches it sits in', () => {
    expect(extractParams('{count, plural, one {{name} has one} other {{name} has #}}')).toEqual([
      { name: 'count', kind: 'number', optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: 'one' }] },
    ]);
    expect(extractParams('{a, select, x {{b, select, y {{c}} other {}}} other {}}')).toEqual([
      { name: 'a', kind: 'string', values: ['x'], optional: false },
      { name: 'b', kind: 'string', values: ['y'], optional: true, when: [{ param: 'a', branch: 'x' }] },
      { name: 'c', kind: 'unknown', optional: true, when: [{ param: 'a', branch: 'x' }, { param: 'b', branch: 'y' }] },
    ]);
  });

  it('reports a parameter once, saying what every mention of it says together', () => {
    expect(extractParams('{v} and {v, number}')).toEqual([{ name: 'v', kind: 'number', optional: false }]);
    expect(extractParams('{v, date, short} and {v, number}')).toEqual([{ name: 'v', kind: ['date', 'number'], optional: false }]);
    // Named outside every branch once, it is expected outright.
    expect(extractParams('{name} and {count, plural, other {{name}}}')).toEqual([
      { name: 'name', kind: 'unknown', optional: false },
      { name: 'count', kind: 'number', optional: false },
    ]);
  });

  it('names nothing for a catalogue leaf that is no message', () => {
    expect(extractParams(message(initLocale, 'common.malformed'))).toEqual([]);
    expect(extractParams(message(initLocale, 'common.undefined'))).toEqual([]);
    expect(extractParams(42)).toEqual([]);
    expect(extractParams({ nested: 'object' })).toEqual([]);
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const missing = message(initLocale, 'common.missing');

    expect(extractParams(missing, { key: 'common.missing', locale: initLocale })).toEqual(extractParams(missing));
  });

  it('reads a message with the parser intl-messageformat compiles it with', () => {
    // An install can hold another copy of the message parser beside the one
    // `intl-messageformat` compiles with; extraction must read the AST the
    // runtime compiles, so a parser put in its place reaches both.
    const compiles = IntlMessageFormat.__parse!;

    IntlMessageFormat.__parse = (text, options) => compiles(text.replace('{name}', '{renamed}'), options);

    try {
      expect(extractParams('Hi {name}')).toEqual([{ name: 'renamed', kind: 'unknown', optional: false }]);
      expect(parser({ onReport: null }).parse('Hi {name}', [{ renamed: 'there' }], initLocale, 'k')).toBe('Hi there');
    } finally {
      IntlMessageFormat.__parse = compiles;
    }
  });

  it('reads a message nested as deep as intl-messageformat parses it', () => {
    // How deep the parser gets depends on the engine and on how warm it is,
    // even between two calls, so a message it fails to parse here reads as
    // none, and every message it parses must read whole.
    const nested = (depth: number) => `${'{n, select, other {'.repeat(depth)}{x}${'}}'.repeat(depth)}`;
    const read: number[] = [];

    for (let depth = 100; depth <= 1500; depth += 100) {
      const params = extractParams(nested(depth));

      if (params.length > 0) {
        expect(params.map(({ name, optional }) => ({ name, optional }))).toEqual([
          { name: 'n', optional: false },
          { name: 'x', optional: true },
        ]);
        expect(params[1]?.when).toHaveLength(depth);
        read.push(depth);
      }
    }

    expect(read.some((depth) => depth >= 1000)).toBe(true);
  });

  it('reads whatever depth the parser intl-messageformat compiles with returns', () => {
    // The parser's own depth limit depends on the engine and on how warm it
    // is, so the walk must hold any depth its AST reaches.
    type Element = ReturnType<IntlMessageFormat['getAst']>[number];

    const compiles = IntlMessageFormat.__parse!;
    const deep = (depth: number, wrap: (inner: Element[]) => Element) => {
      let elements: Element[] = [{ type: 1, value: 'x' }];

      for (let level = 0; level < depth; level += 1) elements = [wrap(elements)];

      return elements;
    };

    try {
      IntlMessageFormat.__parse = () => deep(100_000, (children) => ({ type: 8, value: 'b', children }));
      expect(extractParams('tags')).toEqual([
        { name: 'b', kind: 'function', optional: false },
        { name: 'x', kind: 'unknown', optional: false },
      ]);

      IntlMessageFormat.__parse = () => deep(5_000, (value) => ({ type: 5, value: 'n', options: { other: { value } } }));
      const params = extractParams('selects');

      expect(params.map(({ name, optional }) => ({ name, optional }))).toEqual([
        { name: 'n', optional: false },
        { name: 'x', optional: true },
      ]);
      expect(params[1]?.when).toHaveLength(5_000);
    } finally {
      IntlMessageFormat.__parse = compiles;
    }
  });

  it('reads a message with very many placeholders or branches', () => {
    expect(extractParams('{a} '.repeat(200_000))).toEqual([{ name: 'a', kind: 'unknown', optional: false }]);
    expect(extractParams(`{n, select, ${Array.from({ length: 100_000 }, (_, i) => `v${i} {{a}}`).join(' ')} other {}}`)).toHaveLength(2);
  });
});

describe('extractSelectorsFactory', () => {
  it('names the kinds an ICU message can select by', () => {
    expect(extractSelectors.kinds).toEqual(['plural', 'ordinal', 'select']);
    expect(Object.isFrozen(extractSelectors.kinds)).toBe(true);
  });

  it('lists the option keys of a plural, an ordinal and a select, other as the fallback', () => {
    expect(extractSelectors(message(initLocale, 'common.plural'))).toEqual([
      { param: 'value', kind: 'plural', branches: ['=0', '=1', 'other'], fallback: 'other' },
    ]);
    expect(extractSelectors(message(initLocale, 'common.selectordinal'))).toEqual([
      { param: 'value', kind: 'ordinal', branches: ['one', 'two', 'few', 'other'], fallback: 'other' },
    ]);
    expect(extractSelectors(message(initLocale, 'common.select'))).toEqual([
      { param: 'value', kind: 'select', branches: ['male', 'female', 'other'], fallback: 'other' },
    ]);
  });

  it('names an exact-number key as ICU spells it, and other as the branch a value no other takes renders', () => {
    const photos = '{n, plural, =0 {none} one {one} other {many}}';
    const render = (n: number) => parser({ onReport: null }).parse(photos, [{ n }], initLocale, 'k');

    expect(extractSelectors(photos)).toEqual([{ param: 'n', kind: 'plural', branches: ['=0', 'one', 'other'], fallback: 'other' }]);
    expect(render(0)).toBe('none');
    expect(render(5)).toBe('many');
  });

  it('lists an exact-number key beside the categories', () => {
    expect(extractSelectors(message('cy', 'common.dogs_exact'))).toEqual([
      { param: 'd', kind: 'plural', branches: ['zero', '=0', 'one', 'two', 'few', 'many', 'other'], fallback: 'other' },
    ]);
  });

  it('reports a selector without other with no fallback', () => {
    expect(extractSelectorsFactory({ requiresOtherClause: false })('{n, plural, one {# item}}')).toEqual([
      { param: 'n', kind: 'plural', branches: ['one'] },
    ]);
  });

  it('reports every selector where it stands, under the branches that enclose it', () => {
    expect(extractSelectors('{a, select, x {{n, plural, one {<b>{m, selectordinal, other {#}}</b>} other {}}} other {}} {n, plural, other {#}}')).toEqual([
      { param: 'a', kind: 'select', branches: ['x', 'other'], fallback: 'other' },
      { param: 'n', kind: 'plural', branches: ['one', 'other'], fallback: 'other', when: [{ param: 'a', branch: 'x' }] },
      {
        param: 'm',
        kind: 'ordinal',
        branches: ['other'],
        fallback: 'other',
        when: [{ param: 'a', branch: 'x' }, { param: 'n', branch: 'one' }],
      },
      { param: 'n', kind: 'plural', branches: ['other'], fallback: 'other' },
    ]);
  });

  it('reads an AST nested deeper than the call stack holds', () => {
    const compiles = IntlMessageFormat.__parse!;
    const [plural] = compiles('{n, plural, one {a} other {x}}');
    const depth = 5_000;
    let ast = compiles('x');

    if (plural === undefined || !('options' in plural)) throw new Error('no plural');

    for (let level = 0; level < depth; level += 1) {
      ast = [{ ...plural, options: { ...plural.options, other: { value: ast } } }] as typeof ast;
    }

    IntlMessageFormat.__parse = () => ast;

    try {
      const selectors = extractSelectors('');

      expect(selectors).toHaveLength(depth);
      expect(selectors.at(-1)?.when).toHaveLength(depth - 1);
    } finally {
      IntlMessageFormat.__parse = compiles;
    }
  });

  it('names nothing for a message without a selector, a leaf that is no message, or one it cannot parse', () => {
    expect(extractSelectors(message(initLocale, 'common.missing'))).toEqual([]);
    expect(extractSelectors(message(initLocale, 'common.malformed'))).toEqual([]);
    expect(extractSelectors(42)).toEqual([]);
    expect(extractSelectors({ nested: 'object' })).toEqual([]);
  });

  it('is built from the options the parser beside it is built from', () => {
    // A tag's attribute is no ICU syntax; with `ignoreTag` the tag is text.
    const tagged = '<a href="/x">{n, plural, other {#}}</a>';

    expect(extractSelectors(tagged)).toEqual([]);
    expect(extractSelectorsFactory({ ignoreTag: true })(tagged)).toEqual([
      { param: 'n', kind: 'plural', branches: ['other'], fallback: 'other' },
    ]);
  });

  it('takes the diagnostic context the contract declares', () => {
    const plural = message(initLocale, 'common.plural');

    expect(extractSelectors(plural, { key: 'common.plural', locale: initLocale })).toEqual(extractSelectors(plural));
  });

  it('reads a message with the parser intl-messageformat compiles it with', () => {
    const compiles = IntlMessageFormat.__parse!;

    IntlMessageFormat.__parse = (text, options) => compiles(text.replace('{n,', '{renamed,'), options);

    try {
      expect(extractSelectors('{n, plural, other {#}}')).toEqual([
        { param: 'renamed', kind: 'plural', branches: ['other'], fallback: 'other' },
      ]);
    } finally {
      IntlMessageFormat.__parse = compiles;
    }
  });
});
