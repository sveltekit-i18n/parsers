import { describe, expect, it } from 'vitest';
import parser, { extractParamsFactory, extractSelectorsFactory } from '../../src';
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
    expect(extractParams(message(initLocale, 'common.number'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams(message(initLocale, 'common.integer'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams(message(initLocale, 'common.date'))).toEqual([{ name: 'value', kind: 'date', optional: false }]);
    expect(extractParams(message(initLocale, 'common.currency'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
  });

  it('reads the kind off the function the expression names', () => {
    expect(extractParams('{$value :offset add=1}')).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams('{$value :percent}')).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams('{$value :unit unit=kilogram}')).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams('{$value :string}')).toEqual([{ name: 'value', kind: 'string', optional: false }]);
    expect(extractParams('{$value :datetime}')).toEqual([{ name: 'value', kind: 'date', optional: false }]);
    expect(extractParams('{$value :time}')).toEqual([{ name: 'value', kind: 'date', optional: false }]);
    // A function the specification does not define narrows nothing.
    expect(extractParams(message(initLocale, 'common.unknown_function'))).toEqual([{ name: 'value', kind: 'unknown', optional: false }]);
  });

  it('reads an option variable as a parameter that narrows nothing', () => {
    expect(extractParams('{$value :number minimumFractionDigits=$digits}')).toEqual([
      { name: 'value', kind: 'number', optional: false },
      { name: 'digits', kind: 'unknown', optional: false },
    ]);
    expect(extractParams('{$amount :currency currency=$code}')).toEqual([
      { name: 'amount', kind: 'number', optional: false },
      { name: 'code', kind: 'unknown', optional: false },
    ]);
  });

  it('names nothing for a literal, a function alone, or markup', () => {
    expect(extractParams('{|literal|} and {42 :number}')).toEqual([]);
    expect(extractParams('{:now}')).toEqual([]);
    expect(extractParams('Click {#b}here{/b} {#img src=|x.png| /}')).toEqual([]);
  });

  it('reads the variables a markup option names', () => {
    expect(extractParams('Click {#b class=$cls}here{/b} {#img src=|x.png| alt=$alt /}')).toEqual([
      { name: 'cls', kind: 'unknown', optional: false },
      { name: 'alt', kind: 'unknown', optional: false },
    ]);
  });

  it('reads a declared input as a parameter, annotated by its declaration', () => {
    expect(extractParams('.input {$count :number}\n{{{$count}}}')).toEqual([{ name: 'count', kind: 'number', optional: false }]);
    expect(extractParams('.input {$count}\n{{{$count}}}')).toEqual([{ name: 'count', kind: 'unknown', optional: false }]);
    expect(extractParams('.input {$value :number minimumFractionDigits=$digits}\n{{{$value}}}')).toEqual([
      { name: 'value', kind: 'number', optional: false },
      { name: 'digits', kind: 'unknown', optional: false },
    ]);
  });

  it('reads through a local variable to the payload it names, and never reports the local', () => {
    expect(extractParams(message(initLocale, 'common.local'))).toEqual([{ name: 'value', kind: 'number', optional: false }]);
    expect(extractParams('.local $x = {$n :number minimumFractionDigits=$d}\n{{{$x}}}')).toEqual([
      { name: 'n', kind: 'number', optional: false },
      { name: 'd', kind: 'unknown', optional: false },
    ]);
    expect(extractParams('.local $a = {$n}\n.local $b = {$a :integer}\n{{{$b}}}')).toEqual([{ name: 'n', kind: 'number', optional: false }]);
    expect(extractParams('.local $x = {|hello|}\n{{{$x}}}')).toEqual([]);
  });

  it('reads through a chain of locals of any length', () => {
    const depth = 20000;
    const locals = Array.from({ length: depth }, (_, i) => `.local $a${i + 1} = {$a${i}}`);

    expect(extractParams(`.input {$a0 :number}\n${locals.join('\n')}\n{{{$a${depth}}}}`)).toEqual([{ name: 'a0', kind: 'number', optional: false }]);
  });

  it('names the values a selector lists, and only where they are values', () => {
    // A numeric selector's exact keys are values; `one`/`other` are categories
    // the locale decides for a number the caller does not choose, and `|1e3|`
    // is spelled as no `String(value)` is, so the engine never matches it.
    expect(extractParams(message(initLocale, 'common.plural'))).toEqual([
      { name: 'count', kind: 'number', values: ['0'], optional: false },
    ]);
    expect(extractParams(message(initLocale, 'common.select'))).toEqual([
      { name: 'gender', kind: 'string', values: ['male', 'female'], optional: false },
    ]);
    expect(extractParams('.input {$n :integer select=ordinal}\n.match $n\n1 {{first}}\n-1 {{last}}\n1.5 {{half}}\n|1e3| {{thousandth}}\none {{{$n}st}}\n* {{{$n}th}}')).toEqual([
      { name: 'n', kind: 'number', values: ['1', '-1', '1.5'], optional: false },
    ]);
    // What a custom function selects on is its own business.
    expect(extractParams('.input {$v :custom}\n.match $v\nx {{X}}\n* {{Y}}')).toEqual([{ name: 'v', kind: 'unknown', optional: false }]);
  });

  it('reads a selector through a local to the payload it names', () => {
    expect(extractParams('.local $c = {$count :integer}\n.match $c\n1 {{one}}\n* {{{$count}}}')).toEqual([
      { name: 'count', kind: 'number', values: ['1'], optional: false },
    ]);
    expect(extractParams('.input {$count :number}\n.local $c = {$count}\n.match $c\n1 {{one}}\n* {{{$name}}}')).toEqual([
      { name: 'count', kind: 'number', values: ['1'], optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: '*' }] },
    ]);
  });

  it('reports a parameter only some variants use as optional, under the keys it sits in', () => {
    expect(extractParams('.input {$count :number}\n.match $count\none {{{$name} has one}}\n* {{{$name} has {$count}}}')).toEqual([
      { name: 'count', kind: 'number', optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: 'one' }] },
    ]);
    expect(extractParams('.input {$count :number}\n.input {$gender :string}\n.match $count $gender\n0 * {{Nobody}}\none female {{She}}\n* * {{They ({$count}) {$name}}}')).toEqual([
      { name: 'count', kind: 'number', values: ['0'], optional: false },
      { name: 'gender', kind: 'string', values: ['female'], optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: '*' }, { param: 'gender', branch: '*' }] },
    ]);
  });

  it('reports a parameter once, saying what every mention of it says together', () => {
    expect(extractParams('{$v} and {$v :number}')).toEqual([{ name: 'v', kind: 'number', optional: false }]);
    expect(extractParams('{$v :datetime} and {$v :number}')).toEqual([{ name: 'v', kind: ['date', 'number'], optional: false }]);
    expect(extractParams('.input {$v :number}\n{{{$v :string}}}')).toEqual([{ name: 'v', kind: ['number', 'string'], optional: false }]);
    // Named outside every variant once, it is expected outright.
    expect(extractParams('.input {$count :number}\n.match $count\none {{{$name}}}\n* {{{$name} {$count}}}')).toEqual([
      { name: 'count', kind: 'number', optional: false },
      { name: 'name', kind: 'unknown', optional: true, when: [{ param: 'count', branch: 'one' }] },
    ]);
    expect(extractParams('.input {$name :string}\n.input {$count :number}\n.match $count\none {{{$name}}}\n* {{{$count}}}')).toEqual([
      { name: 'name', kind: 'string', optional: false },
      { name: 'count', kind: 'number', optional: false },
    ]);
  });

  it('names nothing for a catalogue leaf that is no message', () => {
    expect(extractParams(message(initLocale, 'common.malformed'))).toEqual([]);
    expect(extractParams(message(initLocale, 'common.unannotated'))).toEqual([]);
    expect(extractParams(message(initLocale, 'common.undefined'))).toEqual([]);
    expect(extractParams(42)).toEqual([]);
    expect(extractParams({ nested: 'object' })).toEqual([]);
  });

  it('is built from the options the parser beside it is built from', () => {
    const options = { bidiIsolation: 'none' } as const;
    const greeting = message(initLocale, 'common.greeting');

    expect(parser({ ...options, onReport: null }).parse(greeting, [{ name: 'Alice' }], initLocale, 'common.greeting')).toBe('Hi Alice!');
    expect(extractParamsFactory(options)(greeting)).toEqual(extractParams(greeting));
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const greeting = message(initLocale, 'common.greeting');

    expect(extractParams(greeting, { key: 'common.greeting', locale: initLocale })).toEqual(extractParams(greeting));
  });
});

