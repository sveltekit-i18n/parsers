import { describe, expect, it } from 'vitest';
import { FluentResource } from '@fluent/bundle';
import parser, { extractParamsFactory, extractSelectorsFactory, FluentNumber } from '../../src';
import { TRANSLATIONS } from '../data';

const initLocale = 'en';

const message = (locale: string, key: string) => {
  const [namespace, ...path] = key.split('.');

  return TRANSLATIONS[locale]?.[namespace]?.[path.join('.')];
};

const extractParams = extractParamsFactory();

// The build-time half of the base parser contract, reached through the same
// entry point as the parser and built from the same options.
describe('extractParamsFactory', () => {
  it('names what a message expects of its payload', () => {
    expect(extractParams(message(initLocale, 'common.greeting'))).toEqual([{ name: 'name', kind: 'unknown', optional: false }]);
    expect(extractParams(message(initLocale, 'common.fraction'))).toEqual([{ name: 'value', kind: 'unknown', optional: false }]);
  });

  it('narrows no argument of a call, since a number or a date may be a Fluent value the app builds', () => {
    expect(extractParams('{ NUMBER($a, $b) } { DATETIME($c) } { UPPER($d) }')).toEqual([
      { name: 'a', kind: 'unknown', optional: false },
      { name: 'b', kind: 'unknown', optional: false },
      { name: 'c', kind: 'unknown', optional: false },
      { name: 'd', kind: 'unknown', optional: false },
    ]);
  });

  it('reads a variable a call nests in its arguments', () => {
    expect(extractParams('{ UPPER(NUMBER($n)) }')).toEqual([{ name: 'n', kind: 'unknown', optional: false }]);
  });

  it('reads the positional arguments of a term, which Fluent resolves against the payload', () => {
    expect(extractParams('{ -brand($x, case: "genitive") }')).toEqual([{ name: 'x', kind: 'unknown', optional: false }]);
  });

  it('names nothing for literals, a term, or a message reference', () => {
    expect(extractParams('{ "literal" } { 42 } { -brand } { -brand.gender } { other } { other.title }')).toEqual([]);
  });

  it('reports a parameter once, saying what every expression naming it says together', () => {
    expect(extractParams('{ $g } { $g ->\n  [a] x\n *[other] y\n} { $g }')).toEqual([{ name: 'g', kind: 'string', values: ['a'], optional: false }]);
    expect(extractParams('{ $g ->\n  [a] x\n *[other] y\n} { $g ->\n  [b] x\n *[other] y\n}')).toEqual([{ name: 'g', kind: 'string', values: ['a', 'b'], optional: false }]);
    expect(extractParams('{ $g ->\n  [a] x\n *[other] y\n} { $g ->\n  [a] x\n *[other] y\n}')).toEqual([{ name: 'g', kind: 'string', values: ['a'], optional: false }]);
  });

  it('reads a selector with a number key or a plural category as numeric, with the number keys as values', () => {
    expect(extractParams(message(initLocale, 'common.plural'))).toEqual([{ name: 'count', kind: 'unknown', values: ['0'], optional: false }]);
    expect(extractParams('{ $n ->\n  [few] a\n *[other] b\n}')).toEqual([{ name: 'n', kind: 'unknown', optional: false }]);
    // A number is a value as `String()` spells it, which is how it is compared.
    expect(extractParams('{ $n ->\n  [1.50] a\n  [-2] b\n *[other] c\n}')).toEqual([{ name: 'n', kind: 'unknown', values: ['1.5', '-2'], optional: false }]);
  });

  it('reads a selector with string keys alone as a string, with every key but the default\'s as values', () => {
    expect(extractParams(message(initLocale, 'common.select'))).toEqual([{ name: 'gender', kind: 'string', values: ['male', 'female'], optional: false }]);
    expect(extractParams('{ $g ->\n  [other] a\n  [x] b\n *[y] c\n}')).toEqual([{ name: 'g', kind: 'string', values: ['other', 'x'], optional: false }]);
  });

  it('narrows nothing by a selector whose keys are only the default and `other`, which every number of a locale with one plural category takes', () => {
    expect(extractParams('{ $count ->\n *[other] { NUMBER($count) } items\n}')).toEqual([{ name: 'count', kind: 'unknown', optional: false }]);
    expect(extractParams('{ $g ->\n *[x] a\n}')).toEqual([{ name: 'g', kind: 'unknown', optional: false }]);
    expect(extractParams('{ $g ->\n  [other] a\n *[x] b\n}')).toEqual([{ name: 'g', kind: 'unknown', values: ['other'], optional: false }]);
  });

  it('reads the number keys of a `NUMBER` selector as values of its argument, unless `functions` replaces it', () => {
    const source = '{ NUMBER($n, minimumFractionDigits: 1) ->\n  [1] { $x }\n  [one] b\n *[other] c\n}';

    expect(extractParams(source)).toEqual([
      { name: 'n', kind: 'unknown', values: ['1'], optional: false },
      { name: 'x', kind: 'unknown', optional: true, when: [{ param: 'n', branch: '1' }] },
    ]);
    expect(extractParamsFactory({ functions: { NUMBER: () => '' } })(source)).toEqual([
      { name: 'n', kind: 'unknown', optional: false },
      { name: 'x', kind: 'unknown', optional: true },
    ]);
  });

  it('reads no values off a `DATETIME` or custom function selector', () => {
    expect(extractParams('{ DATETIME($d) ->\n  [x] a\n *[other] b\n}')).toEqual([{ name: 'd', kind: 'unknown', optional: false }]);
    expect(extractParams('{ PLATFORM($p) ->\n  [windows] a\n *[other] b\n}')).toEqual([{ name: 'p', kind: 'unknown', optional: false }]);
  });

  it('reports a parameter every variant names as optional, with the branch of its first mention', () => {
    expect(extractParams('{ $count ->\n  [one] { $name } has one photo.\n *[other] { $name } has { $count } photos.\n}')).toEqual([
      { name: 'count', kind: 'unknown', optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: 'one' }] },
    ]);
  });

  it('names the default variant\'s branch `*`, and a number key as `String()` spells it', () => {
    expect(extractParams('{ $n ->\n  [1.50] a\n *[other] { $x }\n}')).toEqual([
      { name: 'n', kind: 'unknown', values: ['1.5'], optional: false },
      { name: 'x', kind: 'unknown', optional: true, when: [{ param: 'n', branch: '*' }] },
    ]);
    expect(extractParams('{ $n ->\n *[1.50] { $x }\n  [2] b\n}')).toEqual([
      { name: 'n', kind: 'unknown', values: ['2'], optional: false },
      { name: 'x', kind: 'unknown', optional: true, when: [{ param: 'n', branch: '*' }] },
    ]);
    expect(extractParams('{ NUMBER($n) ->\n  [1.50] { $x }\n *[other] b\n}')).toEqual([
      { name: 'n', kind: 'unknown', values: ['1.5'], optional: false },
      { name: 'x', kind: 'unknown', optional: true, when: [{ param: 'n', branch: '1.5' }] },
    ]);
    expect(extractParams(`{ $n ->\n  [1.${'0'.repeat(101)}] { $x }\n *[other] b\n}`)).toEqual([
      { name: 'n', kind: 'unknown', values: ['1'], optional: false },
      { name: 'x', kind: 'unknown', optional: true, when: [{ param: 'n', branch: '1' }] },
    ]);
  });

  it('reports a parameter named outside every variant once as expected outright', () => {
    expect(extractParams('{ $g ->\n  [a] { $x }\n *[b] c\n} { $x }')).toEqual([
      { name: 'g', kind: 'string', values: ['a'], optional: false },
      { name: 'x', kind: 'unknown', optional: false },
    ]);
  });

  it('carries the branches of nested selectors', () => {
    expect(extractParams('{ $a ->\n  [x] { $b ->\n    [y] { $c }\n   *[z] d\n  }\n *[w] e\n}')).toEqual([
      { name: 'a', kind: 'string', values: ['x'], optional: false },
      { name: 'b', kind: 'string', values: ['y'], optional: true, when: [{ param: 'a', branch: 'x' }] },
      { name: 'c', kind: 'unknown', optional: true, when: [{ param: 'a', branch: 'x' }, { param: 'b', branch: 'y' }] },
    ]);
  });

  it('reports a parameter under a selector that reads none as optional, with no branch of it', () => {
    expect(extractParams(message(initLocale, 'common.gendered'))).toEqual([]);
    expect(extractParams('{ -brand.gender ->\n  [feminine] { $x }\n *[other] y\n}')).toEqual([{ name: 'x', kind: 'unknown', optional: true }]);
    expect(extractParams('{ UPPER($p) ->\n  [a] { $x }\n *[other] y\n}')).toEqual([
      { name: 'p', kind: 'unknown', optional: false },
      { name: 'x', kind: 'unknown', optional: true },
    ]);
  });

  it('names nothing for a message it cannot compile whole, nor for a leaf that is no text', () => {
    expect(extractParams(message(initLocale, 'common.malformed'))).toEqual([]);
    expect(extractParams(message(initLocale, 'common.attribute'))).toEqual([]);
    expect(extractParams('{ '.repeat(20000))).toEqual([]);
    expect(extractParams(`{ $a }${' '.repeat(1001)}`)).toEqual([]);
    expect(extractParams(42)).toEqual([]);
    expect(extractParams(undefined)).toEqual([]);
  });

  // `@fluent/bundle` compiles a select without variants, and throws once it
  // formats it.
  it('reads a select without variants, which fails only where it renders', () => {
    const inside = '{ $a ->\n    [x] ok\n   *[o] { $n -> }\n}';

    ['{ $n ->\n}', 'Hi { $n ->\n }!', '{ NUMBER($n) -> }', '{ -term.attr -> }{ $n }'].forEach((select) => {
      expect(extractParams(select)).toEqual([{ name: 'n', kind: 'unknown', optional: false }]);
    });

    expect(extractParams(inside)).toEqual([
      { name: 'a', kind: 'string', values: ['x'], optional: false },
      { name: 'n', kind: 'unknown', optional: true, when: [{ param: 'a', branch: '*' }] },
    ]);
  });

  it('names nothing for plain text', () => {
    expect(extractParams('Hello!')).toEqual([]);
    expect(extractParams('')).toEqual([]);
  });

  it('reads a message nested as deep as Fluent compiles it', () => {
    const nested = (depth: number) => `${'{ FOO({ $n ->\n *[a] '.repeat(depth)}x${'\n}) }'.repeat(depth)}`;
    const compiles = (depth: number) => {
      try {
        const [first] = new FluentResource(`m = ${nested(depth).replace(/\n/g, '\n    ')}\n`).body;

        return first?.value !== null && first?.value !== undefined;
      } catch (error) {
        if (error instanceof RangeError) return false;
        throw error;
      }
    };
    const read: number[] = [];

    for (let depth = 100; depth <= 1000; depth += 100) {
      if (compiles(depth)) {
        expect(extractParams(nested(depth))).toEqual([{ name: 'n', kind: 'unknown', optional: false }]);
        read.push(depth);
      }
    }

    expect(read.some((depth) => depth >= 700)).toBe(true);
  });

  it('reads a message with very many placeables or arguments', () => {
    expect(extractParams('{ $a } '.repeat(200_000))).toEqual([{ name: 'a', kind: 'unknown', optional: false }]);
    expect(extractParams(`{ FOO(${'$a, '.repeat(200_000)}$b) }`)).toEqual([
      { name: 'a', kind: 'unknown', optional: false },
      { name: 'b', kind: 'unknown', optional: false },
    ]);
  });
});