const extractSelectors = extractSelectorsFactory();

const render = (source: string, payload: Record<string, unknown>, locale = initLocale) => parser({ onReport: null }).parse(source, [payload], locale, 'key');

describe('extractSelectorsFactory', () => {
  it('declares the kinds of selection it reports', () => {
    expect(extractSelectors.kinds).toEqual(['plural', 'ordinal', 'select']);
    expect(Object.isFrozen(extractSelectors.kinds)).toBe(true);
  });

  it('reports each selector of a match with the keys its variants list and the catch-all as the fallback', () => {
    expect(extractSelectors(message(initLocale, 'common.plural'))).toEqual([
      { param: 'count', kind: 'plural', branches: ['0', 'one', '*'], fallback: '*' },
    ]);
    expect(extractSelectors(message(initLocale, 'common.select'))).toEqual([
      { param: 'gender', kind: 'select', branches: ['male', 'female', '*'], fallback: '*' },
    ]);
    expect(extractSelectors(message('cy', 'common.dogs_exact'))).toEqual([
      { param: 'd', kind: 'plural', branches: ['zero', '0', 'one', 'two', 'few', 'many', '*'], fallback: '*' },
    ]);
  });

  it('names each key by its value, a quoted literal unquoted and the nameless catch-all as *', () => {
    const quoted = '.input {$n :number}\n.match $n\n|one| {{quoted one}}\n|*| {{literal star}}\n|1.0| {{one point zero}}\n* {{other}}';

    expect(extractSelectors(quoted)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', '*', '1.0'], fallback: '*' }]);
    expect(render(quoted, { n: 1 })).toBe('quoted one');
    // To a numeric selector `|*|` is a literal no value equals, and `1.0` no
    // number formats as.
    expect(render(quoted, { n: 2 })).toBe('other');
  });

  it('names a `|*|` key of a string selector as the catch-all, which it is not', () => {
    const star = '.input {$g :string}\n.match $g\n|*| {{literal star}}\n* {{other}}';

    expect(extractSelectors(star)).toEqual([{ param: 'g', kind: 'select', branches: ['*'], fallback: '*' }]);
    expect(render(star, { g: '*' })).toBe('literal star');
    expect(render(star, { g: 'x' })).toBe('other');
  });

  it('reports each position of a match apart, its keys listed once each', () => {
    const branches = ['zero', 'one', 'two', 'few', 'many', '*'];

    expect(extractSelectors(message('cy', 'common.pets'))).toEqual([
      { param: 'd', kind: 'plural', branches, fallback: '*' },
      { param: 'c', kind: 'plural', branches, fallback: '*' },
    ]);
  });

  it('names a numeric selection by the select option the formatter selects by', () => {
    const ordinal = '.input {$n :integer select=ordinal}\n.match $n\none {{{$n}st}}\ntwo {{{$n}nd}}\n* {{{$n}th}}';
    const exact = '.input {$n :number select=exact}\n.match $n\n1 {{one}}\none {{category}}\n* {{other}}';

    expect(extractSelectors(ordinal)).toEqual([{ param: 'n', kind: 'ordinal', branches: ['one', 'two', '*'], fallback: '*' }]);
    expect(render(ordinal, { n: 2 })).toBe('2nd');
    expect(extractSelectors(exact)).toEqual([{ param: 'n', kind: 'select', branches: ['1', 'one', '*'], fallback: '*' }]);
    expect(render(exact, { n: 1.0 })).toBe('one');
    expect(render(exact, { n: 21 })).toBe('other');
    [
      '.input {$n :number select=cardinal}\n.match $n\none {{one}}\n* {{other}}',
      '.input {$n :integer select=|cardinal|}\n.match $n\none {{one}}\n* {{other}}',
    ].forEach((cardinal) => {
      expect(extractSelectors(cardinal)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', '*'], fallback: '*' }]);
      expect(render(cardinal, { n: 1 })).toBe('one');
      expect(render(cardinal, { n: 2 })).toBe('other');
    });
    expect(extractSelectors('.input {$n :percent}\n.match $n\none {{one}}\n* {{other}}')).toEqual([
      { param: 'n', kind: 'plural', branches: ['one', '*'], fallback: '*' },
    ]);
  });

  it('follows a local to the payload key it reads, through the options its value carries', () => {
    const local = '.local $m = {$n :offset subtract=1}\n.match $m\none {{one}}\n* {{other}}';
    const carried = '.input {$n :number select=ordinal}\n.local $m = {$n :offset add=1 select=|ordinal|}\n.match $m\ntwo {{2nd}}\n* {{other}}';
    // The formatter refuses to select by a `select` option no literal of the
    // selecting expression states.
    const refused = '.input {$n :number select=ordinal}\n.local $m = {$n :integer}\n.match $m\ntwo {{2nd}}\n* {{other}}';

    expect(extractSelectors(local)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', '*'], fallback: '*' }]);
    expect(render(local, { n: 2 })).toBe('one');
    expect(extractSelectors(carried)).toEqual([{ param: 'n', kind: 'ordinal', branches: ['two', '*'], fallback: '*' }]);
    expect(render(carried, { n: 1 })).toBe('2nd');
    expect(extractSelectors(refused)).toEqual([]);
    expect(render(refused, { n: 2 })).toBe('other');
  });

  it('reads no `select` of `:offset` and `:percent`, which the formatter ignores', () => {
    [':offset add=0', ':percent'].forEach((name) => {
      ['select=ordinal', 'select=exact', 'select=plural', 'select=$k'].forEach((select) => {
        const own = `.input {$n ${name} ${select}}\n.match $n\none {{one}}\ntwo {{two}}\n* {{other}}`;

        expect(extractSelectors(own)).toEqual([{ param: 'n', kind: 'plural', branches: ['one', 'two', '*'], fallback: '*' }]);
      });
    });
    expect(render('.input {$n :offset add=0 select=ordinal}\n.match $n\none {{one}}\ntwo {{two}}\n* {{other}}', { n: 2 })).toBe('other');
    expect(render('.input {$n :offset add=0 select=exact}\n.match $n\none {{one}}\ntwo {{two}}\n* {{other}}', { n: 1 })).toBe('one');
  });

  it('reports no selection it cannot name', () => {
    // A variable `select` option, which the formatter rejects.
    expect(extractSelectors('.input {$n :number select=$kind}\n.match $n\none {{one}}\n* {{other}}')).toEqual([]);
    // A `select` value `Intl.PluralRules` does not take as a type, `plural`
    // however it is spelled or carried: the plural type is `cardinal`.
    [
      '.input {$n :number select=plural}\n.match $n\none {{one}}\n* {{other}}',
      '.input {$n :integer select=|plural|}\n.match $n\none {{one}}\n* {{other}}',
      '.input {$n :number select=plural}\n.local $m = {$n :percent select=plural}\n.match $m\none {{one}}\n* {{other}}',
      '.local $m = {$n :number select=plural}\n.match $m\none {{one}}\n* {{other}}',
    ].forEach((plural) => {
      expect(extractSelectors(plural)).toEqual([]);
      expect(render(plural, { n: 1 })).toBe('other');
    });
    // A function that does not select.
    expect(extractSelectors('.input {$n :currency currency=EUR}\n.match $n\none {{one}}\n* {{other}}')).toEqual([]);
    expect(extractSelectors('.input {$d :datetime}\n.match $d\n* {{other}}')).toEqual([]);
    // A selector on no payload key.
    expect(extractSelectors('.local $n = {1 :number}\n.match $n\none {{one}}\n* {{other}}')).toEqual([]);
    // A message without a match.
    expect(extractSelectors(message(initLocale, 'common.number'))).toEqual([]);
  });

  it('reports no selection through a function the options replace', () => {
    const select = message(initLocale, 'common.select');
    const extract = extractSelectorsFactory({ functions: { string: () => ({ type: 'custom', toString: () => '' }) } });

    expect(extract(select)).toEqual([]);
    expect(extract(message(initLocale, 'common.plural'))).toEqual(extractSelectors(message(initLocale, 'common.plural')));
  });

  it('takes no functions as the parser does, and reads only those it spreads in', () => {
    const select = message(initLocale, 'common.select');
    const hidden = Object.defineProperty({}, 'string', { value: () => ({ type: 'custom', toString: () => '' }), enumerable: false });

    expect(render(select, { gender: 'female' })).toBe(parser({ functions: null, onReport: null } as never).parse(select, [{ gender: 'female' }], initLocale, 'key'));
    expect(extractSelectorsFactory({ functions: null } as never)(select)).toEqual(extractSelectors(select));
    expect(parser({ functions: hidden, onReport: null }).parse(select, [{ gender: 'female' }], initLocale, 'key')).toBe(render(select, { gender: 'female' }));
    expect(extractSelectorsFactory({ functions: hidden })(select)).toEqual(extractSelectors(select));
  });

  it('reports nothing for a catalogue leaf that is no message', () => {
    expect(extractSelectors(message(initLocale, 'common.unannotated'))).toEqual([]);
    expect(extractSelectors('.match {{unterminated')).toEqual([]);
    expect(extractSelectors(42)).toEqual([]);
    expect(extractSelectors({ type: 'select' })).toEqual([]);
  });

  it('takes the diagnostic context the contract declares, and reads the message without it', () => {
    const plural = message(initLocale, 'common.plural');

    expect(extractSelectors(plural, { key: 'common.plural', locale: initLocale })).toEqual(extractSelectors(plural));
  });
});