// The extractor walks the runtime's own syntax tree, which `@fluent/bundle`
// calls a black box: these pin the shapes it reads, so an upgrade that changes
// them fails here rather than extracting nothing.
describe('the syntax tree of @fluent/bundle', () => {
  const valueOf = (source: string) => new FluentResource(`m = ${source}\n`).body[0]?.value;

  it('spells a variable, a call and its arguments, and a term', () => {
    expect(valueOf('{ $a } { NUMBER($b, style: "percent") } { -t($c, case: "x") } { m2 } { "s" } { 1.50 }')).toEqual([
      { type: 'var', name: 'a' },
      ' ',
      { type: 'func', name: 'NUMBER', args: [{ type: 'var', name: 'b' }, { type: 'narg', name: 'style', value: { type: 'str', value: 'percent' } }] },
      ' ',
      { type: 'term', name: 't', attr: null, args: [{ type: 'var', name: 'c' }, { type: 'narg', name: 'case', value: { type: 'str', value: 'x' } }] },
      ' ',
      { type: 'mesg', name: 'm2', attr: null },
      ' ',
      { type: 'str', value: 's' },
      ' ',
      { type: 'num', value: 1.5, precision: 2 },
    ]);
  });

  it('spells a select expression, its variant keys and its default', () => {
    expect(valueOf('{ $n ->\n  [one] a\n *[other] b\n  [2] c\n}')).toEqual([
      {
        type: 'select',
        selector: { type: 'var', name: 'n' },
        variants: [
          { key: { type: 'str', value: 'one' }, value: 'a' },
          { key: { type: 'str', value: 'other' }, value: 'b' },
          { key: { type: 'num', value: 2, precision: 0 }, value: 'c' },
        ],
        star: 1,
      },
    ]);
  });

  it('spells plain text as a string', () => {
    expect(valueOf('Hello')).toBe('Hello');
  });
});

const extractSelectors = extractSelectorsFactory();

const render = (source: string, payload: Record<string, unknown>, locale = initLocale) => parser({ onReport: null, useIsolating: false }).parse(source, [payload], locale, 'key');

describe('extractSelectorsFactory', () => {
  it('declares the kinds of selection it reports', () => {
    expect(extractSelectors.kinds).toEqual(['plural', 'select']);
    expect(Object.isFrozen(extractSelectors.kinds)).toBe(true);
  });

  it('reports each selector on a variable with its variant keys and the default variant\'s as the fallback', () => {
    expect(extractSelectors(message(initLocale, 'common.plural'))).toEqual([
      { param: 'count', kind: 'plural', branches: ['0', 'one', 'other'], fallback: 'other' },
    ]);
    expect(extractSelectors(message(initLocale, 'common.select'))).toEqual([
      { param: 'gender', kind: 'select', branches: ['male', 'female', 'other'], fallback: 'other' },
    ]);
    expect(extractSelectors(message('cy', 'common.dogs_exact'))).toEqual([
      { param: 'd', kind: 'plural', branches: ['0', 'zero', 'one', 'two', 'few', 'many', 'other'], fallback: 'other' },
    ]);
  });

  it('names a number key by its value, which the runtime compares', () => {
    const exact = '{ $n ->\n    [1.0] exact\n   *[other] rest\n}';

    expect(extractSelectors(exact)).toEqual([{ param: 'n', kind: 'plural', branches: ['1', 'other'], fallback: 'other' }]);
    expect(render(exact, { n: 1 })).toBe('exact');
  });

  it('names the default variant by its key, whatever it is', () => {
    const few = '{ $n ->\n    [few] { $n } kusy\n   *[one] { $n } kus\n}';

    expect(extractSelectors(few)).toEqual([{ param: 'n', kind: 'plural', branches: ['few', 'one'], fallback: 'one' }]);
    // Five is `many` in Czech, which no variant takes.
    expect(render(few, { n: 5 }, 'cs')).toBe('5 kus');
  });

  it('reads a selector on a variable as a selection by the value when no key is a number or a plural category but `other`', () => {
    expect(extractSelectors('{ $tier ->\n    [gold] Gold\n   *[other] Basic\n}')).toEqual([
      { param: 'tier', kind: 'select', branches: ['gold', 'other'], fallback: 'other' },
    ]);
    expect(extractSelectors('{ $n ->\n   *[other] Any\n}')).toEqual([{ param: 'n', kind: 'select', branches: ['other'], fallback: 'other' }]);
  });

  it('reads a selector through the builtin `NUMBER` as a plural, unless `functions` replaces it', () => {
    const number = '{ NUMBER($n, minimumFractionDigits: 1) ->\n    [one] one\n   *[other] other\n}';
    // `NUMBER` takes no `type` from a message, so this one selects by the
    // cardinal category: two is `other` in English.
    const ordinal = '{ NUMBER($n, type: "ordinal") ->\n    [two] { $n }nd\n   *[other] { $n }th\n}';

    expect(extractSelectors(number)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', 'other'], fallback: 'other' }]);
    expect(extractSelectors(ordinal)).toEqual([{ param: 'n', kind: 'plural', branches: ['two', 'other'], fallback: 'other' }]);
    expect(render(ordinal, { n: 2 })).toBe('2th');
    expect(extractSelectorsFactory({ functions: { NUMBER: () => new FluentNumber(0) } })(number)).toEqual([]);
  });

  it('reports no selector on a term, a literal or another function', () => {
    expect(extractSelectors(message(initLocale, 'common.gendered'))).toEqual([]);
    expect(extractSelectors('{ DATETIME($d) ->\n   *[other] x\n}')).toEqual([]);
    expect(extractSelectors('{ NUMBER(1) ->\n    [one] one\n   *[other] other\n}')).toEqual([]);
    expect(extractSelectors('{ "a" ->\n    [a] a\n   *[other] other\n}')).toEqual([]);
  });

  it('carries the branches of the selectors it reports a selector under, as listed', () => {
    const nested = '{ $a ->\n    [one] { $b ->\n        [x] x\n       *[y] y\n    }\n   *[other] { -t.attr ->\n        [p] { $c ->\n            [1] one\n           *[other] more\n        }\n       *[q] q\n    }\n}';

    expect(extractSelectors(nested)).toEqual([
      { param: 'a', kind: 'plural', branches: ['one', 'other'], fallback: 'other' },
      { param: 'b', kind: 'select', branches: ['x', 'y'], fallback: 'y', when: [{ param: 'a', branch: 'one' }] },
      { param: 'c', kind: 'plural', branches: ['1', 'other'], fallback: 'other', when: [{ param: 'a', branch: 'other' }] },
    ]);
  });

  it('reports a selector inside a call argument, a selector or a term argument, under the branches around the call', () => {
    const argument = '{ $a ->\n    [x] { FOO({ $n ->\n        [one] one\n       *[other] many\n    }) }\n   *[y] y\n}';
    const selector = '{ NUMBER({ $g ->\n    [a] 1\n   *[b] 2\n}) ->\n    [one] I\n   *[other] O\n}';
    const term = '{ -t({ $n ->\n    [one] one\n   *[other] many\n}) }';
    const custom = parser({ onReport: null, useIsolating: false, functions: { FOO: ([value]) => `<${String(value)}>` } });

    expect(custom.parse(argument, [{ a: 'x', n: 1 }], initLocale, 'key')).toBe('<one>');
    expect(extractSelectors(argument)).toEqual([
      { param: 'a', kind: 'select', branches: ['x', 'y'], fallback: 'y' },
      { param: 'n', kind: 'plural', branches: ['one', 'other'], fallback: 'other', when: [{ param: 'a', branch: 'x' }] },
    ]);
    expect(extractSelectors(selector)).toEqual([{ param: 'g', kind: 'select', branches: ['a', 'b'], fallback: 'b' }]);
    expect(extractSelectors(term)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', 'other'], fallback: 'other' }]);
  });

  it('reports no select without variants, which fails only where it renders, and keeps the rest of the message', () => {
    const inside = '{ $a ->\n    [x] ok\n   *[o] { $n -> }\n}';
    const reports: string[] = [];
    const { parse } = parser({ onReport: ({ code }) => reports.push(code) });

    ['{ $n ->\n}', 'Hi { $n ->\n }!', '{ NUMBER($n) -> }', '{ -term.attr -> }'].forEach((select) => {
      expect(extractSelectors(select)).toEqual([]);
    });

    expect(extractSelectors(inside)).toEqual([{ param: 'a', kind: 'select', branches: ['x', 'o'], fallback: 'o' }]);
    expect(parse(inside, [{ a: 'x' }], initLocale, 'key')).toBe('ok');
    expect(reports).toEqual([]);
    expect(parse(inside, [{ a: 'z', n: 1 }], initLocale, 'key')).toBe(inside);
    expect(reports).toEqual(['failed-message']);
    expect(extractSelectors('{ FOO({ $n ->\n    [one] 1\n   *[other] 2\n }) -> }')).toEqual([
      { param: 'n', kind: 'plural', branches: ['one', 'other'], fallback: 'other' },
    ]);
  });

  it('reports nothing for a message it cannot compile whole, nor for a leaf that is no text', () => {
    expect(extractSelectors('{ $n ->\n    [one] one\n')).toEqual([]);
    expect(extractSelectors(42)).toEqual([]);
    expect(extractSelectors('Hello')).toEqual([]);
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const plural = message(initLocale, 'common.plural');

    expect(extractSelectors(plural, { key: 'common.plural', locale: initLocale })).toEqual(extractSelectors(plural));
  });
});
